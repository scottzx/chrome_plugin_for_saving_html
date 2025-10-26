// 网页自动保存器 - Popup JavaScript

class PopupManager {
  constructor() {
    this.defaultConfig = {
      isEnabled: true,
      saveInterval: 30,
      excludedDomains: ['google.com', 'baidu.com', 'bing.com', 'yahoo.com']
    };

    this.init();
  }

  async init() {
    // 加载配置
    await this.loadConfig();

    // 绑定事件
    this.bindEvents();

    // 更新统计信息
    await this.updateStats();

    console.log('Popup 初始化完成');
  }

  async loadConfig() {
    try {
      const result = await chrome.storage.sync.get([
        'isEnabled',
        'saveInterval',
        'excludedDomains'
      ]);

      // 应用加载的配置或默认配置
      document.getElementById('enableToggle').checked =
        result.isEnabled !== undefined ? result.isEnabled : this.defaultConfig.isEnabled;

      document.getElementById('saveInterval').value =
        result.saveInterval !== undefined ? result.saveInterval : this.defaultConfig.saveInterval;

      const domains = result.excludedDomains || this.defaultConfig.excludedDomains;
      document.getElementById('excludedDomains').value = domains.join('\n');

    } catch (error) {
      console.error('加载配置失败:', error);
      this.showMessage('加载配置失败', 'error');
    }
  }

  bindEvents() {
    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', () => {
      this.saveConfig();
    });

    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', () => {
      this.resetConfig();
    });

    // 实时预览
    document.getElementById('saveInterval').addEventListener('input', (e) => {
      const value = parseInt(e.target.value);
      if (value >= 10 && value <= 300) {
        this.showMessage(`将在停留 ${value} 秒后保存`, 'success');
      }
    });

    // 开关切换提示
    document.getElementById('enableToggle').addEventListener('change', (e) => {
      if (e.target.checked) {
        this.showMessage('自动保存已启用', 'success');
      } else {
        this.showMessage('自动保存已禁用', 'warning');
      }
    });

    // 域名格式化
    document.getElementById('excludedDomains').addEventListener('blur', (e) => {
      this.formatDomains(e.target);
    });
  }

  async saveConfig() {
    try {
      const config = {
        isEnabled: document.getElementById('enableToggle').checked,
        saveInterval: parseInt(document.getElementById('saveInterval').value),
        excludedDomains: this.parseDomains(document.getElementById('excludedDomains').value)
      };

      // 验证配置
      if (!this.validateConfig(config)) {
        return;
      }

      // 保存到存储
      await chrome.storage.sync.set(config);

      // 通知content scripts更新配置
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'configUpdated',
          config: config
        }, (response) => {
          if (chrome.runtime.lastError) {
            // 忽略错误，可能页面没有content script
          }
        });
      }

      this.showMessage('设置已保存', 'success');

      // 更新统计
      await this.updateStats();

    } catch (error) {
      console.error('保存配置失败:', error);
      this.showMessage('保存失败: ' + error.message, 'error');
    }
  }

  async resetConfig() {
    if (!confirm('确定要重置为默认设置吗？')) {
      return;
    }

    try {
      // 重置为默认配置
      await chrome.storage.sync.set(this.defaultConfig);

      // 重新加载配置到界面
      await this.loadConfig();

      this.showMessage('已重置为默认设置', 'success');

    } catch (error) {
      console.error('重置配置失败:', error);
      this.showMessage('重置失败: ' + error.message, 'error');
    }
  }

  validateConfig(config) {
    // 验证保存时间
    if (config.saveInterval < 10 || config.saveInterval > 300) {
      this.showMessage('保存时间必须在10-300秒之间', 'error');
      document.getElementById('saveInterval').focus();
      return false;
    }

    // 验证排除域名
    if (!Array.isArray(config.excludedDomains)) {
      this.showMessage('排除域名格式错误', 'error');
      document.getElementById('excludedDomains').focus();
      return false;
    }

    return true;
  }

  parseDomains(text) {
    if (!text || !text.trim()) {
      return [];
    }

    return text.split('\n')
      .map(domain => domain.trim().toLowerCase())
      .filter(domain => domain && this.isValidDomain(domain));
  }

  isValidDomain(domain) {
    // 简单的域名格式验证
    const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return domainRegex.test(domain);
  }

  formatDomains(textarea) {
    const domains = this.parseDomains(textarea.value);
    textarea.value = domains.join('\n');
  }

  async updateStats() {
    try {
      const stats = await chrome.storage.local.get(['savedPages', 'todaySaved']);

      const savedPages = stats.savedPages || [];
      const todaySaved = stats.todaySaved || 0;

      // 更新统计显示
      document.getElementById('savedCount').textContent = savedPages.length;
      document.getElementById('todayCount').textContent = todaySaved;

    } catch (error) {
      console.error('获取统计信息失败:', error);
    }
  }

  showMessage(text, type = 'success') {
    const messageEl = document.getElementById('message');

    // 设置消息内容和类型
    messageEl.textContent = text;
    messageEl.className = `message ${type} show`;

    // 自动隐藏消息
    setTimeout(() => {
      messageEl.classList.remove('show');
    }, 3000);
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});

// 监听来自background的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'pageSaved') {
    // 页面保存成功时更新统计
    const manager = new PopupManager();
    manager.updateStats();
  }
});