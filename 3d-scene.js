/* ===================================================================
   3d-scene.js — 3D 太阳系 v3（工程示意图版）
   ===================================================================
   视觉清单：
   · 太阳：克制的暖白核心 + 双层低强度光晕 + 稀疏粒子冕
   · 行星：低饱和表面色 + 自转 + 倾轴 + 程序化纹理细节
   · 轨道：加亮变细的实线圆环 —— 这张图的骨架
   · 连线：中性高光 → 行星色，低不透明度
   · 深空：2400 颗星点 + 指数雾
   · 点击行星：相机飞近 + 脉冲圈 → 跳转对应区块
   · 悬停行星：局部提亮（全场景唯一的高饱和时刻）

   v3 相比 v2 的核心取舍：
     泛光从 1.05/0.72/0.22 降到 0.42/0.32/0.55。
     阈值提高后，只有太阳核心、悬停行星、点击脉冲会溢出光晕，
     其余部分（轨道线、标签、远处行星）保持锐利。
     泛光于是从"氛围特效"变成了"可交互热点"的视觉信号 ——
     既减了光污染，又多了一层可用性。
   =================================================================== */

/* =========================================================
   行星配置
   =========================================================
   v9：颜色从高饱和霓虹（#00e6a0 / #7860f0 / #f06030 …）换成
   低饱和中性色系，饱和度约 30%。原因：

     八个高饱和色球 + 泛光叠在暗背景上，视觉结果是一盘彩色玻璃珠，
     而不是"技术"。把彩度压下来之后，颜色才重新具备信息量 ——
     它区分"这是哪一颗"，而不是"这里很亮"。

   技能节点（skills）保留品牌主色，因为那是全站的核心主张。
   ========================================================= */
var PLANET_CFG = [
    { id: 'about',      zh: '关于我',    en: 'About',       r: 0.85, orbit: 6,  color: 0x5f9e82, speed: 0.35, tilt: 0.15 },
    { id: 'strengths',  zh: '核心优势',  en: 'Strengths',   r: 0.72, orbit: 9,  color: 0x5f7fa8, speed: 0.28, tilt: 0.22 },
    { id: 'skills',     zh: '技术栈',    en: 'Stack',       r: 0.92, orbit: 12, color: 0x3fbf8f, speed: 0.22, tilt: 0.10 },
    { id: 'experience', zh: '经历',      en: 'Exp',         r: 0.78, orbit: 15, color: 0xa88a5f, speed: 0.18, tilt: 0.30 },
    { id: 'projects',   zh: '项目',      en: 'Works',       r: 0.98, orbit: 18, color: 0xa8665f, speed: 0.14, tilt: 0.18 },
    { id: 'github',     zh: 'GitHub',    en: 'GitHub',      r: 0.68, orbit: 21, color: 0x6f7c94, speed: 0.10, tilt: 0.25 },
    { id: 'blog',       zh: 'CSDN',      en: 'CSDN',        r: 0.72, orbit: 24, color: 0x74995f, speed: 0.07, tilt: 0.12 },
    { id: 'contact',    zh: '联系',      en: 'Contact',     r: 0.68, orbit: 27, color: 0x5f87a8, speed: 0.04, tilt: 0.20 },
];

/* =========================================================
   状态
   ========================================================= */
var _scene, _cam, _r3d, _labelR, _ctrl, _ray, _ptr, _clock;
var _sun, _sunGlow, _sunGlow2, _sunLabel, _corona;
var _planets = [], _lines = [];
var _stars, _nebula;
var _animId = null, _dead = false, _onNav = null;
var _entryT = 1, _exitT = 0;       // 入场进度 0→1, 退场 1→0
var _flyTarget = null;              // 相机飞近目标
var _pulseRing = null;              // 点击脉冲圈
var _composer = null;               // 后期合成器
var _bloomPass = null;              // 泛光
var _gradePass = null;              // 最终调色（暗角 + 色散 + 颗粒）

/* =========================================================
   最终调色着色器
   =========================================================
   v9：删掉了径向色散和胶片颗粒。

   这两个是"电影感"的廉价 trick，但它们的作用是让画面变脏：
   色散让字和球的边缘发虚，颗粒让本来干净的深色背景浮起噪点。
   在一个需要看清 8 个轨道节点和标签的场景里，这是负收益。

   只保留暗角 —— 它是有功能的：把视线从四周压回画面中心。
   ========================================================= */
