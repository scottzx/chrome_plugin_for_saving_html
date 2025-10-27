/**
 * 后台脚本 - Service Worker
 * 处理插件的后台任务和事件监听
 */

// Service Worker错误处理
self.addEventListener('error', (event) => {
    console.error('Service Worker错误:', event.error);
});

// 未捕获的Promise拒绝
self.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
});

// 插件安装时的事件
chrome.runtime.onInstalled.addListener((details) => {
    console.log('HTML页面保存器已安装:', details);

    try {
        // 设置默认配置
        chrome.storage.local.get(['settings'], (result) => {
            if (chrome.runtime.lastError) {
                console.error('获取设置失败:', chrome.runtime.lastError);
                return;
            }

            if (!result.settings) {
                const defaultSettings = {
                    saveImages: true,
                    saveCSS: true,
                    saveJS: true,
                    autoSave: false,
                    showNotifications: true,
                    askBeforeSave: true,
                    saveLocation: 'default',
                    customPath: '',
                    filenameFormat: 'domain_title_timestamp',
                    customFormat: ''
                };

                chrome.storage.local.set({ settings: defaultSettings }, () => {
                    if (chrome.runtime.lastError) {
                        console.error('保存默认设置失败:', chrome.runtime.lastError);
                    } else {
                        console.log('默认设置已保存');
                    }
                });
            }
        });

        // 创建右键菜单
        createContextMenus();
    } catch (error) {
        console.error('插件安装过程中出错:', error);
    }
});

/**
 * 创建右键菜单
 */
function createContextMenus() {
    // 移除已存在的菜单
    chrome.contextMenus.removeAll(() => {
        // 创建主菜单项
        chrome.contextMenus.create({
            id: 'savePageHtml',
            title: '保存页面为HTML',
            contexts: ['page', 'frame'],
            documentUrlPatterns: ['http://*/*', 'https://*/*']
        });

        // 创建选中内容保存菜单
        chrome.contextMenus.create({
            id: 'saveSelectionHtml',
            title: '保存选中内容为HTML',
            contexts: ['selection'],
            documentUrlPatterns: ['http://*/*', 'https://*/*']
        });

        // 创建分隔符
        chrome.contextMenus.create({
            id: 'separator',
            type: 'separator',
            contexts: ['page', 'frame']
        });

        // 创建设置菜单
        chrome.contextMenus.create({
            id: 'openSettings',
            title: '插件设置',
            contexts: ['page', 'frame']
        });
    });
}

// 右键菜单点击事件
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    try {
        switch (info.menuItemId) {
            case 'savePageHtml':
                await savePageFromContextMenu(tab);
                break;
            case 'saveSelectionHtml':
                await saveSelectionFromContextMenu(tab, info);
                break;
            case 'openSettings':
                await openSettings();
                break;
        }
    } catch (error) {
        console.error('右键菜单操作失败:', error);
        showNotification('操作失败', error.message, 'error');
    }
});

/**
 * 通过右键菜单保存页面
 */
