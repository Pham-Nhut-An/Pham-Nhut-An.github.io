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
    Library.paint();
    Pomodoro.paint();
    const warm = document.body.getAttribute('data-theme') === 'gargantua';
    document.getElementById('theme-label').textContent = holeScene ? (warm ? 'Gargantua' : 'Singularity') : (warm ? T('Tông ấm', 'Warm') : T('Tông lạnh', 'Cool'));
    document.getElementById('angle-label').textContent = isDiagonal ? T('Góc: Chéo', 'Tilt: Slanted') : T('Góc: Ngang', 'Tilt: Level');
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
    Music.togglePanel(false);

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
        Battleworld.init(gl, vsSource);
        planetTextures.earth = createPlanetTexture('earth');
        Incursion.init(gl, vsSource, planetTextures.earth);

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
            uTheme: gl.getUniformLocation(glProgram, 'uTheme')
        };

        return true;
    } catch (err) {
        console.error('WebGL initialization failed, using 2D fallback:', err);
        return false;
    }
}

// Cảnh mở trang nặng nhất: máy yếu thì hạ độ phân giải của lớp WebGL cho mượt, xong cảnh thì trả lại
let quality = 1, slowTime = 0, slowFrames = 0, before = 0, lastQuality = 1, settled = false;
function tuneQuality(elapsed) {
    let want = quality;
    if (!Incursion.active) want = 1;
    else if (elapsed < 250 && !settled) {
        slowTime += elapsed;
        if (++slowFrames === 20) {
            const average = slowTime / 20;
            if (before && average > before * 0.88) {
                // Hạ nét mà không nhanh hơn thì chỗ nghẽn không phải ở đây (ví dụ iPhone bật Nguồn điện thấp
                // khoá 30 hình mỗi giây): trả lại độ nét và thôi dò
                want = lastQuality;
                settled = true;
            } else if (average > 21) {
                before = average;
                lastQuality = quality;
                want = Math.max(0.6, quality * 0.8);
            } else before = 0;
            slowTime = slowFrames = 0;
        }
    }
    if (want === quality) return;
    quality = want;
    slowTime = slowFrames = 0;
    resizeCanvases();
}

function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Màn hình nhỏ có ít điểm ảnh nên dựng nét hơn được
    glDpr = Math.min(window.devicePixelRatio || 1, width * height < 500000 ? 2 : 1.5) * quality;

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

function createPlanetTexture(type) {
    const texW = 256;
    const texH = 128;
    const c = document.createElement('canvas');
    c.width = texW;
    c.height = texH;
    const ctx = c.getContext('2d');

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

const TOTAL_PLANETS = PLANET_SPECS.length;
let planets = [];
let sparks = [];
let shockwaves = [];
let remainingPlanets = TOTAL_PLANETS;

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
        textEl.textContent = remainingPlanets > 0
            ? `${remainingPlanets}/${TOTAL_PLANETS}`
            : `0/${TOTAL_PLANETS}`;
    }
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (Incursion.active && Incursion.stage !== 'back') {
        hintEl.textContent = {
            rift: T('Các chiều không gian đang nứt ra…', 'The dimensions are cracking open…'),
            ship: T('F4 và Captain America đi lắp pháo đẩy…', 'The F4 and Cap install the cannons…'),
            push: T('Kế hoạch suôn sẻ, ba Trái Đất tách ra…', 'It works: the Earths move apart…'),
            betray: T('Doom lật mặt, chiếm quyền cả ba khẩu pháo!', 'Doom seizes all three cannons!'),
            strike: T('Các anh hùng kịp phá huỷ hai khẩu…', 'The heroes destroy two of them…'),
            fire: T('Khẩu còn lại bắn huỷ Trái Đất của X-Men!', 'The last one destroys the X-Men’s Earth!'),
            fall: T('Hai Trái Đất còn lại lao vào nhau…', 'The last two Earths rush together…'),
            hold: T('Shang-Chi và Magneto cố giữ hai thế giới…', 'Shang-Chi and Magneto hold them apart…'),
            doom: T('Doom rèn hai thế giới thành một…', 'Doom forges two worlds into one…')
        }[Incursion.stage];
    } else if (Battleworld.rewinding || Incursion.active) {
        hintEl.textContent = T('Đang quay ngược thời gian…', 'Turning back time…');
    } else if (Battleworld.done) {
        hintEl.textContent = Skirmish.hint() || T('BATTLEWORLD • Kéo để xoay hành tinh', 'BATTLEWORLD • Drag to spin the planet');
    } else if (!holeScene) {
        hintEl.textContent = T('Battleworld đang hình thành…', 'Battleworld is forming…');
    } else if (remainingPlanets === 0) {
        hintEl.textContent = T('Hố đen quá tải…', 'The black hole is overloading…');
    } else if (touch) {
        hintEl.textContent = T('Kéo cả 6 hành tinh vào hố đen • Giữ để tăng trọng lực', 'Drag all 6 planets into the black hole • Hold for gravity');
    } else {
        hintEl.textContent = T('Di chuột: Xoay góc nhìn • Giữ khoảng trống: Gravity Surge • Kéo cả 6 hành tinh vào hố đen', 'Move: Look around • Hold empty space: Gravity Surge • Drag all 6 planets into the black hole');
    }
    document.getElementById('rebuild-btn').classList.toggle('hidden', !Battleworld.done);
    document.getElementById('skip-btn').classList.toggle('hidden', !Incursion.active || Incursion.stage === 'back');
    if (animatePulse && pillEl) {
        pillEl.classList.remove('counter-pulse');
        void pillEl.offsetWidth;
        pillEl.classList.add('counter-pulse');
    }
}

