# 覃会建 · 大模型软件研发工程师 — 个人网站

> 配置驱动的工程师主页。全站自包含、零第三方请求，
> 审美取向是**工程图纸**而非霓虹灯箱：单主色、1px 描边、无发光。

---

## 快速开始

```bash
# 方式一：直接打开（WebGL 与 fetch 均走 file:// 也可运行）
start index.html

# 方式二：本地静态服务（推荐，与线上行为一致）
python -m http.server 8848
# 打开 http://127.0.0.1:8848
```

**改内容只需要动一个文件**：`site-config.js`。刷新即可生效，无需碰 HTML / CSS / JS。

---

## 项目结构

```
Myweb/
├── index.html          骨架：只声明容器与脚本加载顺序
├── site-config.js      ⭐ 唯一内容源（中英双语，改这里）
├── script.js           渲染引擎：把 config 映射成 DOM + 交互编排
├── style.css           全部样式（v9 工程极简调色板）
├── bg-latent.js        背景 WebGL 着色器「技术图纸」（纯 WebGL，不依赖 three）
├── ui-fx.js            表现层：光标 / 聚光灯 / 磁吸 / 导轨 / ⌘K 命令面板
├── 3d-scene.js         Three.js 轨道示意图 + 克制的泛光
├── edgeone.json        EdgeOne Pages 生产配置（缓存 + 安全头）
├── favicon.svg
└── vendor/             🔒 全部第三方资源本地化，无任何 CDN 依赖
    ├── three/          three.min.js · OrbitControls · CSS2DRenderer
    ├── post/           EffectComposer · RenderPass · ShaderPass · UnrealBloomPass
    ├── fa/             Font Awesome 6.5.0（已裁剪掉 ttf 与 v4 兼容字体）
    ├── webfonts/       FA 字体文件
    └── fonts/          Inter · JetBrains Mono（latin / latin-ext 子集）
```

### 为什么所有依赖都要本地化

国内访问 `fonts.googleapis.com`、`fonts.gstatic.com`、`unpkg.com`、`cdnjs.cloudflare.com`
普遍存在跨境延迟甚至不可达。这些请求一旦卡住，页面会**先白屏再逐块闪现**。

本地化之后：

| 指标 | 改造前 | 改造后 |
|---|---|---|
| 第三方域名请求 | 4 个（Google Fonts / cdnjs ×2 / unpkg ×2） | **0 个** |
| 首屏渲染阻塞点 | 依赖跨境 DNS + TLS 握手 | 同源，EdgeOne 边缘直出 |
| 中文字体 | 下载 Noto Sans SC 完整包 | 走系统字体栈，**0 字节** |

中文字符刻意**不做 webfont**——CJK 字库动辄数 MB，收益远小于成本。
`--sans` 已配置 `PingFang SC / Microsoft YaHei / Source Han Sans SC` 回退链，
在 macOS、Windows、Linux 上都得到原生字形。

---

## 视觉与交互清单

| 模块 | 实现方式 | 文件 |
|---|---|---|
| 📐 图纸网格背景 | 单 Quad 片元着色器：双尺度工程网格（细格 + 每 4 格主线）+ 稀疏静态点阵 + 暗角 | `bg-latent.js` |
| 🖱 自定义光标 | 实心点（零延迟指向）+ 细环（缓动），**无跟随光晕** | `ui-fx.js` |
| 🔦 卡片受光 | 鼠标位置写入 `--mx/--my`，中性白光（亮色主题用黑）3.5% 强度 | `ui-fx.js` + `style.css` |
| 🧲 磁吸按钮 | 用独立 `translate` 属性位移，**不覆盖** `transform`，与 hover 缩放共存 | `ui-fx.js` |
| 📑 区块导轨 | 右侧竖排刻度，滚动高亮当前区块，可点击跳转 | `ui-fx.js` |
| ⌘K 命令面板 | 子序列模糊匹配 + **命中字符高亮**，索引 **71 条真实内容**（区块/项目/技能/经历/优势/博客/仓库/动作） | `ui-fx.js` |
| ⌨️ 键盘导航 | `g` 和弦跳区块、`1–9` 序号跳转、`j`/`k` 上下节、`?` 快捷键面板 | `ui-fx.js` |
| 🔗 URL 深链接 | 滚动/跳转同步 `location.hash`，区块可分享；锚点走浏览器原生，前进后退可用 | `ui-fx.js` |
| 🖨 打印 / PDF | 浏览器原生 ⌘P 输出单栏 A4 简历（见下） | `style.css` |
| 🔤 标题解码 | 乱序字符收敛动画（约 0.55s 落定） | `ui-fx.js` |
| 🔢 数字滚动 | IntersectionObserver 触发，easeOutCubic | `ui-fx.js` |
| 📊 技能雷达 | 进入视口时 0 → 目标值补间；**按 CSS 像素绘制**，字号全尺寸一致 | `script.js` + `ui-fx.js` |
| 🪐 3D 轨道示意图 | Three.js 程序化行星 + 细实线轨道环 + 低强度 UnrealBloom | `3d-scene.js` |
| 🌏 中英切换 | `site-config.js` 内嵌 `{zh,en}`，整页重渲染 | `script.js` |
| 🎨 明暗主题 | CSS 变量 + localStorage，着色器同步重读品牌色 | `script.js` + `bg-latent.js` |