async function savePageFromContextMenu(tab) {
    console.log('右键菜单保存开始:', tab.url);

    try {
        // 检查页面URL是否有效
        if (!tab.url || tab.url.startsWith('chrome://')) {
            throw new Error('无法保存此类型的页面');
        }

        // 确保content script已注入
        console.log('注入content script到标签页:', tab.id);
        await ensureContentScriptInjected(tab.id);

        // 发送消息到内容脚本
        console.log('发送getPageHTML请求');
        const response = await chrome.tabs.sendMessage(tab.id, {
            action: 'getPageHTML',
            options: await getSettings()
        });

        if (!response || !response.success) {
            throw response.error || new Error('获取页面内容失败');
        }

        // 检查HTML内容
        if (!response.html || response.html.length === 0) {
            throw new Error('页面内容为空');
        }

        // 检查内容大小
        if (response.html.length > 50 * 1024 * 1024) {
            throw new Error('页面内容过大，无法保存');
        }

        // 生成自动文件名（使用设置）
        const settings = await getSettings();
        const fullFilename = await generateAutoFilename(response.url, response.title, settings);
        console.log('生成文件名:', fullFilename);

        // 下载文件
        console.log('开始下载文件');
        const downloadId = await chrome.downloads.download({
            url: 'data:text/html;charset=utf-8,' + encodeURIComponent(response.html),
            filename: fullFilename,
            saveAs: settings.askBeforeSave !== false // 默认显示保存对话框
        });

        console.log('下载ID:', downloadId);
        console.log('保存成功:', `页面 "${response.title}" 已保存为 ${fullFilename}`);

        // 监听下载状态
        setTimeout(() => {
            chrome.downloads.search({ id: downloadId }, (results) => {
                if (results && results.length > 0) {
                    const download = results[0];
                    console.log('下载详情:', {
                        id: download.id,
                        filename: download.filename,
                        state: download.state,
                        fileSize: download.fileSize,
                        endTime: download.endTime,
                        error: download.error
                    });
                }
            });
        }, 1000);
    } catch (error) {
        console.error('右键菜单保存页面失败:', error);
        console.error('详细信息:', {
            tabId: tab.id,
            url: tab.url,
            title: tab.title,
            error: error.message
        });
    }
}

/**
 * 通过右键菜单保存选中内容
 */
async function saveSelectionFromContextMenu(tab, info) {
    try {
        // 这里可以实现保存选中内容的功能
        // 由于需要更复杂的DOM操作，暂时使用简化版本
        console.log('功能开发中:', '选中内容保存功能正在开发中');
    } catch (error) {
        console.error('保存选中内容失败:', error);
    }
}

/**
 * 打开设置页面
 */
async function openSettings() {
    const settingsUrl = chrome.runtime.getURL('options.html');
    await chrome.tabs.create({ url: settingsUrl });
}

/**
 * 注意：chrome.action.onClicked 在有default_popup时不会触发
 * 这个函数可以作为备用方案，当popup被禁用时使用
 */
// chrome.action.onClicked.addListener(async (tab) => {
//     try {
//         const settings = await getSettings();
//         const response = await chrome.tabs.sendMessage(tab.id, {
//             action: 'getPageHTML',
//             options: settings
//         });
//         if (!response || !response.success) {
//             throw response.error || new Error('获取页面内容失败');
//         }
//         const filename = sanitizeFilename(response.title) || 'webpage';
//         const fullFilename = `${filename}.html`;
//         await chrome.downloads.download({
//             url: 'data:text/html;charset=utf-8,' + encodeURIComponent(response.html),
//             filename: fullFilename,
//             saveAs: true
//         });
//         showNotification('快速保存成功', `页面已保存为 ${fullFilename}`, 'success');
//     } catch (error) {
//         console.error('快速保存失败:', error);
//         showNotification('快速保存失败', error.message, 'error');
//     }
// });

/**
 * 监听来自其他脚本的消息
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
        case 'getSettings':
            getSettings().then(settings => {
                sendResponse({ success: true, settings });
            }).catch(error => {
                sendResponse({ success: false, error: error.message });
            });
            return true; // 保持消息通道开放

        case 'updateSettings':
            updateSettings(message.settings).then(() => {
                sendResponse({ success: true });
            }).catch(error => {
                sendResponse({ success: false, error: error.message });
            });
            return true;

        case 'showNotification':
            console.log('通知:', message.title, '-', message.message);
            sendResponse({ success: true });
            break;

        case 'downloadFile':
            chrome.downloads.download({
                url: message.url,
                filename: message.filename,
                saveAs: message.saveAs !== false
            }).then(downloadId => {
                sendResponse({ success: true, downloadId });
            }).catch(error => {
                sendResponse({ success: false, error: error.message });
            });
            return true;
    }
});

/**
 * 获取设置
 */
