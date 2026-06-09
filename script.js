/* ===================================================================
   script.js v3 — 交互增强引擎
   ===================================================================
   所有内容直接写在 HTML 中，此脚本只负责：
   粒子背景 / 打字机 / 主题切换 / 滚动动画 / 项目过滤
   雷达图 / 计数器 / 表单 / 导航
   =================================================================== */

(function () {
    'use strict';

    /* =================================================================
       1. 加载动画
       ================================================================= */
    (function initLoader() {
        const loader = document.getElementById('loader');
        const textEl = loader?.querySelector('.loader-text');
        if (!loader || !textEl) return;

        const bootLines = [
            'Loading system modules...',
            'Initializing particle engine...',
            'Mounting config filesystem...',
            'Compiling profile data...',
            'Starting developer interface...',
            'Welcome, 覃会建.'
        ];
        let idx = 0;

        function typeLine() {
            if (idx >= bootLines.length) {
                loader.classList.add('hidden');
                document.body.style.overflow = '';
                return;
            }
            const line = bootLines[idx];
            let ci = 0;

            function typeChar() {
                if (ci <= line.length) {
                    textEl.textContent = line.substring(0, ci);
                    ci++;
                    setTimeout(typeChar, 20 + Math.random() * 30);
                } else {
                    idx++;
                    setTimeout(typeLine, 300);
                }
            }
            typeChar();
        }
        document.body.style.overflow = 'hidden';
        typeLine();
    })();

    /* =================================================================
       2. 粒子背景 Canvas
       ================================================================= */
    (function initParticles() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let particles = [];
        let mx = 0, my = 0;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class Particle {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.sx = (Math.random() - 0.5) * 0.4;
                this.sy = (Math.random() - 0.5) * 0.4;
                this.s = Math.random() * 2 + 0.5;
                this.o = Math.random() * 0.4 + 0.1;
                this.c = ['0,212,170', '124,92,255', '249,115,22'][Math.floor(Math.random() * 3)];
                if (!init) { this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height; }
            }
            update() {
                this.x += this.sx; this.y += this.sy;
                if (this.x < 0 || this.x > canvas.width) this.sx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.sy *= -1;
                const dx = mx - this.x, dy = my - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 130 && dist > 0) { this.x -= dx * 0.003; this.y -= dy * 0.003; }
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.c}, ${this.o})`;
                ctx.fill();
            }
        }

        function init() {
            const count = Math.min(100, Math.floor(canvas.width * canvas.height / 12000));
            particles = Array.from({ length: count }, () => new Particle());
        }
        init();

        function connect() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 140) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(124, 92, 255, ${(1 - d / 140) * 0.15})`;
                        ctx.lineWidth = 0.4;
                        ctx.stroke();
                    }
                }
            }
        }

        function frame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            connect();
            requestAnimationFrame(frame);
        }
        frame();

        document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
        window.addEventListener('resize', () => { resize(); init(); });
    })();

    /* =================================================================
       3. 打字机效果
       ================================================================= */
    (function initTypewriter() {
        const te = document.getElementById('typingText');
        if (!te) return;
        const phrases = [
            'LLM Software Engineer',
            '大模型软件工程师',
            'LangChain & LangGraph',
            'RAG & Agent 架构',
            'Python & Java & TS',
            'AGI Explorer',
        ];
        let pi = 0, ci = 0, deleting = false, speed = 80;

        function tick() {
            const cur = phrases[pi];
            if (!deleting) {
                te.textContent = cur.substring(0, ci + 1);
                ci++;
                if (ci === cur.length) { deleting = true; speed = 2000; }
                else speed = 50 + Math.random() * 50;
            } else {
                te.textContent = cur.substring(0, ci - 1);
                ci--;
                if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; speed = 400; }
                else speed = 25 + Math.random() * 30;
            }
            setTimeout(tick, speed);
        }
        setTimeout(tick, 600);
    })();

    /* =================================================================
       4. 主题切换
       ================================================================= */
    (function initTheme() {
        const btn = document.getElementById('themeToggle');
        const icon = btn?.querySelector('i');
        const theme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        if (icon) icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        if (btn) {
            btn.addEventListener('click', () => {
                const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', t);
                localStorage.setItem('theme', t);
                if (icon) icon.className = t === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
                // Redraw radar chart if visible
                if (window.drawRadarChart) setTimeout(window.drawRadarChart, 150);
            });
        }
    })();

    /* =================================================================
       5. 导航栏滚动效果
       ================================================================= */
    (function initNav() {
        const navbar = document.getElementById('navbar');
        const backBtn = document.getElementById('backToTop');
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        window.addEventListener('scroll', () => {
            const sy = window.scrollY;
            if (navbar) navbar.classList.toggle('scrolled', sy > 50);
            if (backBtn) backBtn.classList.toggle('visible', sy > 400);

            let current = '';
            sections.forEach(s => { if (sy >= (s.offsetTop - 150)) current = s.id; });
            navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
        });

        if (backBtn) {
            backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
        }

        // 汉堡菜单
        const ham = document.getElementById('hamburger');
        const menu = document.getElementById('navMenu');
        if (ham && menu) {
            ham.addEventListener('click', () => { ham.classList.toggle('open'); menu.classList.toggle('open'); });
            menu.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => {
                ham.classList.remove('open'); menu.classList.remove('open');
            }));
        }
    })();

    /* =================================================================
       6. 平滑滚动
       ================================================================= */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
        });
    });

    /* =================================================================
       7. 项目过滤
       ================================================================= */
    (function initProjectFilter() {
        const filterBtns = document.querySelectorAll('.projects-filter .filter-btn');
        const projectCards = document.querySelectorAll('.project-card');

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                projectCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.style.display = '';
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        requestAnimationFrame(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        });
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    })();

    /* =================================================================
       8. 中英双语切换
       ================================================================= */
    (function initLang() {
        var btn = document.getElementById('langToggle');
        if (!btn) return;
        var currentLang = localStorage.getItem('site-lang') || 'zh';
        function apply(lang) {
            document.querySelectorAll('[data-zh][data-en]').forEach(function(el) {
                var val = el.getAttribute('data-' + lang);
                if (val) el.innerHTML = val;
            });
            btn.textContent = lang === 'zh' ? 'EN' : '中文';
            document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
            localStorage.setItem('site-lang', lang);
            currentLang = lang;
        }
        btn.addEventListener('click', function() {
            apply(currentLang === 'zh' ? 'en' : 'zh');
        });
        apply(currentLang);
    })();

    /* =================================================================
       9. 技能雷达图 (Canvas)
       ================================================================= */
    (function initRadar() {
        const canvas = document.getElementById('skillsRadar');
        if (!canvas) return;

        window.drawRadarChart = function () {
            const radarData = [
                { label: 'Python', value: 92 },
                { label: 'Java', value: 88 },
                { label: 'LLM/Agent', value: 88 },
                { label: '嵌入式', value: 85 },
                { label: 'CV/YOLO', value: 82 },
                { label: 'CUDA/HPC', value: 78 },
            ];

            const ctx = canvas.getContext('2d');
            const dpr = window.devicePixelRatio || 1;
            const size = 400;
            const cx = size / 2, cy = size / 2;
            const radius = 150;
            const levels = 5;
            const count = radarData.length;
            const angleStep = (Math.PI * 2) / count;

            canvas.width = size * dpr;
            canvas.height = size * dpr;
            canvas.style.width = size + 'px';
            canvas.style.height = size + 'px';
            ctx.scale(dpr, dpr);

            const style = getComputedStyle(document.documentElement);
            const accent = style.getPropertyValue('--accent').trim() || '#00d4aa';
            const accent2 = style.getPropertyValue('--accent2').trim() || '#7c5cff';
            const border = style.getPropertyValue('--border').trim() || '#2a2a3e';
            const textSec = style.getPropertyValue('--text-muted').trim() || '#606080';

            ctx.clearRect(0, 0, size, size);

            // 网格
            for (let l = 1; l <= levels; l++) {
                const r = (radius / levels) * l;
                ctx.beginPath();
                for (let i = 0; i <= count; i++) {
                    const angle = -Math.PI / 2 + i * angleStep;
                    const x = cx + r * Math.cos(angle);
                    const y = cy + r * Math.sin(angle);
                    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.strokeStyle = border;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            // 轴线
            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
                ctx.strokeStyle = border;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            // 数据填充
            ctx.beginPath();
            for (let i = 0; i <= count; i++) {
                const idx = i % count;
                const angle = -Math.PI / 2 + idx * angleStep;
                const r = (radarData[idx].value / 100) * radius;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.closePath();
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
            grad.addColorStop(0, accent + '40');
            grad.addColorStop(1, accent2 + '20');
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.stroke();

            // 数据点
            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                const r = (radarData[i].value / 100) * radius;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fillStyle = accent;
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }

            // 标签
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillStyle = textSec;
            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                const labelR = radius + 24;
                const x = cx + labelR * Math.cos(angle);
                const y = cy + labelR * Math.sin(angle);
                ctx.fillText(radarData[i].label, x, y);
            }
        };

        // 等待渲染完成再画
        setTimeout(window.drawRadarChart, 800);
    })();

    /* =================================================================
       9. 滚动触发动画 (Intersection Observer)
       ================================================================= */
    (function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');

                    // 技能条填充
                    if (entry.target.classList.contains('skill-item')) {
                        const fill = entry.target.querySelector('.skill-fill');
                        if (fill) fill.style.setProperty('--level', entry.target.dataset.level);
                    }

                    // 统计数字计数动画
                    const counters = entry.target.querySelectorAll('.stat-number[data-target]');
                    counters.forEach(el => animateCounter(el));

                    // 雷达图容器可见时触发
                    if (entry.target.id === 'radarContainer' && window.drawRadarChart) {
                        setTimeout(window.drawRadarChart, 300);
                    }
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.fade-in, .skill-item, .stat-item, .achievement-card, .project-card, .blog-card, .timeline-item, .skill-category, .work-card').forEach(el => observer.observe(el));
        const rc = document.getElementById('radarContainer');
        if (rc) observer.observe(rc);

        function animateCounter(el) {
            if (el.dataset.animated === 'true') return;
            el.dataset.animated = 'true';
            const target = parseInt(el.dataset.target);
            if (isNaN(target) || target === 0) {
                el.textContent = target || '0';
                return;
            }
            const duration = 1800;
            const start = performance.now();

            function update(now) {
                const p = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.floor(eased * target);
                if (p < 1) requestAnimationFrame(update);
                else el.textContent = target;
            }
            requestAnimationFrame(update);
        }
    })();

    /* =================================================================
       10. 联系表单
       ================================================================= */
    (function initForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btn.disabled = true;
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> 已发送!';
                btn.style.background = '#28a745';
                btn.style.borderColor = '#28a745';
                setTimeout(() => {
                    btn.innerHTML = orig;
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    btn.disabled = false;
                    form.reset();
                }, 2500);
            }, 1500);
        });
    })();

    /* =================================================================
       11. Console 彩蛋
       ================================================================= */
    console.log('%c 覃会建 ', 'background:#00d4aa;color:#0a0a0f;font-size:1.2rem;font-weight:bold;padding:8px 16px;border-radius:4px;font-family:monospace;');
    console.log('%c 大模型软件工程师 · LLM Software Engineer ', 'color:#9090b0;font-size:0.85rem;font-family:monospace;');
    console.log('%c 修改内容请编辑 site-config.js ', 'color:#606080;font-size:0.75rem;font-family:monospace;');

})();