### 键盘导航

键位定义在 `site-config.js` 的 `nav.links[].goto` —— 显式写出来而不是
从 `key` 推导：`strengths` 和 `skills` 首字母都是 `s`，自动去冲突的规则
既猜不出来也记不住。

```
g h / g a / g s / g k / g e / g p / g g / g b / g c   跳到对应区块
1 – 9                                                   按序号跳转
j / k                                                   下一节 / 上一节
?                                                       快捷键面板
⌘K 或 /                                                 命令面板
⌘P                                                      打印 / 存为 PDF
Esc                                                     关闭浮层 / 退出 3D
```

**输入态一律让路**：任何 `input` / `textarea` / `select` / `contenteditable`
获得焦点时不拦截按键 —— 否则访客在联系表单里打不出 `j`、`k`、`g`。

### 打印 / 存为 PDF

面试官很可能直接 ⌘P 存成 PDF 转发。默认打印会输出**深色背景配白字**，
既费墨又看不清。`style.css` 末尾的 `@media print` 把站点在纸上重新排成
单栏 A4（约 8 页），不需要任何额外快捷键 —— 浏览器原生打印直接得到这个结果。

实现里有两个容易踩的点：

- **必须反转入场动画**。卡片默认 `opacity:0`，靠 `IntersectionObserver` 加
  `.visible` 才显示。没滚过的区块直接打印会是一片空白。
- **必须关掉 `transition`**。只写 `opacity:1 !important` 只设了目标值，
  从 0 补到 1 的那 0.6s 过渡会在打印瞬间被截断，卡片印成半透明灰片。
  但也不能图省事写 `* { opacity:1 }` —— 卡片上那些 `opacity:0` 的
  hover 装饰条（`::before` / `::after`）会一起冒出来。

### 设计立场：为什么是"工程极简"而不是"赛博霓虹"

上一版把"科技感"等同于"发光"——绿/紫/橙三色霓虹、大面积径向光晕、
泛光描边堆叠在一起。结果不是科技，是光污染：**视线没有落点，看久了累。**

这一版做的都是减法：

| 维度 | 之前 | 现在 | 理由 |
|---|---|---|---|
| 强调色 | 绿 + 紫 + 橙（三色） | 单一主色 + 中性灰 | 彩色一多，注意力就散了 |
| 背景 | 域扭曲 fbm 星云（逐像素 15 次噪声采样） | 工程网格（逐像素 2 次 hash） | 既去掉色雾，GPU 开销降到约 1/8 |
| 深度 | 发光 / 泛光描边 | 1px 描边 + 底色层级 | 深度靠结构，不靠 blur |
| 光标 | 360px 跟随光晕 | 点 + 细环 | 用户要的是"准"，不是"亮" |
| 卡片 hover | 渐变发光边框 + 位移 | 边框提亮 + 位移 2~4px | 顺带删掉 40+ 张卡上的 `mask-composite`，滚动不再掉帧 |
| 装饰动效 | 扫描线 / 胶片颗粒 / 径向色散 | 全部移除 | 它们让画面变脏 |
| 保留的动效 | — | 进度、状态、定位 | 动效必须承载信息 |

### 3D 后期处理链

```
Scene ──► RenderPass ──► UnrealBloomPass ──► GradeShader ──► 屏幕
                          strength 0.42      暗角（仅此一项）
                          radius   0.32
                          threshold 0.55  ← 只有太阳核心 / 悬停行星 / 点击脉冲溢出光晕
```

