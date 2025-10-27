/**
 * 后台脚本 - Service Worker
 * 处理插件的后台任务和事件监听
 */

// 插件安装时的事件
chrome.runtime.onInstalled.addListener((details) => {
    console.log('HTML页面保存器已安装:', details);

    // 设置默认配置
    chrome.storage.local.get(['settings'], (result) => {
        if (!result.settings) {
            const defaultSettings = {
                saveImages: true,
                saveCSS: true,
                saveJS: true,
                autoSave: false,
                showNotifications: true,
                defaultFilename: 'title'
            };

            chrome.storage.local.set({ settings: defaultSettings }, () => {
                console.log('默认设置已保存');
            });
        }
    });

    // 创建右键菜单
    createContextMenus();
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
    try {
        // 确保content script已注入
        await ensureContentScriptInjected(tab.id);

        // 发送消息到内容脚本
        const response = await chrome.tabs.sendMessage(tab.id, {
            action: 'getPageHTML',
            options: await getSettings()
        });

        if (!response || !response.success) {
            throw response.error || new Error('获取页面内容失败');
        }

        // 生成文件名
        const filename = sanitizeFilename(response.title) || 'webpage';
        const fullFilename = `${filename}.html`;

        // 下载文件
        await chrome.downloads.download({
            url: 'data:text/html;charset=utf-8,' + encodeURIComponent(response.html),
            filename: fullFilename,
            saveAs: true
        });

        console.log('保存成功:', `页面 "${response.title}" 已保存`);
    } catch (error) {
        console.error('保存页面失败:', error);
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
                    defaultFilename: 'title'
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
    } catch (error) {
        // content script不存在，注入它
        await chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        });

        // 等待一小段时间让script初始化
        await new Promise(resolve => setTimeout(resolve, 100));
    }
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