async function getSettings() {
    return new Promise((resolve, reject) => {
        chrome.storage.local.get(['settings'], (result) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
            } else {
                resolve(result.settings || {
                    saveImages: true,
                    saveCSS: true,
                    saveJS: true,
                    autoSave: false,
                    showNotifications: true,
                    askBeforeSave: true,
                    saveLocation: 'default',
                    customPath: '',
                    filenameFormat: 'domain_title_timestamp',
                    customFormat: ''
                });
            }
        });
    });
}

/**
 * 更新设置
 */
async function updateSettings(newSettings) {
    return new Promise((resolve, reject) => {
        chrome.storage.local.get(['settings'], (result) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }

            const currentSettings = result.settings || {};
            const updatedSettings = { ...currentSettings, ...newSettings };

            chrome.storage.local.set({ settings: updatedSettings }, () => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve();
                }
            });
        });
    });
}


/**
 * 确保content script已注入
 */
async function ensureContentScriptInjected(tabId) {
    try {
        // 尝试发送测试消息检查content script是否存在
        await chrome.tabs.sendMessage(tabId, { action: 'ping' });
        console.log('Content script已存在，标签页:', tabId);
    } catch (error) {
        console.log('Content script不存在，开始注入到标签页:', tabId);
        // content script不存在，注入它
        try {
            await chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
            });
            console.log('Content script注入成功');

            // 等待一小段时间让script初始化
            await new Promise(resolve => setTimeout(resolve, 100));

            // 验证注入是否成功
            await chrome.tabs.sendMessage(tabId, { action: 'ping' });
            console.log('Content script验证通过');
        } catch (injectError) {
            console.error('Content script注入失败:', injectError);
            throw new Error(`无法注入内容脚本: ${injectError.message}`);
        }
    }
}

/**
 * 从URL中提取域名
 */
function extractDomain(url) {
    try {
        const urlObj = new URL(url);
        let hostname = urlObj.hostname;

        // 移除 www. 前缀
        if (hostname.startsWith('www.')) {
            hostname = hostname.substring(4);
        }

        return hostname;
    } catch (error) {
        console.error('提取域名失败:', error);
        return 'unknown';
    }
}

/**
 * 清理文件名，移除特殊字符
 */
function cleanFilename(text) {
    if (!text) return '';

    return text
        // 移除所有特殊字符，只保留字母、数字、中文字符和空格
        .replace(/[^\w\u4e00-\u9fa5\s]/g, '')
        // 将空格替换为下划线
        .replace(/\s+/g, '_')
        // 移除多余的下划线
        .replace(/_+/g, '_')
        // 移除开头和结尾的下划线
        .replace(/^_+|_+$/g, '')
        // 限制长度
        .substring(0, 50);
}

/**
 * 生成时间戳
 */
function generateTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

/**
 * 生成自动文件名（带设置支持）
 */
async function generateAutoFilename(url, title, settings = null) {
    // 如果没有传入设置，获取当前设置
    if (!settings) {
        settings = await getSettings();
    }

    const domain = extractDomain(url);
    const cleanTitle = cleanFilename(title);
    const timestamp = generateTimestamp();
    const date = generateDate();
    const time = generateTime();

    let filename;

    // 根据设置选择文件名格式
    switch (settings.filenameFormat || 'domain_title_timestamp') {
        case 'title_timestamp':
            filename = cleanTitle ? `${cleanTitle}_${timestamp}.html` : `${domain}_${timestamp}.html`;
            break;

        case 'domain_timestamp':
            filename = `${domain}_${timestamp}.html`;
            break;

        case 'title_only':
            filename = cleanTitle ? `${cleanTitle}.html` : `${domain}.html`;
            break;

        case 'custom':
            filename = generateCustomFilename(settings.customFormat, {
                domain,
                title: cleanTitle,
                timestamp,
                date,
                time
            });
            break;

        case 'domain_title_timestamp':
        default:
            filename = cleanTitle ? `${domain}_${cleanTitle}_${timestamp}.html` : `${domain}_${timestamp}.html`;
            break;
    }

    // 构建完整的文件路径（包含时间目录结构）
    const rootPath = settings.saveLocation === 'custom' ? settings.customPath : '';
    filename = buildFullFilePath(rootPath, filename);

    return filename;
}