阈值从 0.22 提到 0.55 之后，泛光**从氛围特效变成了"哪里可以点"的视觉信号**——
既减了光污染，又多了一层可用性。色散和胶片颗粒已删除。

行星配色也从高饱和霓虹换成饱和度约 30% 的中性色系；
相机拉远到距原点约 50 单位（原来约 20），八条轨道基本全在视野内。

---

## 性能设计

这几条是刻意为之，不是默认行为。v9 的重点是**把空闲时的开销压到零**：

- **滚动只跑一个 rAF**：导航高亮 / 右侧导轨 / 顶部进度条 / hash 同步全部
  订阅同一个 `FX.spy`。此前这三处各写了一份"当前是哪个区块"的计算，
  而且判定线还不一样（顶部 +150px vs 视口 35%），同一时刻会给出不同答案。
- **背景按需求渲染（on-demand）**：静止时（鼠标停住、没滚动、主题切完）
  帧循环自行退出，GPU 占用归零；任一输入事件才重新唤醒。
  实测静置时主线程占用从 422ms/2.5s 降到 **约 70ms/2.5s（-83%）**。
- **光标收敛即停帧**：自定义光标在追上指针后停止 rAF。
  此前它在指针静止时仍以 60fps 空转 —— 典型的"看着没动、一直在耗电"。
- **背景降采样**：着色器按 `0.85 × min(DPR, 1.5)` 渲染。
  v9 把采样率从 0.7 提上来，因为删掉 fbm 之后着色器已经很便宜，
  而网格是 1px 实线，采样率太低会把线糊掉。
- **离屏停帧**：`visibilitychange` 时彻底取消 rAF，切走标签页不空转。
- **首屏外衰减**：滚动过半屏后背景强度降到 34%，避免干扰正文阅读。
- **不加 section 级 `backdrop-filter`**：大面积模糊会显著拖垮滚动帧率，改用半透明纯色。
- **不用 `mask-composite` 做发光描边**：每张卡一次遮罩合成，40+ 张就是滚动掉帧的元凶。
- **`prefers-reduced-motion`**：只渲染一帧静态背景，并跳过解码 / 滚动 / 雷达补间。

---

## 部署到腾讯云 EdgeOne Pages

这是纯静态站点，**不需要构建步骤**。

### 方式一：Git 集成（推荐）

1. 把仓库推到 GitHub / Gitee / 工蜂
2. EdgeOne Pages 控制台 → 新建项目 → 导入仓库
3. 构建配置留空（或：构建命令 `#`，输出目录 `.`）
4. 部署。每次 `git push` 自动重新发布

### 方式二：直接上传

控制台选择「直接上传」，把**整个目录**（含 `vendor/`）拖进去。

### 缓存策略已内置

仓库根目录的 `edgeone.json` 已经配好：

```json
{
  "headers": [
    { "source": "/*",         "headers": [ /* 安全头 + max-age=0, must-revalidate */ ] },
    { "source": "/vendor/*",  "headers": [ { "key": "Cache-Control",
                                             "value": "public, max-age=31536000, immutable" } ] }
  ]
}
```

语义：

- **HTML / CSS / JS 根文件**：`must-revalidate` —— 你改完推送，用户刷新立刻拿到新版，不用清缓存
- **`/vendor/*`**：一年 immutable —— 这些是带版本号的第三方库，永远不会变，命中率拉满

> EdgeOne 的 `source` 只允许**一个**通配符，所以 `/vendor/*` 是正确写法，不要写成 `/vendor/**/*.js`。

### 部署后自检

打开线上地址，开发者工具 Network 面板过滤第三方域名，应当**一条都没有**。
若看到 `fonts.googleapis.com` 或 `unpkg.com`，说明有文件没上传完整。

---

## 配置指南

内容全部在 `site-config.js`：

