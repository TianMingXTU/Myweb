/* ===================================================================
   3d-scene.js — 3D 太阳系 v2（高保真旗舰版）
   ===================================================================
   视觉清单：
   · 太阳脉动粒子冕 + 双层光晕
   · 行星减速入场动画 + 自转 + 倾轴 + 程序化纹理
   · 太阳→行星 动态流光连线
   · 星云底色 + 深度雾
   · 点击行星时相机飞近镜头 + 脉冲波
   · 悬停行星表面扫描线光晕
   · ESC/关闭 时行星回缩退场
   =================================================================== */

/* =========================================================
   行星配置
   ========================================================= */
var PLANET_CFG = [
    { id: 'about',      zh: '关于我',    en: 'About',       r: 0.65, orbit: 6,  color: 0x00e6a0, speed: 0.35, tilt: 0.15 },
    { id: 'strengths',  zh: '核心优势',  en: 'Strengths',   r: 0.55, orbit: 9,  color: 0x7860f0, speed: 0.28, tilt: 0.22 },
    { id: 'skills',     zh: '技术栈',    en: 'Stack',       r: 0.70, orbit: 12, color: 0x00d4aa, speed: 0.22, tilt: 0.10 },
    { id: 'experience', zh: '经历',      en: 'Exp',         r: 0.60, orbit: 15, color: 0xf06030, speed: 0.18, tilt: 0.30 },
    { id: 'projects',   zh: '项目',      en: 'Works',       r: 0.75, orbit: 18, color: 0xf1fa8c, speed: 0.14, tilt: 0.18 },
    { id: 'github',     zh: 'GitHub',    en: 'GitHub',      r: 0.50, orbit: 21, color: 0x8888b8, speed: 0.10, tilt: 0.25 },
    { id: 'blog',       zh: 'CSDN',      en: 'CSDN',        r: 0.55, orbit: 24, color: 0x50fa7b, speed: 0.07, tilt: 0.12 },
    { id: 'contact',    zh: '联系',      en: 'Contact',     r: 0.50, orbit: 27, color: 0x8be9fd, speed: 0.04, tilt: 0.20 },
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

/* 生成行星程序化纹理（大气带纹 + 斑块） */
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
        var bright = (Math.random() - 0.5) * 0.25;
        ctx.fillStyle = 'rgba(' +
            Math.max(0, Math.min(255, rgb.r + rgb.r * bright | 0)) + ',' +
            Math.max(0, Math.min(255, rgb.g + rgb.g * bright | 0)) + ',' +
            Math.max(0, Math.min(255, rgb.b + rgb.b * bright | 0)) + ',0.5)';
        ctx.fillRect(0, y, 128, h);
    }
    // 斑块
    for (var i = 0; i < 12; i++) {
        var x = Math.random() * 128, y = Math.random() * 64, rad = 2 + Math.random() * 5;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.04 + Math.random() * 0.08) + ')';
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
    // 核心球体
    var geo = new THREE.SphereGeometry(2.2, 64, 64);
    var mat = new THREE.MeshStandardMaterial({
        color: 0xff6633, emissive: 0xff4400, emissiveIntensity: 1.2,
        roughness: 0.2, metalness: 0.1,
    });
    _sun = new THREE.Mesh(geo, mat);
    _scene.add(_sun);

    // 点光源
    var light = new THREE.PointLight(0xff8844, 3.0, 60);
    light.position.set(0, 0, 0);
    _scene.add(light);

    // 第一层光晕（大范围柔和）
    var gtex1 = _makeGlowTex([
        [0, 'rgba(255,200,100,0.7)'],
        [0.2, 'rgba(255,140,50,0.3)'],
        [0.5, 'rgba(255,80,20,0.08)'],
        [1, 'rgba(255,80,20,0)'],
    ]);
    _sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: gtex1, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9,
    }));
    _sunGlow.scale.set(16, 16, 1);
    _scene.add(_sunGlow);

    // 第二层光晕（小范围高亮）
    var gtex2 = _makeGlowTex([
        [0, 'rgba(255,220,160,0.9)'],
        [0.3, 'rgba(255,180,80,0.3)'],
        [1, 'rgba(255,180,80,0)'],
    ]);
    _sunGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({
        map: gtex2, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.7,
    }));
    _sunGlow2.scale.set(7, 7, 1);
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
        [0, 'rgba(255,200,100,1)'],
        [0.5, 'rgba(255,100,40,0.5)'],
        [1, 'rgba(255,100,40,0)'],
    ], 32);
    _corona = new THREE.Points(bg, new THREE.PointsMaterial({
        size: 0.25, map: ctex, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false,
        color: 0xff8844, opacity: 0.7,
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
            map: tex, roughness: 0.45, metalness: 0.25,
            emissive: cfg.color, emissiveIntensity: 0.08,
        });
        var mesh = new THREE.Mesh(g, m);
        // 初始位置：统一在原点（入场动画展开）
        mesh.position.set(0, 0, 0);
        // 轴向倾斜
        mesh.rotation.x = cfg.tilt;
        mesh.rotation.z = cfg.tilt * 0.5;
        mesh.userData = { planetId: cfg.id };
        _scene.add(mesh);

        // 轨道环
        var rGeo = new THREE.RingGeometry(cfg.orbit - 0.03, cfg.orbit + 0.03, 96);
        var rMat = new THREE.MeshBasicMaterial({
            color: 0x444466, transparent: true, opacity: 0.08, side: THREE.DoubleSide,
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
        vertexColors: true, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending,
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
        // 颜色渐变色：太阳橙→行星色
        var sr = 255, sg = 136, sb = 68;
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
    var N = 5000;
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
        size: 0.8, map: tex, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false,
        color: 0xaabbee, opacity: 0.9,
    }));
    _scene.add(_stars);

    // 极远景深雾
    _scene.fog = new THREE.FogExp2(0x06060e, 0.0012);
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
            p.ring.material.opacity = 0.08 * scale;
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

    // 光晕脉动
    if (_sunGlow) {
        _sunGlow.material.rotation += dt * 0.01;
        var pulse = 1 + Math.sin(t * 0.5) * 0.04;
        _sunGlow.scale.set(16 * pulse, 16 * pulse, 1);
        _sunGlow.material.opacity = 0.85 + Math.sin(t * 0.4) * 0.08;
    }
    if (_sunGlow2) {
        var pulse2 = 1 + Math.sin(t * 0.7 + 1) * 0.06;
        _sunGlow2.scale.set(7 * pulse2, 7 * pulse2, 1);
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
        _lines.mesh.material.opacity = 0.2 * Math.min(_entryT, 1 - _exitT);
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
    _r3d.render(_scene, _cam);
    _labelR.render(_scene, _cam);
}

