/**
 * HTML页面保存器 - 设置页面脚本
 * 处理设置的加载、保存和界面交互
 */

// 默认设置 - 使用工具函数中的常量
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
    customFormat: '',
    defaultFormat: 'html'
};

// DOM元素引用
let elements = {};

/**
 * 页面加载完成后初始化
 */
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    loadSettings();
    bindEvents();
    setupFileImport();
    showStatus('设置页面已加载', 'success');
});

/**
 * 初始化DOM元素引用
 */
function initializeElements() {
    // 保存选项
    elements.saveImages = document.getElementById('saveImages');
    elements.saveCSS = document.getElementById('saveCSS');
    elements.saveJS = document.getElementById('saveJS');
    elements.autoSave = document.getElementById('autoSave');
    elements.showNotifications = document.getElementById('showNotifications');
    elements.askBeforeSave = document.getElementById('askBeforeSave');

    // 文件位置选项
    elements.saveLocationRadios = document.querySelectorAll('input[name="saveLocation"]');
    elements.customPathSetting = document.getElementById('customPathSetting');
    elements.defaultFormat = document.getElementById('defaultFormat');
    elements.customPath = document.getElementById('customPath');
    elements.browsePath = document.getElementById('browsePath');

    // 文件命名选项
    elements.filenameFormat = document.getElementById('filenameFormat');
    elements.customFormatSetting = document.getElementById('customFormatSetting');
    elements.customFormat = document.getElementById('customFormat');

    // 按钮
    elements.saveSettings = document.getElementById('saveSettings');
    elements.resetSettings = document.getElementById('resetSettings');
    elements.exportSettings = document.getElementById('exportSettings');
    elements.importSettings = document.getElementById('importSettings');
    elements.importFileInput = document.getElementById('importFileInput');

    // 状态显示
    elements.statusSection = document.getElementById('statusSection');
    elements.statusMessage = document.getElementById('statusMessage');

    // 链接
    elements.helpLink = document.getElementById('helpLink');
    elements.feedbackLink = document.getElementById('feedbackLink');
    elements.aboutLink = document.getElementById('aboutLink');
}

/**
 * 绑定事件监听器
 */
function bindEvents() {
    // 保存设置按钮
    elements.saveSettings.addEventListener('click', saveSettings);

    // 重置设置按钮
    elements.resetSettings.addEventListener('click', resetSettings);

    // 导出设置按钮
    elements.exportSettings.addEventListener('click', exportSettings);

    // 导入设置按钮
    elements.importSettings.addEventListener('click', () => {
        elements.importFileInput.click();
    });

    // 文件位置选择变化
    elements.saveLocationRadios.forEach(radio => {
        radio.addEventListener('change', handleSaveLocationChange);
    });

    // 文件名格式变化
    elements.filenameFormat.addEventListener('change', handleFilenameFormatChange);

    // 浏览文件夹按钮
    elements.browsePath.addEventListener('click', browseForFolder);

    // 链接点击事件
    elements.helpLink.addEventListener('click', (e) => {
        e.preventDefault();
        showHelp();
    });

    elements.feedbackLink.addEventListener('click', (e) => {
        e.preventDefault();
        showFeedback();
    });

    elements.aboutLink.addEventListener('click', (e) => {
        e.preventDefault();
        showAbout();
    });

    // 表单验证
    elements.customPath.addEventListener('input', validateCustomPath);
    elements.customFormat.addEventListener('input', validateCustomFormat);

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

/**
 * 设置文件导入功能
 */
function setupFileImport() {
    elements.importFileInput.addEventListener('change', handleFileImport);
}

/**
 * 加载设置
 */
async function loadSettings() {
    try {
        showStatus('正在加载设置...', 'loading');

        const result = await chrome.storage.local.get(['settings']);
        const settings = { ...DEFAULT_SETTINGS, ...result.settings };

        // 应用设置到界面
        applySettingsToUI(settings);

        showStatus('设置加载成功', 'success');
        console.log('设置已加载:', settings);
    } catch (error) {
        console.error('加载设置失败:', error);
        showStatus('加载设置失败: ' + error.message, 'error');

        // 加载失败时使用默认设置
        applySettingsToUI(DEFAULT_SETTINGS);
    }
}

/**
 * 将设置应用到界面
 */
function applySettingsToUI(settings) {
    // 保存选项
    elements.saveImages.checked = settings.saveImages;
    elements.saveCSS.checked = settings.saveCSS;
    elements.saveJS.checked = settings.saveJS;
    elements.autoSave.checked = settings.autoSave;
    elements.showNotifications.checked = settings.showNotifications;
    elements.askBeforeSave.checked = settings.askBeforeSave;

    // 默认格式
    elements.defaultFormat.value = settings.defaultFormat || 'html';

    // 文件位置
    elements.saveLocationRadios.forEach(radio => {
        radio.checked = radio.value === settings.saveLocation;
    });

    elements.customPath.value = settings.customPath || '';
    handleSaveLocationChange();

    // 文件命名
    elements.filenameFormat.value = settings.filenameFormat || 'domain_title_timestamp';
    elements.customFormat.value = settings.customFormat || '';
    handleFilenameFormatChange();
}

/**
 * 从界面获取设置
 */
function getSettingsFromUI() {
    const settings = {
        // 保存选项
        saveImages: elements.saveImages.checked,
        saveCSS: elements.saveCSS.checked,
        saveJS: elements.saveJS.checked,
        autoSave: elements.autoSave.checked,
        showNotifications: elements.showNotifications.checked,
        askBeforeSave: elements.askBeforeSave.checked,

        // 默认格式
        defaultFormat: elements.defaultFormat.value,

        // 文件位置
        saveLocation: document.querySelector('input[name="saveLocation"]:checked').value,
        customPath: elements.customPath.value.trim(),

        // 文件命名
        filenameFormat: elements.filenameFormat.value,
        customFormat: elements.customFormat.value.trim()
    };

    return settings;
}

/**
 * 保存设置
 */
async function saveSettings() {
    try {
        showStatus('正在保存设置...', 'loading');
        setButtonLoading(elements.saveSettings, true);

        const settings = getSettingsFromUI();

        // 验证设置
        if (!validateSettings(settings)) {
            return;
        }

        // 保存到存储
        await chrome.storage.local.set({ settings });

        showStatus('设置保存成功！', 'success');
        console.log('设置已保存:', settings);

        // 通知背景脚本设置已更新
        try {
            await chrome.runtime.sendMessage({
                action: 'updateSettings',
                settings: settings
            });
        } catch (error) {
            console.log('通知背景脚本失败:', error);
        }

    } catch (error) {
        console.error('保存设置失败:', error);
        showStatus('保存设置失败: ' + error.message, 'error');
    } finally {
        setButtonLoading(elements.saveSettings, false);
    }
}

/**
 * 重置设置
 */
async function resetSettings() {
    if (!confirm('确定要恢复所有设置为默认值吗？此操作不可撤销。')) {
        return;
    }

    try {
        showStatus('正在重置设置...', 'loading');
        setButtonLoading(elements.resetSettings, true);

        // 保存默认设置
        await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });

        // 更新界面
        applySettingsToUI(DEFAULT_SETTINGS);

        showStatus('设置已重置为默认值', 'success');
        console.log('设置已重置');

    } catch (error) {
        console.error('重置设置失败:', error);
        showStatus('重置设置失败: ' + error.message, 'error');
    } finally {
        setButtonLoading(elements.resetSettings, false);
    }
}

