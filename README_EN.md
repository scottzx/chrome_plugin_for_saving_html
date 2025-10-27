# Web Page Saver - Chrome Extension

A simple yet powerful Chrome browser extension that allows you to save current web pages as HTML or Markdown files with one click, helping you preserve valuable information locally.

## Features

### 🚀 Core Features
- ✅ **Dual Format Support**: Save pages in both HTML and Markdown formats
- ✅ **Complete Page Preservation**: Maintains page integrity including CSS and JavaScript
- ✅ **Smart Path Handling**: Automatically converts relative paths to absolute paths
- ✅ **Selective Content Saving**: Choose which content types to save (images, CSS, JS)
- ✅ **Intelligent File Naming**: Auto-generates files with `domain_pagetitle_timestamp.extension` format

### 🛡️ Privacy & Security
- ✅ **Purely Local Tool**: All processing happens locally, no network requests required
- ✅ **No Backend Services**: No reliance on servers or cloud services
- ✅ **Zero Data Leakage**: Your browsing data never leaves your device
- ✅ **Offline Operation**: Works perfectly without internet connection

### 🎯 User Experience
- ✅ **Customizable Settings**: Personalize save options and preferences

## Installation Methods

### Method 1: Developer Mode Installation (Recommended)

1. **Download Extension Source Code**
   ```bash
   git clone https://github.com/scottzx/chrome_plugin_for_saving_html.git
   cd chrome_plugin_for_save_html
   ```

2. **Generate Icon Files**
   - Open the `icons/generate-icons.html` file in your browser
   - Click the corresponding buttons to download 16x16, 48x48, 128x128 PNG icons
   - Rename the downloaded icon files to `icon16.png`, `icon48.png`, `icon128.png`
   - Place them in the `icons/` folder

3. **Install Extension in Chrome**
   - Open Chrome browser
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right corner
   - Click "Load unpacked extension"
   - Select the project folder

4. **Verify Installation**
   - The extension icon will appear in the browser toolbar
   - Click the icon to test functionality

### Method 2: Install from Chrome Web Store

*Coming soon to the official Chrome store*

## 💡 Why Choose Web Page Saver?

### 📚 Personal Information Preservation
- **Knowledge Accumulation**: Save valuable learning materials, technical documentation, research papers
- **Inspiration Recording**: Quickly capture creative ideas, design references, article materials
- **Work Archiving**: Backup important project documents, meeting notes, technical solutions
- **Collection Management**: Build your personal digital library, permanently save favorite content

### 🔒 Privacy-First Approach
- **Local Processing**: All data conversion and processing happens on your device
- **No Cloud Dependency**: No reliance on third-party services, avoiding data leakage risks
- **Complete Control**: You have full control over your saved data
- **Offline Available**: Works perfectly even without internet connection

### 🌐 Format Flexibility
- **HTML Format**: Preserves original page styling and interactive effects
- **Markdown Format**: Plain text format, easy to edit and version control
- **Smart Conversion**: Automatically cleans redundant code while preserving core content
- **Cross-Platform Compatible**: Saved files can be viewed on any device

## Usage Guide

### Basic Usage

1. **Toolbar Button**
   - Click the extension icon in the browser toolbar
   - Set save options in the popup
   - Click the "Save Page" button

2. **Right-Click Menu**
   - Right-click anywhere on the page
   - Select "Save Page as HTML"

3. **Keyboard Shortcut**
   - Press `Ctrl+S` after opening the extension popup for quick save

### Advanced Options

- **Format Selection**: Choose between HTML or Markdown format
- **Content Type Selection**: Select images, CSS styles, JavaScript code
- **Smart File Naming**: Automatic naming with `domain_pagetitle_timestamp.extension`

### File Naming Convention

Saved files are automatically named using the following format:
```
domain_pagetitle_timestamp.extension
```

**Examples:**
- URL: `https://www.google.com/search?q=chrome`
- Title: `Google Search`
- HTML format: `google.com_GoogleSearch_20241027_143025.html`
- Markdown format: `google.com_GoogleSearch_20241027_143025.md`

**Features:**
- Automatically extracts domain name (removes www prefix)
- Cleans special characters, keeps only letters, numbers, Chinese characters
- Replaces spaces with underscores
- Includes precise timestamp to seconds
- Avoids filename conflicts
- Automatically adds file extension based on save format

## File Structure

