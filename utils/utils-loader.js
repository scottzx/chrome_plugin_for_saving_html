/**
 * 工具函数加载器
 * 为不同环境提供统一的工具函数接口
 */

// 由于Chrome扩展的限制，我们需要在全局作用域中定义工具函数
// 这样所有脚本都可以访问这些函数

// 文件名工具函数
window.HtmlSaverUtils = window.HtmlSaverUtils || {};

/**
 * 从URL中提取域名
 */
window.HtmlSaverUtils.extractDomain = function(url) {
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
};

/**
 * 清理文件名，移除特殊字符
 */
window.HtmlSaverUtils.cleanFilename = function(text) {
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
};

/**
 * 清理文件名（更严格的版本）
 */
window.HtmlSaverUtils.sanitizeFilename = function(filename) {
    if (!filename) return '';

    return filename
        .replace(/[\\/:*?"<>|]/g, '_')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 100);
};

/**
 * 清理路径
 */
window.HtmlSaverUtils.sanitizePath = function(path) {
    if (!path) return '';

    return path
        .replace(/[<>:"|?*]/g, '_')
        .replace(/\\/g, '/')
        .replace(/\/+/g, '/')
        .replace(/^\/+|\/+$/g, '')
        .trim();
};

/**
 * 生成时间戳
 */
window.HtmlSaverUtils.generateTimestamp = function() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}${month}${day}_${hours}${minutes}${seconds}`;
};

/**
 * 生成日期字符串
 */
window.HtmlSaverUtils.generateDate = function() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
};

/**
 * 生成时间字符串
 */
window.HtmlSaverUtils.generateTime = function() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${hours}${minutes}${seconds}`;
};

/**
 * 生成时间目录路径
 */
window.HtmlSaverUtils.generateTimeDirectoryPath = function() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}/${year}-${month}-${day}`;
};

/**
 * 构建完整的文件路径
 */
window.HtmlSaverUtils.buildFullFilePath = function(rootPath, filename) {
    // 生成时间目录路径
    const timePath = this.generateTimeDirectoryPath();

    // 清理根路径
    const cleanRootPath = rootPath ? this.sanitizePath(rootPath) : '';

    // 构建完整路径
    let fullPath = timePath; // 默认使用时间目录作为根

    if (cleanRootPath) {
        // 如果有自定义根路径，将其添加到时间目录前面
        fullPath = `${cleanRootPath}/${timePath}`;
    }

    // 添加文件名
    return `${fullPath}/${filename}`;
};

/**
 * 生成自定义文件名
 */
window.HtmlSaverUtils.generateCustomFilename = function(format, variables) {
    let filename = format;

    // 替换变量
    Object.entries(variables).forEach(([key, value]) => {
        const placeholder = `{${key}}`;
        filename = filename.replace(new RegExp(placeholder, 'g'), value || '');
    });

    // 清理文件名
    filename = this.sanitizeFilename(filename);

    // 确保有.html扩展名
    if (!filename.toLowerCase().endsWith('.html')) {
        filename += '.html';
    }

    return filename;
};

/**
 * 生成自动文件名（简化版本，不依赖异步操作）
 */
window.HtmlSaverUtils.generateAutoFilename = async function(url, title, settings = null) {
    // 如果没有传入设置，使用默认设置
    if (!settings) {
        settings = {
            saveLocation: 'default',
            customPath: '',
            filenameFormat: 'domain_title_timestamp',
            customFormat: ''
        };
    }

    const domain = this.extractDomain(url);
    const cleanTitle = this.cleanFilename(title);
    const timestamp = this.generateTimestamp();
    const date = this.generateDate();
    const time = this.generateTime();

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
            filename = this.generateCustomFilename(settings.customFormat, {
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
    filename = this.buildFullFilePath(rootPath, filename);

    return filename;
};

/**
 * 确保content script已注入
 */
window.HtmlSaverUtils.ensureContentScriptInjected = async function(tabId, updateDebugInfo = null) {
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
};

/**
 * 获取设置
 */
window.HtmlSaverUtils.getSettings = async function() {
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
};

/**
 * 更新设置
 */
window.HtmlSaverUtils.updateSettings = async function(newSettings) {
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
};

/**
 * 监控下载状态
 */
window.HtmlSaverUtils.monitorDownload = function(downloadId, timeout = 10000, updateDebugInfo = null) {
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
};

// DOM处理工具函数（仅在content script环境中可用）
if (typeof document !== 'undefined') {
    /**
     * 转换相对路径为绝对路径
     */
    window.HtmlSaverUtils.toAbsoluteURL = function(url) {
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
    };

    /**
     * 处理页面HTML
     */
    window.HtmlSaverUtils.processPageHTML = function(options = {}) {
        const {
            saveImages = true,
            saveCSS = true,
            saveJS = true
        } = options;

        // 克隆文档以避免修改原始DOM
        const docClone = document.cloneNode(true);

        // 处理CSS
        if (saveCSS) {
            this.processCSS(docClone);
        } else {
            this.removeCSS(docClone);
        }

        // 处理JavaScript
        if (saveJS) {
            this.processJavaScript(docClone);
        } else {
            this.removeJavaScript(docClone);
        }

        // 处理图片
        if (saveImages) {
            this.processImages(docClone);
        }

        // 添加元数据
        this.addMetadata(docClone);

        // 处理相对路径为绝对路径
        this.convertRelativePaths(docClone);

        // 返回处理后的HTML
        return '<!DOCTYPE html>\n' + docClone.documentElement.outerHTML;
    };

    /**
     * 处理CSS样式
     */
    window.HtmlSaverUtils.processCSS = function(doc) {
        // 处理内联样式
        const styleElements = doc.querySelectorAll('style');
        styleElements.forEach(style => {
            if (!style.textContent.trim()) {
                style.remove();
            }
        });

        // 处理外部CSS链接
        const linkElements = doc.querySelectorAll('link[rel="stylesheet"]');
        linkElements.forEach(link => {
            const href = link.getAttribute('href');
            if (href && !href.startsWith('data:')) {
                link.setAttribute('href', this.toAbsoluteURL(href));
            }
        });
    };

    /**
     * 移除CSS样式
     */
    window.HtmlSaverUtils.removeCSS = function(doc) {
        const styleElements = doc.querySelectorAll('style');
        const linkElements = doc.querySelectorAll('link[rel="stylesheet"]');

        styleElements.forEach(el => el.remove());
        linkElements.forEach(el => el.remove());
    };

    /**
     * 处理JavaScript
     */
    window.HtmlSaverUtils.processJavaScript = function(doc) {
        const scriptElements = doc.querySelectorAll('script');
        scriptElements.forEach(script => {
            const src = script.getAttribute('src');
            if (src && !src.startsWith('data:')) {
                script.setAttribute('src', this.toAbsoluteURL(src));
            }
        });
    };

    /**
     * 移除JavaScript
     */
    window.HtmlSaverUtils.removeJavaScript = function(doc) {
        const scriptElements = doc.querySelectorAll('script');
        scriptElements.forEach(el => el.remove());
    };

    /**
     * 处理图片
     */
    window.HtmlSaverUtils.processImages = function(doc) {
        const imgElements = doc.querySelectorAll('img');
        imgElements.forEach(img => {
            const src = img.getAttribute('src');
            if (src && !src.startsWith('data:')) {
                img.setAttribute('src', this.toAbsoluteURL(src));
            }

            const srcset = img.getAttribute('srcset');
            if (srcset) {
                const newSrcset = srcset.split(',').map(srcItem => {
                    const [url, descriptor] = srcItem.trim().split(' ');
                    return this.toAbsoluteURL(url.trim()) + (descriptor ? ' ' + descriptor : '');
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
                            return `background-image: url('${this.toAbsoluteURL(url)}')`;
                        }
                        return match;
                    }
                );
                element.setAttribute('style', newStyle);
            }
        });
    };

    /**
     * 添加元数据
     */
    window.HtmlSaverUtils.addMetadata = function(doc) {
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
    };

    /**
     * 转换相对路径为绝对路径
     */
    window.HtmlSaverUtils.convertRelativePaths = function(doc) {
        const elementsWithPaths = doc.querySelectorAll('[href], [src], [action], [data-href]');
        elementsWithPaths.forEach(element => {
            ['href', 'src', 'action', 'data-href'].forEach(attr => {
                const value = element.getAttribute(attr);
                if (value && !value.startsWith('#') && !value.startsWith('data:') && !value.startsWith('http')) {
                    element.setAttribute(attr, this.toAbsoluteURL(value));
                }
            });
        });
    };
}

// Markdown转换工具函数（在content script和popup环境中可用）
if (typeof document !== 'undefined') {
    /**
     * 检查Turndown是否可用
     */
    window.HtmlSaverUtils.isTurndownAvailable = function() {
        return typeof TurndownService !== 'undefined';
    };

    /**
     * 将HTML转换为Markdown
     * @param {string} html - HTML内容
     * @param {Object} options - 转换选项
     * @returns {string} Markdown内容
     */
    window.HtmlSaverUtils.htmlToMarkdown = function(html, options = {}) {
        if (!this.isTurndownAvailable()) {
            throw new Error('Turndown库未加载，无法转换为Markdown格式');
        }

        const turndownOptions = {
            headingStyle: 'atx',          // 使用 # 标题样式
            hr: '---',                    // 分隔线样式
            bulletListMarker: '-',        // 无序列表标记
            codeBlockStyle: 'fenced',    // 代码块使用围栏样式
            fence: '```',                 // 代码块围栏
            emDelimiter: '*',             // 斜体分隔符
            strongDelimiter: '**',        // 粗体分隔符
            linkStyle: 'inlined',         // 链接样式
            linkReferenceStyle: 'full',   // 链接引用样式
            preformattedCode: false,      // 预格式化代码
            ...options
        };

        const turndownService = new TurndownService(turndownOptions);

        // 添加自定义规则
        this.addTurndownRules(turndownService);

        return turndownService.turndown(html);
    };

    /**
     * 添加自定义Turndown规则
     * @param {TurndownService} turndownService - Turndown实例
     */
    window.HtmlSaverUtils.addTurndownRules = function(turndownService) {
        // 保留图片链接
        turndownService.addRule('images', {
            filter: function (node) {
                return node.nodeName === 'IMG';
            },
            replacement: function (content, node) {
                const alt = node.getAttribute('alt') || '';
                const src = node.getAttribute('src') || '';
                const title = node.getAttribute('title') || '';

                if (!src) return alt;

                if (title) {
                    return `![${alt}](${src} "${title}")`;
                } else {
                    return `![${alt}](${src})`;
                }
            }
        });

        // 处理链接
        turndownService.addRule('links', {
            filter: function (node) {
                return node.nodeName === 'A' && node.getAttribute('href');
            },
            replacement: function (content, node) {
                const href = node.getAttribute('href');
                const title = node.getAttribute('title') || '';

                if (!href) return content;

                if (title) {
                    return `[${content}](${href} "${title}")`;
                } else {
                    return `[${content}](${href})`;
                }
            }
        });

        // 处理代码块
        turndownService.addRule('code', {
            filter: function (node) {
                return node.nodeName === 'CODE' && node.parentNode.nodeName !== 'PRE';
            },
            replacement: function (content) {
                return '`' + content + '`';
            }
        });

        // 处理表格
        turndownService.addRule('table', {
            filter: function (node) {
                return node.nodeName === 'TABLE';
            },
            replacement: function (content, node) {
                // 确保表格内容不为空
                if (!content.trim()) return '';
                return '\n\n' + content + '\n';
            }
        });
    };

    /**
     * 处理页面内容并转换为指定格式
     * @param {Object} options - 处理选项
     * @returns {string} 处理后的内容
     */
    window.HtmlSaverUtils.processPageContent = function(options = {}) {
        const {
            format = 'html',         // 'html' 或 'markdown'
            saveImages = true,
            saveCSS = true,
            saveJS = true
        } = options;

        if (format === 'markdown') {
            return this.processPageToMarkdown(options);
        } else {
            return this.processPageHTML(options);
        }
    };

    /**
     * 处理页面为Markdown格式
     * @param {Object} options - 处理选项
     * @returns {string} Markdown内容
     */
    window.HtmlSaverUtils.processPageToMarkdown = function(options = {}) {
        const {
            saveImages = true,
            saveCSS = true,
            saveJS = true
        } = options;

        // 克隆文档以避免修改原始DOM
        const docClone = document.cloneNode(true);

        // 预处理文档
        this.preprocessDocumentForMarkdown(docClone, { saveImages, saveCSS, saveJS });

        // 获取主要内容区域
        const mainContent = this.extractMainContent(docClone);

        // 转换为Markdown
        const markdown = this.htmlToMarkdown(mainContent);

        // 添加Markdown元数据头部
        const markdownWithMetadata = this.addMarkdownMetadata(markdown);

        return markdownWithMetadata;
    };

    /**
     * 预处理文档以便更好地转换为Markdown
     * @param {Document} doc - 文档对象
     * @param {Object} options - 处理选项
     */
    window.HtmlSaverUtils.preprocessDocumentForMarkdown = function(doc, options) {
        const { saveImages, saveCSS, saveJS } = options;

        // 移除不需要的元素
        const elementsToRemove = [
            'script', 'style', 'noscript', 'iframe', 'embed', 'object',
            'nav', 'footer', 'aside', '.sidebar', '.navigation', '.menu'
        ];

        elementsToRemove.forEach(selector => {
            const elements = doc.querySelectorAll(selector);
            elements.forEach(el => el.remove());
        });

        // 处理图片
        if (saveImages) {
            const images = doc.querySelectorAll('img');
            images.forEach(img => {
                const src = img.getAttribute('src');
                if (src && !src.startsWith('data:')) {
                    img.setAttribute('src', this.toAbsoluteURL(src));
                }
            });
        } else {
            const images = doc.querySelectorAll('img');
            images.forEach(img => {
                const alt = img.getAttribute('alt') || '[图片]';
                img.replaceWith(doc.createTextNode(` ${alt} `));
            });
        }

        // 添加缺失的alt属性
        const imagesWithoutAlt = doc.querySelectorAll('img:not([alt])');
        imagesWithoutAlt.forEach(img => {
            const src = img.getAttribute('src') || '';
            img.setAttribute('alt', `图片: ${src.split('/').pop()}`);
        });
    };

    /**
     * 提取主要内容
     * @param {Document} doc - 文档对象
     * @returns {string} 主要内容的HTML
     */
    window.HtmlSaverUtils.extractMainContent = function(doc) {
        // 尝试找到主要内容区域
        const contentSelectors = [
            'main', 'article', '[role="main"]', '.content', '.main-content',
            '.post-content', '.entry-content', '.article-body', '#content'
        ];

        let mainElement = null;
        for (const selector of contentSelectors) {
            const element = doc.querySelector(selector);
            if (element && element.textContent.trim().length > 500) {
                mainElement = element;
                break;
            }
        }

        // 如果没找到主要内容区域，使用body
        if (!mainElement) {
            mainElement = doc.querySelector('body') || doc.body;
        }

        return mainElement ? mainElement.innerHTML : '';
    };

    /**
     * 为Markdown添加元数据头部
     * @param {string} markdown - Markdown内容
     * @returns {string} 带元数据的Markdown
     */
    window.HtmlSaverUtils.addMarkdownMetadata = function(markdown) {
        const metadata = [
            '---',
            `title: ${document.title}`,
            `url: ${window.location.href}`,
            `saved: ${new Date().toISOString()}`,
            `saver: HTML页面保存器`,
            '---',
            ''
        ];

        return metadata.join('\n') + markdown;
    };

    /**
     * 生成Markdown文件名
     * @param {string} url - 页面URL
     * @param {string} title - 页面标题
     * @param {Object} settings - 设置对象
     * @returns {Promise<string>} Markdown文件名
     */
    window.HtmlSaverUtils.generateMarkdownFilename = async function(url, title, settings = null) {
        // 如果没有传入设置，获取当前设置
        if (!settings) {
            settings = await this.getSettings();
        }

        const domain = this.extractDomain(url);
        const cleanTitle = this.cleanFilename(title);
        const timestamp = this.generateTimestamp();

        let filename;

        // 根据设置选择文件名格式
        switch (settings.filenameFormat || 'domain_title_timestamp') {
            case 'title_timestamp':
                filename = cleanTitle ? `${cleanTitle}_${timestamp}.md` : `${domain}_${timestamp}.md`;
                break;

            case 'domain_timestamp':
                filename = `${domain}_${timestamp}.md`;
                break;

            case 'title_only':
                filename = cleanTitle ? `${cleanTitle}.md` : `${domain}.md`;
                break;

            case 'custom':
                filename = this.generateCustomFilename(settings.customFormat, {
                    domain,
                    title: cleanTitle,
                    timestamp,
                    date: this.generateDate(),
                    time: this.generateTime()
                }).replace(/\.html$/, '.md');
                break;

            case 'domain_title_timestamp':
            default:
                filename = cleanTitle ? `${domain}_${cleanTitle}_${timestamp}.md` : `${domain}_${timestamp}.md`;
                break;
        }

        // 构建完整的文件路径（包含时间目录结构）
        const rootPath = settings.saveLocation === 'custom' ? settings.customPath : '';
        filename = this.buildFullFilePath(rootPath, filename);

        return filename;
    };
}

console.log('HTML Saver Utils loaded (with Markdown support)');