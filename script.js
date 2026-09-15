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
            applySeo();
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
            // 表现层后置钩子：解码动画 / 数字滚动需要 DOM 已就位
            if (window.FX && window.FX.onRender) window.FX.onRender();
            startClock();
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
            const meta = _qs('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', t === 'dark' ? '#0b0b0d' : '#fbfbfc');
            const icon = _qs('#themeToggle i');
            if (icon) icon.className = t === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            // 背景着色器取的是 CSS 变量，切换后需重新读取
            if (window.LatentBG) window.LatentBG.refresh();
            // 雷达图重绘
            if (window.drawRadarChart) setTimeout(window.drawRadarChart, 150);
        },

        observeAnimations: null, // 在 initScrollAnimations 中赋值
    };
    window.SiteApp = SiteApp;

    /* =========================================================
       0. SEO
       =========================================================
       index.html 的 <head> 里有一份静态 meta —— 静态托管下爬虫
       最可靠的还是首屏 HTML，那份是基线，不能删。
       这里再按当前语言覆盖一次，让浏览器标签标题也跟着中英切换。
       改内容时两处要同步（见 site-config.js 的 seo 注释）。
       ========================================================= */
    function applySeo() {
        const s = CFG.seo;
        if (!s) return;
        const zh = SiteApp.lang === 'zh';
        const title = pick(s.title);
        if (title) document.title = title;
        const set = (sel, v) => {
            const el = _qs(sel);
            if (el && v) el.setAttribute('content', v);
        };
        set('meta[name="description"]',   pick(s.description));
        set('meta[property="og:title"]',  title);
        set('meta[property="og:locale"]', zh ? 'zh_CN' : 'en_US');
    }

    /* =========================================================
       1. NAV
       ========================================================= */
    function renderNav() {
        const menu = _qs('#navMenu');
        if (!menu) return;
        menu.innerHTML = CFG.nav.links.map(l => {
            return `<a href="${esc(l.href)}" class="nav-link">${esc(l.label)}</a>`;
        }).join('');
        // Logo 里的昵称来自配置；HTML 里的 "Qin" 是无脚本时的兜底
        const logo = _qs('#navLogo .ln');
        if (logo && CFG.profile && CFG.profile.nickname) logo.textContent = CFG.profile.nickname;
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
                        <span class="hero-line2" data-decode>${esc(pick(h.line2))}</span>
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
                    <!-- 遥测条：把"实时状态"做成可核查的信息，而不是装饰。
                         第二项是当前雇主 —— 招聘方扫一眼就知道你现在在哪、在做什么 -->
                    <div class="hero-telemetry">
                        <span class="tm-item"><i class="fas fa-location-dot"></i> ${esc(pick(CFG.profile.location) || 'Guangzhou, China')}</span>
                        ${CFG.profile.status ? `
                        <span class="tm-sep"></span>
                        <span class="tm-item tm-now"><i class="fas fa-building"></i> ${esc(pick(CFG.profile.status))}</span>` : ''}
                        <span class="tm-sep"></span>
                        <span class="tm-item tm-clock"><i class="fas fa-clock"></i> <span id="tmClock">--:--:--</span></span>
                        <span class="tm-sep"></span>
                        <span class="tm-item tm-live"><span class="badge-dot"></span> ${SiteApp.lang === 'zh' ? '开放机会' : 'OPEN TO WORK'}</span>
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
        // 数据仪表盘（data-count 交给 FX.counter 做滚动动画）
        `<div class="data-strip">
            ${CFG.achievements.map(a => `
                <div class="data-item">
                    <span class="data-num" data-count="${a.count}">${a.count}<span class="data-plus">${a.count >= 10 ? '+' : ''}</span></span>
                    <span class="data-label">${esc(pick(a.label))}</span>
                </div>
            `).join('')}
            <div class="data-item">
                <span class="data-num" data-count="${CFG.profile.repoCount || 30}">${CFG.profile.repoCount || 30}<span class="data-plus">+</span></span>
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
            <div class="timeline-item${e.current ? ' is-current' : ''}">
                <div class="timeline-dot"></div>
                <div class="timeline-date">${esc(pick(e.period))}${e.current
                    ? `<span class="timeline-now">${SiteApp.lang === 'zh' ? '当前' : 'NOW'}</span>` : ''}</div>
                <div class="timeline-content">
                    ${e.badge ? `<span class="timeline-badge">${esc(pick(e.badge))}</span>` : ''}
                    <h3>${esc(pick(e.title))}</h3>
                    <div class="timeline-company">${esc(pick(e.company))}</div>
                    <div class="timeline-desc">${pick(e.desc)}</div>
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
                <div class="work-desc">${pick(p.desc)}</div>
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
                <form class="contact-form" id="contactForm" novalidate>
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
        const zh = () => SiteApp.lang === 'zh';
        const toast = m => { if (window.FX && window.FX.toast) window.FX.toast(m); };

        /* 表单带 novalidate：原生校验气泡是操作系统样式，
           语言还可能跟页面不一致，放在这个视觉体系里很突兀。
           这里自己校验，错误态用 --accent3（暗金）——既能被看见，
           又不会像红色那样把整个版面拉出品牌色系。 */
        const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function mark(id, on) {
            const el = _qs('#' + id);
            if (el && el.parentElement) el.parentElement.classList.toggle('has-error', on);
        }
        function clearAll() {
            ['formName', 'formEmail', 'formSubject', 'formMessage'].forEach(i => mark(i, false));
        }
        // 用户一开始改，就撤掉红色提示，不要一直挂着
        form.addEventListener('input', e => {
            if (e.target.parentElement) e.target.parentElement.classList.remove('has-error');
        });

        form.addEventListener('submit', e => {
            e.preventDefault();
            const name  = (_qs('#formName')?.value    || '').trim(),
                  email = (_qs('#formEmail')?.value   || '').trim(),
                  subj  = (_qs('#formSubject')?.value || '').trim(),
                  msg   = (_qs('#formMessage')?.value || '').trim();

            // 原先这里是 `if (!msg) return;` —— 点了发送什么都不发生，
            // 用户会以为页面坏了。任何"无响应"的交互都是 bug。
            clearAll();
            const problems = [];
            if (!name)  { mark('formName', true);  problems.push(zh() ? '姓名' : 'Name'); }
            if (!email) { mark('formEmail', true); problems.push(zh() ? '邮箱' : 'Email'); }
            else if (!EMAIL_RE.test(email)) {
                mark('formEmail', true);
                problems.push(zh() ? '邮箱格式' : 'a valid email');
            }
            if (!msg)   { mark('formMessage', true); problems.push(zh() ? '消息' : 'Message'); }

            if (problems.length) {
                toast((zh() ? '请补充：' : 'Please provide: ') + problems.join('、'));
                const firstBad = _qs('.form-group.has-error input, .form-group.has-error textarea');
                if (firstBad) firstBad.focus();
                return;
            }

            const btn = form.querySelector('button[type="submit"]');
            const orig = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' +
                (zh() ? '正在打开邮件客户端…' : 'Opening mail client…');

            // 无后端方案：拼 mailto 打开本机邮件客户端。
            // 桌面端没配置邮件客户端的用户会"什么都看不到"，
            // 所以同时用 toast 把邮箱地址报出来，让他能直接复制。
            const body = encodeURIComponent(
                (zh() ? '来自：' : 'From: ') + name + ' <' + email + '>\n\n' + msg);
            const subject = encodeURIComponent(subj || (zh()
                ? '来自 ' + name + ' — 覃会建的个人网站'
                : 'From ' + name + ' — Qin Huijian\'s site'));
            window.open('mailto:' + CFG.profile.email +
                '?subject=' + subject + '&body=' + body, '_blank');

            toast(zh()
                ? '邮件客户端已打开 · 若未响应请直接发至 ' + CFG.profile.email
                : 'Mail client opened · If nothing happened, write to ' + CFG.profile.email);

            setTimeout(() => {
                btn.classList.add('is-success');
                btn.innerHTML = '<i class="fas fa-check"></i> ' +
                    (zh() ? '已就绪' : 'Ready to send');
                setTimeout(() => {
                    btn.classList.remove('is-success');
                    btn.innerHTML = orig;
                    btn.disabled = false;
                    form.reset();
                }, 2600);
            }, 500);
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
            <p class="footer-copy">${esc(f.copy.replace('{year}', new Date().getFullYear()))}</p>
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
        function finish() {
            loader.classList.add('hidden');
            document.body.classList.remove('fx-locked');
            document.body.classList.add('booted');
        }
        function typeLine() {
            if (idx >= bootLines.length) { finish(); return; }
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
        // 兜底：无论打字机是否卡住，1.6s 后一定放行
        setTimeout(function () { if (!loader.classList.contains('hidden')) finish(); }, 1600);
        document.body.classList.add('fx-locked');
        typeLine();
    }

    /* =========================================================
       13. 首屏遥测：实时时钟
       背景已由 bg-latent.js 的 WebGL 着色器接管，此处只保留状态信息
       ========================================================= */
    let clockTimer = null;
    function startClock() {
        const el = _qs('#tmClock');
        if (!el) return;
        if (clockTimer) clearInterval(clockTimer);
        const pad = n => String(n).padStart(2, '0');
        function tick() {
            const d = new Date();
            // 明确以东八区显示，避免访客所在时区造成误解
            const t = new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + 8 * 3600000);
            el.textContent = pad(t.getHours()) + ':' + pad(t.getMinutes()) + ':' + pad(t.getSeconds()) + ' CST';
        }
        tick();
        clockTimer = setInterval(tick, 1000);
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

        if (backBtn) backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        /* 导航高亮与状态条订阅同一份滚动结果。
           这里以前自己又算了一遍"当前是哪个区块"，和右侧导轨那份
           用的是不同的判定线（顶部 +150px vs 视口 35%），
           同一时刻两处会给出不同答案。现在共用 FX.spy。 */
        if (window.FX && window.FX.spy) {
            window.FX.spy.subscribe((idx, sec) => {
                const sy = window.scrollY;
                if (navbar) navbar.classList.toggle('scrolled', sy > 50);
                if (backBtn) backBtn.classList.toggle('visible', sy > 400);
                const cur = sec ? sec.href : '';
                _qsa('.nav-link').forEach(l => {
                    l.classList.toggle('active', l.getAttribute('href') === cur);
                });
            });
        }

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

    /* =========================================================
       锚点链接
       =========================================================
       刻意不 preventDefault —— 交给浏览器原生处理，我们才免费得到：
         · URL hash 写入 → 区块可分享、可收藏
         · 历史记录项 → 浏览器后退键能在区块之间回退
         · html{scroll-behavior:smooth} 已经是平滑滚动
         · section{scroll-margin-top} 已经处理了导航栏遮挡
       （此前 preventDefault 掉原生行为再自己 scrollIntoView，
         等于把这些全部丢掉。）
       ========================================================= */

    /* =========================================================
       18. 技能雷达图
       =========================================================
       v9 的关键修正：坐标系改用 **CSS 像素**，不再用固定的 400 单位。

       原来把 400 单位坐标系缩放显示到任意宽度，于是"12px 的标签"
       在窄容器里会被等比缩成 8~9px —— 这是上一版干脆在平板和手机
       上把雷达整块隐藏的真正原因。

       现在逻辑尺寸 = 画布当前 CSS 宽度，字号、线宽、半径都按它换算：
       标签在任何容器宽度下都是屏幕上真实的 11~13px。
       ========================================================= */
    function renderRadar() {
        const canvas = _qs('#skillsRadar');
        if (!canvas) return;
        const host = canvas.parentElement;

        window.drawRadarChart = function () {
            const radarData = CFG.radar;
            const ctx = canvas.getContext('2d');

            // 先让布局决定宽度，再按实际像素设置位图尺寸
            canvas.style.width = '100%';
            const avail = canvas.clientWidth || 400;
            const size = Math.max(180, Math.round(avail));
            const dpr = window.devicePixelRatio || 1;

            canvas.width = size * dpr;
            canvas.height = size * dpr;
            canvas.style.height = size + 'px';
            // 每次重绘前重置变换，否则 ctx.scale(dpr) 会逐次累加
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);

            const cx = size / 2, cy = size / 2;
            const k = size / 400;                 // 相对基准尺寸的比例
            const radius = 150 * k;
            const dotR = Math.max(2.5, 3 * k);
            const fontPx = Math.max(11, Math.min(13, 13 * k));
            const levels = 5;
            const count = radarData.length;
            const angleStep = (Math.PI * 2) / count;

            const style = getComputedStyle(document.documentElement);
            const accent = style.getPropertyValue('--accent').trim() || '#00d4aa';
            const accent2 = style.getPropertyValue('--accent2').trim() || '#7c5cff';
            const border = style.getPropertyValue('--border-l').trim() || '#2e2e37';
            const textSec = style.getPropertyValue('--text2').trim() || '#9a9aa4';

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
                // 刻度圈用低不透明度：它是参照系，不该和数聚多边形抢注意力
                ctx.globalAlpha = l === levels ? 0.95 : 0.5;
                ctx.strokeStyle = border;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
                ctx.globalAlpha = 0.42;
                ctx.strokeStyle = border;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            // 补间进度由 FX.radar 写入；未启用动画时（reduced-motion）默认满值
            const prog = (typeof window.__radarP === 'number') ? window.__radarP : 1;

            ctx.beginPath();
            for (let i = 0; i <= count; i++) {
                const idx = i % count;
                const angle = -Math.PI / 2 + idx * angleStep;
                const r = (radarData[idx].value / 100) * radius * prog;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.closePath();
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
            grad.addColorStop(0, accent + '33');
            grad.addColorStop(1, accent2 + '14');
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                const r = (radarData[i].value / 100) * radius * prog;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                ctx.beginPath();
                ctx.arc(x, y, dotR, 0, Math.PI * 2);
                ctx.fillStyle = accent;
                ctx.fill();
            }

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = fontPx + 'px "JetBrains Mono", monospace';
            ctx.fillStyle = textSec;
            const labelR = radius + 24 * k;
            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + i * angleStep;
                const x = cx + labelR * Math.cos(angle);
                const y = cy + labelR * Math.sin(angle);
                ctx.fillText(radarData[i].label, x, y);
            }
        };

        // 首次绘制前把进度置 0，交给 FX.radar 在进入视口时补间到 1。
        // 关闭动效的用户、以及已经播放过的（例如切语言触发重渲染）
        // 直接显示终值，不做无意义的等待。
        const noMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const played = host && host.dataset.radarPlayed === '1';
        window.__radarP = (noMotion || played) ? 1 : 0;
        setTimeout(window.drawRadarChart, 800);

        // 逻辑尺寸跟着容器走，所以窗口变化必须重绘 —— 否则位图会被拉伸
        if (!window.__radarResizeBound) {
            window.__radarResizeBound = true;
            let t = null;
            window.addEventListener('resize', () => {
                clearTimeout(t);
                t = setTimeout(() => {
                    if (window.drawRadarChart) window.drawRadarChart();
                }, 160);
            }, { passive: true });
        }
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

    /* — 滚动进度条（复用 index.html 中的静态节点，避免重复创建） — */
    function initScrollProgress() {
        var bar = _qs('#scrollProgress');
        if (!bar) {
            bar = document.createElement('div');
            bar.className = 'scroll-progress';
            bar.id = 'scrollProgress';
            document.body.appendChild(bar);
        }
        // 自己不再开一个 scroll 循环 —— 挂在滚动监听上一起算，
        // 一次 rAF 同时服务进度条 / 导航高亮 / 导轨 / hash 同步
        function paint() {
            var h = document.documentElement;
            var max = (h.scrollHeight || 0) - h.clientHeight;
            var pct = max > 0 ? ((h.scrollTop || 0) / max) * 100 : 0;
            bar.style.width = Math.min(pct, 100) + '%';
        }
        paint();
        if (window.FX && window.FX.spy) {
            window.FX.spy.subscribe(paint);
        } else {
            window.addEventListener('scroll', paint, { passive: true });
        }
    }

    /* — 导航栏命令面板入口 + 全局快捷键提示 — */
    function initCommandTrigger() {
        var b = _qs('#cmdTrigger');
        if (b) b.addEventListener('click', function () {
            if (window.FX && window.FX.openPalette) window.FX.openPalette();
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
        initTheme();
        initLang();
        initNav();
        try { initScrollAnimations(); } catch(e) { /* IntersectionObserver not available */ }
        init3DMode();
        initScrollProgress();
        // 表现层：光标 / 聚光灯 / 磁吸 / 区块导轨 / 命令面板
        try { if (window.FX && window.FX.init) window.FX.init(CFG.nav.links); }
        catch (e) { console.warn('[FX] init failed:', e); }
        initCommandTrigger();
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