var GradeShader = {
    uniforms: {
        tDiffuse: { value: null },
        uRes:     { value: new THREE.Vector2(1, 1) },
        uAmount:  { value: 1.0 },
    },
    vertexShader: [
        'varying vec2 vUv;',
        'void main(){',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}',
    ].join('\n'),
    fragmentShader: [
        'precision highp float;',
        'uniform sampler2D tDiffuse;',
        'uniform vec2  uRes;',
        'uniform float uAmount;',
        'varying vec2 vUv;',

        'void main(){',
        '  vec3 col = texture2D(tDiffuse, vUv).rgb;',

        // 暗角：0.55 的强度，够收拢视线，又不至于吃掉边缘的行星标签
        '  vec2 d = vUv - 0.5;',
        '  float vig = smoothstep(0.95, 0.20, length(d * vec2(1.0, 1.06)));',
        '  col *= mix(1.0, vig, 0.55 * uAmount);',

        '  gl_FragColor = vec4(col, 1.0);',
        '}',
    ].join('\n'),
};

/* =========================================================
   工具
   ========================================================= */
function _lang() { return (window.SiteApp && window.SiteApp.lang) || 'zh'; }

function _easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function _easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

/* 从十六进制颜色取 RGB 分量 */
function _hexToRgb(h) {
    return { r: (h >> 16) & 255, g: (h >> 8) & 255, b: h & 255 };
}

/* 生成行星程序化纹理（大气带纹 + 斑块）
   v9：条纹明暗幅度从 ±0.25 降到 ±0.10。
   原来的纹理在球面上看起来像噪点，而不是"表面细节"。 */
function _makePlanetTex(color) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    var ctx = c.getContext('2d');
    var rgb = _hexToRgb(color);
    ctx.fillStyle = 'rgb(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ')';
    ctx.fillRect(0, 0, 128, 64);
    // 条纹
    for (var i = 0; i < 20; i++) {
        var y = Math.random() * 64, h = 2 + Math.random() * 7;
        var bright = (Math.random() - 0.5) * 0.10;
        ctx.fillStyle = 'rgba(' +
            Math.max(0, Math.min(255, rgb.r + rgb.r * bright | 0)) + ',' +
            Math.max(0, Math.min(255, rgb.g + rgb.g * bright | 0)) + ',' +
            Math.max(0, Math.min(255, rgb.b + rgb.b * bright | 0)) + ',0.5)';
        ctx.fillRect(0, y, 128, h);
    }
    // 斑块
    for (var j = 0; j < 12; j++) {
        var x = Math.random() * 128, yy = Math.random() * 64, rad = 2 + Math.random() * 5;
        ctx.beginPath(); ctx.arc(x, yy, rad, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.03 + Math.random() * 0.05) + ')';
        ctx.fill();
    }
    return new THREE.CanvasTexture(c);
}

/* 生成圆形渐变纹理 */
function _makeGlowTex(colors, size) {
    size = size || 64;
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    colors.forEach(function(s) { g.addColorStop(s[0], s[1]); });
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
}

/* =========================================================
   创建太阳（双层光晕 + 粒子冕）
   ========================================================= */