/**
 * 导出设置
 */
function exportSettings() {
    try {
        const settings = getSettingsFromUI();
        const exportData = {
            version: '1.0.0',
            timestamp: new Date().toISOString(),
            settings: settings
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `html-saver-settings-${new Date().toISOString().split('T')[0]}.json`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showStatus('设置已导出', 'success');
        console.log('设置已导出');

    } catch (error) {
        console.error('导出设置失败:', error);
        showStatus('导出设置失败: ' + error.message, 'error');
    }
}

/**
 * 导入设置
 */
async function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        showStatus('正在导入设置...', 'loading');
        setButtonLoading(elements.importSettings, true);

        const text = await file.text();
        const importData = JSON.parse(text);

        // 验证导入数据
        if (!importData.settings) {
            throw new Error('无效的设置文件格式');
        }

        // 合并设置（以导入的设置为主，保留默认设置中不存在的项）
        const mergedSettings = { ...DEFAULT_SETTINGS, ...importData.settings };

        // 验证合并后的设置
        if (!validateSettings(mergedSettings)) {
            return;
        }

        // 保存设置
        await chrome.storage.local.set({ settings: mergedSettings });

        // 更新界面
        applySettingsToUI(mergedSettings);

        showStatus('设置导入成功', 'success');
        console.log('设置已导入:', mergedSettings);

    } catch (error) {
        console.error('导入设置失败:', error);
        showStatus('导入设置失败: ' + error.message, 'error');
    } finally {
        setButtonLoading(elements.importSettings, false);
        // 清空文件输入
        event.target.value = '';
    }
}

/**
 * 处理保存位置变化
 */
function handleSaveLocationChange() {
    const selectedLocation = document.querySelector('input[name="saveLocation"]:checked').value;

    if (selectedLocation === 'custom') {
        elements.customPathSetting.style.display = 'block';
        elements.customPath.focus();
    } else {
        elements.customPathSetting.style.display = 'none';
    }
}

/**
 * 处理文件名格式变化
 */
function handleFilenameFormatChange() {
    const selectedFormat = elements.filenameFormat.value;

    if (selectedFormat === 'custom') {
        elements.customFormatSetting.style.display = 'block';
        elements.customFormat.focus();
    } else {
        elements.customFormatSetting.style.display = 'none';
    }
}

/**
 * 浏览文件夹（模拟功能）
 */
