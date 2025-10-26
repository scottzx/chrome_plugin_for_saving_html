// 网页自动保存器 - Content Script
class PageAutoSaver {
  constructor() {
    this.timer = null;
    this.startTime = null;
    this.isActive = false;
    this.config = {
      saveInterval: 30000, // 默认30秒
      excludedDomains: ['google.com', 'baidu.com', 'bing.com', 'yahoo.com']
    };

    this.init();
  }

  async init() {
    // 从存储中获取配置
    const result = await chrome.storage.sync.get([
      'saveInterval',
      'excludedDomains',
      'isEnabled'
    ]);

    if (result.saveInterval) this.config.saveInterval = result.saveInterval * 1000;
    if (result.excludedDomains) this.config.excludedDomains = result.excludedDomains;

    // 检查是否启用
    if (result.isEnabled === false) {
      return;
    }

    // 检查当前域名是否在排除列表中
    if (this.isExcludedDomain()) {
      console.log('网页自动保存器: 当前域名在排除列表中，不启动计时');
      return;
    }

    console.log('网页自动保存器: 开始计时');
    this.startTimer();
  }

  isExcludedDomain() {
    const currentDomain = window.location.hostname;
    return this.config.excludedDomains.some(domain =>
      currentDomain.includes(domain)
    );
  }

  startTimer() {
    if (this.isActive) return;

    this.isActive = true;
    this.startTime = Date.now();

    // 监听页面可见性变化
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));

    // 监听页面卸载
    window.addEventListener('beforeunload', this.cleanup.bind(this));

    // 启动计时器
    this.resetTimer();
  }

  resetTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.timer = setTimeout(() => {
      this.savePage();
    }, this.config.saveInterval);
  }

  handleVisibilityChange() {
    if (document.hidden) {
      // 页面隐藏时暂停计时
      this.pauseTimer();
    } else {
      // 页面显示时恢复计时
      this.resumeTimer();
    }
  }

  pauseTimer() {
    if (this.timer && this.isActive) {
      clearTimeout(this.timer);
      this.pausedTime = Date.now() - this.startTime;
      console.log('网页自动保存器: 暂停计时，已停留', this.pausedTime / 1000, '秒');
    }
  }

  resumeTimer() {
    if (this.isActive && this.pausedTime) {
      const remainingTime = this.config.saveInterval - this.pausedTime;
      if (remainingTime > 0) {
        this.startTime = Date.now() - this.pausedTime;
        this.timer = setTimeout(() => {
          this.savePage();
        }, remainingTime);
        console.log('网页自动保存器: 恢复计时，剩余', remainingTime / 1000, '秒');
      } else {
        this.savePage();
      }
    }
  }

  async savePage() {
    console.log('网页自动保存器: 达到保存时间，准备保存页面');

    const pageData = this.extractPageData();

    // 发送消息到background script进行保存
    chrome.runtime.sendMessage({
      action: 'savePage',
      data: pageData
    }, (response) => {
      if (response && response.success) {
        console.log('网页自动保存器: 页面保存成功');
        this.showNotification('页面已自动保存');
      } else {
        console.error('网页自动保存器: 页面保存失败', response?.error);
        this.showNotification('页面保存失败', 'error');
      }
      this.cleanup();
    });
  }

  extractPageData() {
    return {
      url: window.location.href,
      title: document.title,
      domain: window.location.hostname,
      timestamp: new Date().toISOString(),
      duration: Math.round((Date.now() - this.startTime) / 1000),
      content: this.extractMainContent(),
      images: this.extractImageUrls(),
      links: this.extractLinkUrls(),
      metadata: {
        description: this.getMetaDescription(),
        keywords: this.getMetaKeywords(),
        author: this.getMetaAuthor(),
        publishDate: this.getPublishDate()
      }
    };
  }

  extractMainContent() {
    // 尝试提取主要内容区域
    const contentSelectors = [
      'article',
      'main',
      '[role="main"]',
      '.content',
      '.main-content',
      '.post-content',
      '.article-content'
    ];

    for (const selector of contentSelectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element.innerText.trim();
      }
    }

    // 如果没有找到特定的内容区域，返回body文本
    return document.body.innerText.trim();
  }

  extractImageUrls() {
    const images = document.querySelectorAll('img');
    return Array.from(images).map(img => ({
      src: img.src,
      alt: img.alt || '',
      title: img.title || ''
    })).filter(img => img.src && !img.src.startsWith('data:'));
  }

  extractLinkUrls() {
    const links = document.querySelectorAll('a[href]');
    return Array.from(links).map(link => ({
      href: link.href,
      text: link.innerText.trim() || '',
      title: link.title || ''
    })).filter(link => link.href && link.href.startsWith('http'));
  }

  getMetaDescription() {
    const desc = document.querySelector('meta[name="description"]');
    return desc ? desc.content : '';
  }

  getMetaKeywords() {
    const keywords = document.querySelector('meta[name="keywords"]');
    return keywords ? keywords.content : '';
  }

  getMetaAuthor() {
    const author = document.querySelector('meta[name="author"]');
    return author ? author.content : '';
  }

  getPublishDate() {
    const dateSelectors = [
      'meta[name="date"]',
      'meta[property="article:published_time"]',
      'meta[name="publish-date"]',
      'time[datetime]'
    ];

    for (const selector of dateSelectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element.content || element.getAttribute('datetime') || element.innerText;
      }
    }

    return '';
  }

  showNotification(message, type = 'success') {
    // 创建简单的页面通知
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#4CAF50' : '#f44336'};
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  cleanup() {
    this.isActive = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    // 移除事件监听器
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('beforeunload', this.cleanup);
  }
}

// 初始化页面保存器
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new PageAutoSaver();
  });
} else {
  new PageAutoSaver();
}