function _buildSun() {
    // 核心球体：从"橙色火球"改成克制的暖色核心。
    // 它在这张图里的角色是"引力中心"，不是"太阳"，所以不需要沸腾感。
    //
    // 注意亮度的算法：底色 + 环境光 + 自发光 三者相加会超过 1.0 而被
    // tone mapping 压成纯白 —— 上一版就是这样烧成一团白饼的。
    // 所以底色压到近黑（0x4a4038），亮度全部交给自发光控制。
    var geo = new THREE.SphereGeometry(1.7, 64, 64);
    var mat = new THREE.MeshStandardMaterial({
        color: 0x4a4038, emissive: 0xffb070, emissiveIntensity: 0.72,
        roughness: 0.55, metalness: 0.0,
    });
    _sun = new THREE.Mesh(geo, mat);
    _scene.add(_sun);

    // 点光源
    var light = new THREE.PointLight(0xffcfa0, 1.2, 60);
    light.position.set(0, 0, 0);
    _scene.add(light);

    // 第一层光晕（大范围柔和）—— 尺寸与不透明度都砍掉约一半
    var gtex1 = _makeGlowTex([
        [0, 'rgba(255,224,190,0.50)'],
        [0.2, 'rgba(255,180,120,0.20)'],
        [0.5, 'rgba(255,140,80,0.05)'],
        [1, 'rgba(255,140,80,0)'],
    ]);
    _sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: gtex1, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.45,
    }));
    _sunGlow.scale.set(7.5, 7.5, 1);
    _scene.add(_sunGlow);

    // 第二层光晕（小范围高亮）
    var gtex2 = _makeGlowTex([
        [0, 'rgba(255,238,215,0.62)'],
        [0.3, 'rgba(255,205,150,0.18)'],
        [1, 'rgba(255,205,150,0)'],
    ]);
    _sunGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({
        map: gtex2, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.40,
    }));
    _sunGlow2.scale.set(3.6, 3.6, 1);
    _scene.add(_sunGlow2);

    // 粒子冕 — 200 颗小粒子环绕太阳
    var N = 200;
    var pos = new Float32Array(N * 3);
    var sizes = new Float32Array(N);
    for (var i = 0; i < N; i++) {
        var a = Math.random() * Math.PI * 2;
        var r = 2.6 + Math.random() * 2.4;
        var y = (Math.random() - 0.5) * 3.5;
        pos[i*3] = r * Math.cos(a);
        pos[i*3+1] = y;
        pos[i*3+2] = r * Math.sin(a);
        sizes[i] = 0.04 + Math.random() * 0.1;
    }
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    bg.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    var ctex = _makeGlowTex([
        [0, 'rgba(255,235,205,1)'],
        [0.5, 'rgba(255,190,140,0.4)'],
        [1, 'rgba(255,190,140,0)'],
    ], 32);
    _corona = new THREE.Points(bg, new THREE.PointsMaterial({
        size: 0.18, map: ctex, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false,
        color: 0xffcfa0, opacity: 0.32,
    }));
    _scene.add(_corona);

    // CSS2D 标签
    var div = document.createElement('div');
    div.className = 'sun-label';
    div.innerHTML = '<span class="sun-name">覃会建</span>' +
        '<span class="sun-title">LLM Software Engineer</span>';
    _sunLabel = new THREE.CSS2DObject(div);
    _sunLabel.position.set(0, 4.2, 0);
    _scene.add(_sunLabel);
}

/* =========================================================
   创建行星系统
   ========================================================= */
function _buildPlanets() {
    _planets = PLANET_CFG.map(function(cfg, i) {
        var tex = _makePlanetTex(cfg.color);
        var g = new THREE.SphereGeometry(cfg.r, 32, 32);
        var m = new THREE.MeshStandardMaterial({
            map: tex, roughness: 0.55, metalness: 0.15,
            emissive: cfg.color, emissiveIntensity: 0.10,
        });
        var mesh = new THREE.Mesh(g, m);
        // 初始位置：统一在原点（入场动画展开）
        mesh.position.set(0, 0, 0);
        // 轴向倾斜
        mesh.rotation.x = cfg.tilt;
        mesh.rotation.z = cfg.tilt * 0.5;
        mesh.userData = { planetId: cfg.id };
        _scene.add(mesh);

        // 轨道环：加亮 + 变细。
        // 它是这张"示意图"的骨架，应该看得清；
        // 而细线本身就传递"精密"，比粗亮环更技术。
        var rGeo = new THREE.RingGeometry(cfg.orbit - 0.012, cfg.orbit + 0.012, 128);
        var rMat = new THREE.MeshBasicMaterial({
            color: 0x5a6472, transparent: true, opacity: 0.20, side: THREE.DoubleSide,
        });
        var ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.x = Math.PI / 2;
        ring.userData = { orbitRadius: cfg.orbit };
        _scene.add(ring);

        // 标签（随行星移动）
        var ld = document.createElement('div');
        ld.className = 'planet-label';
        ld.textContent = _lang() === 'zh' ? cfg.zh : cfg.en;
        var label = new THREE.CSS2DObject(ld);
        label.position.set(0, cfg.r + 1.0, 0);
        mesh.add(label);

        return {
            cfg: cfg, mesh: mesh, ring: ring, label: label,
            angle: (i / PLANET_CFG.length) * Math.PI * 2 + Math.random() * 0.5,
            currentScale: 0,
        };
    });
}