| 配置路径 | 说明 |
|---|---|
| `profile` | 姓名、昵称、当前雇主、邮箱、电话、城市、`repoCount`、GitHub |
| `hero` | 首屏标语、打字机短语、代码窗口内容 |
| `about.blocks` | 关于我的分块段落（支持 `<strong>`） |
| `strengths` | 核心优势卡片 |
| `skills` | 四类技能及熟练度 |
| `radar` | 技能雷达图六维数据 |
| `achievements` | 论文 / 专利 / 奖项 / 软著计数 |
| `experience` | 工作经历时间线（`current: true` 会标出"当前"节点） |
| `projects.list` | 项目卡片（标题、徽章、描述、成果、标签） |
| `projects.copyrights` | 软著清单 |
| `github.repos` | 仓库列表 |
| `blog` | CSDN 统计与文章 |
| `contact` / `footer` | 联系、页脚 |
| `seo` | 页面标题与描述（⚠️ 需与 `index.html` 的 `<head>` 同步，见下） |

### 双语的正确写法（有个坑）

任何 `{ zh: '...', en: '...' }` 形式的字段都会随语言切换自动渲染。

**但 `pick()` 只认这种对象形式。** 项目里曾经有一批 `nameEn` / `locationEn` /
`universityEn` 这样的"兄弟字段"，看着像双语机制，其实**从来没被读过** ——
改它们不会有任何效果。这类字段已全部清除。

```js
// ✅ 会被渲染，切换语言时跟着变
location: { zh: '中国 · 广州', en: 'Guangzhou, China' }

// ❌ 永远不会被读到，改了也不会变
location: '中国 · 广州',
locationEn: 'Guangzhou, China',
```

### SEO 要改两个地方

`index.html` 的 `<head>` 里有一份静态 meta —— 静态托管下**爬虫最可靠的还是首屏 HTML**，
所以那份是基线，不能删。`site-config.js` 的 `seo` 段由 `applySeo()` 在运行时覆盖它，
作用是让浏览器标签标题也跟着中英切换。

**改标题 / 描述时两处都要改。**

### 常见修改

```js
// 改邮箱
profile.email = 'new@example.com'

// 换公司：首屏遥测条会自动跟着变
profile.status = { zh: 'XX 公司 · 软件工程师', en: 'Software Engineer @ XX' }

// 加一条技能
skills[0].items.push({ name: '新技术', level: 80 })

// 加一个项目
projects.list.push({
  icon: 'fas fa-cube',
  title: { zh: '项目名', en: 'Project' },
  badge: { zh: '徽章', en: 'Badge' },
  desc: { zh: '描述', en: 'Desc' },
  result: { icon: 'fas fa-trophy', text: { zh: '成果', en: 'Result' } },
  tags: ['Python'],
})

// 加一段工作经历（current: true 会在时间线上标"当前"）
experience.unshift({
  period: { zh: '2026.09 — 至今', en: 'Sep 2026 — Present' },
  current: true,
  badge: { zh: '在职', en: 'Current' },
  title: { zh: '软件工程师', en: 'Software Engineer' },
  company: { zh: '公司名', en: 'Company' },
  desc: { zh: '一句话 + <ul class="blist"><li>…</li></ul>', en: '…' },
  tags: ['Agent'],
})
```

> **并列项用列表，不要用 `<br>`**
> `desc` 支持 HTML。四项并列时写真正的 `<ul class="blist"><li>`，
> 而不是 `<br>·` 塞进一个段落里 —— 列表在窄屏能正确换行缩进，
> 段落不行。时间线和项目卡片共用 `.blist` 这套细线符号。

> **提示**：`⌘K` 命令面板会自动索引 `projects` / `skills` / `experience` /
> `strengths` / `blog.posts` / `github.repos`。新增内容无需额外配置即可被搜到。

> **页脚年份**：`footer.copy` 里的 `{year}` 会在渲染时替换成当前年份，不用每年手动改。

---

## 快捷键

| 按键 | 作用 |
|---|---|
| `Ctrl / ⌘ + K` 或 `/` | 打开命令面板 |
| `g` 然后按区块字母 | 跳到该区块（如 `g p` → 项目） |
| `1` – `9` | 按序号跳转（序号见 `?` 面板） |
| `j` / `k` | 下一节 / 上一节 |
| `?` | 快捷键说明面板 |
| `↑` `↓` | 在命令面板结果间移动 |
| `Enter` | 执行 / 跳转 |
| `Ctrl / ⌘ + P` | 打印 / 存为 A4 PDF 简历 |
| `Esc` | 关闭浮层；在 3D 模式下退出 3D |

---

## 浏览器要求

Chromium 90+ / Firefox 88+ / Safari 15.4+（`color-mix()`、`:has` 之外的现代特性）。
WebGL 不可用时背景自动静默降级为纯色，不影响内容与交互。