const EMERGE_TIME = 1.9; // giây để một hành tinh ra tới quỹ đạo

// Cảnh mở trang: 'incursion' (ba Trái Đất va nhau) hoặc 'hole' (hố đen Gargantua và sáu hành tinh).
// Muốn dùng lại hố đen thì đổi thành 'hole', hoặc mở jardani-pham.work/#ho-den để xem riêng.
const OPENING = 'incursion';
const holeScene = location.hash === '#ho-den' || (OPENING === 'hole' && location.hash !== '#battleworld');

const formBattleworld = () => { Battleworld.start('incursion'); updatePlanetHUD(false); };
function skipOpening() {
    Incursion.stop();
    Battleworld.start('done');
    updatePlanetHUD(false);
}
function replayOpening() {
    if (holeScene) return rebuildSolarSystem();
    Battleworld.rewind(() => {
        history.replaceState(null, '', location.pathname + location.search);
        if (!Incursion.startReversed(formBattleworld)) Battleworld.start('done');
        updatePlanetHUD(false);
    });
    updatePlanetHUD(false);
}

function rebuildSolarSystem() {
    Battleworld.rewind(() => {
        sparks.length = 0;
        shockwaves.length = 0;
        history.replaceState(null, '', location.pathname + location.search);
        initPlanets(true);
    });
    updatePlanetHUD(false);
}