/* =========================================================
   创建流光连线（太阳→行星）
   ========================================================= */
function _buildLines() {
    var N = _planets.length;
    var positions = new Float32Array(N * 6); // 每条线 2 个点
    var colors = new Float32Array(N * 6);
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bg.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var mat = new THREE.LineBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending,
    });
    var line = new THREE.LineSegments(bg, mat);
    _scene.add(line);
    _lines = { mesh: line, bg: bg, positions: positions, colors: colors };
}

/* =========================================================
   更新连线位置（每帧）
   ========================================================= */
function _updateLines() {
    if (!_lines) return;
    var pos = _lines.positions, col = _lines.colors;
    _planets.forEach(function(p, i) {
        var idx = i * 6;
        pos[idx]   = 0; pos[idx+1] = 0; pos[idx+2] = 0;            // 太阳端
        pos[idx+3] = p.mesh.position.x; pos[idx+4] = p.mesh.position.y * 0.3;
        pos[idx+5] = p.mesh.position.z;                              // 行星端
        // 连线颜色：太阳端不再用橙色，改成中性高光 → 行星色
        var sr = 226, sg = 232, sb = 238;
        var pr = (p.cfg.color >> 16) & 255;
        var pg = (p.cfg.color >> 8) & 255;
        var pb = p.cfg.color & 255;
        col[idx]   = sr / 255; col[idx+1] = sg / 255; col[idx+2] = sb / 255;
        col[idx+3] = pr / 255; col[idx+4] = pg / 255; col[idx+5] = pb / 255;
    });
    _lines.bg.attributes.position.needsUpdate = true;
    _lines.bg.attributes.color.needsUpdate = true;
}

/* =========================================================
   创建星空粒子
   ========================================================= */
function _buildStars() {
    // v9：星点数 5000 → 2400，不透明度 0.9 → 0.5。
    // 背景星的作用是提供"深空"参照，不是自己当主角。
    var N = 2400;
    var pos = new Float32Array(N * 3);
    var sizes = new Float32Array(N);
    for (var i = 0; i < N; i++) {
        var r = 120 + Math.random() * 200;
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
        pos[i*3+1] = r * Math.cos(phi) * (0.6 + Math.random() * 0.4);
        pos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
        sizes[i] = 0.5 + Math.random() * 2;
    }
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    var tex = _makeGlowTex([
        [0, 'rgba(255,255,255,1)'],
        [0.3, 'rgba(200,210,255,0.5)'],
        [1, 'rgba(200,210,255,0)'],
    ], 32);

    _stars = new THREE.Points(bg, new THREE.PointsMaterial({
        size: 0.7, map: tex, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false,
        color: 0xb8c0cc, opacity: 0.5,
    }));
    _scene.add(_stars);

    // 极远景深雾
    _scene.fog = new THREE.FogExp2(0x08080a, 0.0016);
}

/* =========================================================
   创建脉冲圈（点击行星时扩张）
   ========================================================= */
function _buildPulseRing() {
    var geo = new THREE.RingGeometry(0.1, 0.3, 48);
    var mat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 1,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    _pulseRing = new THREE.Mesh(geo, mat);
    _pulseRing.visible = false;
    _pulseRing.rotation.x = Math.PI / 2;
    _scene.add(_pulseRing);
}

/* =========================================================
   更新行星位置（根据入场/退场进度 + 公转）
   ========================================================= */
function _updatePlanets(t, dt) {
    _planets.forEach(function(p) {
        // 公转
        p.angle += dt * p.cfg.speed * 0.3;

        // 入场/退场缩放
        var scale = 1;
        if (_entryT < 1) scale = _entryT;
        if (_exitT < 1) scale = 1 - _exitT;
        // 缓动
        scale = _easeOutCubic(scale);
        p.currentScale = scale;

        var targetX = p.cfg.orbit * Math.cos(p.angle);
        var targetZ = p.cfg.orbit * Math.sin(p.angle);
        p.mesh.position.x = targetX * scale;
        p.mesh.position.z = targetZ * scale;
        p.mesh.position.y = Math.sin(p.angle * 2) * 0.15 * scale; // 微小上下浮动

        // 行星自转
        p.mesh.rotation.y += dt * 0.6;

        // 轨道环透明度随入场进度
        if (p.ring) {
            p.ring.material.opacity = 0.20 * scale;
            p.ring.scale.set(scale, scale, 1);
        }
    });
}

