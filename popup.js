document.addEventListener('DOMContentLoaded', function() {
    const saveButton = document.getElementById('saveButton');
    const pageTitleElement = document.getElementById('pageTitle');
    const pageUrlElement = document.getElementById('pageUrl');
    const filenamePreviewElement = document.getElementById('filenamePreview');
    const statusSection = document.getElementById('statusSection');
    const statusMessage = document.getElementById('statusMessage');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const debugInfoElement = document.getElementById('debugInfo');
    const toggleDebugButton = document.getElementById('toggleDebug');

    // 获取当前页面信息
    getCurrentPageInfo();

    // 保存按钮点击事件
    saveButton.addEventListener('click', saveCurrentPage);

    // 调试模式切换
    toggleDebugButton.addEventListener('click', toggleDebugMode);

    // 快捷键支持
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveCurrentPage();
        }
    });

    /**
     * 获取当前页面信息
     */
    async function getCurrentPageInfo() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab) {
                pageTitleElement.textContent = tab.title || '未知页面';
                pageUrlElement.textContent = new URL(tab.url).hostname;

                // 显示预览文件名
                const previewFilename = generateAutoFilename(tab.url, tab.title);
                if (filenamePreviewElement) {
                    filenamePreviewElement.textContent = previewFilename;
                }
            }
        } catch (error) {
            console.error('获取页面信息失败:', error);
            pageTitleElement.textContent = '无法获取页面信息';
            pageUrlElement.textContent = '---';
            if (filenamePreviewElement) {
                filenamePreviewElement.textContent = '无法生成文件名';
            }
        }
    }

    /**
     * 保存当前页面
     */
    async function saveCurrentPage() {
        // 自动生成文件名，无需用户输入

        try {
            saveButton.disabled = true;
            saveButton.innerHTML = '<span class="button-icon">⏳</span> 保存中...';
            showStatus('正在获取页面内容...', 'loading');
            showProgress(0);

            // 获取当前标签页
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab) {
                throw new Error('无法获取当前标签页');
            }

            showProgress(20);

            // 确保content script已注入
            await ensureContentScriptInjected(tab.id);

            // 向内容脚本发送消息获取HTML
            let response;
            try {
                response = await chrome.tabs.sendMessage(tab.id, {
                    action: 'getPageHTML',
                    options: {
                        saveImages: document.getElementById('saveImages').checked,
                        saveCSS: document.getElementById('saveCSS').checked,
                        saveJS: document.getElementById('saveJS').checked
                    }
                });
            } catch (messageError) {
                throw new Error('无法与页面通信，请刷新页面后重试');
            }

            showProgress(60);

            if (!response) {
                throw new Error('页面未响应，请刷新页面后重试');
            }

            if (!response.success) {
                throw response.error || new Error('获取页面内容失败');
            }

            // 生成自动文件名
            const filename = generateAutoFilename(tab.url, response.title);

            // 下载文件
            await chrome.downloads.download({
                url: 'data:text/html;charset=utf-8,' + encodeURIComponent(response.html),
                filename: filename,
                saveAs: true
            });

            showProgress(100);
            showStatus('页面保存成功！', 'success');

        } catch (error) {
            console.error('保存页面失败:', error);
            showStatus('保存失败: ' + error.message, 'error');
        } finally {
            saveButton.disabled = false;
            saveButton.innerHTML = '<span class="button-icon">💾</span> 保存页面';

            // 3秒后隐藏状态
            setTimeout(() => {
                hideStatus();
            }, 3000);
        }
    }

    /**
     * 显示状态信息
     */
    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = 'status-message ' + type;
        statusSection.style.display = 'block';

        if (type === 'loading') {
            progressBar.style.display = 'block';
        } else {
            progressBar.style.display = 'none';
        }
    }

    /**
     * 隐藏状态信息
     */
    function hideStatus() {
        statusSection.style.display = 'none';
    }

    /**
     * 显示进度条
     */
    function showProgress(percentage) {
        progressFill.style.width = percentage + '%';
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
     * 生成自动文件名
     */
    function generateAutoFilename(url, title) {
        const domain = extractDomain(url);
        const cleanTitle = cleanFilename(title);
        const timestamp = generateTimestamp();

        // 如果标题为空，只使用域名和时间戳
        if (!cleanTitle) {
            return `${domain}_${timestamp}.html`;
        }

        return `${domain}_${cleanTitle}_${timestamp}.html`;
    }
    });

// 监听来自背景脚本的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'updateStatus') {
        // 这里可以处理来自背景脚本的状态更新
        console.log('状态更新:', message.status);
    }
});