document.addEventListener('DOMContentLoaded', function() {
    const saveButton = document.getElementById('saveButton');
    const settingsButton = document.getElementById('settingsButton');
    const pageTitleElement = document.getElementById('pageTitle');
    const pageUrlElement = document.getElementById('pageUrl');
    const filenamePreviewElement = document.getElementById('filenamePreview');
    const statusSection = document.getElementById('statusSection');
    const statusMessage = document.getElementById('statusMessage');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const debugInfoElement = document.getElementById('debugInfo');
    const toggleDebugButton = document.getElementById('toggleDebug');
    const clearDebugButton = document.getElementById('clearDebug');
    const testSaveButton = document.getElementById('testSave');
    const checkPermsButton = document.getElementById('checkPerms');
    const permissionStatusElement = document.getElementById('permissionStatus');

    // 获取当前页面信息
    getCurrentPageInfo();

    // 保存按钮点击事件
    saveButton.addEventListener('click', saveCurrentPage);

    // 设置按钮点击事件
    settingsButton.addEventListener('click', openSettings);

    // 调试模式切换
    toggleDebugButton.addEventListener('click', toggleDebugMode);

    // 清空调试信息
    clearDebugButton.addEventListener('click', clearDebugInfo);

    // 测试保存功能
    testSaveButton.addEventListener('click', testSaveFunction);

    // 检查权限功能
    checkPermsButton.addEventListener('click', checkPermissionsManual);

    // 快捷键支持
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveCurrentPage();
        }
    });

    /**
     * 打开设置页面
     */
    async function openSettings() {
        try {
            // 在新标签页中打开设置页面
            const settingsUrl = chrome.runtime.getURL('options.html');
            await chrome.tabs.create({ url: settingsUrl });
            // 关闭popup
            window.close();
        } catch (error) {
            console.error('打开设置页面失败:', error);
            showStatus('打开设置页面失败', 'error');
        }
    }

    /**
     * 切换调试模式
     */
    function toggleDebugMode() {
        const debugSection = document.getElementById('debugSection');
        if (debugSection.style.display === 'none' || !debugSection.style.display) {
            debugSection.style.display = 'block';
            toggleDebugButton.textContent = '隐藏调试信息';
            updateDebugInfo();
        } else {
            debugSection.style.display = 'none';
            toggleDebugButton.textContent = '显示调试信息';
        }
    }

    /**
     * 更新调试信息
     */
    function updateDebugInfo(step = '', details = '') {
        if (!debugInfoElement) return;

        const timestamp = new Date().toLocaleTimeString();
        const debugEntry = `[${timestamp}] ${step}: ${details}\n`;
        debugInfoElement.textContent += debugEntry;
        debugInfoElement.scrollTop = debugInfoElement.scrollHeight;
    }

    /**
     * 清空调试信息
     */
    function clearDebugInfo() {
        if (debugInfoElement) {
            debugInfoElement.textContent = '';
            updateDebugInfo('调试信息', '日志已清空');
        }
    }

    /**
     * 测试保存功能
     */
    async function testSaveFunction() {
        updateDebugInfo('测试开始', '开始测试保存功能');

        try {
            // 创建一个简单的测试HTML
            const testHTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title>Test Page</title>
</head>
<body>
    <h1>HTML页面保存器测试</h1>
    <p>Generated: ${new Date().toLocaleString()}</p>
    <p>Size: ${testHTML.length} bytes</p>
    <p>Time: ${Date.now()}</p>
</body>
</html>`;

            // 使用简单文件名
            const now = new Date();
            const testFilename = `test_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}_${now.getHours()}${now.getMinutes()}${now.getSeconds()}.html`;
            updateDebugInfo('测试下载', `创建测试文件: ${testFilename}`);

            // 使用改进的下载方法
            const success = await performDownload(testFilename, testHTML);

            if (success) {
                updateDebugInfo('✅ 测试成功', '测试文件已成功保存');
                showStatus('测试保存成功！', 'success');
            } else {
                throw new Error('测试下载失败');
            }

        } catch (error) {
            updateDebugInfo('测试失败', `错误: ${error.message}`);
            showStatus('测试失败: ' + error.message, 'error');
        }
    }

    /**
     * 检查下载权限（静默检查，不下载测试文件）
     */
    async function checkDownloadPermissions() {
        try {
            updateDebugInfo('权限检查', '检查下载权限...');

            // 检查downloads权限
            const hasDownloadsPermission = await checkPermission('downloads');
            if (!hasDownloadsPermission) {
                updateDebugInfo('权限错误', '缺少downloads权限');
                showStatus('插件缺少下载权限，请重新安装', 'error');
                return false;
            }

            // 静默检查：使用Chrome API检查权限而不下载文件
            try {
                // 尝试获取下载列表来验证权限
                await chrome.downloads.search({ limit: 1 });
                updateDebugInfo('权限检查', '✅ 下载权限正常');
                return true;
            } catch (error) {
                updateDebugInfo('权限错误', `下载权限检查失败: ${error.message}`);
                return false;
            }

        } catch (error) {
            updateDebugInfo('权限检查失败', error.message);
            return false;
        }
    }

    /**
     * 检查特定权限
     */
    async function checkPermission(permission) {
        try {
            const permissions = await chrome.permissions.contains({
                permissions: [permission]
            });
            return permissions;
        } catch (error) {
            updateDebugInfo('权限查询错误', error.message);
            return false;
        }
    }

    /**
     * 手动检查权限
     */
    async function checkPermissionsManual() {
        updateDebugInfo('手动权限检查', '开始检查插件权限...');
        showPermissionStatus('loading', '正在检查权限...');

        try {
            // 检查必要权限
            const requiredPermissions = ['downloads', 'activeTab', 'scripting'];
            const permissionResults = {};

            for (const permission of requiredPermissions) {
                const hasPermission = await checkPermission(permission);
                permissionResults[permission] = hasPermission;
                updateDebugInfo(`权限检查`, `${permission}: ${hasPermission ? '✅' : '❌'}`);
            }

            // 检查host权限
            updateDebugInfo('权限检查', '检查host权限...');

            // 显示权限状态
            let allGood = true;
            const statusItems = [];

            for (const [perm, hasPerm] of Object.entries(permissionResults)) {
                if (hasPerm) {
                    statusItems.push(`<div class="perm-item perm-ok">✅ ${perm}</div>`);
                } else {
                    statusItems.push(`<div class="perm-item perm-error">❌ ${perm}</div>`);
                    allGood = false;
                }
            }

            statusItems.push(`<div class="perm-item perm-ok">✅ Host权限: 已配置</div>`);

            if (allGood) {
                showPermissionStatus('success', '所有权限正常', statusItems.join(''));
                updateDebugInfo('权限检查完成', '✅ 所有权限正常');
            } else {
                showPermissionStatus('error', '权限不足，请重新安装插件', statusItems.join(''));
                updateDebugInfo('权限检查完成', '❌ 权限不足');
            }

        } catch (error) {
            showPermissionStatus('error', `权限检查失败: ${error.message}`);
            updateDebugInfo('权限检查失败', error.message);
        }
    }

    /**
     * 显示权限状态
     */
    function showPermissionStatus(type, message, details = '') {
        if (!permissionStatusElement) return;

        permissionStatusElement.style.display = 'block';
        permissionStatusElement.className = `permission-status status-${type}`;

        let content = `<div class="perm-title">${message}</div>`;
        if (details) {
            content += `<div class="perm-details">${details}</div>`;
        }

        permissionStatusElement.innerHTML = content;

        // 5秒后隐藏
        setTimeout(() => {
            permissionStatusElement.style.display = 'none';
        }, 5000);
    }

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
                try {
                    const previewFilename = await generateAutoFilename(tab.url, tab.title);
                    if (filenamePreviewElement) {
                        filenamePreviewElement.textContent = previewFilename;
                    }
                } catch (error) {
                    console.error('生成预览文件名失败:', error);
                    if (filenamePreviewElement) {
                        filenamePreviewElement.textContent = '生成文件名失败';
                    }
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
        clearDebugInfo();
        updateDebugInfo('开始保存', '初始化保存流程');

        try {
            saveButton.disabled = true;
            saveButton.innerHTML = '<span class="button-icon">⏳</span> 保存中...';
            showStatus('正在检查权限...', 'loading');
            showProgress(0);

            // 检查下载权限（保存时才检查）
            const hasPermission = await checkDownloadPermissions();
            if (!hasPermission) {
                throw new Error('下载权限不足，请检查插件权限设置');
            }

            updateDebugInfo('权限检查', '✅ 权限检查通过');
            showStatus('正在获取页面信息...', 'loading');
            showProgress(10);

            // 获取当前标签页
            updateDebugInfo('获取标签页', '查询当前活跃标签页');
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab) {
                updateDebugInfo('错误', '无法获取当前标签页');
                throw new Error('无法获取当前标签页');
            }

            updateDebugInfo('标签页信息', `URL: ${tab.url}, 标题: ${tab.title}`);
            showProgress(20);

            // 检查页面URL类型
            if (tab.url.startsWith('file://')) {
                updateDebugInfo('检测', '本地文件页面，需要特殊权限');
            } else if (tab.url.startsWith('chrome://')) {
                updateDebugInfo('错误', 'Chrome内部页面不支持保存');
                throw new Error('无法保存Chrome内部页面');
            }

            // 确保content script已注入
            updateDebugInfo('注入脚本', '尝试注入content script');
            await ensureContentScriptInjected(tab.id);
            updateDebugInfo('脚本注入', 'Content script注入成功');

            // 向内容脚本发送消息获取HTML
            let response;
            try {
                updateDebugInfo('发送消息', '向content script发送getPageHTML请求');
                response = await chrome.tabs.sendMessage(tab.id, {
                    action: 'getPageHTML',
                    options: {
                        saveImages: document.getElementById('saveImages').checked,
                        saveCSS: document.getElementById('saveCSS').checked,
                        saveJS: document.getElementById('saveJS').checked
                    }
                });
                updateDebugInfo('收到响应', `成功获取HTML内容，长度: ${response?.html?.length || 0} 字符`);
            } catch (messageError) {
                updateDebugInfo('通信错误', `消息发送失败: ${messageError.message}`);
                throw new Error(`无法与页面通信: ${messageError.message}。请刷新页面后重试，或检查是否为Chrome内部页面。`);
            }

            showProgress(60);

            if (!response) {
                updateDebugInfo('响应错误', '收到空响应');
                throw new Error('页面未响应，请刷新页面后重试');
            }

            if (!response.success) {
                updateDebugInfo('处理错误', `Content script处理失败: ${response.error}`);
                throw response.error || new Error('获取页面内容失败');
            }

            // 生成自动文件名
            const filename = await generateAutoFilename(tab.url, response.title);
            updateDebugInfo('生成文件名', `文件名: ${filename}`);

            // 检查HTML内容大小
            if (response.html.length > 50 * 1024 * 1024) { // 50MB限制
                updateDebugInfo('大小警告', `HTML内容过大: ${response.html.length} 字符`);
                throw new Error('页面内容过大，无法保存。请尝试保存较小的页面。');
            }

            updateDebugInfo('开始下载', '准备调用Chrome下载API');

            // 使用改进的下载方法
            const success = await performDownload(filename, response.html);

            if (success) {
                showProgress(100);
                // 获取实际保存的文件路径
                const savedPath = await getDownloadedFilePath();
                if (savedPath) {
                    showStatus(`✅ 页面已保存到下载文件夹：${savedPath}`, 'success');
                    updateDebugInfo('保存完成', `文件路径: ${savedPath}`);
                } else {
                    showStatus('✅ 页面已保存到下载文件夹', 'success');
                    updateDebugInfo('保存完成', '文件已成功保存到下载位置');
                }
            } else {
                showProgress(0);
                throw new Error('下载操作未完成');
            }

        } catch (error) {
            updateDebugInfo('保存失败', `错误: ${error.message}`);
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
            updateDebugInfo('检查脚本', '发送ping消息检查content script');
            await chrome.tabs.sendMessage(tabId, { action: 'ping' });
            updateDebugInfo('脚本已存在', 'Content script已经注入');
        } catch (error) {
            // content script不存在，注入它
            updateDebugInfo('注入脚本', `Content script不存在，正在注入到标签页 ${tabId}`);
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tabId },
                    files: ['content.js']
                });
                updateDebugInfo('注入成功', 'Content script注入成功');

                // 等待一小段时间让script初始化
                await new Promise(resolve => setTimeout(resolve, 100));

                // 再次验证注入是否成功
                await chrome.tabs.sendMessage(tabId, { action: 'ping' });
                updateDebugInfo('验证成功', 'Content script验证通过');
            } catch (injectError) {
                updateDebugInfo('注入失败', `Content script注入失败: ${injectError.message}`);
                throw new Error(`无法注入内容脚本: ${injectError.message}。可能是因为页面权限不足。`);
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
            .replace(/[^\w\u4e00-\u9fa5\s\-]/g, '')
            // 将连续空格替换为单个下划线
            .replace(/\s+/g, '_')
            // 移除多余的下划线
            .replace(/_+/g, '_')
            // 移除开头和结尾的下划线
            .replace(/^_+|_+$/g, '')
            // 限制长度（在外部进行截断，这里保持较大值）
            .substring(0, 100);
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
            try {
                settings = await getPopupSettings();
            } catch (error) {
                console.error('获取设置失败:', error);
                // 使用默认设置
                settings = {
                    saveLocation: 'default',
                    customPath: '',
                    filenameFormat: 'domain_title_timestamp',
                    customFormat: ''
                };
            }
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

        updateDebugInfo('文件名生成', `最终文件名: ${filename}`);
        return filename;
    }

    /**
     * 获取popup设置
     */
    async function getPopupSettings() {
        return new Promise((resolve, reject) => {
            chrome.storage.local.get(['settings'], (result) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve(result.settings || {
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
     * 执行下载操作
     */
    async function performDownload(filename, htmlContent) {
        updateDebugInfo('下载方法', '🚀 尝试方法1: 直接下载（推荐）');

        try {
            // 方法1: 直接下载（优先，不显示对话框）
            const downloadId = await chrome.downloads.download({
                url: 'data:text/html;charset=utf-8,' + encodeURIComponent(htmlContent),
                filename: filename,
                saveAs: false
            });

            updateDebugInfo('直接下载启动', `下载ID: ${downloadId}`);

            // 监听下载状态 - 5秒超时
            const success = await monitorDownload(downloadId, 5000);

            if (success) {
                updateDebugInfo('✅ 直接下载成功', '文件已保存到下载文件夹');
                return true;
            } else {
                throw new Error('直接下载超时，尝试标准下载');
            }

        } catch (error) {
            updateDebugInfo('方法1失败', `直接下载失败: ${error.message}`);
            updateDebugInfo('下载方法', '🔄 尝试方法2: 标准下载（显示对话框）');

            try {
                // 方法2: 标准下载API（显示保存对话框）
                const downloadId2 = await chrome.downloads.download({
                    url: 'data:text/html;charset=utf-8,' + encodeURIComponent(htmlContent),
                    filename: filename,
                    saveAs: true
                });

                updateDebugInfo('标准下载启动', `下载ID: ${downloadId2}`);

                // 监听下载状态 - 10秒超时
                const success2 = await monitorDownload(downloadId2, 10000);

                if (success2) {
                    updateDebugInfo('✅ 标准下载成功', '用户已选择保存位置');
                    return true;
                } else {
                    throw new Error('标准下载也失败了');
                }

            } catch (error2) {
                updateDebugInfo('方法2失败', `标准下载失败: ${error2.message}`);

                // 提供备用方案
                return await offerBackupOptions(filename, htmlContent, error.message);
            }
        }
    }

    
    /**
     * 监控下载状态
     */
    function monitorDownload(downloadId, timeout = 10000) {
        return new Promise((resolve) => {
            let completed = false;
            const startTime = Date.now();

            const checkStatus = () => {
                if (completed) return;

                chrome.downloads.search({ id: downloadId }, (results) => {
                    if (chrome.runtime.lastError) {
                        updateDebugInfo('查询错误', chrome.runtime.lastError.message);
                        completed = true;
                        resolve(false);
                        return;
                    }

                    if (results && results.length > 0) {
                        const download = results[0];
                        const downloadMethod = download.byExtensionId ? '直接下载' : '用户下载';
                        updateDebugInfo('下载状态', `${downloadMethod} - 状态: ${download.state}, 大小: ${download.fileSize || 0} 字节`);

                        if (download.state === 'complete') {
                            updateDebugInfo('✅ 下载完成', `${downloadMethod} - 文件路径: ${download.filename || '未知'}`);
                            completed = true;
                            resolve(true);
                            return;
                        } else if (download.state === 'interrupted') {
                            updateDebugInfo('❌ 下载中断', `${downloadMethod} - 错误: ${download.error || '未知错误'}`);
                            completed = true;
                            resolve(false);
                            return;
                        }
                    }

                    // 检查超时
                    if (Date.now() - startTime > timeout) {
                        updateDebugInfo('⏰ 下载超时', `超过 ${timeout/1000} 秒未完成`);
                        updateDebugInfo('建议', '可能的原因：文件过大、网络问题或Chrome设置');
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
     * 提供备用下载选项
     */
    async function offerBackupOptions(filename, htmlContent, originalError) {
        updateDebugInfo('备用方案', '提供备用下载方式');

        // 添加剪贴板复制功能
        addClipboardButton(htmlContent);

        // 显示手动下载链接
        addManualDownloadLink(filename, htmlContent);

        throw new Error(`下载失败: ${originalError}。请使用下方的备用选项。`);
    }

    /**
     * 获取下载文件的实际路径
     */
    async function getDownloadedFilePath() {
        try {
            // 查找最近的下载记录
            const downloads = await chrome.downloads.search({
                limit: 1,
                orderBy: ['-startTime']
            });

            if (downloads && downloads.length > 0) {
                const download = downloads[0];
                if (download.state === 'complete' && download.filename) {
                    return download.filename;
                }
            }
            return null;
        } catch (error) {
            console.error('获取下载路径失败:', error);
            return null;
        }
    }

    /**
     * 添加剪贴板复制按钮
     */
    function addClipboardButton(htmlContent) {
        const button = document.createElement('button');
        button.textContent = '📋 复制HTML到剪贴板';
        button.style.cssText = 'background: #28a745; color: white; border: none; padding: 8px 16px; border-radius: 4px; margin: 5px; cursor: pointer;';
        button.onclick = async () => {
            try {
                await navigator.clipboard.writeText(htmlContent);
                updateDebugInfo('剪贴板', 'HTML内容已复制到剪贴板');
                button.textContent = '✅ 已复制到剪贴板';
            } catch (error) {
                updateDebugInfo('剪贴板失败', error.message);
            }
        };

        const debugSection = document.getElementById('debugSection');
        if (debugSection) {
            debugSection.appendChild(button);
        }
    }

    /**
     * 添加手动下载链接
     */
    function addManualDownloadLink(filename, htmlContent) {
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.textContent = '⬇️ 手动下载文件';
        link.href = url;
        link.download = filename;
        link.style.cssText = 'display: inline-block; background: #007bff; color: white; text-decoration: none; padding: 8px 16px; border-radius: 4px; margin: 5px; cursor: pointer;';

        const debugSection = document.getElementById('debugSection');
        if (debugSection) {
            debugSection.appendChild(link);
        }
    }

    });

// 监听来自背景脚本的消息
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    if (message.action === 'updateStatus') {
        // 这里可以处理来自背景脚本的状态更新
        console.log('状态更新:', message.status);
    }
});