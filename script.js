/* ===================================================================
   script.js v4 — 内容渲染 + 交互引擎
   ===================================================================
   所有页面内容由 site-config.js 渲染，本脚本只负责：
   - 8 个 section 渲染器 (hero/about/strengths/skills/exp/projects/github/blog/contact/footer)
   - 中英切换 / 主题切换 / 粒子 / 打字机 / 滚动 / 雷达 / 表单
   =================================================================== */

(function () {
    'use strict';

    const CFG = window.SITE_CONFIG;
    if (!CFG) { console.error('site-config.js not loaded'); return; }

    /* =========================================================
       工具函数
       ========================================================= */
    const _qs = (s, p) => (p || document).querySelector(s);
    const _qsa = (s, p) => Array.from((p || document).querySelectorAll(s));
    const esc = s => String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    /** 取中英字段，zh/en 形式时按当前 lang 取；字符串直接返回 */
    function pick(field) {
        if (field == null) return '';
        if (typeof field === 'string') return field;
        if (typeof field === 'object' && (field.zh || field.en)) {
            return field[SiteApp.lang] || field.zh || field.en || '';
        }
        return String(field);
    }

    /** 字符串数组 → tag span */
    function tagsHTML(tags) {
        if (!tags) return '';
        return tags.map(t => `<span>${esc(typeof t === 'object' ? pick(t) : t)}</span>`).join('');
    }

    /* =========================================================
       SiteApp — 全局状态
       ========================================================= */
    const SiteApp = {
        lang: localStorage.getItem('site-lang') || 'zh',
        theme: localStorage.getItem('theme') || 'dark',

        /** 渲染整页（启动时调用一次） */
        render() {
            renderNav();
            renderHero();
            renderAbout();
            renderStrengths();
            renderSkills();
            renderRadar();           // 雷达放 skills 末尾
            renderExperience();
            renderProjects();
            renderGitHub();
            renderBlog();
            renderContact();
            renderFooter();
            // 重渲染后让 scroll 观察器重新观察新增的节点
            if (SiteApp.observeAnimations) SiteApp.observeAnimations();
        },

        /** 切换语言时调用：重新渲染所有容器 */
        setLang(lang) {
            this.lang = lang;
            document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
            localStorage.setItem('site-lang', lang);
            const btn = _qs('#langToggle');
            if (btn) btn.textContent = lang === 'zh' ? 'EN' : '中文';
            this.render();
        },

        /** 主题切换 */
        setTheme(t) {
            this.theme = t;
            document.documentElement.setAttribute('data-theme', t);
            localStorage.setItem('theme', t);
            const icon = _qs('#themeToggle i');
            if (icon) icon.className = t === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            // 雷达图重绘
            if (window.drawRadarChart) setTimeout(window.drawRadarChart, 150);
        },

        observeAnimations: null, // 在 initScrollAnimations 中赋值
    };
    window.SiteApp = SiteApp;

    /* =========================================================
       1. NAV
       ========================================================= */
    function renderNav() {
        const menu = _qs('#navMenu');
        if (!menu) return;
        menu.innerHTML = CFG.nav.links.map(l => {
            return `<a href="${esc(l.href)}" class="nav-link">${esc(l.label)}</a>`;
        }).join('');
    }

    /* =========================================================
       2. HERO
       ========================================================= */
    function renderHero() {
        const sec = _qs('section[data-section="hero"]');
        if (!sec) return;
        const h = CFG.hero;
        // Code window — handle both string and array lines
        const linesHTML = h.codeWindow.lines.map(line => {
            const parts = typeof line.v === 'string' ? [{ t: line.t, v: line.v }] : line.v;
            const content = parts.map(part => {
                if (typeof part === 'string') return esc(part);
                return `<span class="${esc(part.t)}">${esc(part.v)}</span>`;
            }).join('');
            if (line.t === 'cm') return `<span class="cm">${content}</span>`;
            return content;
        }).join('\n');

        sec.innerHTML = `
            <div class="container hero-container">
                <div class="hero-content">
                    <div class="hero-badge">
                        <span class="badge-dot"></span>
                        <span>${esc(pick(h.badge))}</span>
                    </div>
                    <h1 class="hero-title">
                        <span class="hero-line1">${pick(h.line1)}</span>
                        <span class="hero-line2">${esc(pick(h.line2))}</span>
                    </h1>
                    <div class="hero-subtitle">
                        <span class="typing-prefix">$</span>
                        <span class="typing-text" id="typingText"></span>
                        <span class="typing-cursor">|</span>
                    </div>
                    <p class="hero-desc">${pick(h.desc)}</p>
                    <div class="hero-actions">
                        ${h.actions.map(a =>
                            `<a href="${esc(a.href)}" class="btn btn-${esc(a.variant)}">
                                <i class="${esc(a.icon)}"></i> <span>${esc(pick(a.label))}</span>
                            </a>`
                        ).join('')}
                    </div>
                    <div class="hero-social">
                        ${h.social.map(s =>
                            `<a href="${esc(s.url)}" target="_blank" rel="noopener" class="social-icon" title="${esc(s.title)}">
                                <i class="${esc(s.icon)}"></i>
                            </a>`
                        ).join('')}
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="code-window code-window-main">
                        <div class="code-header">
                            <span class="dot red"></span>
                            <span class="dot yellow"></span>
                            <span class="dot green"></span>
                            <span class="code-title">${esc(h.codeWindow.file)}</span>
                        </div>
                        <div class="code-body">
                            <pre><code>${linesHTML}</code></pre>
                        </div>
                    </div>
                </div>
            </div>
            <div class="scroll-indicator"><span>SCROLL</span><div class="scroll-arrow"><i class="fas fa-chevron-down"></i></div></div>
        `;
        // 重启打字机（用当前配置）
        startTypewriter();
    }

    /* =========================================================
       3. ABOUT
       ========================================================= */
    function renderAbout() {
        const host = _qs('#about [data-bind="about.blocks"]');
        if (!host) return;
        host.innerHTML = CFG.about.blocks.map(b => `
            <div class="about-block">
                <div class="about-icon-big"><i class="${esc(b.icon)}"></i></div>
                <div class="about-text-content">
                    <h3>${esc(pick(b.title))}</h3>
                    ${b.paragraphs.map(p => `<p>${pick(p)}</p>`).join('')}
                </div>
            </div>
        `).join('') +
        // 数据仪表盘
        `<div class="data-strip">
            ${CFG.achievements.map(a => `
                <div class="data-item">
                    <span class="data-num">${a.count}<span class="data-plus">${a.count >= 10 ? '+' : ''}</span></span>
                    <span class="data-label">${esc(pick(a.label))}</span>
                </div>
            `).join('')}
            <div class="data-item">
                <span class="data-num">30<span class="data-plus">+</span></span>
                <span class="data-label">GITHUB REPOS</span>
            </div>
        </div>`;
    }

    /* =========================================================
       4. STRENGTHS
       ========================================================= */
    function renderStrengths() {
        const host = _qs('#strengths .strengths-grid');
        if (!host) return;
        host.innerHTML = CFG.strengths.map(s => `
            <div class="strength-card">
                <div class="strength-icon"><i class="${esc(s.icon)}"></i></div>
                <h3>${esc(pick(s.title))}</h3>
                <p>${pick(s.desc)}</p>
                <div class="strength-tags">${tagsHTML(s.tags)}</div>
            </div>
        `).join('');
    }

    /* =========================================================
       5. SKILLS
       ========================================================= */
    function renderSkills() {
        const host = _qs('#skills .skills-grid');
        if (!host) return;
        host.innerHTML = CFG.skills.map(cat => `
            <div class="skill-category">
                <div class="skill-cat-header"><i class="${esc(cat.icon)}"></i><h3>${esc(pick(cat.title))}</h3></div>
                <div class="skill-items">
                    ${cat.items.map(item => `
                        <div class="skill-item" data-level="${item.level}">
                            <div class="skill-info">
                                <span class="skill-name">${esc(item.name)}</span>
                                <span class="skill-level">${item.level}%</span>
                            </div>
                            <div class="skill-bar"><div class="skill-fill"></div></div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    /* =========================================================
       6. EXPERIENCE
       ========================================================= */
    function renderExperience() {
        const host = _qs('#experience .timeline');
        if (!host) return;
        host.innerHTML = CFG.experience.map(e => `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-date">${esc(pick(e.period))}</div>
                <div class="timeline-content">
                    ${e.badge ? `<span class="timeline-badge">${esc(pick(e.badge))}</span>` : ''}
                    <h3>${esc(pick(e.title))}</h3>
                    <div class="timeline-company">${esc(pick(e.company))}</div>
                    <p>${pick(e.desc)}</p>
                    <div class="timeline-tags">${tagsHTML(e.tags)}</div>
                </div>
            </div>
        `).join('');
    }

    /* =========================================================
       7. PROJECTS
       ========================================================= */
    function renderProjects() {
        const host = _qs('#projects .works-grid');
        if (!host) return;
        const list = CFG.projects.list.map(p => `
            <div class="work-card">
                <div class="work-card-header">
                    <span class="work-icon"><i class="${esc(p.icon)}"></i></span>
                    <div>
                        <h3>${esc(pick(p.title))}</h3>
                        <span class="work-badge">${esc(pick(p.badge))}</span>
                    </div>
                </div>
                <p>${pick(p.desc)}</p>
                <p class="work-result"><i class="${esc(p.result.icon)}"></i> <span>${esc(pick(p.result.text))}</span></p>
                <div class="work-tags">${tagsHTML(p.tags)}</div>
            </div>
        `).join('');
        const cp = CFG.projects.copyrights;
        const cpList = cp.items.map(i => `<li>${pick(i)}</li>`).join('');
        const copyrights = `
            <div class="work-card work-card-list">
                <div class="work-card-header">
                    <span class="work-icon"><i class="${esc(cp.icon)}"></i></span>
                    <div><h3>${esc(pick(cp.title))}</h3></div>
                </div>
                <ul class="work-list">${cpList}</ul>
            </div>
        `;
        host.innerHTML = list + copyrights;
    }

    /* =========================================================
       8. GITHUB
       ========================================================= */
    function renderGitHub() {
        const host = _qs('#github [data-bind="github.all"]');
        if (!host) return;
        const g = CFG.github;
        const profile = g.profile;
        const repos = g.repos.map(r => `
            <a href="${esc(r.url)}" target="_blank" rel="noopener" class="repo-card">
                <div class="repo-header"><i class="fas fa-code-branch"></i>${esc(r.name)}</div>
                <p class="repo-desc">${esc(pick(r.desc))}</p>
                <div class="repo-lang">
                    <span class="lang-dot" style="background:${esc(r.color)}"></span>${esc(r.lang)}
                </div>
            </a>
        `).join('');
        host.innerHTML = `
            <div class="github-profile-card">
                <div class="gh-avatar"><i class="fab fa-github"></i></div>
                <div class="gh-info">
                    <h3><a href="${esc(profile.url)}" target="_blank" rel="noopener">${esc(profile.name)}</a></h3>
                    <p>${esc(pick(profile.desc))}</p>
                </div>
            </div>
            <div class="repo-grid">${repos}</div>
            <div class="gh-cta">
                <a href="${esc(g.cta.url)}" target="_blank" rel="noopener" class="btn btn-outline">
                    <i class="fab fa-github"></i> <span>${esc(pick(g.cta.label))}</span>
                </a>
            </div>
        `;
    }

    /* =========================================================
       9. BLOG
       ========================================================= */
    function renderBlog() {
        const host = _qs('#blog [data-bind="blog.all"]');
        if (!host) return;
        const b = CFG.blog;
        const stats = b.stats.map(s => `
            <div class="blog-stat">
                <span class="blog-stat-num">${esc(s.num)}</span>
                <span class="blog-stat-label">${esc(pick(s.label))}</span>
            </div>
        `).join('');
        const cards = b.posts.map(p => `
            <a href="${esc(p.url)}" target="_blank" rel="noopener" class="blog-card">
                <div class="blog-date">${esc(p.date)}</div>
                <h3>${esc(pick(p.title))}</h3>
                <p>${esc(pick(p.desc))}</p>
                <div class="blog-meta"><span><i class="far fa-eye"></i> ${p.views.toLocaleString()}</span></div>
            </a>
        `).join('');
        host.innerHTML = `
            <div class="blog-stats-bar">${stats}</div>
            <div class="blog-grid">${cards}</div>
            <div class="blog-cta">
                <a href="${esc(b.cta.url)}" target="_blank" rel="noopener" class="btn btn-outline">
                    <i class="fas fa-arrow-right"></i> <span>${esc(pick(b.cta.label))}</span>
                </a>
            </div>
        `;
        // blog section title（中英）
        const title = _qs('#blog .section-header h2');
        if (title) title.textContent = b.title;
    }

    /* =========================================================
       10. CONTACT
       ========================================================= */
    function renderContact() {
        const host = _qs('#contact [data-bind="contact.all"]');
        if (!host) return;
        const c = CFG.contact;
        const items = c.items.map(i => `
            <div class="contact-item">
                <div class="contact-icon-wrap"><i class="${esc(i.icon)}"></i></div>
                <div>
                    <h4>${esc(i.label)}</h4>
                    <a href="${esc(i.href)}" target="_blank" rel="noopener">${esc(pick(i.value))}</a>
                </div>
            </div>
        `).join('');
        const f = c.form;
        const fields = f.fields.map(fd => {
            if (fd.type === 'textarea') {
                return `
                    <div class="form-group">
                        <textarea id="${esc(fd.id)}" rows="5" placeholder=" " ${fd.required ? 'required' : ''}></textarea>
                        <label for="${esc(fd.id)}">${esc(pick(fd.label))}</label>
                    </div>
                `;
            }
            return `
                <div class="form-group">
                    <input type="${esc(fd.type)}" id="${esc(fd.id)}" placeholder=" " ${fd.required ? 'required' : ''}>
                    <label for="${esc(fd.id)}">${esc(pick(fd.label))}</label>
                </div>
            `;
        }).join('');
        host.innerHTML = `
            <div class="contact-grid">
                <div class="contact-info">${items}</div>
                <form class="contact-form" id="contactForm">
                    ${fields}
                    <button type="submit" class="btn btn-primary btn-block">
                        <i class="fas fa-paper-plane"></i> <span>${esc(pick(f.submit))}</span>
                    </button>
                </form>
            </div>
        `;
        bindContactForm();
    }

    function bindContactForm() {
        const form = _qs('#contactForm');
        if (!form) return;
        form.addEventListener('submit', e => {
            e.preventDefault();
            const name = _qs('#formName')?.value || '',
                  email = _qs('#formEmail')?.value || '',
                  subj = _qs('#formSubject')?.value || '',
                  msg = _qs('#formMessage')?.value || '';
            if (!msg) return;
            const btn = form.querySelector('button[type="submit"]');
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> opening...';
            btn.disabled = true;
            // ponytail: mailto fallback — no backend needed, opens user's email client
            const body = encodeURIComponent('来自: ' + name + ' (' + email + ')\n\n' + msg);
            const subject = encodeURIComponent(subj || ('来自 ' + (name || '访客') + ' — 覃会建的个人网站'));
            window.open('mailto:' + CFG.profile.email + '?subject=' + subject + '&body=' + body, '_blank');
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> ' + (SiteApp.lang === 'zh' ? '邮件客户端已打开' : 'Email client opened');
                btn.style.background = '#28a745';
                btn.style.borderColor = '#28a745';
                setTimeout(() => {
                    btn.innerHTML = orig;
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    btn.disabled = false;
                    form.reset();
                }, 3000);
            }, 800);
        });
    }

    /* =========================================================
       11. FOOTER
       ========================================================= */
    function renderFooter() {
        const host = _qs('#footer [data-bind="footer.all"]');
        if (!host) return;
        const f = CFG.footer;
        const links = f.links.map(l =>
            `<a href="${esc(l.href)}" target="_blank" rel="noopener">
                <i class="${esc(l.icon)}"></i> ${esc(pick(l.label))}
            </a>`
        ).join('');
        const marquee = f.marquee.map((m, i) =>
            i % 2 === 1 ? `<span class="separator">${esc(m)}</span>` : `<span>${esc(m)}</span>`
        ).join('');
        host.innerHTML = `
            <div class="footer-links">${links}</div>
            <div class="footer-marquee">${marquee}</div>
            <p class="footer-copy">${esc(f.copy)}</p>
        `;
    }

    /* =========================================================
       12. 加载动画
       ========================================================= */
    function initLoader() {
        const loader = _qs('#loader');
        const textEl = loader?.querySelector('.loader-text');
        if (!loader || !textEl) return;
        const bootLines = [
            'Loading system modules...',
            'Mounting config filesystem...',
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
                    setTimeout(typeChar, 18 + Math.random() * 28);
                } else {
                    idx++;
                    setTimeout(typeLine, 280);
                }
            }
            typeChar();
        }
        document.body.style.overflow = 'hidden';
        typeLine();
    }

    /* =========================================================
       13. 粒子背景
       ========================================================= */
    function initParticles() {
        const canvas = _qs('#particles-canvas');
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
            try {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                particles.forEach(p => { p.update(); p.draw(); });
                connect();
            } catch(e) { /* canvas not available */ }
            requestAnimationFrame(frame);
        }
        frame();

        document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
        window.addEventListener('resize', () => { resize(); init(); });
    }

    /* =========================================================
       14. 打字机
       ========================================================= */
    let twTimer = null;
    function startTypewriter() {
        if (twTimer) { clearTimeout(twTimer); twTimer = null; }
        const te = _qs('#typingText');
        if (!te) return;
        const phrases = CFG.hero.typingPhrases;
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
            twTimer = setTimeout(tick, speed);
        }
        twTimer = setTimeout(tick, 600);
    }

    /* =========================================================
       15. 主题切换
       ========================================================= */
    function initTheme() {
        const btn = _qs('#themeToggle');
        document.documentElement.setAttribute('data-theme', SiteApp.theme);
        const icon = btn?.querySelector('i');
        if (icon) icon.className = SiteApp.theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        if (btn) {
            btn.addEventListener('click', () => {
                SiteApp.setTheme(SiteApp.theme === 'dark' ? 'light' : 'dark');
            });
        }
    }

    /* =========================================================
       16. 中英切换
       ========================================================= */
    function initLang() {
        const btn = _qs('#langToggle');
        if (!btn) return;
        btn.textContent = SiteApp.lang === 'zh' ? 'EN' : '中文';
        document.documentElement.lang = SiteApp.lang === 'zh' ? 'zh-CN' : 'en';
        btn.addEventListener('click', () => {
            SiteApp.setLang(SiteApp.lang === 'zh' ? 'en' : 'zh');
            // 重新初始化滚动观察（DOM 节点换了）
            setTimeout(() => SiteApp.observeAnimations && SiteApp.observeAnimations(), 50);
        });
    }

    /* =========================================================
       17. 导航栏 + 平滑滚动 + 移动菜单
       ========================================================= */
    function initNav() {
        const navbar = _qs('#navbar');
        const backBtn = _qs('#backToTop');
        const sections = _qsa('section[id]');
        const navLinks = _qsa('.nav-link');

        window.addEventListener('scroll', () => {
            const sy = window.scrollY;
            if (navbar) navbar.classList.toggle('scrolled', sy > 50);
            if (backBtn) backBtn.classList.toggle('visible', sy > 400);

            let current = '';
            sections.forEach(s => { if (sy >= (s.offsetTop - 150)) current = s.id; });
            navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
        });

        if (backBtn) backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        const ham = _qs('#hamburger');
        const menu = _qs('#navMenu');
        if (ham && menu) {
            ham.addEventListener('click', () => { ham.classList.toggle('open'); menu.classList.toggle('open'); });
            // 用事件委托，新渲染的 nav 链接也能触发关闭
            document.addEventListener('click', e => {
                if (e.target.closest('.nav-link') && menu.classList.contains('open')) {
                    ham.classList.remove('open'); menu.classList.remove('open');
                }
            });
        }
    }

    // 平滑滚动（用事件委托，新渲染的链接也能用）
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const href = a.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });

    /* =========================================================
       18. 技能雷达图
       ========================================================= */
    function renderRadar() {
        const canvas = _qs('#skillsRadar');
        if (!canvas) return;

        window.drawRadarChart = function () {
            const radarData = CFG.radar;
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

            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
                ctx.strokeStyle = border;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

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

        setTimeout(window.drawRadarChart, 800);
    }

    /* =========================================================
       19. 滚动动画
       ========================================================= */
    function initScrollAnimations() {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    if (entry.target.classList.contains('skill-item')) {
                        const fill = entry.target.querySelector('.skill-fill');
                        if (fill) fill.style.setProperty('--level', entry.target.dataset.level);
                    }
                    if (entry.target.id === 'radarContainer' && window.drawRadarChart) {
                        setTimeout(window.drawRadarChart, 300);
                    }
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        SiteApp.observeAnimations = function () {
            _qsa('.skill-item, .timeline-item, .skill-category, .work-card, .strength-card, .blog-card, .repo-card, .about-block, .section-header, .data-strip').forEach(el => {
                if (!el.classList.contains('visible')) observer.observe(el);
            });
            const rc = _qs('#radarContainer');
            if (rc) observer.observe(rc);
        };
    }

    /* =========================================================
       20. 3D 太阳系模式
       ========================================================= */

    /* — 滚动进度条 */
    function initScrollProgress() {
        var bar = document.createElement('div');
        bar.className = 'scroll-progress';
        document.body.appendChild(bar);
        var ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                requestAnimationFrame(function() {
                    var h = document.documentElement;
                    var pct = (h.scrollTop || document.body.scrollTop) /
                        ((h.scrollHeight || document.body.scrollHeight) - h.clientHeight) * 100;
                    bar.style.width = Math.min(pct, 100) + '%';
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    function init3DMode() {
        const btn = _qs('#btn3d');
        const closeBtn = _qs('#btn3d-close');
        const overlay = _qs('#mode3d-overlay');
        const container = _qs('#mode3d-container');
        if (!btn || !overlay || !container) return;

        let mod = null; // cached module reference

        function enter3D() {
            if (mod) return;
            overlay.classList.add('active');
            btn.classList.add('active');
            document.body.style.overflow = 'hidden';

            if (typeof THREE === 'undefined') {
                overlay.querySelector('.mode-3d-loading').innerHTML =
                    '<span style="color:var(--accent3)">✖</span> error: three.js failed to load. check connection.';
                btn.classList.remove('active');
                document.body.style.overflow = '';
                return;
            }

            mod = true; // mark as entered
            overlay.classList.add('loaded');

            window.createSolarSystem(container, {
                onNavigate: function(planetId) {
                    var target = document.getElementById(planetId);
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                    exit3D();
                },
            });
        }

        function exit3D() {
            if (!mod) return;
            overlay.classList.remove('active', 'loaded');
            btn.classList.remove('active');
            document.body.style.overflow = '';
            // 退场动画由 destroySolarSystem 内部处理
            window.destroySolarSystem();
            mod = null;
            var loading = overlay.querySelector('.mode-3d-loading');
            if (loading) loading.innerHTML =
                '<span class="loader-prompt">$</span> initializing solar system<span class="loader-cursor">█</span>';
        }
        // 暴露给 3d-scene.js 飞近回调
        window._exit3D = exit3D;

        btn.addEventListener('click', enter3D);
        if (closeBtn) closeBtn.addEventListener('click', exit3D);
        // ESC 键退出
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && mod) exit3D();
        });
    }

    /* =========================================================
       启动
       ========================================================= */
    function init() {
        initLoader();
        try { initParticles(); } catch(e) { /* canvas not supported */ }
        initTheme();
        initLang();
        initNav();
        try { initScrollAnimations(); } catch(e) { /* IntersectionObserver not available */ }
        init3DMode();
        initScrollProgress();
        SiteApp.render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    /* =========================================================
       控制台彩蛋
       ========================================================= */
    console.log('%c 覃会建 ', 'background:#00d4aa;color:#0a0a0f;font-size:1.2rem;font-weight:bold;padding:8px 16px;border-radius:4px;font-family:monospace;');
    console.log('%c 大模型软件工程师 · LLM Software Engineer ', 'color:#9090b0;font-size:0.85rem;font-family:monospace;');
    console.log('%c 修改内容请编辑 site-config.js ', 'color:#606080;font-size:0.75rem;font-family:monospace;');

})();
