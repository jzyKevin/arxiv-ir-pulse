# 📚 ArXiv IR Pulse

<div align="center">

[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**智能追踪 ArXiv 信息检索领域最新论文，AI 驱动的学术文献推送系统**

*🤖 本项目借助 Cursor AI 编辑器和 Google Gemini 辅助开发*

[English](#) | [简体中文](#)

</div>

---

## ✨ 项目简介

**ArXiv IR Pulse** 是一个现代化的学术论文追踪系统，专门为信息检索（CS.IR）领域的研究人员和学生设计。它能够自动从 ArXiv 获取最新论文，并利用大语言模型（LLM）进行智能分析，生成中文摘要和关键要点，帮助您快速掌握领域动态。

### 🎯 核心特性

- 📡 **自动获取论文** - 实时从 ArXiv API 获取 CS.IR 领域最新论文
- 🤖 **AI 智能分析** - 使用 LLM 生成中文摘要、提取关键要点、评估相关性
- 💾 **智能缓存系统** - 双层缓存机制，大幅提升加载速度
  - 论文数据按天缓存，自动更新
  - AI 分析结果永久缓存，避免重复生成
- ⭐ **论文收藏管理** - 标记和管理感兴趣的论文
- 📰 **Newsletter 生成** - 自动生成专业的中文学术简报
- 🔍 **智能搜索过滤** - 快速查找目标论文
- 📊 **缓存统计面板** - 实时查看缓存命中率和存储使用情况
- 🎨 **现代化 UI** - 响应式设计，支持桌面端和移动端
- 🌐 **多代理切换** - 自动故障转移，保证服务稳定性

---

## 🚀 快速开始

### 前置要求

- **Node.js** >= 18.0.0
- **npm** 或 **yarn** 或 **pnpm**
- **LLM API Key** (OpenAI / DeepSeek / 本地 Ollama)

### 安装步骤

1. **克隆项目**

```bash
git clone https://github.com/jzyKevin/arxiv-ir-pulse.git
cd arxiv-ir-pulse
```

2. **安装依赖**

```bash
npm install
```

3. **配置 API**

打开 `services/geminiService.ts` 文件，修改以下配置：

```typescript
// 1. API 端点
const API_ENDPOINT = "https://api.openai.com/v1/chat/completions"; 

// 2. 您的 API Key（⚠️ 重要：请替换为您自己的 API Key）
const API_KEY = "sk-your-api-key-here";

// 3. 模型名称
const MODEL_NAME = "gpt-4o"; // 或 "gpt-3.5-turbo", "deepseek-chat" 等
```

#### 🔑 API 配置选项

**选项 1：使用 OpenAI API**
```typescript
const API_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const API_KEY = "sk-your-openai-api-key";
const MODEL_NAME = "gpt-4o";
```

**选项 2：使用 DeepSeek API（推荐，性价比高）**
```typescript
const API_ENDPOINT = "https://api.deepseek.com/v1/chat/completions";
const API_KEY = "your-deepseek-api-key";
const MODEL_NAME = "deepseek-chat";
```

**选项 3：使用本地 Ollama（完全免费）**
```typescript
const API_ENDPOINT = "http://localhost:11434/v1/chat/completions";
const API_KEY = ""; // 本地不需要 API Key
const MODEL_NAME = "llama3"; // 或其他已安装的模型
```

> ⚠️ **安全提示**：请勿将包含真实 API Key 的代码提交到公共仓库！建议使用环境变量或配置文件管理密钥。

4. **启动开发服务器**

```bash
npm run dev
```

5. **访问应用**

打开浏览器访问：`http://localhost:5173`

---

## 📦 构建部署

### 构建生产版本

```bash
npm run build
```

生成的静态文件将位于 `dist` 目录，可以部署到任何静态托管服务：

- [Vercel](https://vercel.com/)
- [Netlify](https://www.netlify.com/)
- [GitHub Pages](https://pages.github.com/)
- [Cloudflare Pages](https://pages.cloudflare.com/)

### 预览构建结果

```bash
npm run preview
```

---

## 🛠️ 技术栈

### 前端框架
- **React 19** - 用户界面
- **TypeScript** - 类型安全
- **Vite** - 构建工具

### UI 组件
- **Tailwind CSS** - 样式框架（通过内联样式实现）
- **Lucide React** - 图标库

### 核心功能
- **ArXiv API** - 论文数据源
- **OpenAI-Compatible API** - AI 分析
- **localStorage** - 本地缓存

### 开发工具
- **ESLint** - 代码检查
- **TypeScript** - 类型检查

---

## 📂 项目结构

```
arxiv-ir-pulse/
├── components/              # React 组件
│   ├── PaperCard.tsx       # 论文卡片
│   ├── NewsletterPreview.tsx  # Newsletter 预览
│   └── CacheManager.tsx    # 缓存管理器
├── services/               # 服务层
│   ├── arxivService.ts     # ArXiv API 交互
│   └── geminiService.ts    # LLM API 交互
├── types.ts                # TypeScript 类型定义
├── App.tsx                 # 主应用组件
├── index.tsx               # 入口文件
├── index.html              # HTML 模板
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
└── package.json            # 项目依赖
```

---

## 🎮 使用指南

### 1. 浏览论文

- 在 **"Daily Feed"** 页面查看最新论文
- 使用顶部搜索框过滤论文
- 支持分页浏览，每页显示 10 篇论文

### 2. AI 分析

- 点击论文卡片上的 **"AI 分析"** 按钮
- 系统会自动生成：
  - 📝 中文摘要（2-3 句话）
  - 🔑 关键要点（3 个）
  - ⭐ 相关性评分（1-10 分）
- 分析结果会自动缓存，再次点击秒级响应

### 3. 收藏管理

- 点击 ⭐ 图标收藏论文
- 在 **"Saved Papers"** 页面查看收藏
- 收藏的论文会在 Newsletter 中优先展示

### 4. Newsletter 生成

- 切换到 **"Push Newsletter"** 页面
- 查看自动生成的中文学术简报
- 包含收藏论文或最新论文

### 5. 缓存管理

- 点击右上角 **"缓存"** 按钮
- 查看缓存统计信息：
  - 💾 缓存命中率
  - 📊 已缓存论文数量
  - 📏 存储空间使用
- 支持一键清除缓存或强制刷新论文数据

---

## ⚙️ 配置说明

### 修改论文分类

默认获取 `cs.IR`（信息检索）分类的论文，可在 `App.tsx` 中修改：

```typescript
const data = await fetchPapers('cs.AI', 100); // 改为 cs.AI（人工智能）
```

支持的分类包括：`cs.AI`, `cs.CL`, `cs.CV`, `cs.LG` 等

### 修改论文数量

```typescript
const data = await fetchPapers('cs.IR', 50); // 从 100 改为 50
```

### 自定义 Prompt

在 `services/geminiService.ts` 中修改 `userPrompt`，自定义 AI 分析的输出格式。

---

## 🐛 常见问题

### Q: 显示 CORS 错误，无法获取论文？

**A:** 项目使用公共 CORS 代理访问 ArXiv API，可能会遇到以下情况：
- 代理服务暂时不可用
- 网络环境限制

**解决方案：**
1. 点击 "Load Mock Data" 使用演示数据
2. 等待一段时间后重试
3. 使用今天的缓存数据（如果已缓存）

### Q: AI 分析不工作？

**A:** 请检查：
1. `geminiService.ts` 中的 API_KEY 是否正确
2. API_ENDPOINT 是否可访问
3. 账户是否有足够的 API 额度
4. 查看浏览器控制台的错误信息

### Q: 缓存如何清除？

**A:** 两种方式：
1. 点击右上角"缓存"按钮，选择"清除全部"
2. 浏览器设置中清除网站数据

### Q: 如何使用完全免费的方案？

**A:** 推荐使用本地 Ollama：
1. 安装 [Ollama](https://ollama.ai/)
2. 下载模型：`ollama pull llama3`
3. 配置使用本地模型（见上文配置说明）

---

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

### 贡献流程

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

### 开发规范

- 遵循 TypeScript 最佳实践
- 保持代码风格一致
- 添加必要的注释
- 测试您的更改

---

## 🗺️ Roadmap

- [ ] 添加更多 ArXiv 分类支持
- [ ] 支持自定义关键词订阅
- [ ] 邮件订阅功能
- [ ] 论文比较功能
- [ ] 导出 PDF/Markdown 格式
- [ ] 多语言界面支持
- [ ] 暗色主题
- [ ] 后端服务器版本（避免 CORS 问题）

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

---

## 🙏 致谢

- [ArXiv](https://arxiv.org/) - 提供开放的学术论文数据
- [React](https://reactjs.org/) - 优秀的前端框架
- [Lucide](https://lucide.dev/) - 精美的图标库
- [Vite](https://vitejs.dev/) - 快速的构建工具

---

## 📧 联系方式

- **作者**: Zhouyang Jin
- **邮箱**: sjtujzy@gmail.com
- **GitHub**: [Zhouyang Jin](https://github.com/jzyKevin)

---

<div align="center">

**⭐ 如果这个项目对您有帮助，请给个 Star！⭐**

Made with ❤️ by [Zhouyang Jin](https://github.com/jzyKevin)

</div>
