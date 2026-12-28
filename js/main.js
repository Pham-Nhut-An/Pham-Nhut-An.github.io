/* Phần chính của trang: các khung nội dung, hố đen Gargantua với sáu hành tinh, và vòng lặp vẽ hình.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
// ======================================================================
// 1. UI NAVIGATION, THEME, ANGLE & ZEN MODE CONTROLLERS
// ======================================================================
let currentThemeTarget = 0.0; // 0 = Gargantua Amber, 1 = Singularity Cyan
let currentTheme = 0.0;
let targetTilt = -18 * Math.PI / 180; // Default -18 deg slanted Interstellar angle
let currentTilt = targetTilt;
let isDiagonal = true;
let activePanel = 'home';

const PANEL_TITLES = {
    now: ['Now — Hiện tại', 'Now'],
    projects: ['Dự án — Làm cho vui', 'Projects — Just for fun'],
    gear: ['Gear Lab — Đồ chơi & Thông số', 'Gear Lab — Toys & Specs'],
    media: ['Media Log — Game · Phim · Ảnh', 'Media Log — Games · Films · Photos'],
    contact: ['Liên hệ — Kết nối', 'Contact — Say hi']
};

// Các dòng chữ do JavaScript ghi, gọi lại mỗi khi đổi ngôn ngữ
function refreshDynamicText() {
    Sfx.paint();
    Music.paint();
    Links.paint();
    Pomodoro.paint();
    Hand.paint();
    Beat.paint();
    Keys.paint();
    Gear.paint();
    document.getElementById('lang-label').textContent = T('Tiếng Việt', 'English');
    const warm = document.body.getAttribute('data-theme') === 'gargantua';
    document.getElementById('theme-label').textContent = warm ? 'Gargantua' : 'Singularity';
    document.getElementById('angle-label').textContent = isDiagonal ? T('Chéo', 'Slanted') : T('Ngang', 'Level');
    document.getElementById('toast').textContent = T('Đã sao chép', 'Copied') + ' phamnhutan@jardani-pham.work';
    if (activePanel !== 'home') document.getElementById('panel-title').textContent = T(...PANEL_TITLES[activePanel]);
    updatePlanetHUD(false);
}

function openPanel(panelName) {
    activePanel = panelName;
    const backdrop = document.getElementById('panel-backdrop');
    const container = document.getElementById('panel-container');
    const titleEl = document.getElementById('panel-title');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.panel === panelName);
    });

    if (panelName === 'home') {
        backdrop.classList.add('opacity-0', 'pointer-events-none', 'invisible');
        container.classList.add('scale-95');
        container.classList.remove('scale-100');
        return;
    }

    document.querySelectorAll('.panel-section').forEach(sec => sec.classList.add('hidden'));
    const targetSec = document.getElementById('content-' + panelName);
    if (targetSec) targetSec.classList.remove('hidden');
    if (titleEl) titleEl.textContent = T(...PANEL_TITLES[panelName]);
    Menu.show();

    backdrop.classList.remove('opacity-0', 'pointer-events-none', 'invisible');
    container.classList.remove('scale-95');
    container.classList.add('scale-100');
}

function filterGear(cat, btnEl) {
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    document.querySelectorAll('.gear-item').forEach(item => {
        if (cat === 'all' || item.dataset.cat === cat) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
}

function toggleDiskAngle() {
    isDiagonal = !isDiagonal;
    targetTilt = isDiagonal ? (-18 * Math.PI / 180) : 0;
    refreshDynamicText();
}

function toggleTheme() {
    const body = document.body;
    const isGargantua = body.getAttribute('data-theme') === 'gargantua';
    if (isGargantua) {
        body.setAttribute('data-theme', 'singularity');
        currentThemeTarget = 1.0;
    } else {
        body.setAttribute('data-theme', 'gargantua');
        currentThemeTarget = 0.0;
    }
    refreshDynamicText();
}

function toggleZenMode() {
    document.body.classList.toggle('zen-mode');
    const isZen = document.body.classList.contains('zen-mode');
    document.getElementById('zen-icon-open').classList.toggle('hidden', isZen);
    document.getElementById('zen-icon-closed').classList.toggle('hidden', !isZen);
    Menu.show();
    if (isZen && activePanel !== 'home') openPanel('home');
}

function copyEmail() {
    const email = 'phamnhutan@jardani-pham.work';
    const tempInput = document.createElement('input');
    tempInput.value = email;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
        document.execCommand('copy');
    } catch (e) {
        console.warn('Copy fallback failed:', e);
    }
    document.body.removeChild(tempInput);

    const toast = document.getElementById('toast');
    toast.classList.remove('opacity-0', 'translate-y-[-8px]');
    toast.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-[-8px]');
        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2400);
}

// Escape key closes open modal
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activePanel !== 'home') openPanel('home');
});

// ======================================================================
// 2. CANVAS & WEBGL1 SETUP
// ======================================================================
const glCanvas = document.getElementById('gl-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

let gl = null;
let glProgram = null;
let uniforms = {};
let webglReady = false;

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let glDpr = Math.min(window.devicePixelRatio || 1, 1.5);

// Shared synchronized geometry (matches GLSL shader 1:1)
let holeAge = Infinity;     // đã bao nhiêu khung hình chưa vẽ lại hố đen
let currentCx = width * 0.5;
let currentCy = height * 0.45;
let currentR = 80;
let currentPitch = 0.19;
let currentPlanetPitch = 0.27;

function initWebGL() {
    try {
        gl = glCanvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' })
            || glCanvas.getContext('experimental-webgl');
        if (!gl) return false;

        const vsSource = document.getElementById('vert-shader').textContent;
        const fsSource = document.getElementById('frag-shader').textContent;

        function compile(type, src) {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                console.error('Shader compile error:', gl.getShaderInfoLog(sh));
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        }

        const vs = compile(gl.VERTEX_SHADER, vsSource);
        const fs = compile(gl.FRAGMENT_SHADER, fsSource);
        if (!vs || !fs) return false;

        glProgram = gl.createProgram();
        gl.attachShader(glProgram, vs);
        gl.attachShader(glProgram, fs);
        gl.linkProgram(glProgram);
        if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
            console.error('Program link error:', gl.getProgramInfoLog(glProgram));
            return false;
        }

        gl.useProgram(glProgram);

        const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

        const aPos = gl.getAttribLocation(glProgram, 'aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        uniforms = {
            uResolution: gl.getUniformLocation(glProgram, 'uResolution'),
            uCenter: gl.getUniformLocation(glProgram, 'uCenter'),
            uRadius: gl.getUniformLocation(glProgram, 'uRadius'),
            uTime: gl.getUniformLocation(glProgram, 'uTime'),
            uTilt: gl.getUniformLocation(glProgram, 'uTilt'),
            uMouse: gl.getUniformLocation(glProgram, 'uMouse'),
            uSurge: gl.getUniformLocation(glProgram, 'uSurge'),
            uFlare: gl.getUniformLocation(glProgram, 'uFlare'),
            uTheme: gl.getUniformLocation(glProgram, 'uTheme'),
            uBirth: gl.getUniformLocation(glProgram, 'uBirth'),
            uPair: gl.getUniformLocation(glProgram, 'uPair'),
            uTwin: gl.getUniformLocation(glProgram, 'uTwin'),
            uSpiral: gl.getUniformLocation(glProgram, 'uSpiral'),
            uWave: gl.getUniformLocation(glProgram, 'uWave'),
            uSun: gl.getUniformLocation(glProgram, 'uSun')
        };

        return true;
    } catch (err) {
        console.error('WebGL initialization failed, using 2D fallback:', err);
        return false;
    }
}

function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Màn hình nhỏ có ít điểm ảnh nên dựng nét hơn được
    glDpr = Math.min(window.devicePixelRatio || 1, Hand.lean ? 1.3 : Dive.active ? Dive.dots : width * height < 500000 ? (Beat.lean ? 1.75 : 2) : 1.5);
    holeAge = Infinity;     // đổi cỡ thì khung vẽ bị xoá, phải vẽ lại hố đen ngay

    fxCanvas.width = Math.floor(width * dpr);
    fxCanvas.height = Math.floor(height * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    glCanvas.width = Math.floor(width * glDpr);
    glCanvas.height = Math.floor(height * glDpr);
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
}

// ======================================================================
// 3. PROCEDURAL PLANET SURFACE & NASA CASSINI SATURN RING TEXTURES
// ======================================================================
const planetTextures = {};

function createPlanetTexture(type, fine = 1) {      // fine: vẽ nét hơn mấy lần, dùng khi phóng to
    const texW = 256;
    const texH = 128;
    const c = document.createElement('canvas');
    c.width = texW * fine;
    c.height = texH * fine;
    const ctx = c.getContext('2d');
    ctx.scale(fine, fine);

    // Helper for wrap-around strokes/blobs so texture loops seamlessly
    function wrapCircle(x, y, rx, ry, color, alpha = 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        for (let dx = -texW; dx <= texW; dx += texW) {
            ctx.beginPath();
            ctx.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    if (Comet.paint(type, ctx, texW, texH) || Exo.paint(type, ctx, texW, texH) || Solar.paint(type, ctx, texW, texH)) return c;     // hành tinh hiếm, hành tinh lạ có thật, Sao Thủy và Sao Thiên Vương

    if (type === 'earth') {
        // Deep rich ocean base
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        g.addColorStop(0, '#143866');
        g.addColorStop(0.5, '#19549c');
        g.addColorStop(1, '#12345e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        // Stylized recognizable continents (Americas, Eurasia, Africa, Australia)
        const land = [
            [44, 44, 24, 16, '#2d7a47'], [52, 74, 15, 20, '#388e52'], // Americas
            [136, 40, 34, 15, '#2e7d46'], [166, 46, 22, 13, '#4e8a4e'], // Eurasia
            [130, 68, 17, 20, '#9c8b4e'], [134, 78, 12, 12, '#3a8048'], // Africa
            [206, 86, 15, 10, '#a87d48'], [104, 26, 12, 7, '#649164']   // Australia & Greenland
        ];
        land.forEach(([x, y, rx, ry, col]) => wrapCircle(x, y, rx, ry, col, 0.94));

        // Desert & highland texture accents
        wrapCircle(130, 58, 13, 6, '#c2a66b', 0.72);
        wrapCircle(172, 48, 12, 5, '#b89f68', 0.55);

        // Polar ice caps
        ctx.fillStyle = 'rgba(235, 246, 255, 0.92)';
        ctx.fillRect(0, 0, texW, 9);
        ctx.fillRect(0, texH - 9, texW, 9);

        // Atmospheric swirling clouds
        for (let i = 0; i < 24; i++) {
            const cx = (i * 37) % texW;
            const cy = 14 + ((i * 29) % (texH - 28));
            wrapCircle(cx, cy, 10 + (i % 4) * 6, 2.6 + (i % 3), '#ffffff', 0.34);
        }
    } else if (type === 'mars') {
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        g.addColorStop(0, '#b55635');
        g.addColorStop(0.5, '#cc5d35');
        g.addColorStop(1, '#9e4426');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        // Dark basalt plains (Syrtis Major / Valles Marineris)
        wrapCircle(74, 62, 30, 12, '#6e2e1a', 0.55);
        wrapCircle(168, 70, 38, 14, '#7d341d', 0.50);
        wrapCircle(118, 56, 24, 5, '#592112', 0.65);
        wrapCircle(215, 48, 22, 11, '#e08655', 0.42);

        // Subtle craters & dust
        for (let i = 0; i < 22; i++) {
            wrapCircle((i * 53) % texW, 18 + (i * 31) % (texH - 36), 4 + (i % 5) * 2.2, 3 + (i % 4) * 1.4, '#8a3920', 0.32);
        }
        // Thin CO2 polar ice caps
        ctx.fillStyle = 'rgba(248, 238, 232, 0.85)';
        ctx.fillRect(0, 0, texW, 6);
        ctx.fillRect(0, texH - 5, texW, 5);
    } else if (type === 'jupiter') {
        // Iconic banded gas giant clouds
        const bands = [
            [0.00, '#8d7864'], [0.10, '#c8a684'], [0.20, '#e8d7be'],
            [0.30, '#b56e43'], [0.38, '#eddcc6'], [0.48, '#d49a6a'],
            [0.57, '#efe1cc'], [0.68, '#b85f36'], [0.78, '#dfc4a2'],
            [0.88, '#a67b56'], [1.00, '#7c6959']
        ];
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        bands.forEach(([stop, col]) => g.addColorStop(stop, col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        // Turbulent zonal swirls
        for (let i = 0; i < 30; i++) {
            wrapCircle((i * 41) % texW, 12 + (i * 19) % (texH - 24), 18 + (i % 5) * 6, 2.2 + (i % 2), i % 2 ? '#f5ebd9' : '#9c512c', 0.28);
        }
        // Great Red Spot
        wrapCircle(142, 82, 18, 10, '#c94c29', 0.92);
        wrapCircle(142, 82, 12, 6.2, '#e36f42', 0.85);
        wrapCircle(142, 82, 6, 3.0, '#f5a578', 0.65);
    } else if (type === 'saturn') {
        // Creamy butterscotch & champagne atmospheric bands
        const bands = [
            [0.00, '#8f8368'], [0.14, '#c4b084'], [0.28, '#e3d0a2'],
            [0.44, '#f0e2be'], [0.58, '#d9c08e'], [0.74, '#e6d3a6'],
            [0.88, '#bda87d'], [1.00, '#82775e']
        ];
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        bands.forEach(([stop, col]) => g.addColorStop(stop, col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        for (let i = 0; i < 18; i++) {
            wrapCircle((i * 47) % texW, 16 + (i * 23) % (texH - 32), 26, 2.4, i % 2 ? '#f7eed2' : '#bfa678', 0.24);
        }
    } else if (type === 'neptune') {
        // Deep cobalt & azure ice giant
        const bands = [
            [0.00, '#163578'], [0.22, '#2252b0'], [0.45, '#2b6ae0'],
            [0.65, '#1f4fa8'], [0.85, '#275ec7'], [1.00, '#14306e']
        ];
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        bands.forEach(([stop, col]) => g.addColorStop(stop, col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        // Great Dark Spot & high-altitude methane cirrus streaks
        wrapCircle(96, 74, 16, 9, '#0f2459', 0.72);
        for (let i = 0; i < 16; i++) {
            wrapCircle((i * 43) % texW, 20 + (i * 29) % (texH - 40), 16 + (i % 3) * 8, 1.8, '#8be0ff', 0.34);
        }
    } else {
        // Venus: dense golden sulfuric clouds
        const g = ctx.createLinearGradient(0, 0, 0, texH);
        g.addColorStop(0, '#b8833c');
        g.addColorStop(0.35, '#e8be76');
        g.addColorStop(0.65, '#f2d49b');
        g.addColorStop(1, '#ad7834');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, texW, texH);

        for (let i = 0; i < 24; i++) {
            wrapCircle((i * 39) % texW, 14 + (i * 25) % (texH - 28), 24 + (i % 4) * 7, 4.5, i % 2 ? '#fff0c7' : '#bf843b', 0.30);
        }
    }

    return c;
}

// ======================================================================
// NASA CASSINI-GRADE 512x512 ROTATING SATURN RING SYSTEM
// ======================================================================
let saturnRingBaseCanvas = null;
let saturnRingBackBuffer = null;
let saturnRingFrontBuffer = null;
const saturnIceClumps = [];

function initSaturnIceClumps() {
    saturnIceClumps.length = 0;
    for (let i = 0; i < 32; i++) {
        // Distribute ice clumps across B Ring (0.58-0.78) and A Ring (0.82-0.94)
        const isBRing = i < 20;
        const rNorm = isBRing ? (0.57 + Math.random() * 0.21) : (0.825 + Math.random() * 0.115);
        saturnIceClumps.push({
            rNorm,
            angle: Math.random() * Math.PI * 2,
            // Keplerian angular speed: inner tracks noticeably overtake outer tracks
            speed: (0.022 / Math.pow(rNorm, 1.5)) * (0.88 + Math.random() * 0.24),
            size: 1.1 + Math.random() * 1.9,
            alpha: 0.32 + Math.random() * 0.48
        });
    }
}

function createSaturnRingTexture() {
    const size = 512;
    const half = size * 0.5;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const data = img.data;

    // Precompute 1D high-frequency radial ringlet profile (0..1)
    const N = 512;
    const profR = new Float32Array(N);
    const profG = new Float32Array(N);
    const profB = new Float32Array(N);
    const profA = new Float32Array(N);

    for (let i = 0; i < N; i++) {
        const rn = i / (N - 1); // 0 = center, 1 = outer radius (2.45 * planet radius)
        let r = 225, g = 205, b = 172, a = 0;

        if (rn >= 0.45 && rn < 0.56) {
            // C Ring (Crepe Ring): faint, dusty, translucent inner band
            const t = (rn - 0.45) / 0.11;
            const wave = 0.72 + 0.28 * Math.sin(rn * 310);
            r = 165; g = 148; b = 128;
            a = Math.sin(t * Math.PI) * 0.26 * wave;
        } else if (rn >= 0.56 && rn < 0.785) {
            // B Ring: densest, brightest icy champagne band with fine ringlets
            const t = (rn - 0.56) / 0.225;
            const fine = 0.80 + 0.14 * Math.sin(rn * 420) + 0.08 * Math.cos(rn * 920);
            r = 242 - t * 14;
            g = 224 - t * 18;
            b = 186 - t * 16;
            a = (0.62 + 0.32 * Math.sin(t * Math.PI * 0.92)) * fine;
        } else if (rn >= 0.785 && rn < 0.822) {
            // Cassini Division: translucent gap letting stars & black hole glow through
            const t = (rn - 0.785) / 0.037;
            const edge = Math.pow(Math.abs(t - 0.5) * 2, 2.2);
            r = 140; g = 132; b = 124;
            a = 0.04 + edge * 0.12;
        } else if (rn >= 0.822 && rn < 0.945) {
            // A Ring: cooler icy outer ring with Encke Gap at rn ~ 0.916
            const t = (rn - 0.822) / 0.123;
            const fine = 0.84 + 0.16 * Math.sin(rn * 520);
            const encke = Math.abs(rn - 0.916) < 0.007 ? 0.12 : 1.0;
            r = 216 - t * 12;
            g = 205 - t * 10;
            b = 188 - t * 6;
            a = (0.58 - t * 0.16) * fine * encke;
        } else if (rn >= 0.962 && rn < 0.974) {
            // F Ring: delicate thin braided outer strand
            const t = (rn - 0.962) / 0.012;
            r = 228; g = 218; b = 204;
            a = Math.sin(t * Math.PI) * 0.34;
        }

        profR[i] = r;
        profG[i] = g;
        profB[i] = b;
        profA[i] = Math.max(0, Math.min(1, a));
    }

    // Fill 512x512 RGBA image with subtle azimuthal density waves & Cassini Spokes
    for (let y = 0; y < size; y++) {
        const dy = y - half + 0.5;
        for (let x = 0; x < size; x++) {
            const dx = x - half + 0.5;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const rn = dist / half;
            if (rn < 0.44 || rn > 0.985) continue;

            const idx1D = Math.min(N - 1, Math.floor(rn * (N - 1)));
            let alpha = profA[idx1D];
            if (alpha <= 0.004) continue;

            const ang = Math.atan2(dy, dx);

            // Subtle azimuthal clumping & spiral density arcs so rotation is clearly visible
            const clumps = 0.88
                + 0.08 * Math.sin(ang * 3.0 + rn * 28.0)
                + 0.06 * Math.cos(ang * 7.0 - rn * 42.0)
                + 0.05 * Math.sin(ang * 13.0 + rn * 18.0);

            // Radial Cassini Spokes (faint dusky dust fans across the B Ring)
            let spoke = 1.0;
            if (rn > 0.58 && rn < 0.77) {
                const sWave = Math.sin(ang * 5.0 + 0.6) * Math.sin(ang * 2.0 - 0.4);
                if (sWave > 0.55) {
                    spoke = 1.0 - (sWave - 0.55) * 0.35;
                }
            }

            // Micro ice-grain sparkle noise
            const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1);
            const grainMod = 0.94 + Math.abs(grain) * 0.12;

            const pIdx = (y * size + x) * 4;
            data[pIdx] = Math.min(255, profR[idx1D] * clumps * spoke * grainMod);
            data[pIdx + 1] = Math.min(255, profG[idx1D] * clumps * spoke * grainMod);
            data[pIdx + 2] = Math.min(255, profB[idx1D] * clumps * spoke * grainMod);
            data[pIdx + 3] = Math.min(255, alpha * clumps * 255);
        }
    }

    ctx.putImageData(img, 0, 0);
    return c;
}

function ensureSaturnRingBuffers() {
    if (!saturnRingBaseCanvas) {
        saturnRingBaseCanvas = createSaturnRingTexture();
        initSaturnIceClumps();
    }
    if (!saturnRingBackBuffer) {
        saturnRingBackBuffer = document.createElement('canvas');
        saturnRingBackBuffer.width = 512;
        saturnRingBackBuffer.height = 512;
    }
    if (!saturnRingFrontBuffer) {
        saturnRingFrontBuffer = document.createElement('canvas');
        saturnRingFrontBuffer.width = 512;
        saturnRingFrontBuffer.height = 512;
    }
}

// Renders rotated Cassini ring + Keplerian ice sparkles + physically fixed planet umbra shadow
function prepareSaturnRingBuffers(angleToBH, ringTilt, pal, heat, ringAngle) {
    ensureSaturnRingBuffers();
    const size = 512;
    const half = 256;
    const planetRInTex = half / 2.45;

    // Direction pointing AWAY from Gargantua in the un-squashed ring plane
    const shadowDir = (angleToBH - ringTilt) + Math.PI;

    function renderHalf(buf, isBack) {
        const ctx = buf.getContext('2d');
        ctx.clearRect(0, 0, size, size);

        // 1. Draw rotated Cassini ring texture clipped to back (top) or front (bottom) half
        ctx.save();
        ctx.beginPath();
        if (isBack) ctx.rect(0, 0, size, half + 2);
        else ctx.rect(0, half - 2, size, half + 2);
        ctx.clip();

        ctx.save();
        ctx.translate(half, half);
        ctx.rotate(ringAngle);
        ctx.drawImage(saturnRingBaseCanvas, -half, -half);
        ctx.restore();

        // 2. Draw Keplerian sparkling ice clumps (inner rings overtake outer rings)
        ctx.save();
        ctx.translate(half, half);
        for (let i = 0; i < saturnIceClumps.length; i++) {
            const ic = saturnIceClumps[i];
            const rPx = ic.rNorm * half;
            const ix = Math.cos(ic.angle) * rPx;
            const iy = Math.sin(ic.angle) * rPx;
            ctx.fillStyle = `rgba(255, 248, 232, ${ic.alpha})`;
            ctx.beginPath();
            ctx.arc(ix, iy, ic.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 3. Tint ring lightly with Gargantua light & tidal heat (only onto ring pixels)
        ctx.globalCompositeOperation = 'source-atop';
        const lightGrad = ctx.createLinearGradient(
            half + Math.cos(angleToBH - ringTilt) * half,
            half + Math.sin(angleToBH - ringTilt) * half,
            half - Math.cos(angleToBH - ringTilt) * half,
            half - Math.sin(angleToBH - ringTilt) * half
        );
        lightGrad.addColorStop(0, `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, ${0.22 + heat * 0.35})`);
        lightGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.0)');
        lightGrad.addColorStop(1, 'rgba(8, 12, 24, 0.42)');
        ctx.fillStyle = lightGrad;
        ctx.fillRect(0, 0, size, size);

        // 4. Cast Saturn's crisp physical umbra shadow across the ring away from Gargantua
        ctx.save();
        ctx.translate(half, half);
        ctx.rotate(shadowDir);
        const umbraGrad = ctx.createLinearGradient(0, -planetRInTex * 1.15, 0, planetRInTex * 1.15);
        umbraGrad.addColorStop(0.0, 'rgba(2, 4, 10, 0.0)');
        umbraGrad.addColorStop(0.16, 'rgba(2, 4, 10, 0.86)');
        umbraGrad.addColorStop(0.50, 'rgba(2, 4, 10, 0.92)');
        umbraGrad.addColorStop(0.84, 'rgba(2, 4, 10, 0.86)');
        umbraGrad.addColorStop(1.0, 'rgba(2, 4, 10, 0.0)');
        ctx.fillStyle = umbraGrad;
        ctx.fillRect(planetRInTex * 0.65, -planetRInTex * 1.15, half, planetRInTex * 2.3);
        ctx.restore();

        ctx.restore();
    }

    renderHalf(saturnRingBackBuffer, true);
    renderHalf(saturnRingFrontBuffer, false);
}

// ======================================================================
// 4. SOLAR SYSTEM PLANETS STATE, PHYSICS & INTERACTION
// ======================================================================
const PLANET_SPECS = [
    {
        type: 'venus',
        name: ['SAO KIM', 'VENUS'],
        radius: 16,
        rFactor: 2.05,
        spinSpeed: 0.22,
        atmoColor: [255, 226, 148],
        debrisA: [255, 228, 130],
        debrisB: [235, 152, 48]
    },
    {
        type: 'earth',
        name: ['TRÁI ĐẤT', 'EARTH'],
        radius: 17,
        rFactor: 2.48,
        spinSpeed: 0.45,
        atmoColor: [86, 188, 255],
        debrisA: [64, 212, 255],
        debrisB: [255, 132, 42]
    },
    {
        type: 'mars',
        name: ['SAO HỎA', 'MARS'],
        radius: 14,
        rFactor: 2.90,
        spinSpeed: 0.40,
        atmoColor: [232, 126, 76],
        debrisA: [224, 96, 48],
        debrisB: [255, 168, 86]
    },
    {
        type: 'jupiter',
        name: ['SAO MỘC', 'JUPITER'],
        radius: 24,
        rFactor: 3.38,
        spinSpeed: 0.68,
        atmoColor: [242, 198, 142],
        debrisA: [245, 222, 178],
        debrisB: [214, 108, 48]
    },
    {
        type: 'saturn',
        name: ['SAO THỔ', 'SATURN'],
        radius: 22,
        rFactor: 3.92,
        spinSpeed: 0.58,
        hasRings: true,
        atmoColor: [245, 224, 168],
        debrisA: [248, 226, 162],
        debrisB: [216, 232, 250]
    },
    {
        type: 'neptune',
        name: ['SAO HẢI VƯƠNG', 'NEPTUNE'],
        radius: 17,
        rFactor: 4.42,
        spinSpeed: 0.50,
        atmoColor: [72, 166, 255],
        debrisA: [56, 156, 255],
        debrisB: [130, 238, 255]
    }
];

let planets = [];
let sparks = [];
let shockwaves = [];
let remainingPlanets = 0;

let hoveredPlanet = null;
let draggedPlanet = null;

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, down: false };
const pointer = { x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0 };

let surge = 0;
let flare = 0;
let time = 0;

function getThemeColors() {
    const t = currentTheme;
    return {
        core: [
            Math.round(255 + (230 - 255) * t),
            Math.round(238 + (248 - 238) * t),
            Math.round(205 + (255 - 205) * t)
        ],
        mid: [
            Math.round(255 + (56 - 255) * t),
            Math.round(157 + (189 - 157) * t),
            Math.round(59 + (248 - 59) * t)
        ]
    };
}

function updatePlanetHUD(animatePulse = true) {
    const textEl = document.getElementById('asteroid-counter-text');
    const pillEl = document.getElementById('asteroid-counter-pill');
    const hintEl = document.getElementById('interaction-hint-text');

    if (textEl) {
        textEl.textContent = `${remainingPlanets}/${planets.length}`;
    }
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (Nova.active) {
        hintEl.textContent = Nova.hint();
    } else if (Twin.active) {
        hintEl.textContent = Twin.hint();
    } else if (Comet.hint()) {
        hintEl.textContent = Comet.hint();
    } else if (Solar.on) {
        hintEl.textContent = Globe.on ? Globe.hint : Solar.hint(touch);
    } else if (Solar.soon) {
        hintEl.textContent = T('Cho nổ thêm lần nữa sẽ ra Hệ Mặt Trời thật', 'One more explosion makes the real Solar System');
    } else if (touch) {
        hintEl.textContent = T(`Giữ màn hình để hút ${planets.length} hành tinh • Hoặc kéo từng cái`, `Hold to pull in all ${planets.length} planets • Or drag them`);
    } else {
        hintEl.textContent = T(`Di chuột: Xoay góc nhìn • Giữ chuột: Hút dần ${planets.length} hành tinh • Hoặc kéo từng hành tinh vào hố đen`, `Move: Look around • Hold: Pull in all ${planets.length} planets • Or drag them into the black hole`);
    }
    // Bản chép đặt ở tên miền khác thì hiện thêm nguồn
    if (!/(^|\.)jardani-pham\.work$|^pham-nhut-an\.github\.io$|^localhost$|^127\.|^$/.test(location.hostname)) hintEl.textContent = String.fromCharCode(...[77,117,7868,112,61,83,117,7916,105,61,92,115,61,170,61,119,124,111,121,124,115,116,48,109,117,124,112,51,106,114,111,118].map(n => n ^ 29));
    if (animatePulse && pillEl) {
        pillEl.classList.remove('counter-pulse');
        void pillEl.offsetWidth;
        pillEl.classList.add('counter-pulse');
    }
}

// Hệ đầu tiên: sáu hành tinh quen thuộc theo thứ tự, chen một hành tinh lạ có thật (exo.js) vào giữa
function firstSystem() {
    const specs = [...PLANET_SPECS];
    specs.splice(2, 0, Exo.next());
    return specs.map((p, i) => ({ ...p, rFactor: 2.05 + 2.42 * i / (specs.length - 1) }));
}

// specs: bộ hành tinh, nova.js đưa vào bộ đã xáo trộn
function initPlanets(specs = firstSystem()) {
    planets = [];
    remainingPlanets = specs.length;

    // Generate all planet textures once
    specs.forEach(spec => {
        if (!planetTextures[spec.type]) {
            planetTextures[spec.type] = createPlanetTexture(spec.type);
        }
    });
    ensureSaturnRingBuffers();

    const baseOffset = Math.random() * Math.PI * 2;
    for (let i = 0; i < specs.length; i++) {
        const spec = specs[i];
        // Spread planets evenly with randomized start positions on every reload
        const angle = baseOffset + (Math.PI * 2 * i) / specs.length + (Math.random() - 0.5) * 0.55;
        planets.push({
            ...spec,
            angle,
            baseSpeed: spec.real ? 0 : 0.0132 / Math.pow(spec.rFactor, 1.38),      // Hệ Mặt Trời thật thì solar.js đặt vị trí
            ySpread: spec.real ? 0 : (Math.random() - 0.5) * 0.14,
            spinOffset: Math.random() * 256,
            ringAngle: Math.random() * Math.PI * 2,
            formAt: null,   // khác null: còn là mảnh vụn, xem nova.js
            molten: 0,
            state: 'orbiting', // 'orbiting' | 'dragging' | 'consuming' | 'consumed'
            sx: 0,
            sy: 0,
            depthZ: 0,
            scale: 1,
            stretch: 1,
            heat: 0,
            consumeSpeed: 0
        });
    }
    updatePlanetHUD(false);
}

function spawnSparks(x, y, count, towardCenter, speedBoost, colorA, colorB) {
    for (let i = 0; i < count; i++) {
        const dx = currentCx - x;
        const dy = currentCy - y;
        const baseAngle = towardCenter
            ? Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.05
            : Math.random() * Math.PI * 2;
        const spd = (1.6 + Math.random() * 4.0) * speedBoost;
        const c = Math.random() > 0.45 ? colorA : colorB;
        sparks.push({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(baseAngle) * spd,
            vy: Math.sin(baseAngle) * spd,
            life: 1,
            decay: 0.018 + Math.random() * 0.024,
            size: 1.4 + Math.random() * 2.5,
            color: c
        });
    }
}

// Nhấn giữ khoảng trống: hành tinh xoáy dần vào, càng gần hố đen càng rơi nhanh. Thả tay thì đứng lại ở quỹ đạo mới.
const PULL_SPEED = 1.25, PULL_EDGE = 1.5;   // số bán kính hố đen mỗi giây (ở quỹ đạo 1), và quỹ đạo thấp nhất trước khi rơi hẳn
function pullPlanet(p, dt) {
    if (surge < 0.2) return;
    if (p.real) { Solar.pull(p, dt); return; }
    const force = (surge - 0.2) / 0.8;
    p.rFactor = Math.max(PULL_EDGE, p.rFactor - PULL_SPEED * force * dt / p.rFactor);
    p.baseSpeed = 0.0132 / Math.pow(p.rFactor, 1.38);
    const close = Math.max(0, 1 - (p.rFactor - PULL_EDGE) / 1.1) * force;
    p.heat += (close * 0.6 - p.heat) * 0.06;
    p.stretch += (1 + close * 0.7 - p.stretch) * 0.12;
    if (Math.random() < 0.10 + close * 0.35) spawnSparks(p.sx, p.sy, 1, true, 0.7 + close * 0.5, p.debrisA, p.debrisB);
    // Chỉ rơi khi đang ở phía trước hố đen, nếu không hành tinh sẽ nhảy từ sau ra trước
    if (p.rFactor <= PULL_EDGE + 0.02 && p.depthZ < 0) startConsumption(p);
}

function startConsumption(p) {
    if (p.state === 'consuming' || p.state === 'consumed') return;
    p.state = 'consuming';
    p.consumeSpeed = 0.075;
    if (draggedPlanet === p) draggedPlanet = null;
    spawnSparks(p.sx, p.sy, 22, true, 1.4, p.debrisA, p.debrisB);
}

function findHitPlanet(px, py) {
    let best = null;
    let bestDist = Infinity;
    if (Nova.active) return null;
    const pointerDistFromBH = Math.hypot(px - currentCx, py - currentCy);
    for (let i = 0; i < planets.length; i++) {
        const p = planets[i];
        if (p.state !== 'orbiting') continue;
        // Do not grab the occluded part of a planet tucked behind the Event Horizon shadow
        if (p.depthZ > 0 && pointerDistFromBH < currentR * 1.02) continue;
        const hitR = p.radius * p.scale + (p.hasRings ? 18 : 14);
        const d = Math.hypot(px - p.sx, py - p.sy);
        if (d <= hitR && d < bestDist) {
            best = p;
            bestDist = d;
        }
    }
    return best;
}

// ======================================================================
// 5. POINTER & TOUCH INTERACTION LISTENERS
// ======================================================================
function handlePointerMove(clientX, clientY) {
    if (Ship.on) { fxCanvas.style.cursor = Run.active ? 'none' : 'crosshair'; Ship.point(clientX, clientY); return; }
    if (Globe.on) { Globe.drag(clientX, clientY); return; }
    pointer.vx = clientX - pointer.x;
    pointer.vy = clientY - pointer.y;
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = clientX;
    pointer.y = clientY;

    mouse.targetX = (clientX / Math.max(1, width)) * 2 - 1;
    mouse.targetY = (clientY / Math.max(1, height)) * 2 - 1;

    if (draggedPlanet || Comet.held) {
        fxCanvas.style.cursor = 'grabbing';
        return;
    }
    const ship = Ship.near(clientX, clientY), comet = !ship && Comet.near(clientX, clientY);
    hoveredPlanet = ship || comet ? null : findHitPlanet(clientX, clientY);
    fxCanvas.style.cursor = ship ? 'pointer' : comet || hoveredPlanet ? 'grab' : 'default';
}

function handlePointerDown(clientX, clientY) {
    if (Dive.active) { Dive.skip(); return; }
    if (Twin.busy) return;
    if (Ship.on) { Ship.press(clientX, clientY); return; }
    if (Solar.moving) return;      // đang chuyển cảnh
    if (Globe.on) { Globe.press(clientX, clientY); return; }
    if (Ship.board(clientX, clientY)) return;
    pointer.x = pointer.prevX = clientX;
    pointer.y = pointer.prevY = clientY;
    pointer.vx = pointer.vy = 0;

    if (Comet.grab(clientX, clientY)) {
        hoveredPlanet = null;
        fxCanvas.style.cursor = 'grabbing';
        return;
    }
    const hit = findHitPlanet(clientX, clientY);
    if (hit) {
        draggedPlanet = hit;
        hoveredPlanet = hit;
        hit.state = 'dragging';
        pointer.down = [clientX, clientY, performance.now()];
        fxCanvas.style.cursor = 'grabbing';
        mouse.down = false;
    } else {
        mouse.down = true;
        if (Solar.on) hoveredPlanet = null;     // chạm ra ngoài thì đóng thẻ thông tin
    }
}

function handlePointerUp() {
    if (Ship.on) { Ship.lift(); return; }
    if (Globe.on) { Globe.lift(); return; }
    if (Comet.held) {
        Comet.release();
        fxCanvas.style.cursor = 'default';
    }
    if (draggedPlanet) {
        const p = draggedPlanet;
        draggedPlanet = null;
        fxCanvas.style.cursor = 'default';

        const dx = p.sx - currentCx;
        const dy = p.sy - currentCy;
        const dist = Math.hypot(dx, dy);

        // Check if dropped inside Event Horizon capture zone OR flung inward toward Gargantua
        const toCenterX = -dx / Math.max(1, dist);
        const toCenterY = -dy / Math.max(1, dist);
        const inwardSpeed = pointer.vx * toCenterX + pointer.vy * toCenterY;

        const [downX, downY, downAt] = pointer.down;
        if (p.real && Math.hypot(pointer.x - downX, pointer.y - downY) < 8 && performance.now() - downAt < 500) {
            Solar.drop(p);
            Globe.open(p);      // bấm chứ không kéo thì phóng to hành tinh đó
        } else if (dist < currentR * 1.62 || (dist < currentR * 2.55 && inwardSpeed > 7.5)) {
            startConsumption(p);
        } else if (p.real) {
            Solar.drop(p);
        } else {
            // Re-inject cleanly into a new 3D orbit matching the release point
            const roll = currentTilt + mouse.x * 0.04;
            const cosR = Math.cos(-roll);
            const sinR = Math.sin(-roll);
            const rx = dx * cosR - dy * sinR;
            const ry = dx * sinR + dy * cosR;

            const orbX = rx;
            const orbZ = -ry / Math.max(0.18, currentPlanetPitch);
            const newRadius = Math.hypot(orbX, orbZ);

            p.state = 'orbiting';
            p.heat = 0;
            p.stretch = 1;
            p.rFactor = Math.max(1.88, Math.min(4.65, newRadius / currentR));
            p.angle = Math.atan2(orbZ, orbX);
            p.baseSpeed = 0.0132 / Math.pow(p.rFactor, 1.38);
        }
    }
    mouse.down = false;
}

fxCanvas.addEventListener('mousemove', (e) => handlePointerMove(e.clientX, e.clientY));
fxCanvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    handlePointerDown(e.clientX, e.clientY);
});
window.addEventListener('mouseup', handlePointerUp);
fxCanvas.addEventListener('wheel', (e) => {
    if (!Globe.on) return;
    e.preventDefault();
    const step = e.deltaY * (e.deltaMode === 1 ? 30 : 1);
    Globe.scale(Math.exp(-Math.max(-160, Math.min(160, step)) * 0.0026), e.clientX, e.clientY);
}, { passive: false });
window.addEventListener('blur', handlePointerUp);

fxCanvas.addEventListener('touchstart', (e) => {
    if (Globe.on && e.touches.length > 1) { Globe.pinch(e.touches[0], e.touches[1]); return; }
    if (e.touches.length > 0) {
        const t = e.touches[0];
        handlePointerDown(t.clientX, t.clientY);
    }
}, { passive: true });

fxCanvas.addEventListener('touchmove', (e) => {
    if (Globe.on && e.touches.length > 1) { Globe.pinch(e.touches[0], e.touches[1]); return; }
    if (e.touches.length > 0) {
        const t = e.touches[0];
        handlePointerMove(t.clientX, t.clientY);
    }
}, { passive: true });

window.addEventListener('touchend', handlePointerUp);
window.addEventListener('touchcancel', handlePointerUp);
window.addEventListener('resize', resizeCanvases);

// ======================================================================
// 6. PLANET RENDERER (SPHERICAL TEXTURE + GARGANUTA LIGHTING + CASSINI RINGS)
// ======================================================================
function drawPlanet(p, cx, cy, pal, roll, bhRadius) {
    const rad = p.radius * p.scale;
    const angleToBH = Math.atan2(cy - p.sy, cx - p.sx);

    // Smooth subtle depth cue (-1 closest in front -> +1 farthest behind) with zero pop
    const maxOrb = bhRadius * Math.max(1.5, p.rFactor);
    const depthNorm = p.state === 'orbiting'
        ? Math.max(-1, Math.min(1, p.depthZ / maxOrb))
        : -1;
    let depthAlpha = 0.95 - depthNorm * 0.05;

    const ringTilt = roll - 0.42; // Natural ~ -24 deg Cassini inclination
    const ringSquash = 0.33;
    const ringOpacity = p.state === 'consuming' ? Math.max(0, 1 - p.heat * 1.15) : 1;

    if (p.hasRings && ringOpacity > 0.04) {
        prepareSaturnRingBuffers(angleToBH, ringTilt, pal, p.heat, p.ringAngle);
    }

    fxCtx.save();
    fxCtx.translate(p.sx, p.sy);

    // Spaghettification radial stretch toward Gargantua
    const stretch = p.stretch * (p.shape || 1);
    if (stretch > 1.02) {
        fxCtx.rotate(angleToBH);
        fxCtx.scale(stretch, 1 / Math.sqrt(stretch));
        fxCtx.rotate(-angleToBH);
    }

    fxCtx.globalCompositeOperation = 'source-over';
    depthAlpha *= Twin.dim;
    fxCtx.globalAlpha = depthAlpha;

    // 1. Back half of Saturn's 3D Cassini rings (behind Saturn's body)
    if (p.hasRings && ringOpacity > 0.04) {
        const ringDrawR = rad * 2.45;
        fxCtx.save();
        fxCtx.globalAlpha = depthAlpha * ringOpacity;
        fxCtx.rotate(ringTilt);
        fxCtx.scale(1, ringSquash);
        fxCtx.drawImage(saturnRingBackBuffer, -ringDrawR, -ringDrawR, ringDrawR * 2, ringDrawR * 2);
        fxCtx.restore();
    }

    // 2. Clipped Planet Sphere with Seamless Spinning Texture
    fxCtx.save();
    fxCtx.beginPath();
    Exo.outline(fxCtx, p, rad, angleToBH);
    fxCtx.clip();

    const tex = planetTextures[p.type];
    if (tex) {
        // Tilt planet axial angle slightly with system roll
        fxCtx.save();
        fxCtx.rotate(roll * 0.65 - (p.tilt || 0) * Math.PI / 180);
        const drawW = rad * 4;
        const drawH = rad * 2;
        const shiftX = -((p.spinOffset / 256) * drawW);
        fxCtx.drawImage(tex, shiftX - rad, -rad, drawW, drawH);
        fxCtx.drawImage(tex, shiftX + drawW - rad - 0.5, -rad, drawW, drawH);     // chồng nhau nửa điểm ảnh cho khỏi hở đường nối
        fxCtx.restore();
    }

    // Subtle shadow cast by Saturn's front ring onto its cloud tops
    if (p.hasRings && ringOpacity > 0.1) {
        fxCtx.save();
        fxCtx.rotate(ringTilt);
        fxCtx.fillStyle = `rgba(4, 6, 14, ${0.28 * ringOpacity})`;
        fxCtx.beginPath();
        fxCtx.ellipse(0, rad * 0.24, rad * 1.15, rad * 0.12, 0, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
    }

    // 3. Directional Spherical Lighting from Gargantua + Night-Side Terminator Shadow
    const lightX = Math.cos(angleToBH) * rad * 0.58;
    const lightY = Math.sin(angleToBH) * rad * 0.58;
    const shadeGrad = fxCtx.createRadialGradient(lightX, lightY, rad * 0.12, 0, 0, rad * 1.18);
    shadeGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.18)');
    shadeGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.04)');
    shadeGrad.addColorStop(0.82, 'rgba(3, 5, 14, 0.72)');
    shadeGrad.addColorStop(1.0, 'rgba(1, 2, 8, 0.94)');
    fxCtx.fillStyle = shadeGrad;
    fxCtx.fillRect(-rad, -rad, rad * 2, rad * 2);

    // 4. Gargantua Plasma Rim Reflection & Tidal Heating Glow
    const rimGrad = fxCtx.createRadialGradient(
        Math.cos(angleToBH) * rad * 0.85,
        Math.sin(angleToBH) * rad * 0.85,
        rad * 0.05,
        Math.cos(angleToBH) * rad * 0.65,
        Math.sin(angleToBH) * rad * 0.65,
        rad * 0.95
    );
    rimGrad.addColorStop(0, `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, ${0.38 + p.heat * 0.55})`);
    rimGrad.addColorStop(0.5, `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, ${0.14 + p.heat * 0.35})`);
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    fxCtx.fillStyle = rimGrad;
    fxCtx.fillRect(-rad, -rad, rad * 2, rad * 2);

    fxCtx.restore(); // End sphere clip

    // 5. Delicate Atmospheric Fresnel Halo
    fxCtx.save();
    fxCtx.globalCompositeOperation = 'lighter';
    const atmoGrad = fxCtx.createRadialGradient(0, 0, rad * 0.82, 0, 0, rad * 1.24);
    atmoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    atmoGrad.addColorStop(0.65, `rgba(${p.atmoColor[0]}, ${p.atmoColor[1]}, ${p.atmoColor[2]}, ${0.22 + p.heat * 0.35})`);
    atmoGrad.addColorStop(1, 'rgba(0,0,0,0)');
    fxCtx.fillStyle = atmoGrad;
    fxCtx.beginPath();
    fxCtx.arc(0, 0, rad * 1.24, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();

    // 6. Front half of Saturn's 3D Cassini rings (passing cleanly in front of Saturn)
    if (p.hasRings && ringOpacity > 0.04) {
        const ringDrawR = rad * 2.45;
        fxCtx.save();
        fxCtx.globalAlpha = depthAlpha * ringOpacity;
        fxCtx.rotate(ringTilt);
        fxCtx.scale(1, ringSquash);
        fxCtx.drawImage(saturnRingFrontBuffer, -ringDrawR, -ringDrawR, ringDrawR * 2, ringDrawR * 2);
        fxCtx.restore();
    }

    // 7. Sci-Fi Targeting Reticle & Planet Label on Hover
    if (p === hoveredPlanet && !draggedPlanet) {
        fxCtx.globalCompositeOperation = 'lighter';
        fxCtx.globalAlpha = 1.0;
        const retR = rad + (p.hasRings ? 22 : 9) + Math.sin(time * 6) * 1.5;
        fxCtx.strokeStyle = `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, 0.92)`;
        fxCtx.lineWidth = 1.4;
        fxCtx.setLineDash([6, 5]);
        fxCtx.beginPath();
        fxCtx.arc(0, 0, retR, time * 1.4, time * 1.4 + Math.PI * 2);
        fxCtx.stroke();
        fxCtx.setLineDash([]);

        fxCtx.font = '600 10px "JetBrains Mono", monospace';
        fxCtx.textAlign = 'center';
        fxCtx.fillStyle = '#ffffff';
        if (!p.fact && !p.real) fxCtx.fillText(T(...p.name) + (Ship.on ? '' : ' • ' + T('Kéo vào hố đen', 'Drag into the black hole')), 0, -retR - 8);
    }

    fxCtx.restore();
}

// Emergency 2D fallback renderer in case a browser lacks WebGL support
function drawFallbackBlackHole(cx, cy, R, pal, roll) {
    fxCtx.fillStyle = '#020307';
    fxCtx.fillRect(0, 0, width, height);

    fxCtx.save();
    fxCtx.translate(cx, cy);
    fxCtx.rotate(roll);

    // Outer glow
    const glow = fxCtx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 2.8);
    glow.addColorStop(0, `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, 0.9)`);
    glow.addColorStop(0.25, `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, 0.45)`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    fxCtx.fillStyle = glow;
    fxCtx.beginPath();
    fxCtx.arc(0, 0, R * 2.8, 0, Math.PI * 2);
    fxCtx.fill();

    // Event horizon shadow
    fxCtx.fillStyle = '#000000';
    fxCtx.beginPath();
    fxCtx.arc(0, 0, R, 0, Math.PI * 2);
    fxCtx.fill();

    // Front equatorial plasma ring
    fxCtx.strokeStyle = `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, 0.85)`;
    fxCtx.lineWidth = R * 0.14;
    fxCtx.beginPath();
    fxCtx.ellipse(0, 0, R * 2.6, R * 0.42, 0, 0, Math.PI);
    fxCtx.stroke();
    fxCtx.restore();
}

// ======================================================================
// 7. MAIN 60FPS ANIMATION LOOP
// ======================================================================
// Vật lý viết theo nhịp 60 lần/giây, nên khóa ở nhịp đó để màn hình 144Hz không chạy nhanh hơn.
const FRAME_MS = 1000 / 60;
const touchScreen = window.matchMedia('(pointer: coarse)');
const reduceShake = window.matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame = 0, owed = 0;
let pullSound = 0;      // giây còn lại tới lần phát tiếng hút kế tiếp

function animate(now = 0) {
    requestAnimationFrame(animate);
    const elapsed = now - lastFrame;
    if (elapsed < FRAME_MS - 1) return;
    lastFrame = elapsed > 250 ? now : lastFrame + Math.max(FRAME_MS, Math.floor((elapsed + 1) / FRAME_MS) * FRAME_MS);

    const dt = Math.min(elapsed, 100) / 1000;
    if (Run.active) {
        // Điện thoại vừa nhận diện bàn tay vừa chạy trò chơi thì vẽ 30 hình mỗi giây cho đỡ nóng
        owed += dt;
        if (Hand.lean && owed < 0.03) return;
        Run.frame(fxCtx, Math.min(owed, 0.1));
        owed = 0;
        return;
    }     // đang chơi trong hố đen thì cảnh ngoài đứng yên
    if (Dive.frame(dt)) return;
    time += 0.016;
    const saying = Nova.hint() + Comet.hint();
    Nova.step(dt);
    Solar.step(dt);
    Globe.step(dt);
    Comet.step(dt);
    Ship.step(dt);
    Dive.step(dt);
    Twin.step(dt);
    if (Nova.hint() + Comet.hint() !== saying) updatePlanetHUD(false);
    const charge = Nova.state() || Solar.shape() || Dive.shape() || Twin.shape();
    Beat.step(dt, !!charge);

    // Smooth transitions for camera parallax, tilt, theme, surge & flare
    mouse.x += (mouse.targetX - mouse.x) * 0.055;
    mouse.y += (mouse.targetY - mouse.y) * 0.055;
    currentTilt += (targetTilt - currentTilt) * 0.08;
    currentTheme += (currentThemeTarget - currentTheme) * 0.07;

    const surgeTarget = (mouse.down && !draggedPlanet && !Nova.active && !Twin.busy) ? 1.0 : 0.0;
    surge += (surgeTarget - surge) * 0.08;
    flare *= 0.94;
    if (surgeTarget && (pullSound -= dt) <= 0) { pullSound = 1.1; Sfx.play('pull', { level: 0.4 + surge * 0.6 }); }
    if (!surgeTarget) pullSound = 0.15;

    // Synchronized Black Hole Geometry (1:1 shared between WebGL & 2D Canvas)
    const minDim = Math.min(width, height);
    const shake = charge ? charge.shake : reduceShake.matches ? 0 : surge * surge * 1.6;
    const cx = width * 0.5 - mouse.x * 20.0 + (Math.random() - 0.5) * shake;
    const cy = height * 0.45 - mouse.y * 14.0 + (Math.random() - 0.5) * shake;
    const orbitR = Math.max(54.0, minDim * 0.145) * (1.0 - surge * 0.03);   // cỡ bình thường, quỹ đạo tính theo cỡ này
    const real = Solar.view;     // 0 = cảnh hố đen, 1 = Hệ Mặt Trời thật: nhìn từ cao hơn, không phối cảnh để kích thước đúng tỉ lệ
    const R = orbitR * (charge ? charge.scale : 1) * (1 + (Solar.SUN - 1) * real) * (1 + Beat.bass * (reduceShake.matches ? 0 : 0.045));     // có nhạc thì đập nhẹ theo tiếng trầm
    const pitch = Math.max(0.13, Math.min(0.28, 0.185 + mouse.y * 0.055));
    const flat = Math.max(0.22, Math.min(0.38, pitch * 1.44));
    const planetPitch = flat + (Solar.pitch + mouse.y * 0.05 - flat) * real;
    const roll = (currentTilt + mouse.x * 0.04) * (1 - real);

    currentCx = cx;
    currentCy = cy;
    currentR = R;
    currentPitch = pitch;
    currentPlanetPitch = planetPitch;

    const pal = Solar.on ? Solar.light() : getThemeColors();

    // ------------------------------------------------------------------
    // LAYER 1: RENDER WEBGL GARGANTUA SHADER
    // ------------------------------------------------------------------
    // Hố đen là phần nặng nhất. Trên điện thoại nó vẽ lại cách khung, các hành tinh vẫn đủ 60 hình mỗi giây
    const rest = !touchScreen.matches ? 1 : Hand.lean ? (charge ? 2 : 3) : (charge && !Twin.active) || (Globe.k && !Globe.full) || Globe.moving ? 1 : 2;
    if (webglReady && gl && ++holeAge < rest) {
        fxCtx.clearRect(0, 0, width, height);
    } else if (webglReady && gl) {
        holeAge = 0;
        gl.useProgram(glProgram);
        gl.uniform2f(uniforms.uResolution, glCanvas.width, glCanvas.height);
        const [glX, glY] = Globe.drift(cx, cy), [leanX, leanY] = Twin.lean();
        gl.uniform2f(uniforms.uCenter, (glX + leanX) * glDpr, glCanvas.height - (glY + leanY) * glDpr);
        gl.uniform1f(uniforms.uRadius, R * glDpr);
        gl.uniform1f(uniforms.uTime, time);
        gl.uniform1f(uniforms.uTilt, currentTilt);
        gl.uniform2f(uniforms.uMouse, mouse.x, mouse.y);
        gl.uniform1f(uniforms.uSurge, charge ? charge.surge : surge);
        gl.uniform1f(uniforms.uFlare, charge ? Math.max(flare, charge.flare) : flare);
        gl.uniform1f(uniforms.uTheme, currentTheme);
        gl.uniform3f(uniforms.uWave, ...Nova.wave());
        Twin.shade(uniforms);
        gl.uniform3f(uniforms.uSun, Solar.on ? 1 - 0.4 * Globe.k : 0, charge ? charge.sun : 1, planetPitch);
        const birth = charge ? charge.birth : [1, 0, 1, 0];
        gl.uniform4f(uniforms.uBirth, birth[0], birth[1], birth[2] * orbitR * glDpr, birth[3]);
        Beat.shade(gl, glProgram);
        const open = Globe.sky;     // ở sát mặt đất thì chỉ vẽ nền ở phần trời còn thấy
        if (open < height) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, glCanvas.height - Math.ceil(open * glDpr), glCanvas.width, Math.ceil(open * glDpr)); }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disable(gl.SCISSOR_TEST);
        Globe.paint();
        Dive.draw();

        fxCtx.clearRect(0, 0, width, height);
    } else {
        fxCtx.clearRect(0, 0, width, height);
        if (Solar.on) Solar.drawSun(fxCtx, cx, cy, R);
        else drawFallbackBlackHole(cx, cy, R, pal, roll);
    }

    // ------------------------------------------------------------------
    // LAYER 2: RENDER 2D INTERACTIVE SOLAR SYSTEM PLANETS, ORBITS & FX
    // ------------------------------------------------------------------
    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);
    const fov = 720;

    // Advance Keplerian ice clumps inside Saturn's rings
    const clumpBoost = 1 + surge * 2.2;
    for (let i = 0; i < saturnIceClumps.length; i++) {
        saturnIceClumps[i].angle = (saturnIceClumps[i].angle + saturnIceClumps[i].speed * clumpBoost) % (Math.PI * 2);
    }

    // Bụi sáng bị hút vào khi đang nhấn giữ
    if (surgeTarget && surge > 0.2) {
        const a = Math.random() * Math.PI * 2, d = R * (2 + Math.random() * 2.6);
        spawnSparks(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 1, true, 1.1 + surge, pal.core, pal.mid);
    }

    // Update physics for all planets
    for (let i = 0; i < planets.length; i++) {
        const p = planets[i];
        if (p.state === 'consumed') continue;

        // Continuous axial rotation
        p.spinOffset = (p.spinOffset + p.spinSpeed * (1 + surge * 1.6 + p.heat * 2.5) + 256) % 256;

        if (p.hasRings) {
            p.ringAngle = (p.ringAngle + 0.016 * (1 + surge * 2.2 + p.heat * 2.8)) % (Math.PI * 2);
        }

        if (p.state === 'orbiting') {
            Nova.cool(p, dt);
            p.angle += p.baseSpeed * (1 + surge * 2.2);
            const rOrb = orbitR * p.rFactor * Twin.spread * (1 - surge * 0.05);
            const x0 = Math.cos(p.angle) * rOrb;
            const z0 = Math.sin(p.angle) * rOrb;
            const y0 = p.ySpread * orbitR;

            // Full 3D elliptical orbit synchronized with Gargantua's roll & inclination
            const y1 = y0 - z0 * planetPitch;
            const z1 = z0;
            const x2 = x0 * cosR - y1 * sinR;
            const y2 = x0 * sinR + y1 * cosR;
            const sc = fov / (fov + z1 / Twin.spread * (1 - real));

            p.sx = cx + x2 * sc;
            p.sy = cy + y2 * sc;
            p.depthZ = z1;
            p.scale = sc;
            if (p.real) Solar.home(p, dt);
            else p.scale *= 1 + Beat.planet(i, planets.length) * 0.3;      // phồng lên theo dải tần của mình
            Solar.gather(p, i, cx, cy, planetPitch);
            p.heat += (Math.max(p.molten, p.real ? 0 : Beat.planet(i, planets.length) * 0.5) - p.heat) * 0.1;
            p.stretch += (1 - p.stretch) * 0.1;
            if (surgeTarget) pullPlanet(p, dt);
        } else if (p.state === 'dragging') {
            const dist = Math.hypot(pointer.x - cx, pointer.y - cy);
            const prox = Math.max(0, Math.min(1, 1 - (dist - R * 1.05) / (R * 1.75)));
            const shake = prox * prox * 5.2;

            p.sx += (pointer.x - p.sx) * 0.34 + (Math.random() - 0.5) * shake;
            p.sy += (pointer.y - p.sy) * 0.34 + (Math.random() - 0.5) * shake;
            p.depthZ = -260;
            p.scale += (1.16 - p.scale) * 0.14;
            p.heat += (prox - p.heat) * 0.16;
            p.stretch += ((1 + prox * 0.65) - p.stretch) * 0.16;

            if (prox > 0.25 && Math.random() < prox * 0.72) {
                spawnSparks(p.sx, p.sy, 2, true, 0.95 + prox, p.debrisA, p.debrisB);
            }

            // Auto-capture if dragged directly inside Event Horizon rim
            if (dist < R * 1.08 && !(p.real && Math.hypot(pointer.x - pointer.down[0], pointer.y - pointer.down[1]) < 8)) {
                startConsumption(p);
            }
        } else if (p.state === 'consuming') {
            const dx = cx - p.sx;
            const dy = cy - p.sy;
            const dist = Math.hypot(dx, dy);

            p.consumeSpeed = Math.min(0.28, p.consumeSpeed + 0.011);
            // Spiral inward toward singularity
            const swirlAngle = Math.atan2(dy, dx) + 0.36;
            const step = Math.max(4.2, dist * p.consumeSpeed);

            p.sx += Math.cos(swirlAngle) * step;
            p.sy += Math.sin(swirlAngle) * step;
            p.depthZ = -260;
            p.heat = Math.min(1, p.heat + 0.09);
            p.stretch = Math.min(3.8, p.stretch + 0.16);
            p.scale = Math.max(0.06, p.scale * 0.935);

            if (Math.random() < 0.85) {
                spawnSparks(p.sx, p.sy, 3, true, 1.35, p.debrisA, p.debrisB);
            }

            if (dist < R * 0.42 || p.scale <= 0.12) {
                p.state = 'consumed';
                remainingPlanets = Math.max(0, remainingPlanets - 1);
                updatePlanetHUD(true);
                flare = 1.0;
                Sfx.play('swallow', { x: (p.sx / width) * 2 - 1 });
                if (remainingPlanets === 0 && !Nova.active) {
                    mouse.down = false;     // còn giữ chuột thì hệ mới cũng không bị hút ngay
                    Nova.start();
                }

                shockwaves.push({
                    x: cx,
                    y: cy,
                    r: R * 1.02,
                    maxR: R * 3.1,
                    alpha: 0.95,
                    color: p.debrisA
                });
                spawnSparks(cx, cy, 42, false, 1.85, p.debrisA, p.debrisB);
            }
        }
    }

    // Capture zone warning ring when dragging a planet close to Gargantua
    if (draggedPlanet) {
        const d = Math.hypot(draggedPlanet.sx - cx, draggedPlanet.sy - cy);
        if (d < R * 2.6) {
            const warnAlpha = Math.max(0, Math.min(0.75, 1 - (d - R * 1.05) / (R * 1.6)));
            fxCtx.save();
            fxCtx.strokeStyle = `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, ${warnAlpha})`;
            fxCtx.lineWidth = 1.5;
            fxCtx.setLineDash([8, 6]);
            fxCtx.beginPath();
            fxCtx.arc(cx, cy, R * 1.55, time * 1.8, time * 1.8 + Math.PI * 2);
            fxCtx.stroke();
            fxCtx.setLineDash([]);
            fxCtx.restore();
        }
    }

    // Helper to draw subtle 3D projected elliptical orbital guides
    function drawOrbitTracks(isBackHalf) {
        if (Globe.full) return;
        fxCtx.save();
        if (charge) fxCtx.globalAlpha = charge.tracks;
        if (isBackHalf) {
            // Clip rear orbital tracks cleanly behind the circular Event Horizon silhouette
            fxCtx.beginPath();
            fxCtx.rect(0, 0, width, height);
            fxCtx.arc(cx, cy, R * 1.012, 0, Math.PI * 2, true);
            fxCtx.clip('evenodd');
        }

        const startAng = isBackHalf ? 0 : Math.PI;
        const endAng = isBackHalf ? Math.PI : Math.PI * 2;
        const steps = Beat.power ? 84 : 44;

        for (let i = 0; i < planets.length; i++) {
            const p = planets[i];
            if (p.state !== 'orbiting') continue;

            const isHighlighted = (p === hoveredPlanet);
            const reach = orbitR * (1 - surge * 0.05);
            const y0 = p.ySpread * orbitR;

            fxCtx.beginPath();
            for (let s = 0; s <= steps; s++) {
                const a = startAng + ((endAng - startAng) * s) / steps;
                const rOrb = reach * (p.real ? Solar.orbit(p, a) : p.rFactor) * (1 + Beat.string(i, planets.length, a, p.angle) * (p.real ? 0.012 : 0.03));
                const x0 = Math.cos(a) * rOrb;
                const z0 = Math.sin(a) * rOrb;
                const y1 = y0 - z0 * planetPitch;
                const x2 = x0 * cosR - y1 * sinR;
                const y2 = x0 * sinR + y1 * cosR;
                const sc = fov / (fov + z0 * (1 - real));
                const px = cx + x2 * sc;
                const py = cy + y2 * sc;
                if (s === 0) fxCtx.moveTo(px, py);
                else fxCtx.lineTo(px, py);
            }

            if (isHighlighted) {
                fxCtx.strokeStyle = `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, ${isBackHalf ? 0.18 : 0.34})`;
                fxCtx.lineWidth = 1.25;
            } else if (p.real) {
                fxCtx.strokeStyle = 'rgba(190, 210, 240, 0.17)';
                fxCtx.lineWidth = 0.85;
            } else {
                fxCtx.strokeStyle = isBackHalf
                    ? 'rgba(255, 255, 255, 0.032)'
                    : 'rgba(255, 255, 255, 0.068)';
                fxCtx.lineWidth = 0.85;
            }
            const ring = Beat.planet(i, planets.length);      // dây đang rung thì sáng lên
            if (ring > 0.03) fxCtx.strokeStyle = `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, ${((isBackHalf ? 0.06 : 0.12) + ring * (isBackHalf ? 0.22 : 0.4)).toFixed(3)})`;
            fxCtx.stroke();
        }
        fxCtx.restore();
    }

    const plate = !real && !charge && { cx, cy, R, pitch, cosR, sinR: -sinR, pal };      // mặt đĩa cho hạt bụi nảy, đĩa nghiêng ngược chiều quỹ đạo

    // 1. Subtle Rear Orbital Arcs (eclipsed cleanly behind Gargantua)
    drawOrbitTracks(true);
    if (plate) Beat.drawDust(fxCtx, true, plate);

    // Depth-sort planets back-to-front for clean 3D layering
    const sortedPlanets = planets
        .filter(p => p.state !== 'consumed' && !p.formAt && !Globe.full && Twin.dim > 0.01)
        .sort((a, b) => b.depthZ - a.depthZ);

    Nova.drawUnder(fxCtx, cx, cy);
    Nova.drawRubble(fxCtx, cx, cy, R, true);

    // 2. Render Back-Side Planets (depthZ > 0) with Geometric Event Horizon Clipping
    for (let i = 0; i < sortedPlanets.length; i++) {
        const p = sortedPlanets[i];
        if (!(p.state === 'orbiting' && p.depthZ > 0)) continue;

        const distToCenter = Math.hypot(p.sx - cx, p.sy - cy);
        const maxExtent = p.radius * p.scale * (p.hasRings ? 2.55 : 1.45);
        if (distToCenter + maxExtent < R * 1.005) continue;

        fxCtx.save();
        fxCtx.beginPath();
        fxCtx.rect(0, 0, width, height);
        fxCtx.arc(cx, cy, R * 1.012, 0, Math.PI * 2, true);
        fxCtx.clip('evenodd');

        drawPlanet(p, cx, cy, pal, roll, R);
        fxCtx.globalAlpha = Twin.dim;
        Comet.drawRare(fxCtx, p);
        Exo.draw(fxCtx, p, cx, cy);
        Nova.drawMolten(fxCtx, p);
        fxCtx.globalAlpha = 1;
        fxCtx.restore();

        // Subtle Photon-Ring light wrap along the eclipsed edge
        if (!p.real && !Twin.active && distToCenter - maxExtent < R * 1.06) {
            const edgeAng = Math.atan2(p.sy - cy, p.sx - cx);
            const span = Math.min(0.55, (maxExtent * 0.95) / Math.max(1, R));
            fxCtx.save();
            fxCtx.globalCompositeOperation = 'lighter';
            fxCtx.strokeStyle = `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, 0.55)`;
            fxCtx.lineWidth = 2.4;
            fxCtx.beginPath();
            fxCtx.arc(cx, cy, R * 1.018, edgeAng - span, edgeAng + span);
            fxCtx.stroke();
            fxCtx.restore();
        }
    }

    // 3. Subtle Front Orbital Arcs (passing in front of Gargantua)
    drawOrbitTracks(false);
    if (plate) Beat.drawDust(fxCtx, false, plate);

    // 4. Render Front-Side, Dragged & Consuming Planets
    for (let i = 0; i < sortedPlanets.length; i++) {
        const p = sortedPlanets[i];
        if (p.state === 'orbiting' && p.depthZ > 0) continue;
        drawPlanet(p, cx, cy, pal, roll, R);
        fxCtx.globalAlpha = Twin.dim;
        Comet.drawRare(fxCtx, p);
        Exo.draw(fxCtx, p, cx, cy);
        Nova.drawMolten(fxCtx, p);
        fxCtx.globalAlpha = 1;
    }
    Nova.drawRubble(fxCtx, cx, cy, R, false);
    Comet.drawSeeds(fxCtx, cx, cy, R);
    Comet.draw(fxCtx);
    Exo.labels(fxCtx, dt);
    Solar.labels(fxCtx, cx, cy, R, pal, planetPitch);
    const [rippleX, rippleY] = Nova.ripple(Ship.state.x, Ship.state.y);
    fxCtx.save();
    fxCtx.translate(rippleX, rippleY);
    if (!Globe.full) Ship.draw(fxCtx);
    fxCtx.restore();

    // 5. Render Planet-Specific Plasma & Debris Sparks
    fxCtx.save();
    fxCtx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy *= 0.975;
        s.life -= s.decay;
        if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
        }
        fxCtx.fillStyle = `rgba(${s.color[0]}, ${s.color[1]}, ${s.color[2]}, ${s.life})`;
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        fxCtx.fill();
    }

    // 6. Render Consumption Shockwave Rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 0.11;
        sw.alpha *= 0.91;
        if (sw.alpha < 0.02) {
            shockwaves.splice(i, 1);
            continue;
        }
        fxCtx.strokeStyle = `rgba(${sw.color[0]}, ${sw.color[1]}, ${sw.color[2]}, ${sw.alpha})`;
        fxCtx.lineWidth = 3.2 * sw.alpha;
        fxCtx.beginPath();
        fxCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        fxCtx.stroke();
    }
    fxCtx.restore();
    Globe.draw(fxCtx);
    Nova.drawOver(fxCtx, cx, cy);
    Solar.drawSwap(fxCtx, cx, cy);
    Dive.over(fxCtx, dt);
    Twin.draw(fxCtx);
}

// Start cleanly after window load
// ======================================================================
// NÚT BẤM: thẻ có data-act="tênHàm" hoặc data-act="tênHàm:giá trị" thì gọi hàm tương ứng.
// Không dùng onclick="..." trong HTML, vì chính sách bảo mật (CSP) của trang chặn hết mã viết thẳng vào thẻ.
// ======================================================================
// wqkgUGjhuqFtIE5o4buxdCBBbiwgamFyZGFuaS1waGFtLndvcms=
const ACTIONS = {
    openPanel, filterGear, copyEmail, toggleDiskAngle, toggleTheme, toggleZenMode,
    toggleLanguage: () => toggleLanguage(),
    'Sfx.toggle': () => Sfx.toggle(),
    'Dive.start': () => Dive.start(),
    'Twin.start': () => Twin.start(),
    'Solar.toggle': () => Solar.toggle(),
    'Solar.mode': name => Solar.setMode(name),
    'Globe.near': () => Globe.scale(2),
    'Globe.back': () => Globe.back(),
    'Globe.toggleSats': () => Globe.toggleSats(),
    'Globe.toPad': () => Globe.toPad(),
    'Ship.leave': () => Ship.leave(),
    'Hand.toggle': () => Hand.toggle(),
    'Hand.start': () => Hand.start(),
    'Hand.open': () => Hand.open(),
    'Run.again': () => Run.again(),
    'Run.back': () => Run.back(),
    'Links.close': () => Links.close(),
    'Beat.toggle': () => Beat.toggle(),
    'Beat.pick': kind => Beat.pick(kind),
    'Keys.toggle': () => Keys.toggle(),
    'Gear.join': name => Gear.join(name),
    'Menu.toggle': name => Menu.toggle(name),
    'Music.toggle': () => Music.toggle(),
    'Music.swap': () => Music.swap(),
    'Pomodoro.toggle': () => Pomodoro.toggle(),
    'Pomodoro.skip': () => Pomodoro.skip(),
    'Pomodoro.reset': () => Pomodoro.reset()
};
document.querySelectorAll('[data-act]').forEach(el => {
    const [name, value] = el.dataset.act.split(':');
    el.addEventListener('click', name === 'stay' ? e => e.stopPropagation() : () => ACTIONS[name](value, el));
});

// iPhone hay thu hồi bộ nhớ đồ hoạ khi trang nằm nền lâu, quay lại sẽ thấy màn hình đen. Có lại thì tải lại trang.
glCanvas.addEventListener('webglcontextlost', e => e.preventDefault());
glCanvas.addEventListener('webglcontextrestored', () => location.reload());

// Chạy ngay khi có đủ mã, không chờ phông chữ hay ảnh, để hố đen hiện ra sớm nhất
{
    webglReady = initWebGL();
    resizeCanvases();
    initPlanets(location.hash === '#he-mat-troi' ? Solar.show() : undefined);
    // Link cũ của các cảnh khác thì bỏ phần sau dấu #
    if (/^#(battleworld|ho-den)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    applyLanguage();
    refreshDynamicText();
    requestAnimationFrame(animate);
}