// emerging: các hành tinh lần lượt xoáy ra từ hố đen thay vì có sẵn trên quỹ đạo
function initPlanets(emerging = false) {
    planets = [];
    remainingPlanets = emerging ? 0 : TOTAL_PLANETS;
    updatePlanetHUD(false);

    // Generate all planet textures once
    PLANET_SPECS.forEach(spec => {
        if (!planetTextures[spec.type]) {
            planetTextures[spec.type] = createPlanetTexture(spec.type);
        }
    });
    ensureSaturnRingBuffers();

    const baseOffset = Math.random() * Math.PI * 2;
    for (let i = 0; i < PLANET_SPECS.length; i++) {
        const spec = PLANET_SPECS[i];
        // Spread planets evenly with randomized start positions on every reload
        const angle = baseOffset + (Math.PI * 2 * i) / PLANET_SPECS.length + (Math.random() - 0.5) * 0.55;
        planets.push({
            ...spec,
            angle,
            baseSpeed: 0.0132 / Math.pow(spec.rFactor, 1.38),
            ySpread: (Math.random() - 0.5) * 0.14,
            spinOffset: Math.random() * 256,
            ringAngle: Math.random() * Math.PI * 2,
            born: emerging ? -0.05 - 0.3 * i : EMERGE_TIME,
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
    if (planets.some(p => p.born < EMERGE_TIME)) return null;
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
    pointer.vx = clientX - pointer.x;
    pointer.vy = clientY - pointer.y;
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = clientX;
    pointer.y = clientY;

    mouse.targetX = (clientX / Math.max(1, width)) * 2 - 1;
    mouse.targetY = (clientY / Math.max(1, height)) * 2 - 1;

    if (Battleworld.active) {
        if (mouse.down) Battleworld.drag(pointer.vx, pointer.vy);
        fxCanvas.style.cursor = mouse.down ? 'grabbing' : Duel.active || Eclipse.active ? 'crosshair' : Skirmish.hover(clientX, clientY) ? 'pointer' : 'grab';
        return;
    }
    if (draggedPlanet) {
        fxCanvas.style.cursor = 'grabbing';
        return;
    }
    hoveredPlanet = findHitPlanet(clientX, clientY);
    fxCanvas.style.cursor = hoveredPlanet ? 'grab' : 'default';
}

function handlePointerDown(clientX, clientY) {
    pointer.x = pointer.prevX = clientX;
    pointer.y = pointer.prevY = clientY;
    pointer.vx = pointer.vy = 0;

    if (Battleworld.active && Skirmish.grab(clientX, clientY)) return;     // bấm trúng nhân vật đang đánh nhau
    const hit = findHitPlanet(clientX, clientY);
    if (hit) {
        draggedPlanet = hit;
        hoveredPlanet = hit;
        hit.state = 'dragging';
        fxCanvas.style.cursor = 'grabbing';
        mouse.down = false;
    } else {
        mouse.down = true;
    }
}

function handlePointerUp() {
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

        if (dist < currentR * 1.62 || (dist < currentR * 2.55 && inwardSpeed > 7.5)) {
            startConsumption(p);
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
    if (Battleworld.active) e.preventDefault(); // không bôi đen chữ khi kéo ngang qua tiêu đề
    handlePointerDown(e.clientX, e.clientY);
});
window.addEventListener('mouseup', handlePointerUp);
// Kéo ngang qua tiêu đề, menu hay ra ngoài cửa sổ thì Battleworld vẫn xoay theo
window.addEventListener('mousemove', (e) => {
    if (!Battleworld.active || !mouse.down) return;
    if (!(e.buttons & 1)) handlePointerUp();
    else if (e.target !== fxCanvas) handlePointerMove(e.clientX, e.clientY);
});

fxCanvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
        const t = e.touches[0];
        handlePointerDown(t.clientX, t.clientY);
    }
}, { passive: true });

