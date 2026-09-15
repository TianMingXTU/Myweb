/* ===================================================================
   site-config.js — 个人网站全局配置（唯一内容源）
   ===================================================================
   修改后刷新浏览器即可生效，无需改动 HTML/CSS/JS。
   所有需要显示在页面上的文本都集中在这里，支持中英双语。
   =================================================================== */

const SITE_CONFIG = {
  /* =========================================================
     1. profile · 基础档案
     =========================================================
     ⚠️ 这里曾经有一批 xxxEn 兄弟字段（nameEn / locationEn /
     universityEn / majorEn / degreeEn …），看着像双语机制，
     但 pick() 只认 { zh, en } 对象 —— 那几个字段从来没被读过，
     改它们不会有任何效果。已全部删除。

     中英内容统一写成 { zh, en }，参考 hero.badge / about.blocks / seo。

     渲染位置：
       name           页脚 marquee
       nickname       左上角 Logo（<Qin/>）
       status         首屏遥测条「当前雇主」
       email / phone  联系区 + ⌘K 面板的复制动作
       location       首屏遥测条
       repoCount      关于我数据条 + GitHub 卡片
       github         联系区 / 页脚 / ⌘K
       githubDisplay  ⌘K 面板的提示文字
     ========================================================= */
  profile: {
    name: '覃会建',
    nickname: 'Qin',
    status: { zh: '南天信息 · 软件工程师', en: 'Software Engineer @ Nantian' },
    email: 'qintianming511@gmail.com',
    phone: '191-5214-2770',
    location: { zh: '中国 · 广州', en: 'Guangzhou, China' },
    repoCount: 30,
    github: 'https://github.com/TianMingXTU',
    githubDisplay: 'github.com/TianMingXTU',

    /* 以下仅作档案备份，当前不参与渲染。
       学历相关文案的实际出处是 hero.badge 与 about.blocks —— 
       要改学历展示，请改那两处。 */
    archive: {
      university:  '湘潭大学（双一流）',
      university2: '赫瑞-瓦特大学（QS 287）',
      major:       '人工智能（A 类）',
      degree:      '本科（BEng）',
      degree2:     'MSc CS 在读',
    },
  },

  /* =========================================================
     2. nav · 顶部导航
     ========================================================= */
  nav: {
    /* goto：键盘和弦里的字母（按下 g 之后再按它跳到该区块）。
       显式写出来而不是从 key 推导 —— strengths 和 skills 首字母都是 s，
       自动去冲突的规则猜不出来，也会让用户猜不出来。 */
    links: [
      { key: 'home',      goto: 'h', label: 'HOME',     href: '#home' },
      { key: 'about',     goto: 'a', label: 'ABOUT',    href: '#about' },
      { key: 'strengths', goto: 's', label: 'STRENGTHS',href: '#strengths' },
      { key: 'skills',    goto: 'k', label: 'STACK',    href: '#skills' },
      { key: 'experience',goto: 'e', label: 'EXP',      href: '#experience' },
      { key: 'projects',  goto: 'p', label: 'WORKS',    href: '#projects' },
      { key: 'github',    goto: 'g', label: 'GITHUB',   href: '#github' },
      { key: 'blog',      goto: 'b', label: 'BLOG',     href: '#blog' },
      { key: 'contact',   goto: 'c', label: 'CONTACT',  href: '#contact' },
    ],
  },

  /* =========================================================
     3. hero · 首屏
     ========================================================= */
  hero: {
    badge: {
      zh: '湘潭大学 · AI 本科 | 赫瑞-瓦特大学 · CS 硕士（在读）',
      en: 'Xiangtan Univ · AI (BEng) | Heriot-Watt · MSc CS (In Progress)',
    },
    line1: { zh: "Hi, I'm <span class='hu'>覃会建</span>", en: "Hi, I'm <span class='hu'>Qin Huijian</span>" },
    line2: { zh: '大模型软件研发工程师', en: 'LLM Software Engineer' },
    typingPhrases: [
      'LLM Software Engineer',
      '大模型软件工程师',
      'LangChain & LangGraph',
      'RAG & Agent 架构',
      'Python & Java & TS',
      'AGI Explorer',
    ],
    desc: {
      zh: '湘大 AI 本科（毛主席亲笔题名 + 国家双一流）+ 赫瑞瓦特 MSc CS 在读（英国建校史第八所、全球首家机械工程学院）。<br>从大一玩 51 单片机到 LLM Agent，贯穿硬件到 AI 的完整技术链路。<br>2 篇论文 · 3 项专利 · 5 项软著 · 10+ 奖项。',
      en: "XTU AI (Mao Zedong inscription + Double First-Class) + Heriot-Watt MSc CS (8th oldest UK uni, world's 1st mechanical engineering school).<br>From freshman-year 8051 MCU to LLM Agent — full spectrum from silicon to AI.<br>2 Papers · 3 Patents · 5 Copyrights · 10+ Awards.",
    },
    actions: [
      { icon: 'fas fa-user',     label: { zh: '关于我',   en: 'About Me' },    href: '#about',      variant: 'primary' },
      { icon: 'fas fa-briefcase',label: { zh: '工作经历', en: 'Experience' },  href: '#experience', variant: 'outline' },
      { icon: 'fas fa-code',     label: { zh: '项目作品', en: 'Projects' },    href: '#projects',   variant: 'ghost' },
    ],
    social: [
      { icon: 'fab fa-github',    url: 'https://github.com/TianMingXTU',           title: 'GitHub' },
      { icon: 'fas fa-blog',      url: 'https://blog.csdn.net/m0_64357419',        title: 'CSDN' },
      { icon: 'fas fa-envelope',  url: 'mailto:qintianming511@gmail.com',         title: 'Email' },
      { icon: 'fas fa-book',      url: 'https://www.wolai.com/65n4jLtqU5QniV9jDsGTsC', title: 'Wolai' },
    ],
    codeWindow: {
      file: 'engineer.ts',
      lang: 'ts',
      lines: [
        { t: 'cm', v: '/** Qin Huijian · LLM Software Engineer */' },
        { t: 'pl', v: ['export ', { t: 'kw', v: 'const' }, ' engineer = {'] },
        { t: 'ln', v: ['  ', { t: 'str', v: '"edu"' }, ': ', { t: 'str', v: '"Xiangtan University · AI and Heriot-Watt MSc CS"' }, ','] },
        { t: 'ln', v: ['  ', { t: 'str', v: '"title"' }, ': ', { t: 'str', v: '"LLM Software Engineer"' }, ','] },
        { t: 'ln', v: ['  ', { t: 'str', v: '"stack"' }, ': [', { t: 'str', v: '"LLM Agent"' }, ',', { t: 'str', v: '"RAG"' }, ',', { t: 'str', v: '"MCP"' }, ',', { t: 'str', v: '"LangChain"' }, ',', { t: 'str', v: '"Dify"' }, ',', { t: 'str', v: '"Python"' }, ',', { t: 'str', v: '"Java"' }, ',', { t: 'str', v: '"C/C++"' }, ',', { t: 'str', v: '"ROS"' }, '],'] },
        { t: 'ln', v: ['  ', { t: 'str', v: '"papers"' }, ': ', { t: 'num', v: '2' }, ', ', { t: 'str', v: '"patents"' }, ': ', { t: 'num', v: '3' }, ', ', { t: 'str', v: '"copyrights"' }, ': ', { t: 'num', v: '5' }, ','] },
        { t: 'ln', v: ['  ', { t: 'fn', v: 'mission' }, '(): ', { t: 'kw', v: 'void' }, ' { ', { t: 'kw', v: 'while' }, '(', { t: 'kw', v: 'true' }, '){', { t: 'fn', v: 'learn' }, '();', { t: 'fn', v: 'build' }, '();', { t: 'fn', v: 'ship' }, '();} }'] },
        { t: 'pl', v: '};' },
      ],
    },
  },

  /* =========================================================
     4. about · 关于我（4 个 block）
     ========================================================= */
  about: {
    blocks: [
      {
        icon: 'fas fa-graduation-cap',
        title: { zh: '教育背景', en: 'Education' },
        paragraphs: [
          {
            zh: '2021 年考入<strong>湘潭大学</strong>——1958 年毛主席亲笔题名并嘱托「一定要把湘潭大学办好」的国家<strong>双一流</strong>重点大学，教育部、国防科工局与湖南省共建。数学学科评估 <strong>A-</strong>，7 个 ESI 全球前 1% 学科（数学/化学/材料/工程/计算机/物理/环境），数学入选世界一流建设学科，入选珠峰计划/101 计划/111 计划。就读<strong>人工智能</strong>专业（<strong>A 类</strong>），2025 年 6 月毕业，获工学学士学位。',
            en: "Entered <strong>Xiangtan University</strong> in 2021 — personally inscribed by Mao Zedong in 1958 ('must make XTU excellent'), a national <strong>Double First-Class</strong> university co-built by MOE, SASTIND & Hunan. Mathematics rated <strong>A-</strong>, 7 ESI top-1% subjects, 1 world-class discipline. Majored in <strong>Artificial Intelligence</strong> (Class A), graduated June 2025 with BEng.",
          },
          {
            zh: '核心课程：<strong>数据结构、运筹优化、机器学习、深度学习、自然语言处理、认知计算</strong>。Python 满分（100），人工智能实践（93），数学建模（优），大数据与数据挖掘课程设计（优）。',
            en: '<strong>Data Structures, Operations Research, Machine Learning, Deep Learning, NLP, Cognitive Computing</strong>. Python (100/100), AI Practice (93), Math Modeling (Excellent), Big Data & Data Mining (Excellent).',
          },
          {
            zh: '2026年5月入学<strong>赫瑞-瓦特大学（Heriot-Watt University）</strong>——英国建校史<strong>第八所</strong>高等学校（1821 年），拥有<strong>全球第一家机械工程学院</strong>，纪念乔治·赫瑞与蒸汽机发明者詹姆斯·瓦特。QS 2026 全球<strong>第 287 位</strong>，英国 THE 排名<strong>第 41 位</strong>，精算科学全球仅 30 所 SOA 卓越中心之一（欧洲第一所、全英唯一），商学院获 EQUIS/AACSB/AMBA 三皇冠认证（全球仅 1% 商学院）。攻读<strong>计算机科学理学硕士（MSc Computer Science）</strong>，在线远程学习，非全日制。无条件录取（Unconditional Firm），已正式注册入学。',
            en: "Enrolled May 2026 at <strong>Heriot-Watt University</strong> — the UK's <strong>8th oldest</strong> HEI (est. 1821), home to the <strong>world's first School of Mechanical Engineering</strong>. QS 2026 ranked <strong>#287 globally</strong>, THE UK <strong>#41</strong>. Only SOA Center of Actuarial Excellence in the UK (1 of 30 worldwide), triple-crown business school accreditation. Pursuing <strong>MSc Computer Science</strong>, Online Distance Learning (Part-Time). Unconditional Firm, fully enrolled.",
          },
        ],
      },
      {
        icon: 'fas fa-flask',
        title: { zh: '实验室与社团经历', en: 'Lab & Community' },
        paragraphs: [
          {
            zh: '大二加入<strong>物联网创新实验室</strong>，自学 STM32 与实时操作系统，参加嵌入式夏令营获结业证书。大三担任<strong>开放实验室电子部部长</strong>，使用标准库/CubeMX 教学 51/STM32 和 uCOS，每周授课 1-2 小时，共 20+ 次课程，30% 以上学员进入实验室担任技术骨干。',
            en: 'Joined <strong>IoT Innovation Lab</strong> in sophomore year, self-taught STM32 and RTOS. Served as <strong>Director of Electronics Dept</strong> in Open Lab, teaching 51/STM32 and uCOS weekly (20+ sessions, 30%+ trainees became lab tech leads).',
          },
          {
            zh: '同时是<strong>智能可信导航与定位湖南省重点实验室</strong>（研究生实验室）成员，科技协会维修部成员（每周值班 4 小时，维修超 30 个设备）。获评<strong>入党积极分子、学业奖学金、CCF 会员、人工智能高级工程师证书（中国城商联）</strong>。',
            en: 'Also member of <strong>Hunan Provincial Key Lab of Intelligent Navigation</strong> (graduate-level), Tech Association repair dept (4hrs/week, 30+ devices repaired). Awarded <strong>Academic Scholarship, CCF Member, AI Senior Engineer Certificate</strong>.',
          },
        ],
      },
      {
        icon: 'fas fa-lightbulb',
        title: { zh: '技术成长路径', en: 'Growth Path' },
        paragraphs: [
          {
            zh: '从<strong>底层硬件到上层 AI 的完整链路</strong>。大一从 51 单片机、STM32 嵌入式 C 起步；大二下学期（2023 年）首次接触 ChatGPT，随即加入<strong>宋老师</strong>课题组开展<strong>国家级大学生创新创业训练计划项目</strong>；大三深入机器视觉（YOLO、OpenCV）和 ROS 机器人开发；大四全面转向 AI 大模型——LangChain、Agent、RAG——并用 PyTorch 完成首个模型微调。',
            en: "<strong>Complete journey from hardware to AI</strong>. Started with 8051 MCU & STM32 embedded C in freshman year; first encountered ChatGPT in sophomore year (2023), joined <strong>Prof. Song</strong>'s team on a <strong>National Innovation & Entrepreneurship Training Program</strong>; dove into computer vision (YOLO, OpenCV) & ROS in year 3; pivoted to LLMs — LangChain, Agent, RAG — and fine-tuned my first model with PyTorch in year 4.",
          },
          {
            zh: '这种「从芯片到云端」的经历让我拥有独特的全栈视角。<strong>真正的工程师应该理解技术的每一层抽象</strong>。',
            en: "This 'chip-to-cloud' journey gives me a unique full-stack perspective. <strong>A true engineer understands every layer of abstraction.</strong>",
          },
        ],
      },
      {
        icon: 'fas fa-compass',
        title: { zh: '当前方向', en: 'Current Focus' },
        paragraphs: [
          {
            zh: '在梅卡曼德（清华系机器人明星公司）和军工仿真项目的实战中，深刻认识到自己软件系统化工程能力的不足。2026 年 4 月赴<strong>黑马程序员</strong>参加 AI 大模型应用开发全日制集训，系统补齐 RAG/Agent/MCP/LangGraph 等工程短板，做到「理论有深度，工程有体系」。',
            en: 'Through hands-on work at Mech-Mind (Tsinghua-affiliated robotics) and military simulation projects, identified gaps in systematic LLM engineering skills. Joined <strong>Dark Horse Programmer (Beijing)</strong> in Apr 2026 for a full-time AI LLM bootcamp, systematically filling gaps in RAG/Agent/MCP/LangGraph — building \'deep theory + solid engineering\'.',
          },
          {
            zh: '2026 年 9 月入职<strong>南天信息（云南南天电子信息产业股份有限公司）</strong>，任软件工程师，负责<strong>企业级 LLM Agent 研发</strong>。在这里第一次把大模型能力接进真实的业务系统——不是做一个能跑通的 Demo，而是要让它在权限、审计、可观测性和效果评测上都能站得住。',
            en: 'Joined <strong>Nantian Information (Yunnan Nantian Electronics)</strong> in Sep 2026 as a Software Engineer working on <strong>enterprise LLM agents</strong>. First time wiring LLM capabilities into real business systems — not a demo that runs, but something that holds up on permissions, auditing, observability and evaluation.',
          },
          {
            zh: '专注<strong>大模型应用落地</strong>：LLM Agent 架构设计、RAG 检索增强生成、MCP 协议工具集成。熟练运用 <strong>Dify、Coze、RagFlow</strong> 等平台及 <strong>LangChain/LangGraph</strong> 框架。熟悉 Milvus、FAISS 向量数据库。深度使用 <strong>Claude Code、Codex、Copilot</strong> 等 AI 编码工具。',
            en: 'Focusing on <strong>LLM application deployment</strong>: Agent architecture, RAG, MCP tool integration. Proficient with <strong>Dify, Coze, RagFlow</strong> and <strong>LangChain/LangGraph</strong>. Experienced with Milvus, FAISS vector DBs. Deeply using <strong>Claude Code, Codex, Copilot</strong>.',
          },
          {
            zh: '理解 Transformer 架构与注意力机制，具备 PyTorch 模型搭建、微调及推理部署能力。',
            en: 'Understand Transformer architecture & attention mechanisms. Capable of PyTorch model building, fine-tuning & deployment.',
          },
        ],
      },
    ],
  },

  /* =========================================================
     5. strengths · 核心优势（4 张卡）
     ========================================================= */
  strengths: [
    {
      icon: 'fas fa-brain',
      title: { zh: 'LLM 工程化能力', en: 'LLM Engineering' },
      desc: {
        zh: '熟练运用 <strong>Dify、Coze、RagFlow、LangChain/LangGraph</strong> 进行多场景智能体工作流编排、工具调用与多路召回 RAG 知识库构建。掌握 <strong>Milvus、FAISS</strong> 向量数据库及结构化 Prompt 优化。',
        en: 'Proficient with <strong>Dify, Coze, RagFlow, LangChain/LangGraph</strong> for multi-scenario agent workflow orchestration, tool calling and multi-recall RAG. Skilled with <strong>Milvus, FAISS</strong> and structured Prompt optimization.',
      },
      tags: ['Dify', 'Coze', 'RagFlow', 'LangGraph', 'Milvus'],
    },
    {
      icon: 'fas fa-cogs',
      title: { zh: '工业级软件交付', en: 'Industrial Delivery' },
      desc: {
        zh: '梅卡曼德 6 大核心模块：C++ SDK 全量测试 + C# 图形化工具 + ROS 复合机器人控制 + Modbus 工业通信 + <strong>宁德时代（CATL）</strong>产线集成。军工级涉密项目经历，多轮军方评审通过。',
        en: 'Mech-Mind 6 core modules: C++ SDK testing + C# tooling + ROS robot control + Modbus industrial comms + <strong>CATL</strong> production line integration. Military-grade classified project, passed multiple defense reviews.',
      },
      tags: ['C++', 'ROS', 'Modbus', 'PLC', 'CATL'],
    },
    {
      icon: 'fas fa-layer-group',
      title: { zh: '全栈技术视野', en: 'Full-Stack Vision' },
      desc: {
        zh: '从 <strong>STM32 嵌入式芯片</strong>（C 语言、Keil/IAR）到 <strong>LLM Agent 云端推理</strong>（LangGraph），从 ROS 机器人到 Vue3+SpringBoot 全栈 Web——贯穿四层技术栈。',
        en: 'From <strong>STM32 embedded chips</strong> (C, Keil/IAR) to <strong>LLM Agent cloud inference</strong> (LangGraph), ROS robotics to Vue3+SpringBoot full-stack web — spanning four tech layers.',
      },
      tags: ['Embedded', 'Backend', 'Frontend', 'AI/LLM'],
    },
    {
      icon: 'fas fa-medal',
      title: { zh: '学术 & 研发成果', en: 'Research Output' },
      desc: {
        zh: '<strong>2 篇论文</strong>（EI + 万方）、<strong>3 项授权专利</strong>、<strong>5 项软著</strong>、国家级大创负责人、挑战杯省银奖等 <strong>10+ 奖项</strong>。',
        en: '<strong>2 papers</strong> (EI + Wanfang), <strong>3 granted patents</strong>, <strong>5 software copyrights</strong>, national innovation project lead, provincial Challenge Cup Silver, <strong>10+ awards</strong>.',
      },
      tags: ['EI Paper', 'Patent×3', 'Copyright×5', '10+ Awards'],
    },
  ],

  /* =========================================================
     6. skills · 技能树（4 类 × 5 项）
     ========================================================= */
  skills: [
    {
      icon: 'fas fa-brain',
      title: { zh: '大模型 & Agent', en: 'LLM & Agent' },
      items: [
        { name: 'LangChain / LangGraph',         level: 92 },
        { name: 'RAG / Agent 架构设计',         level: 88 },
        { name: 'Dify / Coze / RagFlow',        level: 85 },
        { name: 'MCP 协议 / 工具集成',          level: 83 },
        { name: 'Milvus / FAISS 向量库',        level: 80 },
      ],
    },
    {
      icon: 'fas fa-code',
      title: { zh: '编程语言', en: 'Languages' },
      items: [
        { name: 'Python',                    level: 92 },
        { name: 'Java (Spring Boot)',        level: 85 },
        { name: 'C / C++ / Rust',           level: 80 },
        { name: 'C# (WinForms/WPF)',        level: 82 },
        { name: 'JavaScript / TypeScript',  level: 80 },
      ],
    },
    {
      icon: 'fas fa-server',
      title: { zh: '后端 & 数据', en: 'Backend & Data' },
      items: [
        { name: 'Spring Boot / FastAPI',         level: 85 },
        { name: 'MySQL / PostgreSQL',            level: 82 },
        { name: 'Redis / 缓存优化',              level: 80 },
        { name: 'Docker / Linux 部署',           level: 78 },
        { name: 'PyTorch / 模型推理',            level: 80 },
      ],
    },
    {
      icon: 'fas fa-robot',
      title: { zh: '机器人 & 工业通信', en: 'Robotics & Industrial' },
      items: [
        { name: 'ROS / 运动规划',            level: 82 },
        { name: 'Modbus TCP / 串口',         level: 80 },
        { name: 'PLC (西门子/三菱)',         level: 75 },
        { name: 'STM32 / 嵌入式C',           level: 85 },
        { name: 'YOLO / OpenCV',             level: 78 },
      ],
    },
  ],

  /* =========================================================
     7. radar · 雷达图
     ========================================================= */
  radar: [
    { label: 'Python',     value: 92 },
    { label: 'Java',       value: 88 },
    { label: 'LLM/Agent',  value: 88 },
    { label: '嵌入式',     value: 85 },
    { label: 'CV/YOLO',    value: 82 },
    { label: 'CUDA/HPC',   value: 78 },
  ],

  /* =========================================================
     8. achievements · 成就（4 项）
     ========================================================= */
  achievements: [
    { icon: 'fa-scroll',     count: 2,  label: { zh: '论文',   en: 'Papers' },      detail: { zh: 'EI收录 + 万方', en: 'EI + Wanfang' } },
    { icon: 'fa-copyright',  count: 3,  label: { zh: '专利',   en: 'Patents' },     detail: { zh: '发明专利',       en: 'Invention' } },
    { icon: 'fa-trophy',     count: 10, label: { zh: '奖项',   en: 'Awards' },      detail: { zh: '国家级/省级',     en: 'National/Prov.' } },
    { icon: 'fa-registered', count: 5,  label: { zh: '软著',   en: 'Copyrights' },  detail: { zh: '计算机软著',     en: 'Software' } },
  ],

  /* =========================================================
     9. experience · 工作经历（8 条）
     ========================================================= */
  experience: [
    {
      period: { zh: '2026.09 — 至今', en: 'Sep 2026 — Present' },
      current: true,
      badge:  { zh: '在职', en: 'Current' },
      title:  { zh: '软件工程师 · Agent 研发', en: 'Software Engineer · Agent R&D' },
      company:{ zh: '南天信息（云南南天电子信息产业股份有限公司）· 国企', en: 'Nantian Information (Yunnan Nantian Electronics) · State-Owned' },
      desc: {
        zh: '面向国企客户的<strong>企业级 LLM Agent 平台</strong>研发，覆盖「知识接入 → 推理编排 → 工具调用 → 服务化交付」完整链路。' +
            '<ul class="blist">' +
            '<li><strong>RAG 知识库</strong>：多格式文档（PDF / Word / Excel）解析与语义切分，向量 + 关键词混合检索、多路召回与重排序，解决长文档跨段落语义断裂</li>' +
            '<li><strong>多智能体编排</strong>：基于 LangGraph 构建可中断、可回溯的带状态工作流，负责任务规划、工具调度与人工审批节点接入</li>' +
            '<li><strong>MCP 工具集成</strong>：按 MCP 协议把内部系统封装为可复用工具，插件化注册 + 权限隔离，让 Agent 与业务系统解耦</li>' +
            '<li><strong>工程化</strong>：Agent 服务化部署、链路追踪与评测集建设，把"看起来能答"变成"可量化的召回率 / 准确率迭代"</li>' +
            '</ul>',
        en: 'Enterprise <strong>LLM Agent platform</strong> for state-owned enterprise clients — from knowledge ingestion to inference orchestration, tool calling and service delivery.' +
            '<ul class="blist">' +
            '<li><strong>RAG</strong>: multi-format parsing (PDF/Word/Excel), semantic chunking, hybrid vector + keyword retrieval with multi-recall and reranking — fixing cross-paragraph semantic breaks in long documents</li>' +
            '<li><strong>Multi-agent orchestration</strong>: interruptible, resumable stateful workflows on LangGraph — task planning, tool dispatch and human-approval nodes</li>' +
            '<li><strong>MCP integration</strong>: internal systems exposed as reusable MCP tools with plugin registration and permission isolation, decoupling agents from business systems</li>' +
            '<li><strong>Engineering</strong>: agent service deployment, tracing and evaluation sets — turning \'it seems to answer well\' into measurable recall/accuracy iteration</li>' +
            '</ul>',
      },
      tags: ['LangGraph', 'RAG', 'MCP', 'Prompt Engineering', { zh: '多智能体', en: 'Multi-Agent' }, { zh: '企业级平台', en: 'Enterprise' }],
    },
    {
      period: { zh: '2026.04 — 2026.09', en: 'Apr 2026 — Sep 2026' },
      badge:  { zh: '培训', en: 'Training' },
      title:  { zh: 'AI 大模型应用开发培训', en: 'AI LLM Application Development Training' },
      company:{ zh: '黑马程序员 · 广州',       en: 'Dark Horse Programmer · Guangzhou' },
      desc: {
        zh: '全日制线下集训，系统学习大模型应用开发全栈：RAG 检索增强生成、Agent 智能体架构、LangChain/LangGraph 工作流编排、Dify/Coze 平台实战、MCP 协议集成、模型微调与部署。',
        en: 'Full-time offline bootcamp covering LLM application development full-stack: RAG, Agent architecture, LangChain/LangGraph workflow orchestration, Dify/Coze platform practice, MCP protocol integration, model fine-tuning & deployment.',
      },
      tags: ['RAG', 'Agent', 'LangChain', 'Dify', 'Coze', 'MCP'],
    },
    {
      period: '2026.01 — 2026.03',
      title:  { zh: '软件工程师', en: 'Software Engineer' },
      company:{ zh: '梅卡曼德（北京）机器人科技有限公司 · 清华系', en: 'Mech-Mind (Beijing) Robotics · Tsinghua-affiliated' },
      desc: {
        zh: 'C++ SDK 全量功能测试 + C# WinForms/WPF 图形化工具独立开发（100% 接口覆盖，修正 3 处缺陷）；Mech-Center 官方技术文档撰写（2 项优化建议被研发组采纳）；天机机器人双臂协同 SDK 二次开发（MoveJ 底层优化）；络石+斯坦德复合机器人 ROS 控制系统（笛卡尔/关节空间控制 + 急停逻辑）；Modbus TCP/串口工业通信（西门子/三菱 PLC）；远程配合<strong>宁德时代（CATL）</strong>产线集成，2 周敏捷交付 5 项核心改动并验收。',
        en: "C++ SDK full testing + independent C# WinForms/WPF GUI tool (100% API coverage, 3 defects fixed); Mech-Center official documentation (2 optimization proposals adopted); TIANJI robot dual-arm SDK dev (MoveJ optimization); Luoshi+Standard Robots compound ROS control system (Cartesian/joint space + emergency stop); Modbus TCP/serial industrial comms (Siemens/Mitsubishi PLC); remote <strong>CATL</strong> production line integration, 5 core changes delivered in 2 weeks.",
      },
      tags: ['C++', 'C# WinForms', 'ROS', 'Modbus', 'PLC', 'CATL'],
    },
    {
      period: { zh: '2025.07 — 2026.03', en: 'Jul 2025 — Mar 2026' },
      badge:  { zh: '兼职', en: 'Part-time' },
      title:  { zh: '企业导师（兼职）', en: 'Corporate Mentor (Part-time)' },
      company:{ zh: '湘潭贝一科技有限公司',     en: 'Xiangtan BeiYi Technology Co.' },
      desc: {
        zh: '在担任 Java 研发工程师和梅卡曼德软件工程师的同时，持续以<strong>兼职企业导师</strong>身份为湘潭贝一科技提供线上教学支持。负责指导湘潭大学学生解决实际项目中的技术问题，传授工业级软件开发经验与 AI 工程化实践。',
        en: "While working as Java R&D Engineer and Software Engineer, continuously served as <strong>part-time corporate mentor</strong> for Xiangtan BeiYi Technology. Guided Xiangtan University students through real-world technical challenges, sharing industrial software development experience and AI engineering practices.",
      },
      tags: ['Mentoring', 'Teaching', 'AI Engineering'],
    },
    {
      period: { zh: '2025.07 — 2026.01', en: 'Jul 2025 — Jan 2026' },
      title:  { zh: 'Java 研发工程师', en: 'Java R&D Engineer' },
      company:{ zh: '岳麓山前沿交叉科学技术创新中心 · 仿真研究所（院士工作站）', en: 'Yuelushan Frontier Science Center · Simulation Institute (Academician Workstation)' },
      desc: {
        zh: '驻场某军工单位，推进国家级大型作战仿真推演系统联合研发。物理隔离环境下遵循瀑布模型，协作完成需求规格说明书、总体技术方案设计及测试设计说明书。Java 后端 + Vue 前端联合调试，Redis 缓存优化，VMware 虚拟化部署。跨单位联合调测，通过多轮军方评审与第三方专项测试。',
        en: 'Stationed at a military unit, co-developing national-level combat simulation system. Followed waterfall model in air-gapped environment, co-authored SRS, technical design, and test design documents. Java + Vue integration, Redis caching, VMware deployment. Cross-unit joint testing, passed multiple defense reviews and third-party audits.',
      },
      tags: ['Java', 'Vue', 'Redis', { zh: '涉密项目', en: 'Classified' }, { zh: '军方评审', en: 'Defense Review' }],
    },
    {
      period: { zh: '2025.04 — 2025.06', en: 'Apr 2025 — Jun 2025' },
      title:  { zh: 'AI 实习生', en: 'AI Intern' },
      company:{ zh: '湘潭贝一科技有限公司 · AI 研发部', en: 'Xiangtan BeiYi Technology · AI R&D' },
      desc: {
        zh: '湘潭市政府智能办公助手项目：FastAPI 后端二次封装框架 + WebMix（Vue3+ElementUI）前端，ComfyUI 构建节点实现文生图/图生图等多模态功能。独立负责数据库设计→后端接口→前端页面全流程开发。数字人广告机嵌入式平台部署调试。湘潭工匠日向政府嘉宾及群众讲解产品，参观超 1000 人次。',
        en: "Xiangtan City Government intelligent office assistant: FastAPI backend framework + WebMix (Vue3+ElementUI) frontend, ComfyUI multimodal image generation. Independently handled full-stack dev from DB design to frontend. Digital human advertising machine embedded deployment. Presented to 1000+ visitors at Xiangtan Craftsman Day.",
      },
      tags: ['FastAPI', 'ComfyUI', 'Vue3', { zh: '多模态', en: 'Multimodal' }],
    },
    {
      period: { zh: '2024.11 — 2025.01', en: 'Nov 2024 — Jan 2025' },
      title:  { zh: '嵌入式软件初级工程师', en: 'Jr. Embedded SW Engineer' },
      company:{ zh: '中易腾达科技股份有限公司 · 核心研发部', en: 'ITON Technology · Core R&D' },
      desc: {
        zh: '面向对象 C 语言，蓝牙 + HID 协议嵌入式产品核心开发。主导 HID 数据接收解析，STM32 全型号适配。Keil/IAR 全流程调试，核心通信模块稳定性 99.9%+。沉淀 10+ 高复用模块，团队重复工作量降低 30%+。J-Link + 逻辑分析仪解决 20+ 协议及硬件兼容性问题。',
        en: 'Object-oriented C, Bluetooth + HID protocol embedded product development. Led HID data reception/parsing, full STM32 adaptation. Keil/IAR full debugging, core module stability 99.9%+. Created 10+ reusable modules, reduced team duplication by 30%+. J-Link + logic analyzer solved 20+ protocol/hardware issues.',
      },
      tags: ['C', 'STM32', 'Bluetooth/HID', 'Keil/IAR'],
    },
    {
      period: { zh: '2024.07 — 2024.09', en: 'Jul 2024 — Sep 2024' },
      title:  { zh: 'AI 工程师实习生', en: 'AI Engineer Intern' },
      company:{ zh: '湘潭贝一科技有限公司 · AI 研发部', en: 'Xiangtan BeiYi Technology · AI R&D' },
      desc: {
        zh: 'ChatGLM4 + LangChain + Tool Calling 构建数字人教辅系统，替代 P-Tuning/Fine-Tuning。Scrum/Agile 推进研发，优化 WebSocket 实时交互，支撑 5000+ 用户。调研 Graph RAG、Agent 架构等 10+ 技术方案并输出选型报告。湘潭大学夏令营应用，活跃度+30%、留存率 75%。',
        en: 'ChatGLM4 + LangChain + Tool Calling digital human tutoring system. Scrum/Agile development, optimized WebSocket real-time interaction, supporting 5000+ users. Researched 10+ tech solutions (Graph RAG, Agent architecture) and produced evaluation reports. Used in XTU summer camp, +30% activity, 75% retention.',
      },
      tags: ['ChatGLM4', 'LangChain', 'Graph RAG', 'Agile'],
    },
  ],

  /* =========================================================
     10. projects · 项目作品（9 张 + 软著列表）
     ========================================================= */
  projects: {
    list: [
      {
        icon: 'fas fa-sitemap',
        title: { zh: '企业级 LLM Agent 平台', en: 'Enterprise LLM Agent Platform' },
        badge: { zh: '南天信息 · 在职项目', en: 'Nantian Information · Current' },
      desc: {
        zh: '国企客户的 Agent 中台，把大模型能力接入既有业务系统。' +
            '<ul class="blist">' +
            '<li><strong>知识层</strong>：多格式文档解析 + 语义切分，向量与关键词混合检索、多路召回后重排序，缓解长文档的跨段落语义断裂</li>' +
            '<li><strong>编排层</strong>：LangGraph 带状态工作流，支持中断恢复、条件分支与人工审批节点，任务规划与工具调度解耦</li>' +
            '<li><strong>集成层</strong>：按 MCP 协议把内部系统封装成可复用工具，插件化注册 + 权限隔离</li>' +
            '<li><strong>工程层</strong>：服务化部署、链路追踪与评测集建设，用可量化的召回率 / 准确率驱动迭代</li>' +
            '</ul>',
        en: 'An agent middle-platform that brings LLM capabilities into existing enterprise business systems.' +
            '<ul class="blist">' +
            '<li><strong>Knowledge</strong>: multi-format parsing + semantic chunking, hybrid vector/keyword retrieval with multi-recall and reranking to fix cross-paragraph semantic breaks</li>' +
            '<li><strong>Orchestration</strong>: stateful LangGraph workflows with interrupt-resume, conditional branches and human-approval nodes; planning decoupled from tool dispatch</li>' +
            '<li><strong>Integration</strong>: internal systems exposed as reusable MCP tools with plugin registration and permission isolation</li>' +
            '<li><strong>Engineering</strong>: service deployment, tracing and evaluation sets driving measurable recall/accuracy iteration</li>' +
            '</ul>',
      },
        result: {
          icon: 'fas fa-shield-alt',
          text: { zh: '知识接入 → 推理编排 → 工具调用 → 服务化交付 全链路打通', en: 'End-to-end: knowledge ingestion → orchestration → tool calling → service delivery' },
        },
        tags: ['LangGraph', 'RAG', 'MCP', { zh: '混合检索', en: 'Hybrid Retrieval' }, { zh: '企业级', en: 'Enterprise' }],
      },
      {
        icon: 'fas fa-graduation-cap',
        title: { zh: 'AI 生产力导师 — 数字人教辅系统', en: 'AI Productivity Tutor — Digital Human Teaching System' },
        badge: { zh: '国家级大创 · ¥20,000', en: 'National Innovation · ¥20K' },
        desc: {
          zh: '基于 <strong>ChatGLM3/4 + LangChain + Tool Calling</strong> 的多智能体教学系统。从 P-Tuning/Fine-Tuning 到 Agent-Tuning 的技术演进。<strong>FastAPI + WebSocket</strong> 实时交互，前端 WebMix（Vue3+ElementUI），MySQL 数据库。Scrum/Agile 推进研发。',
          en: 'Multi-agent teaching system based on <strong>ChatGLM3/4 + LangChain + Tool Calling</strong>. Evolved from P-Tuning/Fine-Tuning to Agent-Tuning. <strong>FastAPI + WebSocket</strong> real-time, WebMix (Vue3+ElementUI) frontend, MySQL DB. Scrum/Agile.',
        },
        result: {
          icon: 'fas fa-trophy',
          text: { zh: '支撑 5000+ 用户 | 留存率 75% | 活跃度 +30% | 2500+ 好评 | 挑战杯省银奖 | 软著 1 项', en: '5000+ users | 75% retention | +30% activity | 2500+ positive reviews | Challenge Cup Provincial Silver | 1 Copyright' },
        },
        tags: ['LangChain', 'ChatGLM3/4', 'Agent-Tuning', 'WebSocket', 'FastAPI'],
      },
      {
        icon: 'fas fa-industry',
        title: { zh: 'LLM 燃气轮机风险识别系统', en: 'LLM Gas Turbine Risk Identification System' },
        badge: 'EI Paper',
        desc: {
          zh: '在「阿里大模型成功下矿」背景下，结合 <strong>LangChain + ChatGPT-4 API</strong> 搭建数据仿真与智能分析平台。插件自动调用处理工业风险场景，<strong>响应时间 <2 秒</strong>，MySQL 安全存储。',
          en: "Under the industry milestone of 'Alibaba LLM going underground', built data simulation & intelligent analysis platform with <strong>LangChain + ChatGPT-4 API</strong>. Auto plugin invocation for industrial risk scenarios, <strong>response <2s</strong>, MySQL secure storage.",
        },
        result: {
          icon: 'fas fa-scroll',
          text: { zh: 'EI 期刊论文发表', en: 'EI Journal Paper Published' },
        },
        tags: ['LangChain', 'ChatGPT-4 API', 'LLM Agent', { zh: '工业 IoT', en: 'Industrial IoT' }, 'EI Paper'],
      },
      {
        icon: 'fas fa-plug',
        title: { zh: '统一 MCP 服务器架构', en: 'Unified MCP Server Architecture' },
        badge: { zh: '万方论文', en: 'Wanfang Paper' },
        desc: {
          zh: '面向教学全生命周期的<strong>跨平台 MCP 协议服务器</strong>。包含工具注册、资源发现、上下文管理等核心模块，支持<strong>插件化扩展</strong>第三方工具接入，定义了完整协议接口规范。',
          en: '<strong>Cross-platform MCP protocol server</strong> for full teaching lifecycle. Includes tool registration, resource discovery, context management modules. Supports <strong>plugin-based</strong> third-party tool integration with complete protocol specification.',
        },
        result: {
          icon: 'fas fa-scroll',
          text: { zh: '万方论文发表', en: 'Wanfang Paper Published' },
        },
        tags: ['MCP', 'Python', { zh: '架构设计', en: 'Architecture' }, { zh: '工具集成', en: 'Tool Integration' }, { zh: '论文', en: 'Paper' }],
      },
      {
        icon: 'fas fa-leaf',
        title: { zh: '水上莲藕收集与清洗机器人', en: 'Lotus Root Harvesting & Cleaning Robot' },
        badge: { zh: '国创 ¥20,000 · 国际专利', en: 'National Innovation ¥20K · Intl Patent' },
        desc: {
          zh: '<strong>STM32F103</strong> 嵌入式控制 + <strong>YOLOv3</strong> 迁移模型训练（<strong>3000+</strong> 张数据集打标签，数据增强，准确率 <strong>90%</strong>）+ Vue3/FastAPI 实时可视化 + 宝塔面板部署。',
          en: '<strong>STM32F103</strong> embedded control + <strong>YOLOv3</strong> transfer learning (<strong>3000+</strong> annotated images, data augmentation, <strong>90%</strong> accuracy) + Vue3/FastAPI real-time visualization + Baota deployment.',
        },
        result: {
          icon: 'fas fa-trophy',
          text: { zh: '国际授权专利 1 项 | 机创校一等奖 | ICAN 省二 | 机器人大赛国三', en: '1 International Patent | Mech Innovation 1st Prize | ICAN Provincial Silver | Robotics Comp National Bronze' },
        },
        tags: ['STM32', 'YOLOv3', 'ROS', 'Vue3/FastAPI', { zh: '专利', en: 'Patent' }],
      },
      {
        icon: 'fas fa-tree',
        title: { zh: '植保精灵——柑橘树健康监护机器人', en: 'Plant Guardian — Citrus Health Monitoring Robot' },
        badge: { zh: '省创 ¥10,000 · 专利', en: 'Provincial Innovation ¥10K · Patent' },
        desc: {
          zh: '<strong>STM32F103</strong> 嵌入式控制模块设计 + <strong>硬件焊接</strong> + <strong>FastCNN</strong> 图像识别（准确率 <strong>95%</strong>）。电控负责人，负责嵌入式控制、硬件及图像识别系统集成。',
          en: '<strong>STM32F103</strong> embedded control module design + <strong>hardware soldering</strong> + <strong>FastCNN</strong> image recognition (<strong>95%</strong> accuracy). Electronics lead, responsible for embedded control, hardware & vision system integration.',
        },
        result: {
          icon: 'fas fa-trophy',
          text: { zh: '授权专利 1 项 | 3D 数字化省一等奖 | ICAN 省二 | 机器人大赛国二', en: '1 Patent | 3D Digital Design Provincial 1st | ICAN Provincial Silver | Robotics Comp National Silver' },
        },
        tags: ['STM32', 'FastCNN', { zh: '硬件焊接', en: 'Hardware' }, { zh: '机器视觉', en: 'Vision' }, { zh: '专利', en: 'Patent' }],
      },
      {
        icon: 'fas fa-bolt',
        title: { zh: '电力专用北斗检测平台', en: 'BeiDou Detection Platform for Power Grid' },
        badge: { zh: '国家电网 · 北斗研究院', en: 'State Grid · BeiDou Institute' },
        desc: {
          zh: 'DUT 及外场基地管理核心模块全栈开发。<strong>Vue3 + Spring Boot + MyBatis-Plus</strong>。<strong>Pinia</strong> 跨组件状态管理，解决多角色数据隔离。<strong>AI 辅助编程</strong>提升开发效率 30%+。',
          en: '<strong>Vue3 + Spring Boot + MyBatis-Plus</strong>. <strong>Pinia</strong> state management, multi-role data isolation. <strong>AI-assisted coding</strong> boosted efficiency by 30%+.',
        },
        result: {
          icon: 'fas fa-check-circle',
          text: { zh: '高可用演示原型交付 · AI 辅助全流程', en: 'High-availability prototype delivered · AI-assisted full workflow' },
        },
        tags: ['Vue3', 'Spring Boot', 'MyBatis-Plus', 'Pinia', { zh: '北斗', en: 'BeiDou' }],
      },
      {
        icon: 'fas fa-building',
        title: { zh: '智慧政务/医疗平台 · 智能交互与业务调度核心模块', en: 'Smart Gov/Healthcare Platform — AI Interaction & Task Dispatch' },
        badge: { zh: '政务/医疗智能客服', en: 'Gov/Healthcare AI Agent' },
        desc: {
          zh: '基于 <strong>Dify + RAGFlow + JSON Schema</strong> 的智能客服中枢，解决传统菜单层级深、跨系统数据孤岛问题。设计标准化输入输出契约约束 LLM 输出结构化意图数据，实现大模型决策层与业务执行层的解耦。<strong>多源异构数据 RAG</strong>：PDF 政策文件 + Excel 排班表，二次清洗格式化注入，专业问答准确率 95%+。<strong>无状态多轮对话状态机</strong>：基于 Dify 工作流条件分支 + LLM 输出标志位实现轻量级状态流转。<strong>高可用兜底</strong>：敏感词过滤 + 降级开关 (Dify → 本地 FAQ)。',
          en: 'AI service hub based on <strong>Dify + RAGFlow + JSON Schema</strong>, solving deep menu hierarchy and cross-system data silos. Designed standardized I/O contracts to constrain LLM structured output, decoupling decision layer from business execution. <strong>Multi-source RAG</strong>: PDF policy docs + Excel schedules, secondary cleaning & formatting, 95%+ accuracy on domain QA. <strong>Stateless multi-turn state machine</strong>: Dify workflow conditional branches + LLM flags for lightweight state transitions. <strong>HA fallback</strong>: sensitive word filtering + degraded-mode switch (Dify → local FAQ).',
        },
        result: {
          icon: 'fas fa-shield-alt',
          text: { zh: '95%+ 专业问答准确率 | 多轮对话状态流转 | 高可用降级兜底', en: '95%+ domain QA accuracy | Multi-turn state machine | HA fallback mode' },
        },
        tags: ['Dify', 'RAGFlow', 'JSON Schema', 'RAG', { zh: '微服务', en: 'Microservices' }, 'Prompt Engineering'],
      },
      {
        icon: 'fas fa-rocket',
        title: { zh: '轻量化大模型训练底座与数据加速引擎', en: 'Lightweight LLM Training Engine & Data Accelerator' },
        badge: { zh: '自研 Rust 加速', en: 'Custom Rust Accelerator' },
        desc: {
          zh: '为解决标准训练框架在受限算力下的重依赖与低 I/O 问题，自研轻量化训练底座。<strong>跨语言数据 I/O 加速</strong>：基于 <strong>PyO3</strong> 构建 Rust 扩展替代 Python 原生数据处理，<strong>Rayon</strong> 多核并行 Encode，零拷贝 ndarray 直连 PyTorch DataLoader，百万级 Token 预处理吞吐提升 <strong>3-5 倍</strong>。<strong>轻量化训练管线</strong>：PyTorch 原生算子重写 Decoder-only 架构（SwiGLU/RoPE/GQA/RMSNorm），自研 KV Cache 推理模块修复 RoPE 漂移，集成 DDP + AMP 混合精度。<strong>框架底层排障</strong>：修复 NumPy 2.0 memmap 只读冲突、重建 DDP 模型冻结包装逻辑避免梯度同步异常。',
          en: "Self-developed lightweight training engine addressing heavy dependencies and low I/O in constrained compute. <strong>Cross-language data I/O acceleration</strong>: Rust extensions via <strong>PyO3</strong>, <strong>Rayon</strong> multi-core parallel Encode, zero-copy ndarray → PyTorch DataLoader, <strong>3-5x</strong> throughput improvement on million-token preprocessing. <strong>Lightweight training pipeline</strong>: Pure PyTorch Decoder-only architecture (SwiGLU/RoPE/GQA/RMSNorm), custom KV Cache fixing RoPE drift, DDP + AMP. <strong>Framework troubleshooting</strong>: fixed NumPy 2.0 memmap read-only conflict, rebuilt DDP model freeze wrapper to avoid gradient sync errors.",
        },
        result: {
          icon: 'fas fa-microchip',
          text: { zh: '3-5x 数据处理吞吐 | 可容器化一键部署 | 覆盖 Pretrain→SFT→DPO→RL', en: '3-5x data throughput | Containerized one-click deploy | Pretrain→SFT→DPO→RL pipeline' },
        },
        tags: ['Rust', 'PyO3', 'PyTorch', 'Rayon', 'DDP/AMP', { zh: 'KV Cache', en: 'KV Cache' }],
      },
    ],
    copyrights: {
      title: { zh: '计算机软件著作权（5 项）', en: 'Software Copyrights (5)' },
      icon: 'fas fa-registered',
      items: [
        { zh: '<strong>AI 生产力导师</strong> — LLM Agent 智能教学辅助系统', en: '<strong>AI Productivity Tutor</strong> — LLM Agent intelligent teaching system' },
        { zh: '<strong>个人智能学习与测评平台</strong> — 自适应学习路径 + 知识掌握度评估', en: '<strong>Personal Intelligent Learning Platform</strong> — Adaptive learning paths + knowledge assessment' },
        { zh: '<strong>智考 AI 系统</strong> — 智能考试与刷题平台', en: '<strong>SmartExam AI</strong> — Intelligent exam & practice platform' },
        { zh: '<strong>翰墨智韵 AI 系统</strong> — 基于原有书籍进行 AI 时代的内容改写与数字化', en: '<strong>Hanmo Zhiyun AI</strong> — AI-era rewriting & digitization of classic books' },
        { zh: '<strong>FastBoot X 系统</strong> — Python 快速开发平台框架', en: '<strong>FastBoot X</strong> — Python rapid development framework' },
      ],
    },
  },

  /* =========================================================
     11. github · GitHub 仓库
     ========================================================= */
  github: {
    profile: {
      url: 'https://github.com/TianMingXTU',
      name: 'TianMingXTU',
      desc: {
        zh: '30 个仓库 · AI Agent · LLM 工具 · 嵌入式 · 学习工具',
        en: '30 repositories · AI Agent · LLM Tools · Embedded · Learning Tools',
      },
    },
    repos: [
      { name: 'CSF',                url: 'https://github.com/TianMingXTU/CSF',                desc: 'Python',                                                  lang: 'Python',     color: '#3572A5' },
      { name: 'nowcoder-pkm-tracker',url: 'https://github.com/TianMingXTU/nowcoder-pkm-tracker', desc: { zh: '牛客刷题自动追踪·导出 Markdown/Obsidian', en: 'Nowcoder practice tracker · Markdown/Obsidian export' }, lang: 'JavaScript', color: '#f7df1e' },
      { name: 'dialecticforge',     url: 'https://github.com/TianMingXTU/dialecticforge',     desc: 'Python',                                                  lang: 'Python',     color: '#3572A5' },
      { name: 'fastbootX',          url: 'https://github.com/TianMingXTU/fastbootX',          desc: { zh: 'FastBoot 快速开发平台', en: 'FastBoot rapid dev platform' }, lang: 'Python', color: '#3572A5' },
      { name: 'AI_tutor',           url: 'https://github.com/TianMingXTU/AI_tutor',           desc: { zh: 'AI 智能教学辅助系统', en: 'AI intelligent tutoring system' }, lang: 'Python', color: '#3572A5' },
      { name: 'mini-celery',        url: 'https://github.com/TianMingXTU/mini-celery',        desc: { zh: 'Python 分布式任务队列', en: 'Python distributed task queue' }, lang: 'Python', color: '#3572A5' },
      { name: 'KnowPaper_cline',    url: 'https://github.com/TianMingXTU/KnowPaper_cline',    desc: { zh: '论文知识库工具', en: 'Paper knowledge base tool' },      lang: 'Python',     color: '#3572A5' },
      { name: 'QuizMind',           url: 'https://github.com/TianMingXTU/QuizMind',           desc: 'Python',                                                  lang: 'Python',     color: '#3572A5' },
      { name: 'dosomepractice',     url: 'https://github.com/TianMingXTU/dosomepractice',     desc: 'TypeScript',                                              lang: 'TypeScript', color: '#3178c6' },
    ],
    cta: {
      label: { zh: '查看全部 30 个仓库', en: 'View All 30 Repositories' },
      url: 'https://github.com/TianMingXTU?tab=repositories',
    },
  },

  /* =========================================================
     12. blog · CSDN 博客
     ========================================================= */
  blog: {
    title: 'CSDN · 深度学习客',
    stats: [
      { num: 154,   label: { zh: '原创', en: 'Articles' } },
      { num: 18372, label: { zh: '粉丝', en: 'Followers' } },
      { num: '488K',label: { zh: '访问', en: 'Views' } },
      { num: 2397,  label: { zh: '获赞', en: 'Likes' } },
      { num: 3045,  label: { zh: '收藏', en: 'Favorites' } },
    ],
    posts: [
      {
        url: 'https://blog.csdn.net/m0_64357419/article/details/153419713',
        date: '2025.10',
        title: { zh: '「智慧培育场」：AI 时代的教育重构', en: "'Wisdom Cultivation Field': Education Reform in AI Era" },
        desc:  { zh: '教育范式转变——从知识消费者到意义创造者。', en: 'Paradigm shift — from knowledge consumers to meaning creators.' },
        views: 894,
      },
      {
        url: 'https://blog.csdn.net/m0_64357419/article/details/153114646',
        date: '2025.10',
        title: { zh: '三元对抗学习法', en: 'Triadic Adversarial Learning' },
        desc:  { zh: '三 AI 角色构建认知角斗场，五幕剧式对抗体验。', en: '3-AI-role cognitive arena, five-act adversarial experience.' },
        views: 362,
      },
      {
        url: 'https://blog.csdn.net/m0_64357419/article/details/148219737',
        date: '2025.05',
        title: { zh: 'ChatGPT 与认知科学', en: 'ChatGPT & Cognitive Science' },
        desc:  { zh: 'LLM 与人类认知交互本质。3,745 阅读。', en: 'LLM-human cognitive interaction essentials. 3,745 views.' },
        views: 3745,
      },
    ],
    cta: {
      label: { zh: '全部 154 篇文章', en: 'All 154 Articles' },
      url: 'https://blog.csdn.net/m0_64357419',
    },
  },

  /* =========================================================
     13. contact · 联系
     ========================================================= */
  contact: {
    items: [
      { icon: 'fas fa-envelope', label: 'EMAIL',  value: 'qintianming511@gmail.com', href: 'mailto:qintianming511@gmail.com' },
      { icon: 'fas fa-phone',    label: 'PHONE',  value: '191-5214-2770',            href: 'tel:19152142770' },
      { icon: 'fas fa-blog',     label: 'CSDN',   value: { zh: '深度学习客', en: 'QinHuijian' }, href: 'https://blog.csdn.net/m0_64357419' },
      { icon: 'fab fa-github',   label: 'GITHUB', value: 'TianMingXTU',                href: 'https://github.com/TianMingXTU' },
    ],
    form: {
      fields: [
        { id: 'formName',    type: 'text',     label: { zh: '姓名',  en: 'NAME' },    required: true },
        { id: 'formEmail',   type: 'email',    label: { zh: '邮箱',  en: 'EMAIL' },   required: true },
        { id: 'formSubject', type: 'text',     label: { zh: '主题',  en: 'SUBJECT' }, required: false },
        { id: 'formMessage', type: 'textarea', label: { zh: '消息',  en: 'MESSAGE' }, required: true },
      ],
      submit: { zh: '发送', en: 'SEND' },
    },
  },

  /* =========================================================
     14. footer · 页脚
     ========================================================= */
  footer: {
    links: [
      { icon: 'fas fa-blog',     label: 'CSDN',   href: 'https://blog.csdn.net/m0_64357419' },
      { icon: 'fab fa-github',   label: 'GitHub', href: 'https://github.com/TianMingXTU' },
      { icon: 'fas fa-book',     label: { zh: '知识库', en: 'KB' }, href: 'https://www.wolai.com/65n4jLtqU5QniV9jDsGTsC' },
    ],
    marquee: [
      '> whoami: 覃会建',
      '//',
      '> gh: github.com/TianMingXTU',
    ],
    // {year} 由 script.js 在渲染时替换成当前年份，避免每年手动改
    copy: '© {year} 覃会建 · LLM Software Engineer',
  },

  /* =========================================================
     15. seo
     =========================================================
     ⚠️ index.html 的 <head> 里有一份内容相同的静态 meta。
     静态托管下爬虫最可靠的还是首屏 HTML，所以那份是"基线"，
     不能删；这里的值由 applySeo() 在运行时覆盖，
     作用是让浏览器标签标题也跟着中英切换。
     >>> 改这里时，记得同步 index.html 的 <head>。 <<<
     ========================================================= */
  seo: {
    title: {
      zh: '覃会建 · 大模型软件研发工程师',
      en: 'Qin Huijian · LLM Software Engineer',
    },
    description: {
      zh: '覃会建 — 大模型软件研发工程师，现任南天信息软件工程师，负责企业级 LLM Agent 研发。湘潭大学 AI 本科 + 赫瑞-瓦特大学 MSc CS 在读。技术栈：LLM Agent、RAG、LangGraph、MCP。',
      en: 'Qin Huijian — LLM Software Engineer at Nantian Information, building enterprise LLM agents. XTU AI BEng + Heriot-Watt MSc CS. Stack: LLM Agents, RAG, LangGraph, MCP.',
    },
  },
};

/* === 暴露到 window === */
window.SITE_CONFIG = SITE_CONFIG;
