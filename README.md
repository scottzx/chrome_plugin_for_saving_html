# 网页保存器 - Chrome插件

一个简单易用的Chrome浏览器插件，可以一键保存当前网页为HTML或Markdown格式，有助于个人信息的持久化保存。

## 功能特性

### 🚀 核心功能
- ✅ **双格式保存**：支持HTML和Markdown两种格式
- ✅ **完整页面保存**：保持页面完整性，包含CSS和JavaScript
- ✅ **智能路径处理**：自动处理相对路径为绝对路径
- ✅ **内容选择性保存**：可选择保存的内容类型（图片、CSS、JS）
- ✅ **智能文件命名**：自动生成 `域名_页面标题_时间戳.格式` 格式

### 🛡️ 隐私与安全
- ✅ **纯本地工具**：所有处理在本地完成，无需网络请求
- ✅ **无后台服务**：不依赖任何服务器或云服务
- ✅ **零数据泄漏**：您的浏览数据永远不会离开您的设备
- ✅ **离线工作**：无需网络连接即可正常使用

### 🎯 用户体验
- ✅ **设置个性化**：可自定义保存选项和偏好设置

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

## 💡 为什么选择网页保存器？

### 📚 个人信息持久化
- **知识积累**：保存有价值的学习资料、技术文档、研究论文
- **灵感记录**：快速保存创意灵感、设计参考、文章素材
- **工作存档**：备份重要项目文档、会议纪要、技术方案
- **收藏管理**：构建个人数字图书馆，永久保存喜爱的内容

### 🔒 隐私保护优先
- **本地处理**：所有数据转换和处理都在您的设备上完成
- **无云依赖**：不依赖第三方服务，避免数据泄露风险
- **完全控制**：您拥有对保存数据的完全控制权
- **离线可用**：即使没有网络连接也能正常使用

### 🌐 格式灵活性
- **HTML格式**：保持原始页面样式和交互效果
- **Markdown格式**：纯文本格式，便于编辑和版本控制
- **智能转换**：自动清理冗余代码，保留核心内容
- **跨平台兼容**：保存的文件可在任何设备上查看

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

- **保存格式选择**：HTML或Markdown格式
- **内容类型选择**：图片、CSS样式、JavaScript代码
- **智能文件命名**：自动按 `域名_页面标题_时间戳.格式` 命名

### 文件命名规则

保存的文件自动按以下格式命名：
```
域名_页面标题_时间戳.格式
```

**示例：**
- URL: `https://www.google.com/search?q=chrome`
- 标题: `Google Search`
- HTML格式: `google.com_GoogleSearch_20241027_143025.html`
- Markdown格式: `google.com_GoogleSearch_20241027_143025.md`

**特点：**
- 自动提取域名（移除www前缀）
- 清理特殊字符，只保留字母、数字、中文
- 空格替换为下划线
- 包含精确到秒的时间戳
- 避免文件名冲突
- 根据保存格式自动添加文件扩展名

## 文件结构

```
chrome_plugin_for_save_html/
├── manifest.json              # 插件清单文件 (Chrome Extension V3)
├── popup.html                 # 弹窗界面
├── popup.js                   # 弹窗脚本逻辑
├── options.html               # 设置页面
├── options.js                 # 设置页面脚本
├── content.js                 # 内容脚本 (页面DOM操作)
├── background.js              # 后台服务脚本
├── styles/                    # 样式文件目录
│   ├── popup.css             # 弹窗界面样式
│   └── options.css           # 设置页面样式
├── utils/                     # 工具函数库
│   ├── utils-loader.js       # 工具函数加载器
│   ├── dom-utils.js          # DOM操作工具
│   ├── chrome-utils.js       # Chrome扩展API工具
│   ├── filename-utils.js     # 文件名处理工具
│   ├── constants.js          # 常量定义
│   ├── turndown.js           # HTML到Markdown转换库
│   ├── create-icons.js       # 图标生成脚本
│   └── README.md             # 工具库文档
├── icons/                     # 图标资源目录
│   ├── icon16.png            # 16x16图标
│   ├── icon48.png            # 48x48图标
│   ├── icon128.png           # 128x128图标
│   ├── icon.svg              # SVG矢量图标
│   ├── generate-icons.html   # 图标生成器网页版
│   └── placeholder-icons.js   # 占位图标脚本
├── docs/                      # 项目文档目录
│   ├── INSTALL.md            # 安装指南
│   ├── MARKDOWN_FEATURE_SUMMARY.md  # Markdown功能说明
│   ├── REFACTOR_SUMMARY.md   # 重构总结
│   ├── SETTINGS_FEATURE.md   # 设置功能说明
│   ├── TIME_STRUCTURE_FEATURE.md    # 时间结构功能
│   └── verification.md       # 功能验证文档
├── unpackage/                 # 打包输出目录
│   ├── html_saver_extension_clean.zip  # 清洁版插件包
│   └── html_saver_extension.zip       # 完整版插件包
├── .gitignore                 # Git忽略文件配置
└── README.md                  # 项目说明文档
```

## 开发说明

### 技术栈

- **Manifest V3**：最新的Chrome扩展API规范
- **原生JavaScript (ES6+)**：现代JavaScript语法，无需外部依赖
- **HTML5 + CSS3**：现代Web标准和样式技术
- **Chrome Extensions API**：完整的浏览器扩展功能API
- **Turndown.js**：高质量的HTML到Markdown转换库
- **模块化工具库**：自定义的工具函数系统，支持代码复用

### 核心组件

- **Manifest**：定义插件配置、权限和资源映射
- **Popup**：主要的用户交互界面，支持格式选择和设置
- **Options Page**：详细的设置页面，支持个性化配置
- **Content Script**：页面内容处理，DOM操作和HTML提取
- **Background Service Worker**：后台任务管理和API协调
- **Utils Library**：模块化工具库，提供通用功能函数
- **Styles**：响应式CSS样式系统，适配不同界面

### 权限说明

- `activeTab`：访问当前活跃标签页的内容
- `downloads`：文件下载权限，支持保存HTML和Markdown文件
- `scripting`：脚本注入权限，用于页面内容处理
- `storage`：本地存储权限，保存用户设置和偏好
- `host_permissions`：访问所有网站的权限 (http/https/file协议)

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

## 🆕 更新日志

### v1.0.0
- 初始版本发布
- ✅ 双格式保存支持（HTML + Markdown）
- ✅ 智能文件命名系统
- ✅ 模块化工具库架构
- ✅ 完整的设置页面系统
- ✅ Turndown.js集成，高质量HTML到Markdown转换
- ✅ 零数据泄漏的本地处理机制
- ✅ 响应式用户界面设计
- ✅ 完善的文档体系

## 联系方式

如有问题或建议，请通过以下方式联系：

- GitHub Issues
- 邮箱：[your-email@example.com]

---

## 🌟 核心价值

> **本地工具，隐私优先** - 您的数据永远属于您自己
> **双格式支持** - HTML保真度，Markdown便于编辑
> **零依赖运行** - 无需网络，无后台服务，无数据泄漏

**开始构建您的个人数字图书馆！** 🚀📚