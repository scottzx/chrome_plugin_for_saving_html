# Utils 工具库文档

## 概述

这个utils文件夹包含了Chrome扩展中所有重复使用的工具函数，通过统一的方式管理公共代码，避免代码重复，提高可维护性。

## 文件结构

```
utils/
├── utils-loader.js          # 主要的工具函数加载器
├── filename-utils.js        # 文件名处理工具（独立模块）
├── chrome-utils.js          # Chrome扩展API工具（独立模块）
├── constants.js             # 常量定义（独立模块）
├── dom-utils.js             # DOM操作工具（独立模块）
└── README.md               # 本文档
```

## 加载方式

### 1. Service Worker (background.js)
```javascript
importScripts('utils/utils-loader.js');
```

### 2. Content Scripts
通过manifest.json自动加载：
```json
"content_scripts": [
    {
        "matches": ["<all_urls>"],
        "js": ["utils/utils-loader.js", "content.js"]
    }
]
```

### 3. Popup页面
```html
<script src="utils/utils-loader.js"></script>
<script src="popup.js"></script>
```

### 4. Options页面
```html
<script src="utils/utils-loader.js"></script>
<script src="options.js"></script>
```

## 主要功能模块

### 1. 文件名处理 (window.HtmlSaverUtils)

#### `extractDomain(url)`
从URL中提取域名，自动移除www前缀。

#### `cleanFilename(text)`
清理文件名，移除特殊字符，保留中文、英文、数字和连字符。

#### `sanitizeFilename(filename)`
更严格的文件名清理，移除文件系统不允许的字符。

#### `generateTimestamp()`
生成时间戳字符串，格式：YYYYMMDD_HHMMSS

#### `generateDate()`
生成日期字符串，格式：YYYYMMDD

#### `generateTime()`
生成时间字符串，格式：HHMMSS

#### `generateTimeDirectoryPath()`
生成时间目录路径，格式：YYYY-MM/YYYY-MM-DD

#### `buildFullFilePath(rootPath, filename)`
构建完整的文件路径，包含时间目录结构。

#### `generateCustomFilename(format, variables)`
根据自定义格式生成文件名。

#### `generateAutoFilename(url, title, settings)`
自动生成文件名，支持多种格式选择。

### 2. Chrome扩展工具 (window.HtmlSaverUtils)

#### `ensureContentScriptInjected(tabId, updateDebugInfo)`
确保content script已注入到指定标签页。

#### `getSettings()`
获取插件设置。

#### `updateSettings(newSettings)`
更新插件设置。

#### `monitorDownload(downloadId, timeout, updateDebugInfo)`
监控下载状态。

### 3. DOM处理工具 (仅在content script环境可用)

#### `processPageHTML(options)`
处理页面HTML，包括CSS、JavaScript、图片处理等。

#### `processCSS(doc)`
处理CSS样式。

#### `removeCSS(doc)`
移除CSS样式。

#### `processJavaScript(doc)`
处理JavaScript。

#### `removeJavaScript(doc)`
移除JavaScript。

#### `processImages(doc)`
处理图片资源。

#### `addMetadata(doc)`
添加保存元数据。

#### `convertRelativePaths(doc)`
转换相对路径为绝对路径。

## 使用示例

### 生成自动文件名
```javascript
// 在任何脚本中使用
const filename = await window.HtmlSaverUtils.generateAutoFilename(
    'https://example.com/page',
    '页面标题',
    { filenameFormat: 'domain_title_timestamp' }
);
// 返回: 'example.com/页面标题_20241027_143022.html'
```

### 确保Content Script注入
```javascript
// 在background.js或popup.js中使用
try {
    await window.HtmlSaverUtils.ensureContentScriptInjected(tabId);
    console.log('Content script注入成功');
} catch (error) {
    console.error('注入失败:', error);
}
```

### 处理页面HTML
```javascript
// 在content script中使用
const processedHTML = window.HtmlSaverUtils.processPageHTML({
    saveImages: true,
    saveCSS: true,
    saveJS: false
});
```

## 重构效果

通过这次重构：

1. **消除重复代码**：移除了约300行重复代码
2. **提高可维护性**：所有公共函数集中管理
3. **统一接口**：所有脚本使用相同的函数接口
4. **模块化设计**：按功能分类组织工具函数
5. **向后兼容**：保留原始实现作为备用方案

## 注意事项

1. **Service Worker环境**：某些DOM相关函数在background.js中不可用
2. **全局依赖**：工具函数依赖window对象，需要在浏览器环境中运行
3. **异步处理**：某些函数返回Promise，需要使用await或.then()
4. **错误处理**：建议在调用工具函数时添加适当的错误处理

## 扩展指南

如需添加新的工具函数：

1. 确定函数属于哪个模块（文件名、Chrome API、DOM等）
2. 在`utils-loader.js`中添加函数实现
3. 如需环境检测，使用`typeof document !== 'undefined'`等条件
4. 更新本文档说明新函数的用法
5. 在相关JS文件中使用新函数替换重复代码