document.addEventListener('DOMContentLoaded', function() {
    const saveButton = document.getElementById('saveButton');
    const filenameInput = document.getElementById('filename');
    const pageTitleElement = document.getElementById('pageTitle');
    const pageUrlElement = document.getElementById('pageUrl');
    const statusSection = document.getElementById('statusSection');
    const statusMessage = document.getElementById('statusMessage');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');

    // 获取当前页面信息
    getCurrentPageInfo();

    // 保存按钮点击事件
    saveButton.addEventListener('click', saveCurrentPage);

    // 文件名输入事件
    filenameInput.addEventListener('input', validateFilename);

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

                // 设置默认文件名
                const defaultFilename = sanitizeFilename(tab.title) || 'webpage';
                filenameInput.value = defaultFilename;
            }
        } catch (error) {
            console.error('获取页面信息失败:', error);
            pageTitleElement.textContent = '无法获取页面信息';
            pageUrlElement.textContent = '---';
        }
    }

    /**
     * 保存当前页面
     */
    async function saveCurrentPage() {
        if (!filenameInput.value.trim()) {
            showStatus('请输入文件名', 'error');
            return;
        }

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

            // 生成文件名
            const filename = filenameInput.value.trim() + '.html';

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
     * 验证文件名
     */
    function validateFilename() {
        const filename = filenameInput.value.trim();
        const isValid = /^[^\\/:*?"<>|]+$/.test(filename) && filename.length > 0;

        if (!isValid && filename.length > 0) {
            filenameInput.style.borderColor = '#ff4444';
            showStatus('文件名包含非法字符', 'error');
        } else {
            filenameInput.style.borderColor = '';
        }

        return isValid;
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
     * 清理文件名中的非法字符
     */
    function sanitizeFilename(filename) {
        if (!filename) return '';

        return filename
            .replace(/[\\/:*?"<>|]/g, '_')
            .replace(/\s+/g, ' ')
            .trim()
            .substring(0, 100); // 限制长度
    }
});

// 监听来自背景脚本的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'updateStatus') {
        // 这里可以处理来自背景脚本的状态更新
        console.log('状态更新:', message.status);
    }
});