/* =========================================================
   动画循环
   ========================================================= */
function _animate() {
    if (_dead) return;
    _animId = requestAnimationFrame(_animate);

    var dt = _clock.getDelta();
    var t = _clock.getElapsedTime();

    // 太阳自转
    if (_sun) _sun.rotation.y += dt * 0.06;

    // 光晕脉动：幅度从 4%/6% 收到 1.5%/2%。
    // 原幅度下整个星系在"呼吸"，注意力会被反复拽回太阳
    if (_sunGlow) {
        _sunGlow.material.rotation += dt * 0.01;
        var pulse = 1 + Math.sin(t * 0.5) * 0.015;
        _sunGlow.scale.set(7.5 * pulse, 7.5 * pulse, 1);
        _sunGlow.material.opacity = 0.45 + Math.sin(t * 0.4) * 0.025;
    }
    if (_sunGlow2) {
        var pulse2 = 1 + Math.sin(t * 0.7 + 1) * 0.02;
        _sunGlow2.scale.set(3.6 * pulse2, 3.6 * pulse2, 1);
    }

    // 粒子冕旋转 + 起伏
    if (_corona) {
        _corona.rotation.y += dt * 0.3;
        _corona.rotation.x = Math.sin(t * 0.2) * 0.05;
    }

    // 行星 + 入场/退场
    _updatePlanets(t, dt);

    // 连线
    if (_lines) {
        _updateLines();
        _lines.mesh.material.opacity = 0.11 * Math.min(_entryT, 1 - _exitT);
    }

    // 入场/退场进度
    if (_entryT < 1) _entryT = Math.min(_entryT + dt * 0.6, 1);
    if (_exitT > 0) _exitT = Math.max(_exitT - dt * 2, 0);

    // 相机飞近
    if (_flyTarget) {
        _flyTarget.p += dt / _flyTarget.dur;
        var ft = Math.min(_flyTarget.p, 1);
        var ease = _easeInOutCubic(ft);
        _cam.position.lerpVectors(_flyTarget.sPos, _flyTarget.ePos, ease);
        _ctrl.target.lerpVectors(_flyTarget.sTar, _flyTarget.eTar, ease);
        if (ft >= 1) {
            var cb = _flyTarget.cb;
            _flyTarget = null;
            if (cb) cb();
        }
    }

    // 脉冲圈动画
    if (_pulseRing && _pulseRing.visible) {
        _pulseRing.scale.x += dt * 8;
        _pulseRing.scale.y += dt * 8;
        _pulseRing.material.opacity -= dt * 2.5;
        if (_pulseRing.material.opacity <= 0) _pulseRing.visible = false;
    }

    // 星空缓转
    if (_stars) _stars.rotation.y += dt * 0.003;

    _ctrl.update();
    if (_composer) _composer.render();
    else _r3d.render(_scene, _cam);
    _labelR.render(_scene, _cam);
}

/* =========================================================
   窗口缩放
   ========================================================= */
function _onResize() {
    var w = window.innerWidth, h = window.innerHeight;
    _cam.aspect = w / h;
    _cam.updateProjectionMatrix();
    _r3d.setSize(w, h);
    _labelR.setSize(w, h);
    if (_composer) _composer.setSize(w, h);
    if (_bloomPass && _bloomPass.resolution) _bloomPass.resolution.set(w, h);
    if (_gradePass) _gradePass.uniforms.uRes.value.set(w, h);
}

/* =========================================================
   行星点击 → 相机飞近
   ========================================================= */