```
chrome_plugin_for_save_html/
├── manifest.json              # Extension manifest file (Chrome Extension V3)
├── popup.html                 # Popup interface
├── popup.js                   # Popup script logic
├── options.html               # Settings page
├── options.js                 # Settings page script
├── content.js                 # Content script (page DOM manipulation)
├── background.js              # Background service script
├── styles/                    # Styles directory
│   ├── popup.css             # Popup interface styles
│   └── options.css           # Settings page styles
├── utils/                     # Utility functions library
│   ├── utils-loader.js       # Utility functions loader
│   ├── dom-utils.js          # DOM manipulation utilities
│   ├── chrome-utils.js       # Chrome extension API utilities
│   ├── filename-utils.js     # Filename processing utilities
│   ├── constants.js          # Constants definition
│   ├── turndown.js           # HTML to Markdown conversion library
│   ├── create-icons.js       # Icon generation script
│   └── README.md             # Utilities library documentation
├── icons/                     # Icon resources directory
│   ├── icon16.png            # 16x16 icon
│   ├── icon48.png            # 48x48 icon
│   ├── icon128.png           # 128x128 icon
│   ├── icon.svg              # SVG vector icon
│   ├── generate-icons.html   # Icon generator web version
│   └── placeholder-icons.js   # Placeholder icon script
├── docs/                      # Project documentation directory
│   ├── INSTALL.md            # Installation guide
│   ├── MARKDOWN_FEATURE_SUMMARY.md  # Markdown feature documentation
│   ├── REFACTOR_SUMMARY.md   # Refactoring summary
│   ├── SETTINGS_FEATURE.md   # Settings feature documentation
│   ├── TIME_STRUCTURE_FEATURE.md    # Time structure feature
│   └── verification.md       # Feature verification documentation
├── unpackage/                 # Package output directory
│   ├── html_saver_extension_clean.zip  # Clean extension package
│   └── html_saver_extension.zip       # Complete extension package
├── .gitignore                 # Git ignore file configuration
├── README.md                  # Project documentation (Chinese)
└── README_EN.md               # Project documentation (English)
```

## Development Notes

### Tech Stack

- **Manifest V3**: Latest Chrome extension API specification
- **Native JavaScript (ES6+)**: Modern JavaScript syntax, no external dependencies
- **HTML5 + CSS3**: Modern web standards and styling technologies
- **Chrome Extensions API**: Complete browser extension functionality API
- **Turndown.js**: High-quality HTML to Markdown conversion library
- **Modular Utility Library**: Custom utility function system supporting code reuse

### Core Components

- **Manifest**: Defines extension configuration, permissions, and resource mapping
- **Popup**: Main user interaction interface supporting format selection and settings
- **Options Page**: Detailed settings page supporting personalized configuration
- **Content Script**: Page content processing, DOM manipulation, and HTML extraction
- **Background Service Worker**: Background task management and API coordination
- **Utils Library**: Modular utility library providing common functionality
- **Styles**: Responsive CSS style system adapted to different interfaces

### Permissions Explanation

- `activeTab`: Access content of the currently active tab
- `downloads`: File download permission for saving HTML and Markdown files
- `scripting`: Script injection permission for page content processing
- `storage`: Local storage permission for saving user settings and preferences
- `host_permissions`: Access all websites permission (http/https/file protocols)

## Debugging Guide

### Viewing Logs

1. **Popup Debugging**:
   - Right-click extension icon → "Inspect popup"

2. **Background Debugging**:
   - Click extension details on `chrome://extensions/` page
   - Click "View Service Worker"

3. **Content Script Debugging**:
   - Press `F12` on target page to open developer tools
   - View relevant logs in Console

### Common Issues

1. **Extension Fails to Load**
   - Check `manifest.json` syntax
   - Confirm all file paths are correct
   - View error messages in Chrome extensions page

2. **Save Function Not Working**
   - Check permission settings
   - Confirm Content Script is injected
   - View browser console error messages

3. **Icon Display Issues**
   - Confirm icon files exist and are in correct format
   - Check icon paths in `manifest.json`

## Contributing Guidelines

Welcome to submit Issues and Pull Requests to improve this extension!

### Development Environment Setup

1. Clone repository
2. Create icon files
3. Load extension in Chrome for testing

### Code Standards

- Use ES6+ syntax
- Add appropriate comments
- Follow Chrome extension best practices
- Keep code clean and readable

## License

MIT License

## 🆕 Changelog

### v1.0.0
- Initial version release
- ✅ Dual format save support (HTML + Markdown)
- ✅ Smart file naming system
- ✅ Modular utility library architecture
- ✅ Complete settings page system
- ✅ Turndown.js integration, high-quality HTML to Markdown conversion
- ✅ Zero data leakage local processing mechanism
- ✅ Responsive user interface design
- ✅ Comprehensive documentation system

## Contact

For questions or suggestions, please contact through:

- GitHub Issues
- Email: [your-email@example.com]

---

## 🌟 Core Values

> **Local Tool, Privacy First** - Your data always belongs to you
> **Dual Format Support** - HTML fidelity, Markdown editability
> **Zero Dependency Operation** - No internet, no backend, no data leakage

**Start building your personal digital library today!** 🚀📚