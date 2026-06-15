/* ===================================================================
   site-config.js — 个人网站全局配置
   ===================================================================
   你只需要修改这个文件就可以更新网站所有内容。
   修改后刷新浏览器即可生效，无需改动 HTML/CSS/JS。
   =================================================================== */

const SITE_CONFIG = {
  /* =========================================================
     1. 基础信息
     ========================================================= */
  profile: {
    name: '覃会建',
    nameEn: 'Qin Huijian',
    nickname: 'Qin',
    title: '大模型软件工程师',
    titleEn: 'LLM Software Engineer',
    email: 'qintianming511@gmail.com',
    phone: '191-5214-2770',
    location: '中国 · 广州',
    locationEn: 'Guangzhou, China',
    age: 24,
    university: '湘潭大学（双一流）',
    universityEn: 'Xiangtan University (Double First-Class)',
    university2: '赫瑞-瓦特大学（QS 287）',
    university2En: 'Heriot-Watt University (QS #287)',
    major: '人工智能（A类）',
    majorEn: 'Artificial Intelligence (Class A)',
    degree: '本科（BEng）',
    degreeEn: 'Bachelor of Engineering',
    degree2: 'MSc CS 在读',
    degree2En: 'MSc CS (In Progress)',
    gpgKey: '0xDEADBEEF',
    github: 'https://github.com/TianMingXTU',
    githubDisplay: 'github.com/TianMingXTU',
  },

  /* =========================================================
     2. Hero 区域
     ========================================================= */
  hero: {
    statusText: '开放合作中',
    statusTextEn: 'Open for collaboration',
    greeting: '你好，我是',
    greetingEn: "Hi, I'm",
    typingPhrases: [
      'LLM Software Engineer',
      '大模型软件工程师',
      'LangChain & LangGraph',
      'RAG & Agent 架构',
      'Python & Java & TS',
      'AGI Explorer',
    ],
    description:
      '大模型软件工程师 · AI Agent 开发者 · 开源爱好者。<br>' +
      '致力于用大语言模型技术构建智能、高效的软件解决方案。<br>' +
      '湘潭大学 AI 本科 + 赫瑞-瓦特大学 MSc CS 在读。',
    descriptionEn:
      'Building intelligent, efficient software solutions with LLM technology.<br>' +
      'XTU AI BEng + Heriot-Watt MSc CS (In Progress).',
    resumeUrl: '#',
  },

  /* =========================================================
     3. 关于我
     ========================================================= */
  about: {
    paragraphs: [
      '毕业于 <strong>湘潭大学</strong>（双一流）<strong>人工智能</strong>专业（A类），' +
      '拥有 <strong>5 项软著、2 篇论文（EI收录）、3 项专利</strong>，' +
      '获奖 10+ 项。从嵌入式底层到 AI 应用层，对技术栈有全面的理解与实践。',

      '目前于 <strong>广州黑马程序员</strong> 系统深造大模型技术，' +
      '主攻 <strong>LangChain / LangGraph / MCP / RAG</strong> 等 LLM 工程化技术栈。' +
      '同时攻读 <strong>赫瑞-瓦特大学（Heriot-Watt University）</strong> 计算机科学硕士（MSc CS）' +
      '——英国建校史第八所（1821年），全球首家机械工程学院，QS 全球第 287 位。' +
      '曾在 <strong>北京梅卡曼德</strong> 负责面向机器人的大模型软件开发，' +
      '在 <strong>岳麓山前沿交叉科学中心</strong>（院士工作站）参与涉密国防仿真项目。',

      '我相信大模型技术正在重塑软件的每一个角落。' +
      '我的目标是将 LLM Agent 从实验原型推进到生产级别的工程落地——' +
      '用扎实的工程能力构建真正可用的智能系统。',
    ],
    paragraphsEn: [
      'Graduated from <strong>Xiangtan University</strong> (Double First-Class) with a degree in <strong>Artificial Intelligence</strong> (Class A). ' +
      'Holding <strong>5 software copyrights, 2 papers (EI-indexed), 3 patents</strong>, and 10+ awards. ' +
      'From embedded systems to AI applications — a comprehensive understanding of the full technology stack.',

      'Currently deepening my expertise in LLM engineering at <strong>Guangzhou Heimao Programmer</strong>, ' +
      'focusing on <strong>LangChain / LangGraph / MCP / RAG</strong> and related LLM engineering stacks. ' +
      'Previously worked at <strong>Mech-Mind (Beijing)</strong> on LLM-powered robotics software, ' +
      'and at <strong>Yuelushan Frontier Science Center</strong> (Academician Workstation) on classified national defense simulation projects.',

      'I believe LLM technology is reshaping every corner of software. ' +
      'My goal is to advance LLM Agents from experimental prototypes to production-grade engineering — ' +
      'building truly usable intelligent systems with solid engineering practices.',
    ],
    stats: [
      { number: 2, suffix: '+', label: '年经验', labelEn: 'Years Exp' },
      { number: 15, suffix: '+', label: '个项目', labelEn: 'Projects' },
      { number: 5, suffix: '', label: '软著', labelEn: 'Copyrights' },
      { number: 10, suffix: '+', label: '奖项', labelEn: 'Awards' },
    ],
  },

  /* =========================================================
     4. 技能树
     ========================================================= */
  skills: [
    {
      icon: 'fa-brain',
      title: '大模型 & AI',
      titleEn: 'LLM & AI',
      items: [
        { name: 'LangChain / LangGraph', level: 88 },
        { name: 'RAG / Agent 架构', level: 85 },
        { name: 'MCP 协议', level: 80 },
        { name: 'ComfyUI', level: 78 },
        { name: 'PyTorch / ONNX', level: 75 },
      ],
    },
    {
      icon: 'fa-code',
      title: '编程语言',
      titleEn: 'Programming Languages',
      items: [
        { name: 'Python', level: 92 },
        { name: 'Java', level: 88 },
        { name: 'JavaScript / TypeScript', level: 82 },
        { name: 'C / C++', level: 78 },
        { name: 'SQL', level: 80 },
      ],
    },
    {
      icon: 'fa-server',
      title: '后端 & 服务',
      titleEn: 'Backend & Services',
      items: [
        { name: 'Spring Boot', level: 85 },
        { name: 'FastAPI', level: 82 },
        { name: 'RESTful API / WebSocket', level: 88 },
        { name: '高并发服务设计', level: 75 },
        { name: '单元测试 / 调试', level: 80 },
      ],
    },
    {
      icon: 'fa-tools',
      title: '工程 & 工具',
      titleEn: 'Engineering & Tools',
      items: [
        { name: 'Axure 原型设计', level: 82 },
        { name: 'Scrapy / Selenium', level: 80 },
        { name: 'Git / CI', level: 85 },
        { name: 'Linux / Docker', level: 78 },
        { name: '设计模式', level: 82 },
      ],
    },
  ],

  /* =========================================================
     5. 项目展示
     ========================================================= */
  projects: [
    {
      title: 'AI生产力导师',
      category: 'ai',     // ai, backend, fullstack, research
      langs: { Python: 60, JavaScript: 30, Java: 10 },
      icon: 'fa-graduation-cap',
      description:
        '基于 LLM Agent 的智能教学辅助系统，支持多智能体协作完成课堂讨论、' +
        '作业布置与自动批改。采用 LangChain + Tool Calling 方案替代传统 Fine-Tuning。',
      descriptionEn:
        'LLM Agent-powered intelligent teaching assistant system supporting multi-agent ' +
        'collaboration for classroom discussion, assignment management, and auto-grading. ' +
        'Uses LangChain + Tool Calling instead of traditional Fine-Tuning.',
      tags: ['LangChain', 'ChatGLM4', 'Agent', 'WebSocket'],
      links: { github: '#', demo: '#', paper: '#' },
    },
    {
      title: '统一 MCP 服务器架构',
      category: 'research',
      langs: { Python: 70, TypeScript: 30 },
      icon: 'fa-plug',
      description:
        '面向教学全生命周期的统一 MCP 服务器架构研究。设计并实现了跨平台、' +
        '可扩展的 MCP 协议服务器，支持多种工具和资源的统一管理。论文发表于万方。',
      descriptionEn:
        'Unified MCP server architecture for the full teaching lifecycle. Designed and ' +
        'implemented a cross-platform, extensible MCP protocol server supporting unified ' +
        'management of multiple tools and resources. Paper published in Wanfang.',
      tags: ['MCP', 'Python', '架构设计', '论文'],
      links: { github: '#', paper: '#' },
    },
    {
      title: '智能工业控制系统',
      category: 'research',
      langs: { Python: 55, 'C++': 30, TypeScript: 15 },
      icon: 'fa-industry',
      description:
        '基于 LLM Agent 的工业生产过程自动调节系统。利用大模型进行实时监控、' +
        '异常检测与自适应控制。论文收录于 EI 会议。',
      descriptionEn:
        'LLM Agent-based automatic regulation system for industrial production processes. ' +
        'Leverages large language models for real-time monitoring, anomaly detection, and ' +
        'adaptive control. Paper published in EI-indexed conference.',
      tags: ['LLM Agent', 'EI论文', 'IoT', 'Python'],
      links: { github: '#', paper: '#' },
    },
    {
      title: '电力北斗检测平台',
      category: 'fullstack',
      langs: { Java: 50, JavaScript: 30, SQL: 20 },
      icon: 'fa-bolt',
      description:
        '电力专用北斗检测平台关键模块——全栈开发 DUT 及外场基地管理核心模块。' +
        'Vue3 + Spring Boot + MyBatis-Plus，支撑国家电网项目。',
      descriptionEn:
        'Key module of the Beidou detection platform for the power industry — full-stack ' +
        'development of DUT and field base management. Vue3 + Spring Boot + MyBatis-Plus, ' +
        'supporting State Grid projects.',
      tags: ['Vue3', 'Spring Boot', 'MyBatis', '北斗'],
      links: { github: '#', demo: '#' },
    },
    {
      title: '教育智能问答系统',
      category: 'ai',
      langs: { Python: 65, JavaScript: 25, Java: 10 },
      icon: 'fa-robot',
      description:
        '基于 RAG 架构的教育数字人教辅系统。支持课堂讨论、多智能体协作、' +
        '智能问答。支撑 5000+ 用户，留存率达 75%。',
      descriptionEn:
        'RAG-based educational digital human tutoring system supporting classroom discussion, ' +
        'multi-agent collaboration, and intelligent Q&A. Supports 5000+ users with 75% retention.',
      tags: ['RAG', 'ChatGLM', 'LangChain', 'FastAPI'],
      links: { github: '#', demo: '#' },
    },
    {
      title: '智考AI系统',
      category: 'fullstack',
      langs: { Java: 45, JavaScript: 35, Python: 20 },
      icon: 'fa-file-alt',
      description:
        '智能考试与测评平台——支持智能组卷、自动评分、学情分析。' +
        '基于 Spring Boot 微服务架构，集成 AI 辅助命题功能。',
      descriptionEn:
        'Smart examination and assessment platform supporting intelligent test composition, ' +
        'auto-grading, and learning analytics. Built on Spring Boot microservice architecture ' +
        'with AI-assisted question generation.',
      tags: ['Spring Boot', 'Vue', 'AI', '微服务'],
      links: { github: '#', demo: '#' },
    },
  ],

  /* =========================================================
     6. 工作经历
     ========================================================= */
  experience: [
    {
      period: '2026.04 — 至今',
      periodEn: 'Apr 2026 — Present',
      title: '大模型技术培训',
      titleEn: 'LLM Engineering Training',
      company: '广州黑马程序员校区',
      companyEn: 'Guangzhou Heimao Programmer',
      description:
        '系统深造大模型工程化技术栈：LangChain / LangGraph Agent 构建、' +
        'MCP 协议实现、RAG 检索增强生成、ComfyUI 多模态工作流。' +
        '通过实战项目驱动学习，掌握从模型调用到生产部署的完整链路。',
      descriptionEn:
        'Deepening expertise in LLM engineering: LangChain/LangGraph Agent construction, ' +
        'MCP protocol implementation, RAG retrieval-augmented generation, ' +
        'ComfyUI multimodal workflows. Learning through hands-on projects covering ' +
        'the full pipeline from model invocation to production deployment.',
      tags: ['LangChain', 'LangGraph', 'MCP', 'RAG', 'ComfyUI'],
    },
    {
      period: '2026.01 — 2026.03',
      periodEn: 'Jan 2026 — Mar 2026',
      title: '软件工程师',
      titleEn: 'Software Engineer',
      company: '北京梅卡曼德机器人',
      companyEn: 'Mech-Mind (Beijing)',
      description:
        '负责面向机器人的大模型技术软件开发，探索 LLM 在工业机器人场景中的' +
        '应用落地。参与机器人视觉语言模型的技术方案设计与原型开发。',
      descriptionEn:
        'Responsible for LLM-powered robotics software development, exploring LLM ' +
        'applications in industrial robotics. Participated in technical solution design ' +
        'and prototype development of vision-language models for robotics.',
      tags: ['大模型', '机器人', 'Python', 'LLM'],
    },
    {
      period: '2025.07 — 2026.01',
      periodEn: 'Jul 2025 — Jan 2026',
      title: 'Java研发工程师',
      titleEn: 'Java R&D Engineer',
      company: '岳麓山前沿交叉科学中心 · 仿真研究所',
      companyEn: 'Yuelushan Frontier Science Center',
      description:
        '中心依托国内顶尖高校，与上海交通大学、中物院等深度合作。' +
        '核心负责驻场军方对接，完成作战仿真等国家重点涉密任务。',
      descriptionEn:
        'The center partners with top universities, SJTU, and CAEP. Core responsibilities ' +
        'included on-site military collaboration and national classified defense ' +
        'simulation projects.',
      tags: ['Java', '仿真', '涉密项目', '国防'],
    },
    {
      period: '2025.04 — 2025.06',
      periodEn: 'Apr 2025 — Jun 2025',
      title: 'AI研发实习生',
      titleEn: 'AI R&D Intern',
      company: '湘潭贝一科技有限公司（校友企业）',
      companyEn: 'Xiangtan BeiYi Technology',
      description:
        '参与湘潭市政府智能办公助手项目——基于 FastAPI + ComfyUI 实现文生图、' +
        '图生图等多模态生图功能的全栈开发。参与数字人广告机在嵌入式平台的部署。' +
        '在湘潭工匠日活动中向政府嘉宾及群众讲解产品，累计参观超 1000 人。',
      descriptionEn:
        'Worked on Xiangtan City Government\'s intelligent office assistant — full-stack ' +
        'development of multimodal image generation (text-to-image, image-to-image) ' +
        'using FastAPI + ComfyUI. Assisted embedded deployment of digital human ' +
        'advertising machines. Presented products to 1000+ visitors at government events.',
      tags: ['FastAPI', 'ComfyUI', 'Vue3', '多模态'],
    },
    {
      period: '2024.11 — 2025.01',
      periodEn: 'Nov 2024 — Jan 2025',
      title: '嵌入式软件初级工程师',
      titleEn: 'Junior Embedded Software Engineer',
      company: 'ITON（上市高新技术企业）',
      companyEn: 'ITON (Listed Hi-Tech)',
      description:
        '基于面向对象 C 语言，深度参与蓝牙通信 + HID 协议嵌入式产品核心开发。' +
        '主导 HID 数据接收解析模块开发，完成 STM32 全型号适配。' +
        '沉淀 10+ 高复用性功能模块，将团队重复开发工作量降低 30%+。',
      descriptionEn:
        'Deep involvement in core embedded product development (Bluetooth + HID protocol) ' +
        'using object-oriented C. Led HID data reception/parsing module, completed ' +
        'STM32 full-model adaptation. Created 10+ reusable modules, reducing team ' +
        'duplication by 30%+.',
      tags: ['C', 'STM32', '蓝牙/HID', '嵌入式'],
    },
  ],

  /* =========================================================
     7. 博客 / 技术文章
     ========================================================= */
  blog: [
    {
      date: '2026.06',
      dateEn: 'Jun 2026',
      title: '从零构建 LLM Agent：LangGraph 实战指南',
      titleEn: 'Building LLM Agents from Scratch: LangGraph Guide',
      description:
        '手把手教你用 LangGraph 构建一个生产级的多 Agent 协作系统，' +
        '涵盖状态管理、条件路由、人机回圈和持久化等核心概念。',
      descriptionEn:
        'Step-by-step guide to building a production-grade multi-agent system with LangGraph, ' +
        'covering state management, conditional routing, human-in-the-loop, and persistence.',
      readTime: 15,
      comments: 0,
      url: '#',
    },
    {
      date: '2026.05',
      dateEn: 'May 2026',
      title: 'RAG 系统进阶：从朴素检索到 GraphRAG',
      titleEn: 'RAG Systems: From Naive Retrieval to GraphRAG',
      description:
        '深入分析 RAG 系统的演进路线，对比 Naive RAG、Advanced RAG、' +
        'Modular RAG 和 GraphRAG 的架构差异与适用场景。',
      descriptionEn:
        'In-depth analysis of RAG system evolution, comparing Naive RAG, Advanced RAG, ' +
        'Modular RAG, and GraphRAG architectures and their use cases.',
      readTime: 12,
      comments: 0,
      url: '#',
    },
    {
      date: '2026.04',
      dateEn: 'Apr 2026',
      title: 'MCP 协议解析：构建通用 AI 工具接口',
      titleEn: 'MCP Protocol: Building Universal AI Tool Interfaces',
      description:
        '全面解析 Model Context Protocol 的设计思路与实现方案，' +
        '展示如何通过 MCP 实现 LLM 与外部工具的无缝集成。',
      descriptionEn:
        'Comprehensive analysis of the Model Context Protocol design and implementation, ' +
        'demonstrating seamless integration of LLMs with external tools via MCP.',
      readTime: 10,
      comments: 0,
      url: '#',
    },
  ],

  /* =========================================================
     8. 成就展示
     ========================================================= */
  achievements: [
    { type: 'paper', icon: 'fa-scroll', count: 2, label: '论文', labelEn: 'Papers', detail: 'EI收录 + 万方' },
    { type: 'patent', icon: 'fa-copyright', count: 3, label: '专利', labelEn: 'Patents', detail: '发明专利' },
    { type: 'award', icon: 'fa-trophy', count: 10, label: '奖项', labelEn: 'Awards', detail: '国家级/省级' },
    { type: 'copyright', icon: 'fa-registered', count: 5, label: '软著', labelEn: 'Copyrights', detail: '计算机软著' },
  ],

  /* =========================================================
     9. 社交链接
     ========================================================= */
  social: [
    { icon: 'fab fa-github', url: 'https://github.com', title: 'GitHub' },
    { icon: 'fab fa-linkedin-in', url: 'https://linkedin.com', title: 'LinkedIn' },
    { icon: 'fab fa-twitter', url: 'https://twitter.com', title: 'Twitter' },
    { icon: 'fab fa-zhihu', url: 'https://zhihu.com', title: '知乎' },
    { icon: 'fas fa-envelope', url: 'mailto:qintianming511@gmail.com', title: 'Email' },
  ],

  /* =========================================================
     10. 联系信息
     ========================================================= */
  contact: {
    email: 'qintianming511@gmail.com',
    phone: '191-5214-2770',
    location: '中国 · 广州',
    locationEn: 'Guangzhou, China',
  },

  /* =========================================================
     11. 页脚
     ========================================================= */
  footer: {
    tagline: '用大模型改变世界 · 一次一个 Agent',
    taglineEn: 'Changing the world with LLMs · One Agent at a Time',
    since: 2025,
  },

  /* =========================================================
     12. SEO
     ========================================================= */
  seo: {
    title: '覃会建 · 大模型软件工程师',
    titleEn: 'Qin Huijian · LLM Software Engineer',
    description:
      '覃会建的个人网站 — 大模型软件工程师，专注于 LLM Agent、RAG、LangChain 技术栈。' +
      '湘潭大学 AI 本科 + 赫瑞-瓦特大学 MSc CS 在读。',
    descriptionEn:
      'Personal website of Qin Huijian — LLM Software Engineer specializing in LLM Agents, ' +
      'RAG, and LangChain. XTU AI BEng + Heriot-Watt MSc CS in progress.',
  },
};
