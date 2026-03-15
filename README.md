# Claude Code Viewer

<div align="center">

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?logo=google-chrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License](https://img.shields.io/badge/license-MIT-blue)

**一款优雅的 Chrome 浏览器扩展，用于查看 Claude Code 聊天历史记录**

[功能特性](#功能特性) • [快速开始](#快速开始) • [使用指南](#使用指南) • [技术架构](#技术架构)

</div>

---

## 📖 目录

- [项目简介](#项目简介)
- [功能特性](#功能特性)
- [预览截图](#预览截图)
- [系统要求](#系统要求)
- [安装步骤](#安装步骤)
- [使用指南](#使用指南)
- [支持的目录格式](#支持的目录格式)
- [技术架构](#技术架构)
- [项目结构](#项目结构)
- [开发指南](#开发指南)
- [常见问题](#常见问题)
- [故障排查](#故障排查)
- [贡献指南](#贡献指南)
- [许可证](#许可证)
- [致谢](#致谢)

---

## 🎯 项目简介

**Claude Code Viewer** 是一款专为 Claude Code 用户设计的浏览器扩展，让你能够轻松查看和管理你的 AI 对话历史记录。

### 为什么需要这个扩展？

在使用 Claude Code 进行开发时，所有的对话记录都会保存在本地目录中。原本的查看方式需要：
- ❌ 运行本地服务器
- ❌ 使用命令行工具
- ❌ 手动解析 JSONL 文件

**Claude Code Viewer** 让这一切变得简单：
- ✅ 无需服务器，直接在浏览器中查看
- ✅ 优雅的图形界面
- ✅ 支持多种目录格式
- ✅ 显示详细的对话信息和时间戳

---

## ✨ 功能特性

### 核心功能

- 🔍 **会话浏览**
  - 自动扫描并列出所有对话会话
  - 显示每个会话的消息数量
  - 显示文件大小和最后修改时间
  - 按时间倒序排列，最新会话优先

- 💬 **消息查看**
  - 查看完整的对话内容
  - 区分用户和助手的消息
  - 精确到秒的时间戳显示
  - 支持长文本内容的显示

- 📁 **多格式支持**
  - 新格式目录：`.claude/projects/-Users-feng/`
  - 旧格式目录：`.claude/transcripts/`
  - 直接目录扫描：自动适配不同目录结构

- 🎨 **优雅界面**
  - 简洁现代的 UI 设计
  - 响应式布局，最大 800x600px
  - 流畅的视图切换动画
  - 清晰的视觉层次

### 技术亮点

- 🚀 **纯前端实现**：无需后端服务器
- 🔒 **隐私安全**：所有数据仅在本地处理
- ⚡ **高性能**：使用 File System Access API
- 📦 **零依赖**：不依赖任何第三方库
- 🔄 **Manifest V3**：符合最新 Chrome 扩展标准

---

## 📸 预览截图

### 会话列表视图
```
┌─────────────────────────────────────┐
│  Claude Code Viewer    [选择目录]   │
├─────────────────────────────────────┤
│                                     │
│  找到 42 个会话                      │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ agent-abc123                  │  │
│  │ 156 条消息 · 2024/03/15 14:30  │  │
│  │ · 125.3 KB                    │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ session-xyz789                │  │
│  │ 89 条消息 · 2024/03/14 09:15  │  │
│  │ · 67.8 KB                     │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### 消息详情视图
```
┌─────────────────────────────────────┐
│  [← 返回]      agent-abc123         │
├─────────────────────────────────────┤
│                                     │
│  ┌───────────────────────────────┐  │
│  │ 用户                          │  │
│  │ 2024/03/15 14:30:25           │  │
│  │                               │  │
│  │ 帮我写一个快速排序函数...     │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ 助手                          │  │
│  │ 2024/03/15 14:30:28           │  │
│  │                               │  │
│  │ 好的，我来帮你实现...         │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

---

## 💻 系统要求

### 必需条件

- **浏览器**: Google Chrome 版本 86 或更高
- **操作系统**:
  - Windows 10/11
  - macOS 10.15+
  - Linux (Chrome OS)
- **权限**: 文件系统访问权限（需用户授权）

### 推荐配置

- 屏幕分辨率: 1280x720 或更高
- 可用磁盘空间: 至少 100MB（用于聊天记录文件）

---

## 🚀 安装步骤

### 方法一：开发者模式安装（推荐）

1. **下载源码**
   ```bash
   git clone https://github.com/feng/claude-viewer-extension.git
   cd claude-viewer-extension
   ```

2. **打开 Chrome 扩展管理页面**
   - 在地址栏输入: `chrome://extensions/`
   - 或点击菜单 → 更多工具 → 扩展程序

3. **启用开发者模式**
   - 点击右上角的"开发者模式"开关

4. **加载扩展**
   - 点击"加载已解压的扩展程序"按钮
   - 选择项目文件夹: `/path/to/claude-viewer-extension`

5. **确认安装**
   - 扩展列表中出现 "Claude Code Viewer"
   - 浏览器工具栏显示扩展图标

### 方法二：从 Chrome Web Store 安装

> ⚠️ **注意**: 该扩展目前未上架 Chrome Web Store，请使用方法一安装。

---

## 📖 使用指南

### 基本使用流程

#### 1. 选择目录

1. 点击浏览器工具栏的扩展图标
2. 点击"选择目录"按钮
3. 在弹出的文件选择器中，选择以下目录之一：
   - Claude Code 根目录: `~/.claude/`
   - 或包含会话文件的父目录

4. 授权扩展访问文件系统

#### 2. 浏览会话

- 扩展会自动扫描并列出所有会话
- 每个会话显示：
  - 会话名称
  - 消息数量
  - 最后修改时间
  - 文件大小

#### 3. 查看对话

- 点击任意会话查看详细内容
- 使用"← 返回"按钮回到会话列表

### 高级技巧

1. **快速查找会话**
   - 会话按时间倒序排列
   - 最新的会话显示在顶部

2. **识别 Agent 会话**
   - `agent-` 开头的会话是使用 Agent 模式的对话
   - 这些是真正的对话，格式与其他会话相同

3. **重新加载目录**
   - 关闭并重新打开扩展弹出窗口
   - 再次点击"选择目录"按钮

---

## 📁 支持的目录格式

### 新格式目录（推荐）

Claude Code 新版本使用的目录结构：

```
~/.claude/
└── projects/
    └── -Users-feng/
        ├── agent-abc123.jsonl
        ├── session-xyz789.jsonl
        └── ...
```

### 旧格式目录

Claude Code 旧版本使用的目录结构：

```
~/.claude/
└── transcripts/
    ├── agent-abc123.jsonl
    ├── session-xyz789.jsonl
    └── ...
```

### 直接目录

如果你直接选择了包含 `.jsonl` 文件的目录：

```
/any/directory/
    ├── agent-abc123.jsonl
    ├── session-xyz789.jsonl
    └── ...
```

### 自动检测

扩展会自动检测并适配以上三种格式，无需手动配置。

---

## 🏗️ 技术架构

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Chrome Extension API | Manifest V3 | 扩展基础框架 |
| File System Access API | - | 文件系统访问 |
| JavaScript | ES2020+ | 核心逻辑 |
| CSS3 | - | 界面样式 |
| HTML5 | - | 页面结构 |

### 核心技术

#### File System Access API

使用现代浏览器 API 直接访问本地文件系统：

```javascript
// 选择目录
const dirHandle = await window.showDirectoryPicker({
  mode: 'read',
  startIn: 'documents'
});

// 遍历目录
for await (const [name, entry] of dirHandle.entries()) {
  if (entry.kind === 'file' && name.endsWith('.jsonl')) {
    // 处理文件
  }
}
```

#### JSONL 解析

支持 Claude Code 的两种 JSONL 格式：

**新格式**：
```json
{"message": {"role": "user", "content": "Hello"}, "timestamp": "2024-03-15T10:30:00Z"}
```

**旧格式**：
```json
{"type": "user", "content": "Hello", "timestamp": "2024-03-15T10:30:00Z"}
```

### 架构设计

```
┌─────────────────────────────────────┐
│         popup.html (UI)             │
├─────────────────────────────────────┤
│         popup.js (Logic)            │
│  ┌───────────────────────────────┐  │
│  │   File System Access API      │  │
│  ├───────────────────────────────┤  │
│  │   JSONL Parser                │  │
│  ├───────────────────────────────┤  │
│  │   Session Manager             │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│         popup.css (Styles)          │
└─────────────────────────────────────┘
```

### 设计原则

1. **纯前端实现**: 所有逻辑在浏览器中运行，无需服务器
2. **零依赖**: 不使用任何第三方库，保持轻量
3. **用户隐私**: 数据仅在本地处理，不上传到云端
4. **性能优化**: 使用异步操作，避免阻塞 UI

---

## 📂 项目结构

```
claude-viewer-extension/
├── manifest.json              # 扩展配置文件
├── popup.html                 # 主界面 HTML
├── popup.css                  # 界面样式
├── popup.js                   # 核心逻辑
├── background.js              # Service Worker（保留未使用）
├── lib/
│   └── jsonl-parser-browser.js  # JSONL 解析器
├── icons/                     # 扩展图标
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── .gitignore                # Git 忽略文件
├── README.md                 # 项目文档
└── LICENSE                   # 许可证
```

### 文件说明

| 文件 | 行数 | 说明 |
|------|------|------|
| `manifest.json` | ~17 | 扩展配置，声明权限和入口点 |
| `popup.html` | ~38 | UI 结构，定义视图布局 |
| `popup.css` | ~200 | 样式定义，响应式设计 |
| `popup.js` | ~406 | 核心逻辑，文件操作和 UI 交互 |
| `jsonl-parser-browser.js` | ~293 | JSONL 解析器，支持新旧格式 |

---

## 🛠️ 开发指南

### 开发环境设置

1. **克隆仓库**
   ```bash
   git clone https://github.com/feng/claude-viewer-extension.git
   cd claude-viewer-extension
   ```

2. **在 Chrome 中加载扩展**
   - 打开 `chrome://extensions/`
   - 启用"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目目录

3. **开发调试**
   - 修改代码后，在扩展页面点击刷新图标
   - 右键点击扩展图标 → 检查弹出内容
   - 打开 DevTools 查看 console 输出

### 调试技巧

#### 查看 Console 日志

1. 打开扩展弹出窗口
2. 右键点击扩展窗口
3. 选择"检查"
4. 切换到 Console 标签页

#### 常用日志

```javascript
// 查看扫描策略
console.log('策略 1: 找到 X 个会话');

// 查看文件读取
console.log('读取文件:', sessionName);

// 查看错误信息
console.error('加载会话失败:', error);
```

### 代码规范

- **命名**: 使用 camelCase
- **注释**: 关键逻辑添加中文注释
- **格式**: 使用 2 空格缩进
- **异步**: 优先使用 async/await

### 添加新功能

#### 示例：添加搜索功能

1. 在 `popup.html` 中添加搜索框：
```html
<input type="text" id="searchInput" placeholder="搜索会话...">
```

2. 在 `popup.js` 中实现搜索逻辑：
```javascript
const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = sessions.filter(s =>
    s.name.toLowerCase().includes(query)
  );
  renderSessions(filtered);
});
```

3. 重新加载扩展测试

---

## ❓ 常见问题

### Q1: 为什么扩展无法读取我的文件？

**A**: 确保你选择了正确的目录：
- 新格式: `~/.claude/` (包含 `projects/` 子目录)
- 旧格式: 任何包含 `transcripts/` 子目录的目录
- 直接目录: 包含 `.jsonl` 文件的目录

### Q2: 显示"未找到会话"怎么办？

**A**: 检查以下几点：
1. 确认选择的目录包含 `.jsonl` 文件
2. 确认文件格式正确
3. 打开 DevTools 查看错误日志

### Q3: 消息数量显示为 0？

**A**: 可能的原因：
1. 文件正在被写入，等待操作完成
2. 文件格式不标准
3. 文件为空或损坏

### Q4: 时间显示不正确？

**A**: 时间戳来自文件本身，如果显示不准确：
1. 检查系统时区设置
2. 确认 `.jsonl` 文件中的时间戳

### Q5: 能否编辑会话内容？

**A**: 当前版本仅支持查看，不支持编辑。这是为了保护数据安全。

### Q6: 扩展会上传我的数据吗？

**A**: **绝对不会**。所有数据处理都在本地进行，扩展不联网，不收集任何信息。

### Q7: 支持其他浏览器吗？

**A**: 目前仅支持 Chrome 及 Chromium 系浏览器（Edge、Brave 等）。未来可能支持 Firefox。

### Q8: 如何卸载扩展？

**A**:
1. 打开 `chrome://extensions/`
2. 找到 "Claude Code Viewer"
3. 点击"移除"按钮

---

## 🔧 故障排查

### 问题 1: 扩展无法加载

**症状**: 加载扩展时显示错误

**解决方案**:
1. 检查 `manifest.json` 语法是否正确
2. 确认所有必需文件都存在
3. 查看 Chrome 扩展页面的错误提示

### 问题 2: 点击"选择目录"无反应

**症状**: 点击按钮后没有弹出文件选择器

**解决方案**:
1. 确认 Chrome 版本 ≥ 86
2. 检查是否在 HTTPS 环境或 localhost
3. 重启浏览器后重试

### 问题 3: 会话列表空白

**症状**: 选择目录后不显示任何会话

**解决方案**:
1. 打开 DevTools 查看日志
2. 确认目录结构正确
3. 检查 `.jsonl` 文件权限

### 问题 4: 点击会话无反应

**症状**: 点击会话项后不显示详情

**解决方案**:
1. 刷新扩展
2. 检查 Console 是否有错误
3. 重新选择目录

### 问题 5: 样式显示异常

**症状**: 界面布局错乱或样式丢失

**解决方案**:
1. 确认 `popup.css` 文件存在
2. 检查浏览器是否缩放页面
3. 清除浏览器缓存

---

## 🤝 贡献指南

我们欢迎所有形式的贡献！

### 贡献方式

1. **报告 Bug**: 在 Issues 中提交问题报告
2. **建议功能**: 在 Issues 中提出新功能建议
3. **提交代码**: 提交 Pull Request
4. **完善文档**: 改进 README 或代码注释

### 提交代码流程

1. **Fork 仓库**
   ```bash
   # 在 GitHub 上点击 Fork 按钮
   ```

2. **克隆你的 Fork**
   ```bash
   git clone https://github.com/your-username/claude-viewer-extension.git
   cd claude-viewer-extension
   ```

3. **创建特性分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **提交更改**
   ```bash
   git add .
   git commit -m "Add: your feature description"
   ```

5. **推送到 GitHub**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **创建 Pull Request**
   - 在 GitHub 上打开你的 Fork
   - 点击 "New Pull Request"
   - 填写 PR 描述

### 代码审查标准

- ✅ 代码符合项目规范
- ✅ 添加必要的注释
- ✅ 测试通过
- ✅ 更新相关文档

### 代码风格

```javascript
// 好的示例
async function loadSessions() {
  try {
    const sessions = await listSessions();
    renderSessions(sessions);
  } catch (error) {
    console.error('加载失败:', error);
    showError(error.message);
  }
}

// 避免的示例
function loadSessions(){
  var sessions=listSessions();
  renderSessions(sessions);
}
```

---

## 📜 许可证

本项目采用 [MIT License](LICENSE) 开源许可证。

```
MIT License

Copyright (c) 2024 Feng

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 致谢

### 感谢以下项目和技术

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)
- [Claude Code](https://github.com/anthropics/claude-code) - 提供了优秀的 AI 编程助手

### 特别感谢

- **Anthropic** - 开发了强大的 Claude AI
- **Chrome 开发团队** - 提供了优秀的扩展平台
- **开源社区** - 所有贡献者和使用者

---

## 📞 联系方式

- **作者**: Feng
- **GitHub**: [@feng](https://github.com/feng)
- **项目地址**: [https://github.com/feng/claude-viewer-extension](https://github.com/feng/claude-viewer-extension)
- **问题反馈**: [GitHub Issues](https://github.com/feng/claude-viewer-extension/issues)

---

## 🗺️ 开发路线图

### v1.0 (当前版本)
- ✅ 基础会话浏览功能
- ✅ 消息详情查看
- ✅ 多格式目录支持
- ✅ 消息统计
- ✅ 时间戳显示

### v1.1 (计划中)
- ⏳ 会话搜索功能
- ⏳ 会话导出功能（Markdown/JSON）
- ⏳ 深色模式支持
- ⏳ 会话收藏功能

### v1.2 (未来计划)
- ⏳ 会话标签分类
- ⏳ 统计图表展示
- ⏳ 多语言支持
- ⏳ Firefox 版本

### v2.0 (长期规划)
- ⏳ 会话编辑功能
- ⏳ 云端同步支持
- ⏳ AI 搜索功能
- ⏳ 移动端适配

---

## 🌟 Star History

如果这个项目对你有帮助，请给它一个 ⭐ Star！

[![Star History Chart](https://api.star-history.com/svg?repos=feng/claude-viewer-extension&type=Date)](https://star-history.com/#feng/claude-viewer-extension&Date)

---

<div align="center">

**Made with ❤️ by [Feng](https://github.com/feng)**

[⬆ 返回顶部](#claude-code-viewer)

</div>