function _onPointerDown(e) {
    var rect = _r3d.domElement.getBoundingClientRect();
    _ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    _ray.setFromCamera(_ptr, _cam);

    var meshes = _planets.map(function(p) { return p.mesh; });
    var hits = _ray.intersectObjects(meshes);
    if (hits.length > 0) {
        var obj = hits[0].object;
        var id = obj.userData.planetId;
        if (!id) return;
        // 找到对应行星配置
        var p = null;
        _planets.forEach(function(x) { if (x.cfg.id === id) p = x; });
        if (!p) return;

        // 脉冲圈（在行星位置）
        if (_pulseRing) {
            _pulseRing.position.copy(p.mesh.position);
            _pulseRing.scale.set(0.3, 0.3, 0.3);
            _pulseRing.material.opacity = 1;
            _pulseRing.visible = true;
        }

        // 暂停自动旋转
        _ctrl.autoRotate = false;

        // 飞近动画
        var targetPos = p.mesh.position.clone();
        var offset = new THREE.Vector3(
            (p.cfg.r + 3) * Math.cos(p.angle + 0.8),
            2 + p.cfg.r,
            (p.cfg.r + 3) * Math.sin(p.angle + 0.8)
        );
        // 让 offset 相对行星位置
        _flyTarget = {
            sPos: _cam.position.clone(),
            sTar: _ctrl.target.clone(),
            ePos: targetPos.clone().add(offset),
            eTar: targetPos.clone(),
            p: 0, dur: 0.9,
            cb: function() {
                // 等 350ms 后导航
                setTimeout(function() {
                    var target = document.getElementById(id);
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                    // 关闭 3D（script.js 的 exit3D 会调用）
                    if (window._exit3D) window._exit3D();
                }, 350);
            },
        };
    }
}

/* =========================================================
   悬停高亮（扫描线发光效果）
   ========================================================= */
function _onPointerMove(e) {
    var rect = _r3d.domElement.getBoundingClientRect();
    _ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    _ray.setFromCamera(_ptr, _cam);

    var meshes = _planets.map(function(p) { return p.mesh; });
    var hits = _ray.intersectObjects(meshes);

    _planets.forEach(function(p) {
        p.mesh.scale.setScalar(1);
        p.mesh.material.emissiveIntensity = 0.10;
    });

    if (hits.length > 0) {
        // 悬停时行星自身发亮 + 略微变大。
        // 这是全场景唯一的"高饱和时刻"，所以它足够显眼。
        hits[0].object.scale.setScalar(1.22);
        hits[0].object.material.emissiveIntensity = 0.95;
        _r3d.domElement.style.cursor = 'pointer';
    } else {
        _r3d.domElement.style.cursor = 'grab';
    }
}

/* =========================================================
   API
   ========================================================= */

