/**
 * 内容脚本 - 获取和处理页面HTML内容
 */

// 导入DOM工具函数
// 注意：在content script中，utils-loader.js已经通过manifest.json加载

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // 响应ping消息
    if (message.action === 'ping') {
        sendResponse({ status: 'ready' });
        return true;
    }

    if (message.action === 'getPageHTML') {
        try {
            // 使用工具函数处理页面HTML
            const html = processPageHTMLWithUtils(message.options);
            sendResponse({
                success: true,
                html: html,
                title: document.title,
                url: window.location.href
            });
        } catch (error) {
            console.error('处理页面HTML失败:', error);
            sendResponse({
                success: false,
                error: error.message
            });
        }
    }
    return true; // 保持消息通道开放
});

/**
 * 使用工具函数处理页面HTML
 * @param {Object} options - 处理选项
 * @returns {string} 处理后的HTML
 */
function processPageHTMLWithUtils(options = {}) {
    // 如果工具函数可用，使用工具函数
    if (window.HtmlSaverUtils && window.HtmlSaverUtils.processPageHTML) {
        return window.HtmlSaverUtils.processPageHTML(options);
    }

    // 否则回退到原始实现
    return processPageHTML(options);
}

/**
 * 处理页面HTML（原始实现，作为备用）
 * @param {Object} options - 处理选项
 * @returns {string} 处理后的HTML
 */
function processPageHTML(options = {}) {
    const {
        saveImages = true,
        saveCSS = true,
        saveJS = true
    } = options;

    // 克隆文档以避免修改原始DOM
    const docClone = document.cloneNode(true);

    // 处理CSS
    if (saveCSS) {
        processCSS(docClone);
    } else {
        removeCSS(docClone);
    }

    // 处理JavaScript
    if (saveJS) {
        processJavaScript(docClone);
    } else {
        removeJavaScript(docClone);
    }

    // 处理图片
    if (saveImages) {
        processImages(docClone);
    }

    // 添加元数据
    addMetadata(docClone);

    // 处理相对路径为绝对路径
    convertRelativePaths(docClone);

    // 返回处理后的HTML
    return '<!DOCTYPE html>\n' + docClone.documentElement.outerHTML;
}

/**
 * 处理CSS样式
 */
function processCSS(doc) {
    // 处理内联样式
    const styleElements = doc.querySelectorAll('style');
    styleElements.forEach(style => {
        // 保持内联样式不变，但确保其完整性
        if (!style.textContent.trim()) {
            style.remove();
        }
    });

    // 处理外部CSS链接
    const linkElements = doc.querySelectorAll('link[rel="stylesheet"]');
    linkElements.forEach(link => {
        const href = link.getAttribute('href');
        if (href && !href.startsWith('data:')) {
            // 转换为绝对路径
            link.setAttribute('href', toAbsoluteURL(href));
        }
    });
}

/**
 * 移除CSS样式
 */
function removeCSS(doc) {
    const styleElements = doc.querySelectorAll('style');
    const linkElements = doc.querySelectorAll('link[rel="stylesheet"]');

    styleElements.forEach(el => el.remove());
    linkElements.forEach(el => el.remove());
}

/**
 * 处理JavaScript
 */
function processJavaScript(doc) {
    // 处理内联脚本
    const scriptElements = doc.querySelectorAll('script');
    scriptElements.forEach(script => {
        const src = script.getAttribute('src');
        if (src && !src.startsWith('data:')) {
            // 转换为绝对路径
            script.setAttribute('src', toAbsoluteURL(src));
        }
    });
}

/**
 * 移除JavaScript
 */
function removeJavaScript(doc) {
    const scriptElements = doc.querySelectorAll('script');
    scriptElements.forEach(el => el.remove());
}

/**
 * 处理图片
 */