/* =========================================================
   窗口缩放
   ========================================================= */
function _onResize() {
    _cam.aspect = window.innerWidth / window.innerHeight;
    _cam.updateProjectionMatrix();
    _r3d.setSize(window.innerWidth, window.innerHeight);
    _labelR.setSize(window.innerWidth, window.innerHeight);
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
            (p.cfg.r + 2) * Math.cos(p.angle + 0.8),
            1.5 + p.cfg.r,
            (p.cfg.r + 2) * Math.sin(p.angle + 0.8)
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
        p.mesh.material.emissiveIntensity = 0.08;
    });

    if (hits.length > 0) {
        hits[0].object.scale.setScalar(1.25);
        hits[0].object.material.emissiveIntensity = 0.6;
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
    _scene.background = new THREE.Color(0x06060e);

    _cam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    _cam.position.set(8, 6, 18);  // 近景开始，动画过程中会被 OrbitControls 往后拉
    _cam.lookAt(0, 0, 0);

    _r3d = new THREE.WebGLRenderer({ antialias: true });
    _r3d.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    _r3d.setSize(window.innerWidth, window.innerHeight);
    _r3d.toneMapping = THREE.CineonToneMapping;
    _r3d.toneMappingExposure = 1.0;
    container.appendChild(_r3d.domElement);

    _labelR = new THREE.CSS2DRenderer();
    _labelR.setSize(window.innerWidth, window.innerHeight);
    _labelR.domElement.style.position = 'absolute';
    _labelR.domElement.style.top = '0';
    _labelR.domElement.style.left = '0';
    _labelR.domElement.style.pointerEvents = 'none';
    container.appendChild(_labelR.domElement);

    _scene.add(new THREE.AmbientLight(0x222244, 0.6));

    var dl = new THREE.DirectionalLight(0xffffff, 0.8);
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
            if (obj.isMesh) {
                obj.geometry && obj.geometry.dispose();
                if (Array.isArray(obj.material)) obj.material.forEach(function(m) { m.dispose(); });
                else obj.material && obj.material.dispose();
            }
        });
    }
    if (_r3d) _r3d.dispose();
    if (_r3d && _r3d.domElement && _r3d.domElement.parentNode)
        _r3d.domElement.parentNode.removeChild(_r3d.domElement);
    if (_labelR && _labelR.domElement && _labelR.domElement.parentNode)
        _labelR.domElement.parentNode.removeChild(_labelR.domElement);

    _planets = [];
    _scene = _cam = _r3d = _labelR = _ctrl = _ray = _ptr = _clock = null;
    _sun = _sunGlow = _sunGlow2 = _sunLabel = _corona = null;
    _stars = _lines = _pulseRing = null;
}
