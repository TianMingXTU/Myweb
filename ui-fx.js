/* ===================================================================
   ui-fx.js — 交互表现层（v8 新增）
   ===================================================================
   本文件只做"手感"，不产出任何内容，不依赖 site-config.js 的具体字段
   （命令面板读取 window.SITE_CONFIG，缺失时自动退化为仅区块/动作）。

   模块清单：
     FX.cursor     自定义光标（点 + 迟滞光环，悬停态放大）
     FX.spotlight  卡片聚光灯：把鼠标位置写进 --mx/--my，交给 CSS 画
     FX.magnet     磁吸按钮：hover 时轻微向光标位移
     FX.rail       右侧区块导轨：当前区块高亮 + 点击跳转
     FX.decode     标题解码动画（乱码收敛成正文）
     FX.counter    数字滚动
     FX.palette    ⌘K / Ctrl+K 命令面板（模糊搜索）
   =================================================================== */

(function () {
    'use strict';

    var _qs = function (s, p) { return (p || document).querySelector(s); };
    var _qsa = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };

    var CFG = window.SITE_CONFIG || {};
    var LANG = function () { return (window.SiteApp && window.SiteApp.lang) || 'zh'; };

    function pick(f) {
        if (f == null) return '';
        if (typeof f === 'string') return f;
        return f[LANG()] || f.zh || f.en || '';
    }
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function reduced() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    function fine() {
        return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }

    var FX = {};

    /* =============================================================
       1. 自定义光标
       v9：去掉跟随光晕（360px 径向渐变是整站最大的光源），
       只留 点 + 环。两个元素已经足够表达"精确指向 + 悬停反馈"。
       ============================================================= */
    FX.cursor = function () {
        if (!fine() || reduced()) return;
        var dot = document.createElement('div');
        var ring = document.createElement('div');
        dot.className = 'fx-cur-dot';
        ring.className = 'fx-cur-ring';
        document.body.appendChild(ring);
        document.body.appendChild(dot);
        document.body.classList.add('fx-has-cursor');

        var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
        var rx = tx, ry = ty;
        var cur = 'default';

        var HOVERABLE = 'a, button, .btn, .work-card, .strength-card, .skill-category,' +
            '.repo-card, .blog-card, .timeline-content, .social-icon, .nav-link,' +
            '.fx-cmd-item, .planet-label, input, textarea, label, .data-item';

        window.addEventListener('pointermove', function (e) {
            tx = e.clientX; ty = e.clientY;
            if (FX.cursor._wake) FX.cursor._wake();
            var el = e.target.closest ? e.target.closest(HOVERABLE) : null;
            var want = el ? 'hover' : 'default';
            var typing = e.target.closest && e.target.closest('input, textarea');
            if (want !== cur) {
                cur = want;
                ring.classList.toggle('is-hover', want === 'hover');
                document.body.classList.toggle('fx-cur-text', !!typing);
            }
        }, { passive: true });

        window.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
        window.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
        document.addEventListener('mouseleave', function () {
            dot.style.opacity = 0; ring.style.opacity = 0;
        });
        document.addEventListener('mouseenter', function () {
            dot.style.opacity = ''; ring.style.opacity = '';
        });

        (function () {
            var running = false;

            function place() {
                dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
                ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
            }

            function loop() {
                rx += (tx - rx) * 0.18;
                ry += (ty - ry) * 0.18;

                // 收敛就停帧。光标停下之后还在跑 60fps 的空循环，
                // 是"看上去没在动、实际一直在耗电"的典型
                if (Math.abs(tx - rx) < 0.1 && Math.abs(ty - ry) < 0.1) {
                    rx = tx; ry = ty;
                    place();
                    running = false;
                    return;
                }
                place();
                requestAnimationFrame(loop);
            }

            FX.cursor._wake = function () {
                if (running || reduced()) return;
                running = true;
                requestAnimationFrame(loop);
            };
            FX.cursor._wake();
        })();
    };

    /* =============================================================
       2. 卡片聚光灯
       纯 CSS 读取 --mx/--my 绘制高光，JS 只负责写坐标
       ============================================================= */
    var SPOT_SEL = '.work-card, .strength-card, .skill-category, .repo-card, .blog-card, .timeline-content';
    FX.spotlight = function () {
        if (!fine()) return;
        var pending = null, queued = false;

        document.addEventListener('pointermove', function (e) {
            var card = e.target.closest && e.target.closest(SPOT_SEL);
            if (!card) return;
            pending = { card: card, x: e.clientX, y: e.clientY };
            if (queued) return;
            queued = true;
            requestAnimationFrame(function () {
                queued = false;
                if (!pending) return;
                var r = pending.card.getBoundingClientRect();
                pending.card.style.setProperty('--mx', (pending.x - r.left) + 'px');
                pending.card.style.setProperty('--my', (pending.y - r.top) + 'px');
                pending = null;
            });
        }, { passive: true });
    };

    /* =============================================================
       3. 磁吸按钮
       ============================================================= */
    FX.magnet = function () {
        if (!fine() || reduced()) return;
        document.addEventListener('pointermove', function (e) {
            var el = e.target.closest && e.target.closest('.btn, .social-icon, .nav-btn-3d, .back-to-top');
            _qsa('.fx-mag').forEach(function (n) { if (n !== el) reset(n); });
            if (!el) return;
            if (!el.classList.contains('fx-mag')) el.classList.add('fx-mag');
            var r = el.getBoundingClientRect();
            var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
            var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
            el.style.setProperty('--mag-x', (dx * 6).toFixed(2) + 'px');
            el.style.setProperty('--mag-y', (dy * 6).toFixed(2) + 'px');
        }, { passive: true });

        function reset(n) {
            n.classList.remove('fx-mag');
            n.style.removeProperty('--mag-x');
            n.style.removeProperty('--mag-y');
        }
    };

    /* =============================================================
       3.5 区块滚动监听（全站唯一一份）+ 跳转入口
       =============================================================
       之前 nav 和右侧导轨各写了一份「当前是哪个区块」的计算，
       而且判定线还不一样（顶部 +150px vs 视口 35%），同一时刻会给出
       不同答案。这里合并成一次 rAF 计算，订阅者共享同一份结果。

       顺带做两件以前缺的事：
         · 同步 location.hash —— 滚到哪一节，URL 就指向哪一节，
           可以分享、可以前进后退
         · 顶部偏移改为缓存测量，避免每帧读 offsetTop 触发重排

       注意 offsetTop 是相对 offsetParent 的，而 main 是 position:relative，
       所以这里统一用 getBoundingClientRect().top + scrollY 换算成文档坐标。
       ============================================================= */
    var SPY = {
        sections: [],
        subs: [],
        tops: [],
        idx: -1,
        suppressUntil: 0,
        raf: null,
        started: false,
    };

    function spyMeasure() {
        SPY.tops = SPY.sections.map(function (s) {
            var el = document.querySelector(s.href);
            return el ? el.getBoundingClientRect().top + window.scrollY : 0;
        });
    }

    function spyTick() {
        SPY.raf = null;
        var secs = SPY.sections;
        if (!secs.length) return;

        // 判定线上移 1/3 屏：以视觉重心而不是"越过顶部"来切换当前区块
        var line = window.scrollY + window.innerHeight * 0.33;
        var idx = 0;
        for (var i = 0; i < SPY.tops.length; i++) {
            if (SPY.tops[i] <= line) idx = i;
        }

        if (idx !== SPY.idx) SPY.idx = idx;

        /* hash 同步必须在「idx 变化」之外判断。
           之前写在 if (idx !== SPY.idx) 里面，结果是：平滑滚动期间那几次
           都被 suppress 挡住了，但 idx 已经被更新到终点；等滚动停下
           idx 不再变化，就再也没有机会写 hash —— URL 永远停在出发时的区块。

           这里只在抑制窗口结束后写，避免滚动途中 URL 在中间几节之间乱跳。 */
        if (Date.now() > SPY.suppressUntil) {
            // 回到首屏就把 hash 清掉：刚打开站点 URL 就变成 /#home 很像 bug
            var want = idx === 0 ? '' : secs[idx].href;
            if ((location.hash || '') !== want) {
                try {
                    history.replaceState(null, '', want || (location.pathname + location.search));
                } catch (e) { /* file:// 下可能受限 */ }
            }
        }

        for (var j = 0; j < SPY.subs.length; j++) {
            try { SPY.subs[j](idx, secs[idx]); } catch (e) { /* 单个订阅者出错不拖垮其他 */ }
        }
    }

    function spySchedule() {
        if (SPY.raf != null) return;
        SPY.raf = requestAnimationFrame(spyTick);
    }

    FX.spy = function (sections) {
        SPY.sections = (sections || []).filter(function (s) {
            return s && s.href && document.querySelector(s.href);
        });
        spyMeasure();
        if (!SPY.started) {
            SPY.started = true;
            window.addEventListener('scroll', spySchedule, { passive: true });
            window.addEventListener('resize', function () { spyMeasure(); spySchedule(); });
            // 字体加载完 / 首屏动画结束后高度会变，再量一次
            window.addEventListener('load', function () { spyMeasure(); spySchedule(); });
            setTimeout(function () { spyMeasure(); spySchedule(); }, 1800);
            // 锚点跳转（用户点导航 / 分享链接）时，浏览器自己会改 hash，
            // 这期间同样不该被我们覆盖
            window.addEventListener('hashchange', function () {
                SPY.suppressUntil = Date.now() + 1100;
            });
        }
        spySchedule();
    };

    /** 订阅滚动结果：fn(index, section)，第一次订阅会立刻补发一次当前值 */
    FX.spy.subscribe = function (fn) {
        SPY.subs.push(fn);
        if (SPY.idx >= 0) fn(SPY.idx, SPY.sections[SPY.idx]);
    };
    FX.spy.measure = function () { spyMeasure(); spySchedule(); };
    /** 当前区块下标（j/k 翻页要用） */
    FX.spy.current = function () { return SPY.idx < 0 ? 0 : SPY.idx; };

    /** 跳转到区块的统一入口 —— 导航 / 导轨 / 快捷键 / 命令面板都走这里，
        保证滚动期间不被 hash 同步打断 */
    FX.gotoSection = function (href) {
        var el = typeof href === 'string' ? document.querySelector(href) : href;
        if (!el) return null;
        SPY.suppressUntil = Date.now() + 1200;
        // 立刻把 URL 指向目标 —— 跳完随手复制链接应该是对的，
        // 不该等 1 秒滚动动画结束。
        // 用 replaceState 而不是 pushState：单页站点里让"后退"逐节回退很烦人，
        // 导航链接的原生锚点点击本来就会产生历史记录，这里不必再叠一层。
        if (el.id && location.hash !== '#' + el.id) {
            try { history.replaceState(null, '', '#' + el.id); } catch (e) { /* ignore */ }
        }
        el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
        return el;
    };

    /* 带 hash 的分享链接：等首屏加载动画结束后再定位，
       否则 SEO/加载期间的布局变化会把位置带偏 */
    (function initHashEntry() {
        function go() {
            var h = location.hash;
            if (!h || h === '#') return;
            var el = document.querySelector(h);
            if (!el) return;
            SPY.suppressUntil = Date.now() + 1400;
            el.scrollIntoView({ block: 'start' });
        }
        if (document.body.classList.contains('booted')) { go(); return; }
        var mo = new MutationObserver(function () {
            if (document.body.classList.contains('booted')) {
                mo.disconnect();
                setTimeout(go, 60);
            }
        });
        mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    })();

    /* =============================================================
       4. 右侧区块导轨
       ============================================================= */
    FX.rail = function (sections) {
        var rail = _qs('#fxRail');
        if (!rail || !sections.length) return;
        rail.innerHTML = sections.map(function (s, i) {
            return '<button class="fx-rail-item" data-target="' + esc(s.href) + '" title="' +
                esc(s.label) + ' (' + (i + 1) + ')">' +
                '<span class="fx-rail-label">' + esc(s.label) + '</span>' +
                '<span class="fx-rail-dot"></span>' +
                '</button>';
        }).join('');

        var items = _qsa('.fx-rail-item', rail);
        rail.addEventListener('click', function (e) {
            var b = e.target.closest('.fx-rail-item');
            if (!b) return;
            FX.gotoSection(b.dataset.target);
        });

        FX.spy.subscribe(function (idx) {
            items.forEach(function (it, i) { it.classList.toggle('is-active', i === idx); });
            rail.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.5);
        });
    };

    /* =============================================================
       5. 标题解码动画
       ============================================================= */
    var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/\\|=+-';
    FX.decode = function () {
        if (reduced()) return;
        _qsa('[data-decode]').forEach(function (el) {
            if (el.dataset.decodeDone === '1') return;
            var target = el.textContent;
            var chars = target.split('');
            var queue = [];
            chars.forEach(function (c, i) { if (c.trim()) queue.push(i); });
            // 乱序解锁，看起来更像"解码"
            queue.sort(function () { return Math.random() - 0.5; });

            var frame = 0;
            // v9：缩短到 ~0.55s。原来的 ~0.9s 乱码期里，
            // 中文职位名完全不可读，观感更像恶作剧而不是技术感。
            // 现在是"轻微扫过"就落定，读者几乎不被干扰。
            var total = queue.length * 2 + 10;
            (function step() {
                frame++;
                var out = chars.slice();
                for (var q = 0; q < queue.length; q++) {
                    var ci = queue[q];
                    var revealAt = q * 2;
                    if (frame >= revealAt + 7) continue;        // 已还原
                    out[ci] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
                }
                el.textContent = out.join('');
                if (frame < total) requestAnimationFrame(step);
                else { el.textContent = target; el.dataset.decodeDone = '1'; }
            })();
        });
    };

    /* =============================================================
       6. 数字滚动
       ============================================================= */
    FX.counter = function () {
        if (reduced()) return;
        _qsa('.data-num[data-count]').forEach(function (el) {
            if (el.dataset.countedOut === '1') return;
            var to = parseFloat(el.dataset.count);
            if (isNaN(to)) return;
            var plus = el.querySelector('.data-plus');
            var plusHTML = plus ? plus.outerHTML : '';
            var t0 = performance.now(), dur = 1100;
            (function tick(now) {
                var p = Math.min((now - t0) / dur, 1);
                var e = 1 - Math.pow(1 - p, 3);
                var v = Math.round(to * e);
                el.innerHTML = v + plusHTML;
                if (p < 1) requestAnimationFrame(tick);
                else { el.innerHTML = to + plusHTML; el.dataset.countedOut = '1'; }
            })(t0);
        });
    };

    /* =============================================================
       6.5 雷达图入场补间
       =============================================================
       雷达图原本是"渲染好就在那儿"。加上 0→目标值 的补间后，
       面试官滚到技能区时能看到能力轮廓长出来 —— 这是全站唯一
       一个"动画在传递信息"的地方：数值是从 0 涨上去的，
       所以 `data-count` 那类数字滚动才有意义。
       ============================================================= */
    FX.radar = function () {
        if (reduced()) return;
        var host = _qs('.skills-radar-container');
        var canvas = _qs('#skillsRadar');
        if (!host || !canvas || !window.drawRadarChart) return;

        function play() {
            if (host.dataset.radarPlayed === '1') return;
            host.dataset.radarPlayed = '1';
            var t0 = performance.now(), dur = 1250;
            (function tick(now) {
                var p = Math.min((now - t0) / dur, 1);
                var e = 1 - Math.pow(1 - p, 3);          // easeOutCubic
                // drawRadarChart 内部会读 window.__radarP 作为进度
                window.__radarP = e;
                window.drawRadarChart();
                if (p < 1) requestAnimationFrame(tick);
            })(t0);
        }

        if (!('IntersectionObserver' in window)) { play(); return; }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { play(); io.disconnect(); }
            });
        }, { threshold: 0.25 });
        io.observe(host);
    };

    /* =============================================================
       7. 命令面板
       ============================================================= */
    function buildPaletteItems() {
        var items = [];

        // 区块导航
        var nav = (CFG.nav && CFG.nav.links) || [];
        nav.forEach(function (l, i) {
            items.push({
                group: LANG() === 'zh' ? '跳转' : 'Navigate',
                icon: 'fa-location-arrow',
                label: l.label,
                hint: (i + 1) + ' / g ' + (l.goto || '?'),
                keywords: (l.key || '') + ' goto ' + (l.goto || ''),
                run: function () { FX.gotoSection(l.href); },
            });
        });

        // 动作
        items.push({
            group: LANG() === 'zh' ? '动作' : 'Actions',
            icon: 'fa-print',
            label: LANG() === 'zh' ? '打印 / 存为 PDF 简历' : 'Print / Save as PDF',
            hint: 'A4 · Cmd/Ctrl + P',
            keywords: 'print pdf resume cv 打印 导出 简历 存为',
            run: function () { setTimeout(function () { window.print(); }, 120); },
        });
        items.push({
            group: LANG() === 'zh' ? '动作' : 'Actions',
            icon: 'fa-globe-asia',
            label: LANG() === 'zh' ? '进入 3D 太阳系' : 'Enter 3D Solar System',
            hint: 'ESC to exit',
            keywords: '3d solar system threejs',
            run: function () { var b = _qs('#btn3d'); if (b) b.click(); },
        });
        items.push({
            group: LANG() === 'zh' ? '动作' : 'Actions',
            icon: 'fa-circle-half-stroke',
            label: LANG() === 'zh' ? '切换主题' : 'Toggle Theme',
            hint: 'dark / light',
            keywords: 'theme dark light 主题 暗色 亮色',
            run: function () { var b = _qs('#themeToggle'); if (b) b.click(); },
        });
        items.push({
            group: LANG() === 'zh' ? '动作' : 'Actions',
            icon: 'fa-language',
            label: LANG() === 'zh' ? '切换语言' : 'Toggle Language',
            hint: 'ZH / EN',
            keywords: 'language i18n 中英 语言',
            run: function () { var b = _qs('#langToggle'); if (b) b.click(); },
        });

        // 外部链接
        var P = CFG.profile || {};
        if (P.github) items.push({
            group: LANG() === 'zh' ? '外链' : 'Links',
            icon: 'fa-github', brand: true,
            label: 'GitHub',
            hint: P.githubDisplay || P.github,
            keywords: 'github code repos',
            url: P.github,
        });
        var blog = (CFG.blog && CFG.blog.cta && CFG.blog.cta.url);
        if (blog) items.push({
            group: LANG() === 'zh' ? '外链' : 'Links',
            icon: 'fa-blog',
            label: 'CSDN',
            hint: blog.replace(/^https?:\/\//, ''),
            keywords: 'csdn blog 博客',
            url: blog,
        });
        (((CFG.footer || {}).links) || []).forEach(function (l) {
            if (!l.href || /github|csdn/i.test(l.href)) return;
            items.push({
                group: LANG() === 'zh' ? '外链' : 'Links',
                icon: (l.icon || 'fa-link').replace(/^(fas|far|fab)\s+/, ''),
                brand: /fab/.test(l.icon || ''),
                label: pick(l.label),
                hint: l.href.replace(/^https?:\/\//, ''),
                keywords: 'link',
                url: l.href,
            });
        });

        // 复制类
        if (P.email) items.push({
            group: LANG() === 'zh' ? '复制' : 'Copy',
            icon: 'fa-envelope',
            label: (LANG() === 'zh' ? '复制邮箱 · ' : 'Copy Email · ') + P.email,
            hint: 'clipboard',
            keywords: 'email mail 邮箱 邮件 copy',
            copy: P.email,
        });
        if (P.phone) items.push({
            group: LANG() === 'zh' ? '复制' : 'Copy',
            icon: 'fa-phone',
            label: (LANG() === 'zh' ? '复制电话 · ' : 'Copy Phone · ') + P.phone,
            hint: 'clipboard',
            keywords: 'phone tel 电话 copy',
            copy: P.phone,
        });

        /* ---------------------------------------------------------
           内容深度索引
           让 ⌘K 从"导航控件"变成"检索整份简历"，这是最能体现工程感的细节
           --------------------------------------------------------- */

        // 项目
        (((CFG.projects || {}).list) || []).forEach(function (p) {
            var t = pick(p.title);
            items.push({
                group: LANG() === 'zh' ? '项目' : 'Projects',
                icon: (p.icon || 'fa-cube').replace(/^(fas|far|fab)\s+/, ''),
                label: t,
                hint: pick(p.badge) || '#projects',
                keywords: tagText(p.tags) + ' project 项目 works',
                run: function () { jumpTo('.work-card', t, '#projects'); },
            });
        });

        // 技能条目
        (((CFG.skills) || [])).forEach(function (cat) {
            (cat.items || []).forEach(function (it) {
                items.push({
                    group: LANG() === 'zh' ? '技能' : 'Skills',
                    icon: (cat.icon || 'fa-code').replace(/^(fas|far|fab)\s+/, ''),
                    label: it.name,
                    hint: pick(cat.title) + ' · ' + it.level + '%',
                    keywords: 'skill tech stack 技能 ' + it.name,
                    run: function () { jumpTo('.skill-item', it.name, '#skills'); },
                });
            });
        });

        // 工作经历
        (((CFG.experience) || [])).forEach(function (e) {
            var t = pick(e.title);
            items.push({
                group: LANG() === 'zh' ? '经历' : 'Experience',
                icon: 'fa-briefcase',
                label: t + ' · ' + pick(e.company),
                hint: pick(e.period),
                keywords: tagText(e.tags) + ' experience work 经历 工作 ' + pick(e.company),
                run: function () { jumpTo('.timeline-content', t, '#experience'); },
            });
        });

        // 核心优势
        (((CFG.strengths) || [])).forEach(function (s) {
            var t = pick(s.title);
            items.push({
                group: LANG() === 'zh' ? '优势' : 'Strengths',
                icon: (s.icon || 'fa-star').replace(/^(fas|far|fab)\s+/, ''),
                label: t,
                hint: tagText(s.tags).slice(0, 40),
                keywords: tagText(s.tags) + ' strength 优势',
                run: function () { jumpTo('.strength-card', t, '#strengths'); },
            });
        });

        // 博客文章
        ((((CFG.blog || {}).posts) || [])).forEach(function (b) {
            var t = pick(b.title);
            items.push({
                group: 'CSDN',
                icon: 'fa-blog',
                label: t,
                hint: b.date,
                keywords: 'blog article csdn 博客 文章',
                url: b.url,
            });
        });

        // GitHub 仓库
        ((((CFG.github || {}).repos) || [])).forEach(function (r) {
            items.push({
                group: 'GitHub',
                icon: 'fa-code-branch',
                label: r.name,
                hint: r.lang,
                keywords: 'repo github code ' + pick(r.desc),
                url: r.url,
            });
        });

        return items;
    }

    /* 子序列模糊匹配：连击有加分，整串命中额外加权，越短越靠前 */
    function fuzzy(needle, hay) {
        needle = needle.toLowerCase().trim();
        hay = String(hay || '').toLowerCase();
        if (!needle) return 1;
        var hi = 0, score = 0, streak = 0;
        for (var i = 0; i < needle.length; i++) {
            var c = needle[i];
            if (c === ' ') { streak = 0; continue; }
            var found = -1;
            for (var j = hi; j < hay.length; j++) {
                if (hay[j] === c) { found = j; break; }
            }
            if (found === -1) return 0;
            streak = (found === hi) ? streak + 1 : 0;
            score += 10 + streak * 6 - Math.min(found, 30) * 0.2;
            hi = found + 1;
        }
        // 整串连续命中（如输入 "rag" 命中 "RAG"）应显著优先于零散字母拼凑
        if (hay.indexOf(needle) !== -1) score += 70;
        return score / Math.max(hay.length, 20) + score * 0.02;
    }

    /* =============================================================
       命中高亮
       =============================================================
       fuzzy() 只回答"匹配得有多好"，但用户看不到"为什么这条排前面"。
       把命中的字符标出来，排序依据就变成了可读的证据。

       这里按**原串下标**比较（逐字符 toLowerCase），不能用
       hay.toLowerCase() 之后的下标 —— 个别字符小写化会变长度
       （如 'İ' → 'i̇'），下标会整体错位。
       ============================================================= */
    function subseqHits(needle, hay) {
        var n = String(needle == null ? '' : needle).toLowerCase().replace(/\s+/g, '');
        if (!n) return null;
        var hits = [], hi = 0;
        for (var k = 0; k < n.length; k++) {
            var found = -1;
            for (var i = hi; i < hay.length; i++) {
                if (hay[i].toLowerCase() === n[k]) { found = i; break; }
            }
            if (found === -1) return null;
            hits.push(found);
            hi = found + 1;
        }
        return hits;
    }

    /** 把命中的字符包进 <mark>；逐段转义，不能破坏 HTML */
    function markHTML(label, needle) {
        label = String(label == null ? '' : label);
        if (!needle) return esc(label);
        var hits = subseqHits(needle, label);
        if (!hits) return esc(label);
        var set = {};
        hits.forEach(function (i) { set[i] = 1; });
        var out = '', buf = '', on = false;
        for (var i = 0; i < label.length; i++) {
            var want = !!set[i];
            if (want !== on) {
                out += on ? '<mark>' + esc(buf) + '</mark>' : esc(buf);
                buf = '';
                on = want;
            }
            buf += label[i];
        }
        out += on ? '<mark>' + esc(buf) + '</mark>' : esc(buf);
        return out;
    }

    /* 从渲染结果里按文本定位元素：内容全部由 config 渲染，没有稳定 id */
    var _stripTags = function (s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim(); };

    function findByText(selector, text) {
        var needle = _stripTags(text).slice(0, 22);
        if (!needle) return null;
        var nodes = _qsa(selector);
        for (var i = 0; i < nodes.length; i++) {
            if ((nodes[i].textContent || '').indexOf(needle) !== -1) return nodes[i];
        }
        return null;
    }

    /* 跳转到目标并闪一下，让用户确认"就是这条" */
    function jumpTo(cardSel, text, sectionHref) {
        var target = findByText(cardSel, text);
        var exact = !!target;
        if (!target && sectionHref) target = document.querySelector(sectionHref);
        if (!target) return;
        // 有精确目标时滚到元素本身，否则退回区块顶部
        if (exact) {
            SPY.suppressUntil = Date.now() + 1200;
            target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
        } else {
            FX.gotoSection(target);
        }
        setTimeout(function () {
            target.classList.add('fx-flash');
            setTimeout(function () { target.classList.remove('fx-flash'); }, 1800);
        }, exact ? 420 : 120);
    }

    function tagText(tags) {
        return (tags || []).map(function (t) {
            return typeof t === 'object' ? pick(t) : t;
        }).join(' ');
    }

    FX.palette = function () {
        var root = document.createElement('div');
        root.className = 'fx-cmd';
        root.id = 'fxCmd';
        root.innerHTML = [
            '<div class="fx-cmd-backdrop" data-close></div>',
            '<div class="fx-cmd-panel" role="dialog" aria-modal="true" aria-label="Command palette">',
            '  <div class="fx-cmd-head">',
            '    <i class="fas fa-terminal"></i>',
            '    <input id="fxCmdInput" class="fx-cmd-input" type="text" autocomplete="off" spellcheck="false"',
            '      placeholder="' + (LANG() === 'zh' ? '搜索项目 / 技能 / 经历 / 链接…' : 'Search projects, skills, experience…') + '">',
            '    <kbd class="fx-cmd-kbd">ESC</kbd>',
            '  </div>',
            '  <div class="fx-cmd-list" id="fxCmdList"></div>',
            '  <div class="fx-cmd-foot">',
            '    <span><i class="fas fa-chevron-up"></i><i class="fas fa-chevron-down"></i> ' + (LANG() === 'zh' ? '选择' : 'navigate') + '</span>',
            '    <span><kbd>ENTER</kbd> ' + (LANG() === 'zh' ? '执行' : 'run') + '</span>',
            '    <span><kbd>?</kbd> ' + (LANG() === 'zh' ? '快捷键' : 'shortcuts') + '</span>',
            '    <span class="fx-cmd-brand"><span class="hud-dot"></span>QIN · CMD</span>',
            '  </div>',
            '</div>',
        ].join('');
        document.body.appendChild(root);

        var input = _qs('#fxCmdInput', root);
        var list = _qs('#fxCmdList', root);
        var items = [], filtered = [], active = 0, opened = false, lastQuery = '';

        function render() {
            if (!filtered.length) {
                list.innerHTML = '<div class="fx-cmd-empty">' +
                    (LANG() === 'zh' ? '没有匹配结果' : 'No matches') + '</div>';
                return;
            }
            var lastGroup = null, out = [];
            filtered.forEach(function (it, i) {
                if (it.group !== lastGroup) {
                    lastGroup = it.group;
                    out.push('<div class="fx-cmd-group">' + esc(it.group) + '</div>');
                }
                var iconCls = (it.brand ? 'fab ' : 'fas ') + it.icon;
                out.push(
                    '<button class="fx-cmd-item' + (i === active ? ' is-active' : '') + '" data-i="' + i + '">' +
                    '<span class="fx-cmd-ic"><i class="' + esc(iconCls) + '"></i></span>' +
                    '<span class="fx-cmd-label">' + markHTML(it.label, lastQuery) + '</span>' +
                    '<span class="fx-cmd-hint">' + esc(it.hint || '') + '</span>' +
                    '</button>'
                );
            });
            list.innerHTML = out.join('');
        }

        function filter(q) {
            lastQuery = q;
            if (!q.trim()) {
                filtered = items.slice();
            } else {
                filtered = items
                    .map(function (it) {
                        var hay = it.label + ' ' + (it.hint || '') + ' ' + (it.keywords || '');
                        return { it: it, s: fuzzy(q.trim(), hay) };
                    })
                    .filter(function (r) { return r.s > 0; })
                    .sort(function (a, b) { return b.s - a.s; })
                    .map(function (r) { return r.it; });
            }
            active = 0;
            render();
        }

        function runItem(it) {
            if (!it) return;
            close();
            if (it.url) { window.open(it.url, '_blank', 'noopener'); return; }
            if (it.copy) { copyText(it.copy); return; }
            if (it.run) setTimeout(it.run, 60);
        }

        function copyText(txt) {
            function done() { toast((LANG() === 'zh' ? '已复制：' : 'Copied: ') + txt); }
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
            } else { fallback(); }
            function fallback() {
                var ta = document.createElement('textarea');
                ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.select();
                try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
                document.body.removeChild(ta);
            }
        }

        function scrollActiveIntoView() {
            var el = list.querySelector('.fx-cmd-item.is-active');
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
        }

        function open() {
            if (opened) return;
            opened = true;
            // 两层浮层不能同时开着（快捷键说明面板可能正开着）
            if (FX.keys && FX.keys.close) FX.keys.close();
            items = buildPaletteItems();
            input.value = '';
            filter('');
            root.classList.add('is-open');
            document.body.classList.add('fx-locked');
            // 用 class 切完再聚焦；visibility 已在 CSS 里同步切换，这里补两拍保险
            var focusIt = function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } };
            focusIt();
            requestAnimationFrame(focusIt);
            setTimeout(focusIt, 60);
        }
        function close() {
            if (!opened) return;
            opened = false;
            root.classList.remove('is-open');
            document.body.classList.remove('fx-locked');
            input.blur();
        }

        root.addEventListener('click', function (e) {
            if (e.target.closest('[data-close]')) { close(); return; }
            var b = e.target.closest('.fx-cmd-item');
            if (b) { runItem(filtered[+b.dataset.i]); return; }
            // 点面板空白处回到输入框，避免焦点丢失后快捷键失效
            input.focus({ preventScroll: true });
        });

        input.addEventListener('input', function () { filter(input.value); });

        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                active = Math.min(active + 1, filtered.length - 1); render(); scrollActiveIntoView();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                active = Math.max(active - 1, 0); render(); scrollActiveIntoView();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                runItem(filtered[active]);
            } else if (e.key === 'Escape') {
                e.preventDefault(); close();
            }
        });

        document.addEventListener('keydown', function (e) {
            var k = e.key ? e.key.toLowerCase() : '';
            if ((e.ctrlKey || e.metaKey) && k === 'k') {
                e.preventDefault();
                opened ? close() : open();
                return;
            }
            // "/" 快捷唤起（不在输入态）
            if (k === '/' && !opened) {
                var t = e.target;
                var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
                if (!typing) { e.preventDefault(); open(); }
                return;
            }
            if (k === 'escape' && opened) close();
        });

        // 让导航栏的按钮也能唤起
        window.FX = window.FX || {};
        FX.openPalette = open;
        // 快捷键说明面板打开时要先收掉命令面板，否则两层叠在一起
        FX.closePalette = close;
    };

    /* ---------- 轻量 toast ---------- */
    var toastEl = null, toastTimer = null;
    function toast(msg) {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.className = 'fx-toast';
            document.body.appendChild(toastEl);
        }
        toastEl.textContent = msg;
        toastEl.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
    }
    // 暴露出去：script.js 的表单反馈也要用同一套提示，避免再做第二套 UI
    FX.toast = toast;

    /* =============================================================
       8. 键盘导航 + 快捷键说明
       =============================================================
       一个工程师的个人站点如果只能用鼠标，是说不过去的。
       这套按键不增加任何常驻视觉元素，却把"看"变成了"操作"：

         g + 字母   跳到区块（g h 回顶 / g p 项目 / g c 联系 …）
         1 – 9      按序号直接跳
         j / k      下一节 / 上一节
         ?          本说明
         ⌘K / Ctrl+K  命令面板（含全部内容的模糊检索）
         ⌘P / Ctrl+P  打印 / 存为 PDF（浏览器原生，样式已独立适配）
         Esc        关闭浮层

       输入态一律让路：任何 input / textarea / contenteditable 有焦点时
       不拦截按键，否则用户在表单里打不出 j、k、g。
       ============================================================= */
    var KEYS = { root: null, gotoAt: 0, built: false };

    function layerOpen() {
        var c = _qs('.fx-cmd.is-open'), k = _qs('.fx-keys.is-open');
        return !!(c || k);
    }
    function isTyping(el) {
        if (!el || !el.tagName) return false;
        var t = el.tagName;
        return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable === true;
    }
    function modKey(e) { return e.ctrlKey || e.metaKey || e.altKey; }

    function buildKeysPanel(sections) {
        KEYS.root = document.createElement('div');
        KEYS.root.className = 'fx-keys';
        KEYS.root.id = 'fxKeys';
        KEYS.root.innerHTML = [
            '<div class="fx-keys-backdrop" data-close></div>',
            '<div class="fx-keys-panel" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">',
            '  <div class="fx-keys-head">',
            '    <i class="fas fa-keyboard"></i>',
            '    <span class="fx-keys-title"></span>',
            '    <kbd class="fx-cmd-kbd">ESC</kbd>',
            '  </div>',
            '  <div class="fx-keys-body"></div>',
            '</div>',
        ].join('');
        document.body.appendChild(KEYS.root);

        KEYS.root.addEventListener('click', function (e) {
            if (e.target.closest('[data-close]')) FX.keys.close();
        });
    }

    function fillKeysPanel(sections) {
        if (!KEYS.root) return;
        var zh = LANG() === 'zh';
        _qs('.fx-keys-title', KEYS.root).textContent = zh ? '键盘快捷键' : 'Keyboard shortcuts';

        var navs = sections.map(function (s, i) {
            return '<div class="fx-keys-item">' +
                '<span class="fx-keys-k"><kbd>g</kbd><kbd>' + esc(s.goto || '?') + '</kbd></span>' +
                '<span class="fx-keys-n">' + esc(s.label) + '</span>' +
                '<span class="fx-keys-num">' + (i + 1) + '</span>' +
                '</div>';
        }).join('');

        var acts = [
            ['<kbd>⌘</kbd><kbd>K</kbd>', zh ? '命令面板 · 检索全站内容' : 'Command palette · search everything', 'Ctrl ⌘K'],
            ['<kbd>j</kbd><kbd>k</kbd>',  zh ? '下一节 / 上一节' : 'Next / previous section', ''],
            ['<kbd>1</kbd>–<kbd>9</kbd>', zh ? '按序号跳转（见下表右侧）' : 'Jump by number (see right)', ''],
            ['<kbd>?</kbd>',              zh ? '本说明' : 'This panel', ''],
            ['<kbd>⌘</kbd><kbd>P</kbd>',  zh ? '打印 / 存为 A4 PDF 简历' : 'Print / save as A4 PDF', ''],
            ['<kbd>Esc</kbd>',            zh ? '关闭浮层 / 退出 3D' : 'Close overlay / exit 3D', ''],
        ].map(function (r) {
            return '<div class="fx-keys-item fx-keys-item--act">' +
                '<span class="fx-keys-k">' + r[0] + '</span>' +
                '<span class="fx-keys-n">' + r[1] + '</span>' +
                '</div>';
        }).join('');

        _qs('.fx-keys-body', KEYS.root).innerHTML =
            '<div class="fx-keys-cols">' +
            '  <div><div class="fx-keys-group">' + (zh ? '跳转' : 'Navigate') + '</div>' + navs + '</div>' +
            '  <div><div class="fx-keys-group">' + (zh ? '操作' : 'Actions') + '</div>' + acts + '</div>' +
            '</div>';
    }

    FX.keys = function (sections) {
        var secs = sections || [];
        if (!secs.length) return;
        if (!KEYS.built) {
            KEYS.built = true;
            buildKeysPanel(secs);
            document.addEventListener('keydown', function (e) {
                if (modKey(e)) return;              // ⌘K / ⌘P 交给浏览器和命令面板
                if (isTyping(e.target)) return;     // 输入态让路
                var k = e.key;
                if (!k) return;
                var lower = k.toLowerCase();

                // 浮层已打开：这里只负责关掉说明面板，其余交给浮层自己
                if (layerOpen()) {
                    if (lower === 'escape') FX.keys.close();
                    return;
                }

                // g 和弦的第二个键
                if (KEYS.gotoAt && Date.now() - KEYS.gotoAt < 1500) {
                    KEYS.gotoAt = 0;
                    var hit = null;
                    for (var i = 0; i < secs.length; i++) {
                        if (secs[i].goto === lower) { hit = secs[i]; break; }
                    }
                    if (hit) { e.preventDefault(); FX.gotoSection(hit.href); }
                    return;
                }

                if (lower === 'g') { e.preventDefault(); KEYS.gotoAt = Date.now(); return; }

                if (k >= '1' && k <= '9') {
                    var t = secs[+k - 1];
                    if (t) { e.preventDefault(); FX.gotoSection(t.href); }
                    return;
                }
                if (lower === 'j') { e.preventDefault(); FX.keys.step(1); return; }
                if (lower === 'k') { e.preventDefault(); FX.keys.step(-1); return; }
                if (k === '?') { e.preventDefault(); FX.keys.toggle(); return; }
            });
        }
        // 首次要建好面板再填内容；语言切换后重建文案。两条路径都要填。
        fillKeysPanel(secs);
    };

    FX.keys.step = function (dir) {
        var secs = SPY.sections;
        if (!secs.length) return;
        var cur = FX.spy.current();
        var next = Math.min(Math.max(cur + dir, 0), secs.length - 1);
        if (next === cur && dir !== 0) return;
        FX.gotoSection(secs[next].href);
    };

    FX.keys.toggle = function () { FX.keys.open(); };
    FX.keys.open = function () {
        if (!KEYS.root) return;
        if (KEYS.root.classList.contains('is-open')) return;
        if (window.FX && FX.closePalette) FX.closePalette();
        KEYS.root.classList.add('is-open');
        document.body.classList.add('fx-locked');
    };
    FX.keys.close = function () {
        if (!KEYS.root) return;
        if (!KEYS.root.classList.contains('is-open')) return;
        KEYS.root.classList.remove('is-open');
        document.body.classList.remove('fx-locked');
    };

    /* =============================================================
       对外入口：内容重渲染后统一调用
       ============================================================= */
    FX.onRender = function () {
        FX.decode();
        FX.counter();
        FX.radar();
        FX.spy.measure();          // 重渲染会改变各区块高度
    };

    FX.init = function (sections) {
        FX.spy(sections || []);
        FX.cursor();
        FX.spotlight();
        FX.magnet();
        FX.rail(sections || []);
        FX.palette();
        FX.keys(sections || []);
        FX.onRender();
    };

    window.FX = FX;
})();