function processImages(doc) {
    const imgElements = doc.querySelectorAll('img');
    imgElements.forEach(img => {
        const src = img.getAttribute('src');
        if (src && !src.startsWith('data:')) {
            // 转换为绝对路径
            img.setAttribute('src', toAbsoluteURL(src));
        }

        // 处理srcset属性
        const srcset = img.getAttribute('srcset');
        if (srcset) {
            const newSrcset = srcset.split(',').map(srcItem => {
                const [url, descriptor] = srcItem.trim().split(' ');
                return toAbsoluteURL(url.trim()) + (descriptor ? ' ' + descriptor : '');
            }).join(', ');
            img.setAttribute('srcset', newSrcset);
        }
    });

    // 处理背景图片
    const elementsWithBgImages = doc.querySelectorAll('*');
    elementsWithBgImages.forEach(element => {
        const style = element.getAttribute('style');
        if (style && style.includes('background-image')) {
            const newStyle = style.replace(
                /background-image:\s*url\(['"]?([^'")]+)['"]?\)/g,
                (match, url) => {
                    if (!url.startsWith('data:')) {
                        return `background-image: url('${toAbsoluteURL(url)}')`;
                    }
                    return match;
                }
            );
            element.setAttribute('style', newStyle);
        }
    });
}

/**
 * 添加元数据
 */
function addMetadata(doc) {
    const head = doc.head || doc.querySelector('head');

    // 添加保存信息
    const saveMeta = doc.createElement('meta');
    saveMeta.name = 'saved-by';
    saveMeta.content = 'HTML页面保存器';
    head.appendChild(saveMeta);

    // 添加保存时间
    const saveTimeMeta = doc.createElement('meta');
    saveTimeMeta.name = 'saved-time';
    saveTimeMeta.content = new Date().toISOString();
    head.appendChild(saveTimeMeta);

    // 添加原始URL
    const originalUrlMeta = doc.createElement('meta');
    originalUrlMeta.name = 'original-url';
    originalUrlMeta.content = window.location.href;
    head.appendChild(originalUrlMeta);

    // 添加保存信息注释
    const saveComment = doc.createComment(
        `\n此页面由HTML页面保存器保存\n保存时间: ${new Date().toLocaleString()}\n原始地址: ${window.location.href}\n`
    );
    if (head.firstChild) {
        head.insertBefore(saveComment, head.firstChild);
    } else {
        head.appendChild(saveComment);
    }
}

/**
 * 转换相对路径为绝对路径
 */
function convertRelativePaths(doc) {
    // 处理所有可能包含相对路径的属性
    const elementsWithPaths = doc.querySelectorAll('[href], [src], [action], [data-href]');
    elementsWithPaths.forEach(element => {
        ['href', 'src', 'action', 'data-href'].forEach(attr => {
            const value = element.getAttribute(attr);
            if (value && !value.startsWith('#') && !value.startsWith('data:') && !value.startsWith('http')) {
                element.setAttribute(attr, toAbsoluteURL(value));
            }
        });
    });
}

/**
 * 转换为绝对URL
 * @param {string} url - 相对或绝对URL
 * @returns {string} 绝对URL
 */
function toAbsoluteURL(url) {
    try {
        // 如果已经是绝对URL，直接返回
        if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
            return url;
        }

        // 处理协议相对URL
        if (url.startsWith('//')) {
            return window.location.protocol + url;
        }

        // 处理根相对URL
        if (url.startsWith('/')) {
            return window.location.origin + url;
        }

        // 处理相对路径
        const base = new URL(window.location.href);
        return new URL(url, base).href;
    } catch (error) {
        console.warn('URL转换失败:', url, error);
        return url;
    }
}

/**
 * 获取页面完整信息
 */
function getPageInfo() {
    return {
        title: document.title,
        url: window.location.href,
        domain: window.location.hostname,
        timestamp: new Date().toISOString(),
        description: getMetaDescription(),
        keywords: getMetaKeywords()
    };
}

/**
 * 获取页面描述
 */
function getMetaDescription() {
    const metaDesc = document.querySelector('meta[name="description"]');
    return metaDesc ? metaDesc.getAttribute('content') : '';
}

/**
 * 获取页面关键词
 */
function getMetaKeywords() {
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    return metaKeywords ? metaKeywords.getAttribute('content') : '';
}