window.createSolarSystem = function(container, callbacks) {
    _onNav = callbacks.onNavigate || function() {};
    _dead = false;
    _entryT = 0;   // 从 0 开始入场动画
    _exitT = 0;

    _scene = new THREE.Scene();
    _scene.background = new THREE.Color(0x08080a);

    _cam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    // v9：相机拉远。原位置距原点约 20 单位，最外轨道半径 27 —— 只看得到
    // 内侧三条轨道，而且太阳在画面里占了近 1/4 高度。现在距原点约 50，
    // 八条轨道基本全在视野内，太阳退回到"一颗星"的正确比例。
    _cam.position.set(19, 14, 44);
    _cam.lookAt(0, 0, 0);

    _r3d = new THREE.WebGLRenderer({ antialias: true });
    _r3d.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    _r3d.setSize(window.innerWidth, window.innerHeight);
    _r3d.toneMapping = THREE.CineonToneMapping;
    _r3d.toneMappingExposure = 0.95;
    container.appendChild(_r3d.domElement);

    /* ---------- 后期处理链：RenderPass → Bloom → 调色 ---------- */
    var hasPost = typeof THREE.EffectComposer === 'function' &&
                  typeof THREE.UnrealBloomPass === 'function' &&
                  typeof THREE.ShaderPass === 'function';
    if (hasPost) {
        try {
            _composer = new THREE.EffectComposer(_r3d);
            _composer.addPass(new THREE.RenderPass(_scene, _cam));

            // v9：泛光从"特效"降级为"热点提示"。
            // strength 1.05 → 0.42，radius 0.72 → 0.32，threshold 0.22 → 0.55。
            // 阈值提高后只有太阳核心、被悬停的行星、点击脉冲会溢光，
            // 其余部分保持锐利 —— 泛光变成"哪里可以点"的信号。
            _bloomPass = new THREE.UnrealBloomPass(
                new THREE.Vector2(window.innerWidth, window.innerHeight),
                0.42,   // strength
                0.32,   // radius
                0.55    // threshold
            );
            _composer.addPass(_bloomPass);

            _gradePass = new THREE.ShaderPass(GradeShader);
            _gradePass.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
            _gradePass.renderToScreen = true;
            _composer.addPass(_gradePass);
        } catch (err) {
            console.warn('[3d-scene] post-processing unavailable, falling back:', err);
            _composer = _bloomPass = _gradePass = null;
        }
    }

    _labelR = new THREE.CSS2DRenderer();
    _labelR.setSize(window.innerWidth, window.innerHeight);
    _labelR.domElement.style.position = 'absolute';
    _labelR.domElement.style.top = '0';
    _labelR.domElement.style.left = '0';
    _labelR.domElement.style.pointerEvents = 'none';
    container.appendChild(_labelR.domElement);

    // 环境光压低：让行星有明暗交界。
    // 原来 ambient 0.7 + directional 0.9 几乎把球体照成均匀的圆片，
    // 低饱和的表面色在这种情况下会全部洗成灰白，分不出彼此。
    _scene.add(new THREE.AmbientLight(0x2a2e36, 0.42));

    var dl = new THREE.DirectionalLight(0xffffff, 1.0);
    dl.position.set(10, 20, 10);
    _scene.add(dl);

    _ctrl = new THREE.OrbitControls(_cam, _r3d.domElement);
    _ctrl.enableDamping = true;
    _ctrl.dampingFactor = 0.06;
    _ctrl.autoRotate = true;
    _ctrl.autoRotateSpeed = 0.3;
    _ctrl.minDistance = 5;
    _ctrl.maxDistance = 55;
    _ctrl.target.set(0, 0, 0);

    // 构建所有元素
    _buildSun();
    _buildPlanets();
    _buildLines();
    _buildStars();
    _buildPulseRing();

    _ray = new THREE.Raycaster();
    _ptr = new THREE.Vector2();
    _clock = new THREE.Clock();

    window.addEventListener('resize', _onResize);
    _r3d.domElement.addEventListener('pointerdown', _onPointerDown);
    _r3d.domElement.addEventListener('pointermove', _onPointerMove);

    _animate();

    // 1.5 秒后恢复自动旋转速度
    setTimeout(function() { _ctrl.autoRotateSpeed = 0.4; }, 1500);
};

window.destroySolarSystem = function() {
    // 退场动画
    _exitT = 1;
    var waitForExit = function() {
        if (_exitT > 0.01) {
            requestAnimationFrame(waitForExit);
            return;
        }
        _hardDestroy();
    };
    setTimeout(function() { waitForExit(); }, 600);
};

function _hardDestroy() {
    _dead = true;
    if (_animId) { cancelAnimationFrame(_animId); _animId = null; }
    window.removeEventListener('resize', _onResize);
    if (_r3d && _r3d.domElement) {
        _r3d.domElement.removeEventListener('pointerdown', _onPointerDown);
        _r3d.domElement.removeEventListener('pointermove', _onPointerMove);
    }
    if (_scene) {
        _scene.traverse(function(obj) {
            if (obj.isMesh || obj.isPoints || obj.isLine) {
                obj.geometry && obj.geometry.dispose();
                if (Array.isArray(obj.material)) obj.material.forEach(function(m) { m.dispose(); });
                else obj.material && obj.material.dispose();
            }
            if (obj.isSprite && obj.material) {
                obj.material.map && obj.material.map.dispose();
                obj.material.dispose();
            }
        });
    }
    // 后期链占的显存也不少，必须一起释放
    if (_bloomPass && _bloomPass.dispose) _bloomPass.dispose();
    if (_composer && _composer.dispose) _composer.dispose();
    if (_r3d) _r3d.dispose();
    if (_r3d && _r3d.domElement && _r3d.domElement.parentNode)
        _r3d.domElement.parentNode.removeChild(_r3d.domElement);
    if (_labelR && _labelR.domElement && _labelR.domElement.parentNode)
        _labelR.domElement.parentNode.removeChild(_labelR.domElement);

    _planets = [];
    _scene = _cam = _r3d = _labelR = _ctrl = _ray = _ptr = _clock = null;
    _sun = _sunGlow = _sunGlow2 = _sunLabel = _corona = null;
    _stars = _lines = _pulseRing = null;
    _composer = _bloomPass = _gradePass = null;
}
