/* ===================================================================
   bg-latent.js — 背景层「技术图纸 / Blueprint」
   ===================================================================
   纯 WebGL（不依赖 three.js），单 Quad 片元着色器合成三层：

     ① 图纸网格    双尺度（细格 + 每 4 格一条主线），1px 实线
                   细线用中性色，主线掺一点品牌色 —— 这是全站唯一
                   让品牌色出现在背景里的地方，克制到几乎看不见
     ② 采样点阵    稀疏、静态、单色。有"数据"感，不做闪烁
     ③ 暗角        仅暗色主题，把视线收拢到首屏

   v9 相比 v8 的改动（三条都是"减光"）：

     · 删除域扭曲 fbm 星云。它是 3 次 fbm×5 层 = 每像素 15 次噪声采样，
       既是全站最大的光源（绿/紫/橙糊成一片色雾），也是最大的 GPU 开销。
       现在整个片元着色器只剩 2 次 hash —— 开销降到约 1/8。
     · 删除扫描线。
     · 网格从"被噪声扭曲的装饰"改成"有主次层级的工程网格"。

   渲染策略：按需求绘制（on-demand）。
     静止时（鼠标停住、没有滚动、主题切完）帧循环自行退出，
     GPU 占用归零；任一输入事件触发 invalidate() 才会继续画。
     这比"恒定 40fps 空转"更符合这个背景的实际信息密度。
   =================================================================== */

