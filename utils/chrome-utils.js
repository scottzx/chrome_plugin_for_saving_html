/**
 * Chrome扩展工具函数
 * 处理Chrome扩展API的常用操作
 */

/**
 * 确保content script已注入
 * @param {number} tabId - 标签页ID
 * @param {Function} updateDebugInfo - 调试信息更新函数（可选）
 * @returns {Promise<void>}
 */
async function ensureContentScriptInjected(tabId, updateDebugInfo = null) {
    try {
        // 尝试发送测试消息检查content script是否存在
        if (updateDebugInfo) {
            updateDebugInfo('检查脚本', '发送ping消息检查content script');
        }
        await chrome.tabs.sendMessage(tabId, { action: 'ping' });

        if (updateDebugInfo) {
            updateDebugInfo('脚本已存在', 'Content script已经注入');
        }
    } catch (error) {
        // content script不存在，注入它
        if (updateDebugInfo) {
            updateDebugInfo('注入脚本', `Content script不存在，正在注入到标签页 ${tabId}`);
        }

        try {
            await chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
            });

            if (updateDebugInfo) {
                updateDebugInfo('注入成功', 'Content script注入成功');
            }

            // 等待一小段时间让script初始化
            await new Promise(resolve => setTimeout(resolve, 100));

            // 再次验证注入是否成功
            await chrome.tabs.sendMessage(tabId, { action: 'ping' });

            if (updateDebugInfo) {
                updateDebugInfo('验证成功', 'Content script验证通过');
            }
        } catch (injectError) {
            if (updateDebugInfo) {
                updateDebugInfo('注入失败', `Content script注入失败: ${injectError.message}`);
            }
            throw new Error(`无法注入内容脚本: ${injectError.message}。可能是因为页面权限不足。`);
        }
    }
}

/**
 * 获取设置
 * @returns {Promise<Object>} 设置对象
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
 * @param {Object} newSettings - 新的设置
 * @returns {Promise<void>}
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
 * 检查特定权限
 * @param {string} permission - 权限名称
 * @returns {Promise<boolean>} 是否有权限
 */
async function checkPermission(permission) {
    try {
        const hasPermission = await chrome.permissions.contains({
            permissions: [permission]
        });
        return hasPermission;
    } catch (error) {
        console.error('权限查询错误:', error);
        return false;
    }
}

/**
 * 显示通知（如果支持）
 * @param {string} title - 通知标题
 * @param {string} message - 通知消息
 * @param {string} type - 通知类型 ('info', 'success', 'warning', 'error')
 */
function showNotification(title, message, type = 'info') {
    // 在popup中直接console.log，在background中可以使用chrome.notifications
    console.log(`通知 [${type}]: ${title} - ${message}`);

    // 如果在background环境中且支持notifications API
    if (typeof chrome !== 'undefined' && chrome.notifications) {
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: title,
            message: message
        });
    }
}

/**
 * 获取当前活跃标签页
 * @returns {Promise<chrome.tabs.Tab>} 当前活跃标签页
 */
async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
}

/**
 * 创建右键菜单
 * @param {Array} menuItems - 菜单项数组
 */
function createContextMenus(menuItems) {
    // 移除已存在的菜单
    chrome.contextMenus.removeAll(() => {
        menuItems.forEach(item => {
            chrome.contextMenus.create(item);
        });
    });
}

/**
 * 监控下载状态
 * @param {number} downloadId - 下载ID
 * @param {number} timeout - 超时时间（毫秒）
 * @param {Function} updateDebugInfo - 调试信息更新函数（可选）
 * @returns {Promise<boolean>} 下载是否成功
 */
function monitorDownload(downloadId, timeout = 10000, updateDebugInfo = null) {
    return new Promise((resolve) => {
        let completed = false;
        const startTime = Date.now();

        const checkStatus = () => {
            if (completed) return;

            chrome.downloads.search({ id: downloadId }, (results) => {
                if (chrome.runtime.lastError) {
                    if (updateDebugInfo) {
                        updateDebugInfo('查询错误', chrome.runtime.lastError.message);
                    }
                    completed = true;
                    resolve(false);
                    return;
                }

                if (results && results.length > 0) {
                    const download = results[0];
                    const downloadMethod = download.byExtensionId ? '直接下载' : '用户下载';

                    if (updateDebugInfo) {
                        updateDebugInfo('下载状态', `${downloadMethod} - 状态: ${download.state}, 大小: ${download.fileSize || 0} 字节`);
                    }

                    if (download.state === 'complete') {
                        if (updateDebugInfo) {
                            updateDebugInfo('✅ 下载完成', `${downloadMethod} - 文件路径: ${download.filename || '未知'}`);
                        }
                        completed = true;
                        resolve(true);
                        return;
                    } else if (download.state === 'interrupted') {
                        if (updateDebugInfo) {
                            updateDebugInfo('❌ 下载中断', `${downloadMethod} - 错误: ${download.error || '未知错误'}`);
                        }
                        completed = true;
                        resolve(false);
                        return;
                    }
                }

                // 检查超时
                if (Date.now() - startTime > timeout) {
                    if (updateDebugInfo) {
                        updateDebugInfo('⏰ 下载超时', `超过 ${timeout/1000} 秒未完成`);
                        updateDebugInfo('建议', '可能的原因：文件过大、网络问题或Chrome设置');
                    }
                    completed = true;
                    resolve(false);
                    return;
                }

                // 继续检查
                setTimeout(checkStatus, 1000);
            });
        };

        // 开始检查
        setTimeout(checkStatus, 500);
    });
}

/**
 * 执行下载操作
 * @param {string} filename - 文件名
 * @param {string} content - 文件内容
 * @param {boolean} showSaveAs - 是否显示保存对话框
 * @returns {Promise<number>} 下载ID
 */
async function performDownload(filename, content, showSaveAs = false) {
    const dataUrl = 'data:text/html;charset=utf-8,' + encodeURIComponent(content);

    return await chrome.downloads.download({
        url: dataUrl,
        filename: filename,
        saveAs: showSaveAs
    });
}

// 导出函数（用于模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ensureContentScriptInjected,
        getSettings,
        updateSettings,
        checkPermission,
        showNotification,
        getCurrentTab,
        createContextMenus,
        monitorDownload,
        performDownload
    };
}