function browseForFolder() {
    // 由于浏览器安全限制，无法直接浏览文件夹
    // 这里提供一些常用路径建议
    const suggestions = [
        'HTML保存',
        '网页归档',
        'WebPages',
        'HTML/2024',
        'Downloads/HTML',
        '文档/网页保存'
    ];

    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
    elements.customPath.value = suggestion;

    showStatus(`已建议路径: ${suggestion}`, 'success');
}

/**
 * 验证自定义路径
 */
function validateCustomPath() {
    const path = elements.customPath.value;
    const invalidChars = /[<>:"|?*]/;

    if (invalidChars.test(path)) {
        elements.customPath.setCustomValidity('路径不能包含以下字符: < > : " | ? *');
        return false;
    }

    elements.customPath.setCustomValidity('');
    return true;
}

/**
 * 验证自定义格式
 */
function validateCustomFormat() {
    const format = elements.customFormat.value;

    if (elements.filenameFormat.value === 'custom' && !format) {
        elements.customFormat.setCustomValidity('请输入自定义文件名格式');
        return false;
    }

    // 检查是否包含有效变量
    const validVars = ['{domain}', '{title}', '{timestamp}', '{date}', '{time}'];
    const hasValidVar = validVars.some(variable => format.includes(variable));

    if (!hasValidVar) {
        elements.customFormat.setCustomValidity('格式必须包含至少一个变量: {domain}, {title}, {timestamp}, {date}, {time}');
        return false;
    }

    elements.customFormat.setCustomValidity('');
    return true;
}

/**
 * 验证设置
 */
function validateSettings(settings) {
    // 验证自定义路径
    if (settings.saveLocation === 'custom' && !settings.customPath) {
        showStatus('请输入自定义保存路径', 'error');
        return false;
    }

    // 验证自定义格式
    if (settings.filenameFormat === 'custom' && !settings.customFormat) {
        showStatus('请输入自定义文件名格式', 'error');
        return false;
    }

    return true;
}

/**
 * 设置按钮加载状态
 */
function setButtonLoading(button, loading) {
    if (loading) {
        button.disabled = true;
        button.classList.add('loading');
    } else {
        button.disabled = false;
        button.classList.remove('loading');
    }
}

/**
 * 显示状态消息
 */
function showStatus(message, type = 'success') {
    if (!elements.statusSection || !elements.statusMessage) return;

    elements.statusSection.style.display = 'block';
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = `status-message ${type}`;

    // 自动隐藏状态消息（除了loading状态）
    if (type !== 'loading') {
        setTimeout(() => {
            elements.statusSection.style.display = 'none';
        }, 3000);
    }
}

/**
 * 处理键盘快捷键
 */
function handleKeyboardShortcuts(event) {
    // Ctrl+S 保存设置
    if (event.ctrlKey && event.key === 's') {
        event.preventDefault();
        saveSettings();
    }

    // Ctrl+R 重置设置
    if (event.ctrlKey && event.key === 'r') {
        event.preventDefault();
        resetSettings();
    }

    // Ctrl+E 导出设置
    if (event.ctrlKey && event.key === 'e') {
        event.preventDefault();
        exportSettings();
    }

    // Ctrl+I 导入设置
    if (event.ctrlKey && event.key === 'i') {
        event.preventDefault();
        elements.importFileInput.click();
    }
}

/**
 * 显示帮助信息
 */
function showHelp() {
    const helpContent = `
HTML页面保存器使用帮助

快捷键：
• Ctrl+S - 保存当前设置
• Ctrl+R - 重置为默认设置
• Ctrl+E - 导出设置
• Ctrl+I - 导入设置

文件名格式变量：
• {domain} - 网站域名
• {title} - 页面标题
• {timestamp} - 时间戳（YYYYMMDD_HHMMSS）
• {date} - 日期（YYYYMMDD）
• {time} - 时间（HHMMSS）

自定义路径：
• 路径相对于浏览器的默认下载文件夹
• 支持多级目录，如：HTML保存/2024/网页
• 不能包含特殊字符：< > : " | ? *

如需更多帮助，请访问项目主页。
    `;

    alert(helpContent);
}

/**
 * 显示反馈对话框
 */
function showFeedback() {
    const feedback = `
请通过以下方式提供反馈：

1. GitHub Issues（推荐）
   在项目仓库中创建Issue报告问题或建议

2. 邮件反馈
   发送邮件到开发者邮箱

3. 应用商店评价
   在Chrome网上应用店中评价

您的反馈对我们非常重要！
    `;

    alert(feedback);
}

/**
 * 显示关于信息
 */
function showAbout() {
    const aboutContent = `
HTML页面保存器 v1.0.0

一个简单易用的Chrome扩展，帮助您快速保存网页为完整的HTML文件。

主要功能：
• 保存完整网页（包含CSS和JavaScript）
• 自定义保存位置和文件名格式
• 支持批量保存和自动保存
• 多种文件命名选项

开发信息：
• 开发者：HTML Saver Team
• 许可证：MIT License
• 更新日期：2024年

感谢您的使用！
    `;

    alert(aboutContent);
}