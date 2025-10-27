# HTML页面保存器 - Chrome插件

一个简单易用的Chrome浏览器插件，可以一键保存当前网页为完整的HTML文件，包含CSS样式和JavaScript。

## 功能特性

- ✅ 一键保存当前网页为HTML文件
- ✅ 保持页面完整性，包含CSS和JavaScript
- ✅ 自动处理相对路径为绝对路径
- ✅ 可选择保存的内容类型（图片、CSS、JS）
- ✅ **智能文件命名**：自动生成 `域名_页面标题_时间戳.html` 格式
- ✅ 美观的用户界面
- ✅ 右键菜单支持
- ✅ 快捷键支持（Ctrl+S）

## 安装方法

### 方法一：开发者模式安装（推荐）

1. **下载插件源码**
   ```bash
   git clone <repository-url>
   cd chrome_plugin_for_save_html
   ```

2. **生成图标文件**
   - 打开 `icons/generate-icons.html` 文件
   - 点击对应按钮下载 16x16、48x48、128x128 尺寸的PNG图标
   - 将下载的图标文件重命名为 `icon16.png`、`icon48.png`、`icon128.png`
   - 放置在 `icons/` 文件夹中

3. **在Chrome中安装插件**
   - 打开Chrome浏览器
   - 访问 `chrome://extensions/`
   - 开启右上角的"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目文件夹

4. **验证安装**
   - 插件图标会出现在浏览器工具栏
   - 点击图标测试功能

### 方法二：从Chrome Web Store安装

*即将上架Chrome官方商店*

## 使用方法

### 基本使用

1. **工具栏按钮**
   - 点击浏览器工具栏中的插件图标
   - 在弹窗中设置保存选项
   - 点击"保存页面"按钮

2. **右键菜单**
   - 在页面上右键点击
   - 选择"保存页面为HTML"

3. **快捷键**
   - 打开插件弹窗后按 `Ctrl+S` 快速保存

### 高级选项

- **保存图片资源**：是否包含页面中的图片
- **保存CSS样式**：是否保留页面样式
- **保存JavaScript**：是否保留脚本代码
- **智能文件命名**：自动按 `域名_页面标题_时间戳.html` 格式命名

### 文件命名规则

保存的文件自动按以下格式命名：
```
域名_页面标题_时间戳.html
```

**示例：**
- URL: `https://www.google.com/search?q=chrome`
- 标题: `Google Search`
- 生成文件名: `google.com_GoogleSearch_20241027_143025.html`

**特点：**
- 自动提取域名（移除www前缀）
- 清理特殊字符，只保留字母、数字、中文
- 空格替换为下划线
- 包含精确到秒的时间戳
- 避免文件名冲突

## 文件结构

```
chrome_plugin_for_save_html/
├── manifest.json              # 插件清单文件
├── popup.html                 # 弹窗界面
├── popup.js                   # 弹窗脚本
├── content.js                 # 内容脚本
├── background.js              # 后台脚本
├── styles/
│   └── popup.css             # 弹窗样式
├── icons/
│   ├── icon16.png            # 16x16图标
│   ├── icon48.png            # 48x48图标
│   ├── icon128.png           # 128x128图标
│   ├── generate-icons.html   # 图标生成器
│   └── icon.svg              # SVG图标源文件
├── utils/
│   ├── create-icons.js       # Node.js图标生成脚本
└── README.md                 # 说明文档
```

## 开发说明

### 技术栈

- **Manifest V3**：最新的Chrome扩展API
- **原生JavaScript**：无需依赖外部库
- **HTML5 + CSS3**：现代Web技术
- **Chrome Extensions API**：浏览器扩展API

### 核心组件

- **Manifest**：定义插件配置和权限
- **Popup**：用户交互界面
- **Content Script**：页面内容处理
- **Background Script**：后台任务管理

### 权限说明

- `activeTab`：访问当前活跃标签页
- `downloads`：文件下载权限
- `scripting`：脚本注入权限
- `host_permissions`：访问所有网站的权限

## 调试方法

### 查看日志

1. **Popup调试**：
   - 右键点击插件图标 → "检查弹出内容"

2. **Background调试**：
   - 在 `chrome://extensions/` 页面点击插件的"详细信息"
   - 点击"查看 Service Worker 工作进程"

3. **Content Script调试**：
   - 在目标页面按 `F12` 打开开发者工具
   - 在Console中查看相关日志

### 常见问题

1. **插件无法加载**
   - 检查 `manifest.json` 语法
   - 确认所有文件路径正确
   - 查看Chrome扩展页面的错误信息

2. **保存功能不工作**
   - 检查权限设置
   - 确认Content Script已注入
   - 查看浏览器控制台错误信息

3. **图标显示异常**
   - 确认图标文件存在且格式正确
   - 检查 `manifest.json` 中的图标路径

## 贡献指南

欢迎提交Issue和Pull Request来改进这个插件！

### 开发环境设置

1. 克隆仓库
2. 创建图标文件
3. 在Chrome中加载插件进行测试

### 代码规范

- 使用ES6+语法
- 添加适当的注释
- 遵循Chrome扩展最佳实践
- 保持代码简洁易读

## 许可证

MIT License

## 更新日志

### v1.0.0
- 初始版本发布
- 基本页面保存功能
- 美观的用户界面
- 右键菜单支持
- 快捷键支持

## 联系方式

如有问题或建议，请通过以下方式联系：

- GitHub Issues
- 邮箱：[your-email@example.com]

---

**享受保存网页的便利！** 🚀