/**
 * 生成自定义文件名
 */
function generateCustomFilename(format, variables) {
    let filename = format;

    // 替换变量
    Object.entries(variables).forEach(([key, value]) => {
        const placeholder = `{${key}}`;
        filename = filename.replace(new RegExp(placeholder, 'g'), value || '');
    });

    // 清理文件名
    filename = sanitizeFilename(filename);

    // 确保有.html扩展名
    if (!filename.toLowerCase().endsWith('.html')) {
        filename += '.html';
    }

    return filename;
}

/**
 * 生成日期字符串
 */
function generateDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
}

/**
 * 生成时间字符串
 */
function generateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${hours}${minutes}${seconds}`;
}

/**
 * 生成时间目录路径
 */
function generateTimeDirectoryPath() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}/${year}-${month}-${day}`;
}

/**
 * 构建完整的文件路径
 */
function buildFullFilePath(rootPath, filename) {
    // 生成时间目录路径
    const timePath = generateTimeDirectoryPath();

    // 清理根路径
    const cleanRootPath = rootPath ? sanitizePath(rootPath) : '';

    // 构建完整路径
    let fullPath = timePath; // 默认使用时间目录作为根

    if (cleanRootPath) {
        // 如果有自定义根路径，将其添加到时间目录前面
        fullPath = `${cleanRootPath}/${timePath}`;
    }

    // 添加文件名
    return `${fullPath}/${filename}`;
}

/**
 * 清理路径
 */
function sanitizePath(path) {
    if (!path) return '';

    return path
        .replace(/[<>:"|?*]/g, '_')
        .replace(/\\/g, '/')
        .replace(/\/+/g, '/')
        .replace(/^\/+|\/+$/g, '')
        .trim();
}

/**
 * 清理文件名
 */
function sanitizeFilename(filename) {
    if (!filename) return '';

    return filename
        .replace(/[\\/:*?"<>|]/g, '_')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 100);
}

/**
 * 监听下载事件
 */
chrome.downloads.onChanged.addListener((downloadDelta) => {
    if (downloadDelta.state && downloadDelta.state.current === 'complete') {
        // 下载完成，可以在这里添加后续处理
        console.log('文件下载完成:', downloadDelta);
    }
});

// Service Worker保活机制
setInterval(() => {
    // 每30秒检查一次Service Worker状态
    chrome.runtime.getContexts?.().then?.(contexts => {
        console.log('Service Worker保活检查:', contexts?.length || 0, 'contexts');
    }).catch(() => {
        // 忽略getContexts错误，某些Chrome版本不支持
    });
}, 30000);

/**
 * 监听标签页更新事件
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // 当页面完全加载后，可以进行一些初始化操作
    if (changeInfo.status === 'complete' && tab.url) {
        // 检查是否启用了自动保存
        getSettings().then(settings => {
            if (settings.autoSave && isURLAllowedForAutoSave(tab.url)) {
                // 自动保存逻辑（需要用户确认）
                console.log('自动保存功能暂未实现');
            }
        }).catch(error => {
            console.error('检查自动保存设置失败:', error);
        });
    }
});

/**
 * 检查URL是否允许自动保存
 */
function isURLAllowedForAutoSave(url) {
    try {
        const urlObj = new URL(url);
        const allowedDomains = ['github.com', 'stackoverflow.com', 'developer.mozilla.org'];
        return allowedDomains.includes(urlObj.hostname);
    } catch (error) {
        return false;
    }
}