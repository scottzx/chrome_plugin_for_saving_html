// 网页自动保存器 - Background Script
class AutoSaveBackground {
  constructor() {
    this.init();
  }

  init() {
    // 监听来自content script的消息
    chrome.runtime.onMessage.addListener(this.handleMessage.bind(this));

    // 监听插件图标点击
    chrome.action.onClicked.addListener(this.handleActionClick.bind(this));

    console.log('网页自动保存器: Background script 已启动');
  }

  async handleMessage(request, sender, sendResponse) {
    if (request.action === 'savePage') {
      try {
        await this.savePageContent(request.data, sender.tab);
        sendResponse({ success: true });
      } catch (error) {
        console.error('保存页面失败:', error);
        sendResponse({ success: false, error: error.message });
      }
      return true; // 保持消息通道开放
    }
  }

  async handleActionClick(tab) {
    // 点击插件图标时打开配置页面
    chrome.action.openPopup();
  }

  async savePageContent(pageData, tab) {
    try {
      // 生成文件名
      const fileName = this.generateFileName(pageData);

      // 生成HTML内容
      const htmlContent = this.generateHTML(pageData);

      // 创建Blob对象
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      // 触发下载
      const downloadId = await chrome.downloads.download({
        url: url,
        filename: fileName,
        saveAs: false // 直接保存，不显示保存对话框
      });

      console.log('页面保存成功:', fileName, '下载ID:', downloadId);

      // 清理Blob URL
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 5000);

      return { success: true };

    } catch (error) {
      console.error('保存页面时发生错误:', error);
      throw error;
    }
  }

  generateFileName(pageData) {
    // 从URL和标题生成安全的文件名
    const domain = new URL(pageData.url).hostname.replace('www.', '');
    const title = pageData.title.replace(/[^\w\u4e00-\u9fa5\-_.]/g, '_').substring(0, 50);
    const timestamp = new Date(pageData.timestamp).toISOString().replace(/[:.]/g, '-').substring(0, 19);

    return `${domain}_${title}_${timestamp}.html`;
  }

  generateHTML(pageData) {
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>保存的网页: ${this.escapeHtml(pageData.title)}</title>
    <style>
        body {
            font-family: Arial, 'Microsoft YaHei', sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 20px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .metadata {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metadata-item {
            margin-bottom: 10px;
            border-bottom: 1px solid #eee;
            padding-bottom: 10px;
        }
        .metadata-item:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
        }
        .metadata-label {
            font-weight: bold;
            color: #333;
            display: inline-block;
            min-width: 120px;
        }
        .metadata-value {
            color: #666;
        }
        .content {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .images-section, .links-section {
            background: white;
            margin-top: 20px;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #333;
            margin-bottom: 15px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 8px;
        }
        .image-item, .link-item {
            margin-bottom: 10px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 4px;
        }
        .image-item img {
            max-width: 200px;
            max-height: 150px;
            display: block;
            margin-top: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        .link-item a {
            color: #667eea;
            text-decoration: none;
        }
        .link-item a:hover {
            text-decoration: underline;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding: 20px;
            color: #666;
            font-size: 12px;
        }
        .badge {
            display: inline-block;
            background: #28a745;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            margin-left: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${this.escapeHtml(pageData.title)}</h1>
        <p>此页面由网页自动保存器保存</p>
    </div>

    <div class="metadata">
        <h3 class="section-title">页面信息</h3>
        <div class="metadata-item">
            <span class="metadata-label">原始URL:</span>
            <span class="metadata-value"><a href="${this.escapeHtml(pageData.url)}" target="_blank">${this.escapeHtml(pageData.url)}</a></span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">域名:</span>
            <span class="metadata-value">${this.escapeHtml(pageData.domain)}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">保存时间:</span>
            <span class="metadata-value">${new Date(pageData.timestamp).toLocaleString('zh-CN')}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">阅读时长:</span>
            <span class="metadata-value">${pageData.duration} 秒</span>
        </div>
        ${pageData.metadata.description ? `
        <div class="metadata-item">
            <span class="metadata-label">页面描述:</span>
            <span class="metadata-value">${this.escapeHtml(pageData.metadata.description)}</span>
        </div>` : ''}
        ${pageData.metadata.author ? `
        <div class="metadata-item">
            <span class="metadata-label">作者:</span>
            <span class="metadata-value">${this.escapeHtml(pageData.metadata.author)}</span>
        </div>` : ''}
        ${pageData.metadata.publishDate ? `
        <div class="metadata-item">
            <span class="metadata-label">发布时间:</span>
            <span class="metadata-value">${this.escapeHtml(pageData.metadata.publishDate)}</span>
        </div>` : ''}
    </div>

    <div class="content">
        <h3 class="section-title">页面内容 <span class="badge">已提取</span></h3>
        ${this.escapeHtml(pageData.content)}
    </div>

    ${pageData.images.length > 0 ? `
    <div class="images-section">
        <h3 class="section-title">页面图片 (${pageData.images.length} 个)</h3>
        ${pageData.images.map(img => `
            <div class="image-item">
                <strong>${this.escapeHtml(img.alt || '无描述')}</strong>
                <div style="font-size: 12px; color: #666; margin: 4px 0;">${this.escapeHtml(img.src)}</div>
                ${img.src ? `<img src="${this.escapeHtml(img.src)}" alt="${this.escapeHtml(img.alt)}" onerror="this.style.display='none'">` : ''}
            </div>
        `).join('')}
    </div>` : ''}

    ${pageData.links.length > 0 ? `
    <div class="links-section">
        <h3 class="section-title">页面链接 (${pageData.links.length} 个)</h3>
        ${pageData.links.map(link => `
            <div class="link-item">
                <a href="${this.escapeHtml(link.href)}" target="_blank">
                    ${this.escapeHtml(link.text || link.href)}
                </a>
                ${link.text && link.text !== link.href ? `<div style="font-size: 12px; color: #666; margin-top: 4px;">${this.escapeHtml(link.href)}</div>` : ''}
            </div>
        `).join('')}
    </div>` : ''}

    <div class="footer">
        <p>此页面由网页自动保存器自动保存<br>
        保存时间: ${new Date(pageData.timestamp).toLocaleString('zh-CN')}<br>
        原始URL: <a href="${this.escapeHtml(pageData.url)}" target="_blank">${this.escapeHtml(pageData.url)}</a></p>
    </div>
</body>
</html>`;
  }

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// 初始化background script
new AutoSaveBackground();