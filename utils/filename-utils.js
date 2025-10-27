/**
 * 文件名处理工具函数
 * 处理文件名的生成、清理和格式化
 */

/**
 * 从URL中提取域名
 * @param {string} url - URL地址
 * @returns {string} 域名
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
 * @param {string} text - 要清理的文本
 * @returns {string} 清理后的文件名
 */
function cleanFilename(text) {
    if (!text) return '';

    return text
        // 移除所有特殊字符，只保留字母、数字、中文字符、空格和连字符
        .replace(/[^\w\u4e00-\u9fa5\s\-]/g, '')
        // 将连续空格替换为单个下划线
        .replace(/\s+/g, '_')
        // 移除多余的下划线
        .replace(/_+/g, '_')
        // 移除开头和结尾的下划线
        .replace(/^_+|_+$/g, '')
        // 限制长度
        .substring(0, 100);
}

/**
 * 清理文件名，移除特殊字符（更严格的版本）
 * @param {string} filename - 文件名
 * @returns {string} 清理后的文件名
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
 * 清理路径
 * @param {string} path - 路径
 * @returns {string} 清理后的路径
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
 * 生成时间戳
 * @returns {string} 时间戳字符串 (YYYYMMDD_HHMMSS)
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
 * 生成日期字符串
 * @returns {string} 日期字符串 (YYYYMMDD)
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
 * @returns {string} 时间字符串 (HHMMSS)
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
 * @returns {string} 时间目录路径 (YYYY-MM/YYYY-MM-DD)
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
 * @param {string} rootPath - 根路径
 * @param {string} filename - 文件名
 * @returns {string} 完整的文件路径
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
 * 生成自定义文件名
 * @param {string} format - 格式字符串
 * @param {Object} variables - 变量对象
 * @returns {string} 生成的文件名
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
 * 生成自动文件名（带设置支持）
 * @param {string} url - 页面URL
 * @param {string} title - 页面标题
 * @param {Object} settings - 设置对象
 * @returns {Promise<string>} 生成的文件名
 */
async function generateAutoFilename(url, title, settings = null) {
    // 如果没有传入设置，使用默认设置
    if (!settings) {
        settings = {
            saveLocation: 'default',
            customPath: '',
            filenameFormat: 'domain_title_timestamp',
            customFormat: ''
        };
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

    // 限制文件名总长度（仅文件名部分，不包括路径）
    const maxLength = 60;
    const pathParts = filename.split('/');
    const filePart = pathParts[pathParts.length - 1];

    if (filePart.length > maxLength) {
        // 截断文件名但保留扩展名
        const extension = '.html';
        const nameWithoutExt = filePart.slice(0, -extension.length);
        const truncatedName = nameWithoutExt.substring(0, maxLength - extension.length);
        pathParts[pathParts.length - 1] = truncatedName + extension;
        filename = pathParts.join('/');
    }

    return filename;
}

// 导出函数（用于模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        extractDomain,
        cleanFilename,
        sanitizeFilename,
        sanitizePath,
        generateTimestamp,
        generateDate,
        generateTime,
        generateTimeDirectoryPath,
        buildFullFilePath,
        generateCustomFilename,
        generateAutoFilename
    };
}