(function () {
    'use strict';

    var canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    /* ---------- 偏好探测 ---------- */
    var reduced = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- WebGL 上下文 ---------- */
    var glOpts = {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
    };
    var gl = canvas.getContext('webgl', glOpts) ||
             canvas.getContext('experimental-webgl', glOpts);
    if (!gl) { canvas.style.display = 'none'; return; }

    /* ---------- 着色器源码 ---------- */
    var VERT = [
        'attribute vec2 aPos;',
        'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }',
    ].join('\n');

    var FRAG = [
        'precision highp float;',
        'uniform vec2  uRes;',
        'uniform vec2  uMouse;',      // -1..1，已缓动
        'uniform float uHero;',       // 1 = 首屏区域，越低越淡
        'uniform float uTheme;',      // 0 暗 / 1 亮
        'uniform vec2  uGrid;',       // (细格尺寸, 主线间隔)，p 空间单位
        'uniform float uPixel;',      // 1.0 / 画布高度，把线宽换算回屏幕像素
        'uniform vec3  uC1;',         // 主强调色（只用在主线上）

        'float hash21(vec2 p){',
        '  p = fract(p * vec2(123.34, 456.21));',
        '  p += dot(p, p + 45.32);',
        '  return fract(p.x * p.y);',
        '}',

        /* 网格遮罩：返回 0..1 的线段覆盖。
           刻意用固定宽度而不是 fwidth —— WebGL1 下 fwidth 依赖
           GL_OES_standard_derivatives 扩展，不值得为此加一条兼容分支。 */
        'float gridMask(vec2 p, float cell, float w){',
        '  vec2 f = abs(fract(p / cell + 0.5) - 0.5) * cell;',
        '  float d = min(f.x, f.y);',
        '  return 1.0 - smoothstep(0.0, w, d);',
        '}',

        'void main(){',
        '  vec2 res = uRes;',
        // 以中心为原点、按短边归一化 → 宽高比无关
        '  vec2 p = (gl_FragCoord.xy - 0.5 * res) / res.y;',
        '  vec2 q = p + uMouse * 0.012;',   // 极轻微视差，够用即可

        '  float hero = clamp(uHero, 0.0, 1.0);',
        '  float px = uPixel * 1.1;',

        /* ---------- ① 图纸网格 ---------- */
        '  float minor = gridMask(q, uGrid.x, px);',
        '  float major = gridMask(q, uGrid.y, px * 1.3);',
        // 径向衰减：越靠外越淡，避免整屏等密度铺线
        '  float rad = smoothstep(1.30, 0.15, length(q * vec2(1.0, 1.12)));',

        /* ---------- ② 采样点阵（稀疏、静态） ---------- */
        '  vec2  dc = vec2(uGrid.x * 2.0);',
        '  vec2  di = floor(q / dc);',
        '  vec2  dl = abs(fract(q / dc + 0.5) - 0.5) * dc;',
        '  float on = step(0.90, hash21(di + 11.3));',
        '  float dots = (1.0 - smoothstep(0.0, px * 2.4, max(dl.x, dl.y))) * on * rad;',

        /* ---------- ③ 暗角 ---------- */
        '  float vig = smoothstep(1.55, 0.25, length(p * vec2(1.0, 1.16)));',
        '  vig = mix(vig * 0.72 + 0.28, 1.0, uTheme);',

        /* ---------- 合成 ---------- */
        '  vec3 base = mix(vec3(0.043, 0.043, 0.051), vec3(0.984, 0.984, 0.988), uTheme);',
        '  float k = mix(0.34, 1.0, hero);',      // 首屏之外整体收淡
        '  float ink = mix(1.0, -1.0, uTheme);',  // 暗色加白，亮色减白

        '  vec3 col = base;',
        '  col += ink * (0.030 * minor + 0.052 * major) * rad * vig * k;',
        // 主线掺一点品牌色（占比很低，只让网格"有归属"，不产生色雾）
        '  col += ink * major * rad * vig * k * (uC1 - vec3(0.42)) * 0.075;',
        '  col += ink * dots * 0.14 * vig * k;',

        '  gl_FragColor = vec4(col, 1.0);',
        '}',
    ].join('\n');

    /* ---------- 编译 ---------- */
    function compile(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.warn('[bg-latent] shader error:', gl.getShaderInfoLog(s));
            gl.deleteShader(s);
            return null;
        }
        return s;
    }

    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.style.display = 'none'; return; }

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('[bg-latent] link error:', gl.getProgramInfoLog(prog));
        canvas.style.display = 'none';
        return;
    }
    gl.useProgram(prog);

    /* ---------- 全屏三角形（比 Quad 少一个顶点，也没有对角线接缝） ---------- */
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1, 3, -1, -1, 3,
    ]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    /* ---------- uniform 定位 ---------- */
    var U = {};
    ['uRes', 'uMouse', 'uHero', 'uTheme', 'uGrid', 'uPixel', 'uC1']
        .forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });

    /* ---------- 状态 ---------- */
    var mouse = { x: 0, y: 0 }, mouseT = { x: 0, y: 0 };
    var heroAmt = 1, heroT = 1;
    var themeAmt = 0, themeT = 0;
    var c1 = [0.247, 0.749, 0.561];
    var gridCell = 0.045, gridMajor = 0.18;
    var pxInv = 1 / 900;

    /* ---------- 颜色读取 ---------- */
    function hexToRgb(h) {
        h = h.replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        return [
            parseInt(h.slice(0, 2), 16) / 255,
            parseInt(h.slice(2, 4), 16) / 255,
            parseInt(h.slice(4, 6), 16) / 255,
        ];
    }
    function readCss(name, fallback) {
        var v = getComputedStyle(document.documentElement)
            .getPropertyValue(name).trim();
        return /^#[0-9a-f]{3,8}$/i.test(v) ? v : fallback;
    }
    function refreshColors() {
        c1 = hexToRgb(readCss('--accent', '#3fbf8f'));
    }

    /* ---------- 尺寸 ----------
       网格是 1px 实线，采样率太低会把线糊掉。着色器已经很便宜
       （无 fbm），可以放心把采样率提上来。 */
    var DPR_CAP = 1.5;
    var RES_SCALE = 0.85;

    function resize() {
        var w = window.innerWidth, h = window.innerHeight;
        var dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP) * RES_SCALE;
        var pw = Math.max(1, Math.round(w * dpr));
        var ph = Math.max(1, Math.round(h * dpr));
        if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
            gl.viewport(0, 0, pw, ph);
        }
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        pxInv = 1 / ph;
        // 细格固定 40 CSS 像素一格，主线每 4 格 → 与视口尺寸无关
        gridCell = 40 / h;
        gridMajor = gridCell * 4;
    }

    /* ---------- 绘制 ---------- */
    function draw() {
        gl.uniform2f(U.uRes, canvas.width, canvas.height);
        gl.uniform2f(U.uMouse, mouse.x, mouse.y);
        gl.uniform1f(U.uHero, heroAmt);
        gl.uniform1f(U.uTheme, themeAmt);
        gl.uniform2f(U.uGrid, gridCell, gridMajor);
        gl.uniform1f(U.uPixel, pxInv);
        gl.uniform3fv(U.uC1, c1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- 按需求渲染 ---------- */
    var raf = null;
    var dirty = true;

    function invalidate() {
        dirty = true;
        if (raf == null && !document.hidden) raf = requestAnimationFrame(frame);
    }

    function frame() {
        raf = null;
        if (document.hidden) return;

        var dmx = mouseT.x - mouse.x, dmy = mouseT.y - mouse.y;
        var dh = heroT - heroAmt, dt = themeT - themeAmt;
        var moving = Math.abs(dmx) > 0.0004 || Math.abs(dmy) > 0.0004 ||
                     Math.abs(dh) > 0.0008 || Math.abs(dt) > 0.0008;

        mouse.x += dmx * 0.09;
        mouse.y += dmy * 0.09;
        heroAmt += dh * 0.10;
        themeAmt += dt * 0.10;

        if (moving || dirty) {
            dirty = false;
            draw();
        }
        // 还在缓动就继续排帧；收敛后自行退出，GPU 归零
        if (moving) raf = requestAnimationFrame(frame);
    }

    /* ---------- 事件绑定 ---------- */
    function onScroll() {
        var vh = window.innerHeight || 1;
        var y = document.documentElement.scrollTop || 0;
        // 首屏区域强度：滚过 1.1 屏后降到最低
        heroT = Math.max(0, 1 - y / (vh * 1.1));
        invalidate();
    }

    function onPointer(e) {
        mouseT.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseT.y = -((e.clientY / window.innerHeight) * 2 - 1);
        invalidate();
    }

    function onResize() { resize(); invalidate(); }

    function onVisibility() {
        if (document.hidden) {
            if (raf != null) { cancelAnimationFrame(raf); raf = null; }
        } else {
            invalidate();
        }
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    /* 主题切换时刷新品牌色 */
    var obs = new MutationObserver(function () {
        refreshColors();
        themeT = document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0;
        invalidate();
    });
    obs.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-theme'],
    });

    /* ---------- 启动 ---------- */
    refreshColors();
    themeAmt = themeT =
        document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0;
    resize();
    onScroll();

    if (reduced) {
        // 静态一帧即可，连缓动都不需要
        heroAmt = heroT;
        themeAmt = themeT;
        mouse.x = mouseT.x = 0.2;
        mouse.y = mouseT.y = 0.1;
        draw();
    } else {
        invalidate();
    }

    /* 暴露给脚本切主题时手动刷新 */
    window.LatentBG = {
        refresh: function () { refreshColors(); invalidate(); },
        resize: function () { resize(); invalidate(); },
    };
})();
