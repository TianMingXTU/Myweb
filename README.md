# 覃会建 · 大模型软件工程师 — 个人网站

> 一个配置驱动的程序员个人主页，采用终端美学 + 粒子特效。

## 快速使用

```bash
# 直接用浏览器打开
start index.html
```

**修改内容只需编辑一个文件**：`site-config.js`，修改后刷新浏览器即可。

---

## 项目结构

```
📁 D:\hermes\Myweb/
├── 📄 index.html        (11 KB) — 骨架 HTML，只含容器
├── 📄 style.css         (35 KB) — 全部样式 + 动画
├── 📄 script.js         (37 KB) — 渲染引擎 + 交互
├── 📄 site-config.js    (20 KB) — ⭐ 所有内容配置（改这里！）
└── 📄 README.md         (—) 本文件
```

## 配置指南

所有内容集中在 `site-config.js`，结构如下：

| 配置路径 | 说明 |
|---|---|
| `profile` | 姓名、邮箱、电话、学校等基础信息 |
| `hero` | 首页标语、打字机短语 |
| `about.paragraphs` | 关于我的段落（中英文双份） |
| `about.stats` | 统计数字（年份/项目/软著/奖项） |
| `skills` | 四类技能及百分比 |
| `projects` | 项目卡片（标题、分类、语言分布、描述） |
| `experience` | 工作经历（时间线展示） |
| `achievements` | 成就展示（论文/专利/奖项/软著） |
| `blog` | 最新文章列表 |
| `social` | 社交链接 |
| `contact` | 联系方式 |
| `footer` | 页脚标语 |
| `seo` | 搜索引擎标题/描述 |

### 修改示例

```javascript
// 改邮箱
profile: { email: '你的新邮箱@example.com', ... }

// 加新技能
skills[0].items.push({ name: '新技术', level: 80 })

// 加新项目
projects.push({ title: '新项目', ... })
```

## 特性

| 特性 | 实现 |
|---|---|
| 🎨 暗色/亮色主题 | CSS 变量 + localStorage 持久化 |
| 🌏 中英双语 | 配置内嵌翻译 + 一键切换 |
| ✨ 粒子背景 | Canvas 动态粒子网络 + 鼠标交互 |
| ⌨️ 打字机效果 | 轮播多语言标语 |
| 🎯 技能雷达图 | Canvas 绘制的六边形能力图 |
| 📊 技能条动画 | 滚动触发 + Easing 填充 |
| 🔢 数字递增 | 统计数字滚动触发动画 |
| 🔍 项目过滤 | 按分类筛选（AI/研究/全栈） |
| 🃏 3D 卡片 | 悬停缩放 + 光影效果 |
| 📱 全响应式 | Desktop / Tablet / Mobile |
| ⏳ 开机加载特效 | 终端风格 loading screen |
| 🖨️ 打印支持 | 隐藏非必要元素 |

## 部署

纯静态站点，可部署到任意静态托管：

| 平台 | 方式 |
|---|---|
| GitHub Pages | `git push` 到 `username/username.github.io` |
| Vercel | 连接 Git 仓库自动部署 |
| Netlify | 拖拽文件夹到 Netlify Drop |
| 自建 | Nginx/Caddy 指向项目目录 |
