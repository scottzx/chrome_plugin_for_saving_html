/**
 * 常量定义
 * 包含默认设置、错误消息等常量
 */

/**
 * 默认设置
 */
const DEFAULT_SETTINGS = {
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

/**
 * 错误消息常量
 */
const ERROR_MESSAGES = {
    PERMISSION_DENIED: '权限不足，请检查插件权限设置',
    CONTENT_SCRIPT_FAILED: '无法注入内容脚本，请刷新页面后重试',
    DOWNLOAD_FAILED: '下载失败，请检查网络连接',
    FILE_TOO_LARGE: '文件过大，无法保存',
    PAGE_NOT_SUPPORTED: '不支持的页面类型',
    NETWORK_ERROR: '网络连接错误',
    UNKNOWN_ERROR: '未知错误'
};

/**
 * 状态消息常量
 */
const STATUS_MESSAGES = {
    SAVING: '正在保存...',
    LOADING: '正在加载...',
    PROCESSING: '正在处理...',
    PERMISSION_CHECK: '正在检查权限...',
    DOWNLOADING: '正在下载...',
    SUCCESS: '操作成功',
    FAILED: '操作失败'
};

/**
 * 文件大小限制
 */
const FILE_SIZE_LIMITS = {
    MAX_HTML_SIZE: 50 * 1024 * 1024, // 50MB
    MAX_FILENAME_LENGTH: 100,
    MAX_PATH_LENGTH: 255
};

/**
 * 超时设置（毫秒）
 */
const TIMEOUTS = {
    CONTENT_SCRIPT_INJECTION: 5000,
    DOWNLOAD_MONITOR: 10000,
    PERMISSION_CHECK: 3000,
    PAGE_PROCESSING: 30000
};

/**
 * 支持的文件名格式
 */
const FILENAME_FORMATS = {
    DOMAIN_TITLE_TIMESTAMP: 'domain_title_timestamp',
    TITLE_TIMESTAMP: 'title_timestamp',
    DOMAIN_TIMESTAMP: 'domain_timestamp',
    TITLE_ONLY: 'title_only',
    CUSTOM: 'custom'
};

/**
 * 支持的保存位置类型
 */
const SAVE_LOCATIONS = {
    DEFAULT: 'default',
    CUSTOM: 'custom'
};

/**
 * Chrome扩展权限
 */
const PERMISSIONS = {
    DOWNLOADS: 'downloads',
    ACTIVE_TAB: 'activeTab',
    SCRIPTING: 'scripting',
    NOTIFICATIONS: 'notifications',
    CONTEXT_MENUS: 'contextMenus'
};

/**
 * 下载状态
 */
const DOWNLOAD_STATES = {
    IN_PROGRESS: 'in_progress',
    COMPLETE: 'complete',
    INTERRUPTED: 'interrupted',
    CANCELLED: 'cancelled'
};

/**
 * 调试日志级别
 */
const LOG_LEVELS = {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug'
};

/**
 * 自定义文件名格式变量
 */
const CUSTOM_FILENAME_VARIABLES = {
    DOMAIN: '{domain}',
    TITLE: '{title}',
    TIMESTAMP: '{timestamp}',
    DATE: '{date}',
    TIME: '{time}'
};

/**
 * URL模式
 */
const URL_PATTERNS = {
    HTTP_ALL: 'http://*/*',
    HTTPS_ALL: 'https://*/*',
    FILE_ALL: 'file://*/*',
    CHROME_INTERNAL: 'chrome://*/*'
};

/**
 * 菜单上下文
 */
const MENU_CONTEXTS = {
    PAGE: 'page',
    FRAME: 'frame',
    SELECTION: 'selection',
    LINK: 'link',
    IMAGE: 'image'
};

// 导出常量（用于模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DEFAULT_SETTINGS,
        ERROR_MESSAGES,
        STATUS_MESSAGES,
        FILE_SIZE_LIMITS,
        TIMEOUTS,
        FILENAME_FORMATS,
        SAVE_LOCATIONS,
        PERMISSIONS,
        DOWNLOAD_STATES,
        LOG_LEVELS,
        CUSTOM_FILENAME_VARIABLES,
        URL_PATTERNS,
        MENU_CONTEXTS
    };
}