fxCanvas.addEventListener('touchmove', (e) => {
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
    const depthAlpha = 0.95 - depthNorm * 0.05;

    const ringTilt = roll - 0.42; // Natural ~ -24 deg Cassini inclination
    const ringSquash = 0.33;
    const ringOpacity = p.state === 'consuming' ? Math.max(0, 1 - p.heat * 1.15) : 1;

    if (p.hasRings && ringOpacity > 0.04) {
        prepareSaturnRingBuffers(angleToBH, ringTilt, pal, p.heat, p.ringAngle);
    }

    fxCtx.save();
    fxCtx.translate(p.sx, p.sy);

    // Spaghettification radial stretch toward Gargantua
    if (p.stretch > 1.02) {
        fxCtx.rotate(angleToBH);
        fxCtx.scale(p.stretch, 1 / Math.sqrt(p.stretch));
        fxCtx.rotate(-angleToBH);
    }

    fxCtx.globalCompositeOperation = 'source-over';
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
    fxCtx.arc(0, 0, rad, 0, Math.PI * 2);
    fxCtx.clip();

    const tex = planetTextures[p.type];
    if (tex) {
        // Tilt planet axial angle slightly with system roll
        fxCtx.save();
        fxCtx.rotate(roll * 0.65);
        const drawW = rad * 4;
        const drawH = rad * 2;
        const shiftX = -((p.spinOffset / 256) * drawW);
        fxCtx.drawImage(tex, shiftX - rad, -rad, drawW, drawH);
        fxCtx.drawImage(tex, shiftX + drawW - rad, -rad, drawW, drawH);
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
        fxCtx.fillText(`${T(...p.name)} • ${T('Kéo vào hố đen', 'Drag into the black hole')}`, 0, -retR - 8);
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
const reduceShake = window.matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame = 0;

function animate(now = 0) {
    requestAnimationFrame(animate);
    const elapsed = now - lastFrame;
    if (elapsed < FRAME_MS - 1) return;
    lastFrame = elapsed > 250 ? now : lastFrame + Math.max(FRAME_MS, Math.floor((elapsed + 1) / FRAME_MS) * FRAME_MS);

    time += 0.016;
    Battleworld.step(Math.min(elapsed, 100) / 1000, mouse.down);
    const stage = Incursion.stage;
    Incursion.step(Math.min(elapsed, 100) / 1000, Battleworld.rewinding);
    if (Incursion.active && Incursion.stage !== stage) updatePlanetHUD(false);
    tuneQuality(elapsed);
    const charge = Battleworld.active && !Battleworld.exploded ? Battleworld.chargeState() : null;

    // Smooth transitions for camera parallax, tilt, theme, surge & flare
    mouse.x += (mouse.targetX - mouse.x) * 0.055;
    mouse.y += (mouse.targetY - mouse.y) * 0.055;
    currentTilt += (targetTilt - currentTilt) * 0.08;
    currentTheme += (currentThemeTarget - currentTheme) * 0.07;

    const surgeTarget = (mouse.down && !draggedPlanet && !Battleworld.active) ? 1.0 : 0.0;
    surge += (surgeTarget - surge) * 0.08;
    flare *= 0.94;

    // Synchronized Black Hole Geometry (1:1 shared between WebGL & 2D Canvas)
    const minDim = Math.min(width, height);
    const shake = charge ? charge.shake : reduceShake.matches ? 0 : Incursion.active ? Incursion.shake() : Skirmish.shake();
    const cx = width * 0.5 - mouse.x * 20.0 + (Math.random() - 0.5) * shake;
    const cy = height * 0.45 - mouse.y * 14.0 + (Math.random() - 0.5) * shake;
    const R = Math.max(54.0, minDim * 0.145) * (1.0 - surge * 0.03) * (charge ? charge.scale : 1);
    const pitch = Math.max(0.13, Math.min(0.28, 0.185 + mouse.y * 0.055));
    const planetPitch = Math.max(0.22, Math.min(0.38, pitch * 1.44));
    const roll = currentTilt + mouse.x * 0.04;

    currentCx = cx;
    currentCy = cy;
    currentR = R;
    currentPitch = pitch;
    currentPlanetPitch = planetPitch;

    const pal = getThemeColors();

    // ------------------------------------------------------------------
    // LAYER 1: RENDER WEBGL GARGANTUA SHADER
    // ------------------------------------------------------------------
    if (Incursion.active) {
        const view = { canvas: glCanvas, ctx: fxCtx, width, height, cx, cy, dpr: glDpr, time };
        fxCtx.clearRect(0, 0, width, height);
        Incursion.render(gl, view, Battleworld.radius(width, height));
        Battleworld.overlay(view);
        return;
    }
    if (Battleworld.exploded) {
        fxCtx.clearRect(0, 0, width, height);
        Battleworld.render(webglReady ? gl : null, { canvas: glCanvas, ctx: fxCtx, width, height, cx, cy, dpr: glDpr, time, roll, tilt: currentTilt, theme: currentTheme });
        return;
    }
    if (webglReady && gl) {
        gl.useProgram(glProgram);
        gl.uniform2f(uniforms.uResolution, glCanvas.width, glCanvas.height);
        gl.uniform2f(uniforms.uCenter, cx * glDpr, glCanvas.height - cy * glDpr);
        gl.uniform1f(uniforms.uRadius, R * glDpr);
        gl.uniform1f(uniforms.uTime, time);
        gl.uniform1f(uniforms.uTilt, currentTilt);
        gl.uniform2f(uniforms.uMouse, mouse.x, mouse.y);
        gl.uniform1f(uniforms.uSurge, charge ? charge.surge : surge);
        gl.uniform1f(uniforms.uFlare, charge ? Math.max(flare, charge.flare) : flare);
        gl.uniform1f(uniforms.uTheme, currentTheme);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        fxCtx.clearRect(0, 0, width, height);
    } else {
        fxCtx.clearRect(0, 0, width, height);
        drawFallbackBlackHole(cx, cy, R, pal, roll);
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

    // Update physics for all 6 Solar System planets
    for (let i = 0; i < planets.length; i++) {
        const p = planets[i];
        if (p.state === 'consumed') continue;

        // Continuous axial rotation
        p.spinOffset = (p.spinOffset + p.spinSpeed * (1 + surge * 1.6 + p.heat * 2.5)) % 256;

        if (p.hasRings) {
            p.ringAngle = (p.ringAngle + 0.016 * (1 + surge * 2.2 + p.heat * 2.8)) % (Math.PI * 2);
        }

        if (p.state === 'orbiting') {
            let grow = 1;
            if (p.born < EMERGE_TIME) {
                const before = p.born;
                p.born += 1 / 60;
                if (before < 0 && p.born >= 0) {
                    remainingPlanets++;
                    updatePlanetHUD(true);
                    spawnSparks(cx, cy, 14, false, 1.1, p.debrisA, p.debrisB);
                }
                const q = Math.max(0, Math.min(1, p.born / EMERGE_TIME));
                grow = 1 - Math.pow(1 - q, 3);
                p.angle -= (1 - grow) * 0.075;
            }
            p.angle += p.baseSpeed * (1 + surge * 2.2);
            const rOrb = R * p.rFactor * (1 - surge * 0.05) * grow;
            const x0 = Math.cos(p.angle) * rOrb;
            const z0 = Math.sin(p.angle) * rOrb;
            const y0 = p.ySpread * R;

            // Full 3D elliptical orbit synchronized with Gargantua's roll & inclination
            const y1 = y0 - z0 * planetPitch;
            const z1 = z0;
            const x2 = x0 * cosR - y1 * sinR;
            const y2 = x0 * sinR + y1 * cosR;
            const sc = fov / (fov + z1);

            p.sx = cx + x2 * sc;
            p.sy = cy + y2 * sc;
            p.depthZ = z1;
            p.scale = sc * Math.max(0.001, grow);
            p.heat += ((1 - grow) - p.heat) * 0.1;
            p.stretch += (1 - p.stretch) * 0.1;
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
            if (dist < R * 1.08) {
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
                if (remainingPlanets === 0) Battleworld.start();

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
        fxCtx.save();
        if (isBackHalf) {
            // Clip rear orbital tracks cleanly behind the circular Event Horizon silhouette
            fxCtx.beginPath();
            fxCtx.rect(0, 0, width, height);
            fxCtx.arc(cx, cy, R * 1.012, 0, Math.PI * 2, true);
            fxCtx.clip('evenodd');
        }

        const startAng = isBackHalf ? 0 : Math.PI;
        const endAng = isBackHalf ? Math.PI : Math.PI * 2;
        const steps = 44;

        for (let i = 0; i < planets.length; i++) {
            const p = planets[i];
            if (p.state !== 'orbiting') continue;

            const isHighlighted = (p === hoveredPlanet);
            const rOrb = R * p.rFactor * (1 - surge * 0.05);
            const y0 = p.ySpread * R;

            fxCtx.beginPath();
            for (let s = 0; s <= steps; s++) {
                const a = startAng + ((endAng - startAng) * s) / steps;
                const x0 = Math.cos(a) * rOrb;
                const z0 = Math.sin(a) * rOrb;
                const y1 = y0 - z0 * planetPitch;
                const x2 = x0 * cosR - y1 * sinR;
                const y2 = x0 * sinR + y1 * cosR;
                const sc = fov / (fov + z0);
                const px = cx + x2 * sc;
                const py = cy + y2 * sc;
                if (s === 0) fxCtx.moveTo(px, py);
                else fxCtx.lineTo(px, py);
            }

            if (isHighlighted) {
                fxCtx.strokeStyle = `rgba(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]}, ${isBackHalf ? 0.18 : 0.34})`;
                fxCtx.lineWidth = 1.25;
            } else {
                fxCtx.strokeStyle = isBackHalf
                    ? 'rgba(255, 255, 255, 0.032)'
                    : 'rgba(255, 255, 255, 0.068)';
                fxCtx.lineWidth = 0.85;
            }
            fxCtx.stroke();
        }
        fxCtx.restore();
    }

    // 1. Subtle Rear Orbital Arcs (eclipsed cleanly behind Gargantua)
    drawOrbitTracks(true);

    // Depth-sort planets back-to-front for clean 3D layering
    const sortedPlanets = planets
        .filter(p => p.state !== 'consumed')
        .sort((a, b) => b.depthZ - a.depthZ);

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
        fxCtx.restore();

        // Subtle Photon-Ring light wrap along the eclipsed edge
        if (distToCenter - maxExtent < R * 1.06) {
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

    // 4. Render Front-Side, Dragged & Consuming Planets
    for (let i = 0; i < sortedPlanets.length; i++) {
        const p = sortedPlanets[i];
        if (p.state === 'orbiting' && p.depthZ > 0) continue;
        drawPlanet(p, cx, cy, pal, roll, R);
    }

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
    Battleworld.overlay({ ctx: fxCtx, width, height, cx, cy });
}

// Start cleanly after window load
// ======================================================================
// NÚT BẤM: thẻ có data-act="tênHàm" hoặc data-act="tênHàm:giá trị" thì gọi hàm tương ứng.
// Không dùng onclick="..." trong HTML, vì chính sách bảo mật (CSP) của trang chặn hết mã viết thẳng vào thẻ.
// ======================================================================
// Mật mã ẩn: gõ chữ khi đang ở trang chủ (không gõ trong ô nhập). Tên nhân vật (thor, cap, loki...) gọi nhân vật đó ra đánh,
// doom gọi phép xanh; sao: mưa thiên thạch, sen: kén cứu sinh, trum: Nguyệt Thực.
const SECRETS = {
    sao: () => Sky.shower(12),
    sen: () => Sky.lotusPod(),
    trum: () => Skirmish.summon('boss')
};
let typed = '', typedAt = 0;
function secret(word) {
    if (!Battleworld.done || Duel.active || Eclipse.active || reduceShake.matches) return false;
    if (SECRETS[word]) SECRETS[word](); else if (!Skirmish.summon(word)) return false;
    Sfx.play('ready', { level: 0.6 });
    return true;
}
window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key) || activePanel !== 'home' || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.timeStamp - typedAt > 1500) typed = '';
    typedAt = e.timeStamp;
    typed = (typed + e.key.toLowerCase()).slice(-10);
    const words = [...Object.keys(SECRETS), ...Object.keys(Skirmish.kit.HEROES)].filter(w => typed.endsWith(w));
    if (words.length && secret(words.sort((a, b) => b.length - a.length)[0])) typed = '';
});
// Điện thoại không có bàn phím: chạm nhanh năm lần vào tên thì ra một bất ngờ
let knocks = 0, knockedAt = 0;
function knock() {
    const now = performance.now();
    knocks = now - knockedAt < 700 ? knocks + 1 : 1;
    knockedAt = now;
    if (knocks < 5) return;
    knocks = 0;
    const words = Object.keys(SECRETS);
    secret(words[Math.floor(Math.random() * words.length)]);
}

const ACTIONS = {
    openPanel, filterGear, copyEmail, replayOpening, skipOpening, toggleDiskAngle, toggleTheme, toggleZenMode,
    toggleLanguage: () => toggleLanguage(),
    'Sfx.toggle': () => Sfx.toggle(),
    knock,
    'Links.close': () => Links.close(),
    'Music.next': step => Music.next(step ? +step : 1),
    'Music.toggle': () => Music.toggle(),
    'Music.togglePanel': () => Music.togglePanel(),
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
glCanvas.addEventListener('webglcontextrestored', () => { if (!holeScene) history.replaceState(null, '', '#battleworld'); location.reload(); });

window.onload = function () {
    Duel.listen(fxCanvas);
    webglReady = initWebGL();
    resizeCanvases();
    initPlanets();
    document.body.classList.toggle('scene-hole', holeScene);
    if (holeScene) {
        const again = document.getElementById('rebuild-btn');
        again.textContent = 'Tạo lại Hệ Mặt Trời';
        again.dataset.en = 'Rebuild the Solar System';
    } else {
        planets.forEach(p => { p.state = 'consumed'; });
        remainingPlanets = 0;
        if (location.hash === '#battleworld') formBattleworld();
        else if (reduceShake.matches || !webglReady || !Incursion.start(formBattleworld)) Battleworld.start('done');
    }
    applyLanguage();
    refreshDynamicText();
    requestAnimationFrame(animate);
};
