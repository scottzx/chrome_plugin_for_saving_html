/**
 * 简化后台脚本 - Service Worker
 * 只处理必要的消息和基本功能
 */

console.log('🚀 HTML保存器后台脚本已启动（简化版）');

// ===== 常量定义 =====
const STORAGE_KEYS = {
    SETTINGS: 'html_saver_settings'
};

const MESSAGE_TYPES = {
    PING: 'ping',
    GET_VERSION: 'get_version',
    GET_SETTINGS: 'get_settings'
};

// ===== 消息处理器 =====

/**
 * 消息路由处理器
 */
const messageHandlers = {
    [MESSAGE_TYPES.PING]: handlePing,
    [MESSAGE_TYPES.GET_VERSION]: handleGetVersion,
    [MESSAGE_TYPES.GET_SETTINGS]: handleGetSettings
};

/**
 * 主消息监听器
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const { type, data } = message;

    console.log(`📨 收到消息: ${type}`, data);

    // 验证消息格式
    if (!type || typeof type !== 'string') {
        console.error('❌ 无效的消息类型');
        sendResponse({ success: false, error: 'Invalid message type' });
        return false;
    }

    // 查找处理器
    const handler = messageHandlers[type];
    if (!handler) {
        console.error(`❌ 未知消息类型: ${type}`);
        sendResponse({ success: false, error: `Unknown message type: ${type}` });
        return false;
    }

    try {
        // 同步处理消息
        const result = handler(data, sender);
        sendResponse(result);
        return false;
    } catch (error) {
        console.error('Message handler error:', error);
        sendResponse({ success: false, error: error.message });
        return false;
    }
});

// ===== 消息处理函数 =====

/**
 * 处理ping消息
 */
function handlePing(data, sender) {
    return { success: true, status: 'ready', timestamp: Date.now() };
}

/**
 * 获取版本信息
 */
function handleGetVersion(data, sender) {
    return {
        success: true,
        version: chrome.runtime.getManifest().version,
        name: chrome.runtime.getManifest().name
    };
}

/**
 * 获取用户设置
 */
async function handleGetSettings(data, sender) {
    try {
        const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
        const savedSettings = result[STORAGE_KEYS.SETTINGS] || {};

        // 合并默认设置
        const defaultSettings = {
            saveImages: true,
            saveCSS: false,
            saveJS: false,
            fileFormat: 'html',
            autoFilename: true,
            defaultFormat: 'html'
        };

        const settings = { ...defaultSettings, ...savedSettings };
        return { success: true, settings };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ===== 扩展事件处理 =====

/**
 * 扩展安装事件
 */
chrome.runtime.onInstalled.addListener(async (details) => {
    try {
        console.log('Extension installed/updated:', details.reason);

        if (details.reason === 'install') {
            // 设置默认配置
            const defaultSettings = {
                saveImages: true,
                saveCSS: false,
                saveJS: false,
                fileFormat: 'html',
                autoFilename: true,
                defaultFormat: 'html',
                enableHistory: true,
                enableStats: true
            };

            await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: defaultSettings });
            console.log('Extension installed successfully');
        }
    } catch (error) {
        console.error('Extension installation error:', error);
    }
});

/**
 * 扩展启动事件
 */
chrome.runtime.onStartup.addListener(async () => {
    try {
        console.log('Extension startup (simplified)');
    } catch (error) {
        console.error('Extension startup error:', error);
    }
});

// ===== 工具函数 =====

/**
 * 生成唯一ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

console.log('✅ HTML保存器简化后台脚本加载完成');