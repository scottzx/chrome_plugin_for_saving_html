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
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>保存的网页: ${this.escapeHtml(pageData.title)}</title>
    <style>
        /* 重置样式 */
        * {
            box-sizing: border-box;
        }

        html {
            font-size: 16px;
            scroll-behavior: smooth;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', Arial, sans-serif;
            line-height: 1.7;
            margin: 0;
            padding: 0;
            background-color: #fafafa;
            color: #333;
            min-height: 100vh;
        }

        /* 容器布局 */
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            min-height: 100vh;
        }
        /* 头部样式 */
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
        }

        .header h1 {
            margin: 0;
            font-size: 2rem;
            font-weight: 600;
            word-break: break-word;
            line-height: 1.3;
        }

        .header p {
            margin: 10px 0 0 0;
            font-size: 1.1rem;
            opacity: 0.9;
        }

        /* 主要内容区域 */
        .main-content {
            padding: 30px;
        }

        /* 元数据区域 */
        .metadata {
            background: #f8f9fa;
            padding: 25px;
            margin-bottom: 30px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }
        .metadata-item {
            margin-bottom: 15px;
            border-bottom: 1px solid #e9ecef;
            padding-bottom: 15px;
            display: flex;
            align-items: flex-start;
            gap: 15px;
        }
        .metadata-item:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
        }
        .metadata-label {
            font-weight: 600;
            color: #495057;
            min-width: 100px;
            flex-shrink: 0;
            margin-top: 2px;
        }
        .metadata-value {
            color: #6c757d;
            flex: 1;
            word-break: break-word;
            line-height: 1.5;
        }
        .metadata-value a {
            color: #667eea;
            text-decoration: none;
        }
        .metadata-value a:hover {
            text-decoration: underline;
        }
        /* 内容区域 */
        .content {
            background: white;
            padding: 0;
            margin-bottom: 30px;
        }
        .content .section-title {
            font-size: 1.5rem;
            font-weight: 600;
            color: #343a40;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 3px solid #667eea;
        }
        .content-text {
            padding: 25px;
            background: white;
            border-radius: 8px;
            white-space: pre-wrap;
            word-wrap: break-word;
            font-size: 1rem;
            line-height: 1.8;
            color: #495057;
            border: 1px solid #e9ecef;
            max-height: 600px;
            overflow-y: auto;
        }

        /* 图片和链接区域 */
        .images-section, .links-section {
            background: #f8f9fa;
            margin-bottom: 30px;
            padding: 25px;
            border-radius: 8px;
            border: 1px solid #e9ecef;
        }
        .section-title {
            font-size: 1.3rem;
            font-weight: 600;
            color: #343a40;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #667eea;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .image-item, .link-item {
            margin-bottom: 15px;
            padding: 15px;
            background: white;
            border-radius: 8px;
            border: 1px solid #e9ecef;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .image-item:hover, .link-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .image-item strong, .link-item strong {
            display: block;
            margin-bottom: 8px;
            color: #343a40;
            font-weight: 600;
            word-break: break-word;
        }
        .image-item .image-url, .link-item .link-text {
            font-size: 0.9rem;
            color: #6c757d;
            word-break: break-all;
            line-height: 1.4;
        }
        .image-item img {
            max-width: 100%;
            height: auto;
            display: block;
            margin-top: 12px;
            border-radius: 6px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .link-item a {
            color: #667eea;
            text-decoration: none;
            font-weight: 500;
        }
        .link-item a:hover {
            text-decoration: underline;
        }
          /* 页脚样式 */
        .footer {
            background: #343a40;
            color: #6c757d;
            text-align: center;
            padding: 30px 20px;
            margin-top: 40px;
        }
        .footer p {
            margin: 5px 0;
            line-height: 1.6;
        }
        .footer a {
            color: #adb5bd;
            text-decoration: none;
        }
        .footer a:hover {
            color: #fff;
            text-decoration: underline;
        }

        /* 徽章样式 */
        .badge {
            display: inline-flex;
            align-items: center;
            background: #28a745;
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 500;
            margin-left: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* 响应式设计 */
        @media (max-width: 768px) {
            .container {
                max-width: 100%;
            }

            .header {
                padding: 30px 20px;
            }

            .header h1 {
                font-size: 1.5rem;
            }

            .main-content {
                padding: 20px;
            }

            .metadata {
                padding: 20px;
            }

            .metadata-item {
                flex-direction: column;
                gap: 5px;
            }

            .metadata-label {
                min-width: auto;
            }

            .content-text {
                padding: 20px;
                font-size: 0.95rem;
            }

            .images-section, .links-section {
                padding: 20px;
            }

            .footer {
                padding: 25px 20px;
            }
        }

        /* 滚动条样式 */
        .content-text::-webkit-scrollbar {
            width: 8px;
        }

        .content-text::-webkit-scrollbar-track {
            background: #f1f3f4;
            border-radius: 4px;
        }

        .content-text::-webkit-scrollbar-thumb {
            background: #667eea;
            border-radius: 4px;
        }

        .content-text::-webkit-scrollbar-thumb:hover {
            background: #5a6fd8;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${this.escapeHtml(pageData.title)}</h1>
            <p>此页面由网页自动保存器保存</p>
        </div>

        <div class="main-content">
            <div class="metadata">
                <div class="metadata-item">
                    <span class="metadata-label">🔗 原始URL:</span>
                    <span class="metadata-value"><a href="${this.escapeHtml(pageData.url)}" target="_blank">${this.escapeHtml(pageData.url)}</a></span>
                </div>
                <div class="metadata-item">
                    <span class="metadata-label">🌐 域名:</span>
                    <span class="metadata-value">${this.escapeHtml(pageData.domain)}</span>
                </div>
                <div class="metadata-item">
                    <span class="metadata-label">⏰ 保存时间:</span>
                    <span class="metadata-value">${new Date(pageData.timestamp).toLocaleString('zh-CN')}</span>
                </div>
                <div class="metadata-item">
                    <span class="metadata-label">⏱️ 阅读时长:</span>
                    <span class="metadata-value">${pageData.duration} 秒</span>
                </div>
                ${pageData.metadata.description ? `
                <div class="metadata-item">
                    <span class="metadata-label">📝 页面描述:</span>
                    <span class="metadata-value">${this.escapeHtml(pageData.metadata.description)}</span>
                </div>` : ''}
                ${pageData.metadata.author ? `
                <div class="metadata-item">
                    <span class="metadata-label">👤 作者:</span>
                    <span class="metadata-value">${this.escapeHtml(pageData.metadata.author)}</span>
                </div>` : ''}
                ${pageData.metadata.publishDate ? `
                <div class="metadata-item">
                    <span class="metadata-label">📅 发布时间:</span>
                    <span class="metadata-value">${this.escapeHtml(pageData.metadata.publishDate)}</span>
                </div>` : ''}
            </div>

            <div class="content">
                <h2 class="section-title">📄 页面内容 <span class="badge">已提取</span></h2>
                <div class="content-text">${this.escapeHtml(pageData.content)}</div>
            </div>

  ${pageData.images.length > 0 ? `
            <div class="images-section">
                <h2 class="section-title">🖼️ 页面图片 (${pageData.images.length} 个)</h2>
                ${pageData.images.map(img => `
                    <div class="image-item">
                        <strong>${this.escapeHtml(img.alt || '无描述')}</strong>
                        <div class="image-url">${this.escapeHtml(img.src)}</div>
                        ${img.src ? `<img src="${this.escapeHtml(img.src)}" alt="${this.escapeHtml(img.alt)}" onerror="this.style.display='none'">` : ''}
                    </div>
                `).join('')}
            </div>` : ''}

    ${pageData.links.length > 0 ? `
            <div class="links-section">
                <h2 class="section-title">🔗 页面链接 (${pageData.links.length} 个)</h2>
                ${pageData.links.map(link => `
                    <div class="link-item">
                        <strong><a href="${this.escapeHtml(link.href)}" target="_blank">
                            ${this.escapeHtml(link.text || link.href)}
                        </a></strong>
                        <div class="link-text">${this.escapeHtml(link.href)}</div>
                    </div>
                `).join('')}
            </div>` : ''}
        </div>

        <div class="footer">
            <p><strong>🤖 此页面由网页自动保存器自动保存</strong></p>
            <p>保存时间: ${new Date(pageData.timestamp).toLocaleString('zh-CN')}</p>
            <p>原始URL: <a href="${this.escapeHtml(pageData.url)}" target="_blank">${this.escapeHtml(pageData.url)}</a></p>
        </div>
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