/* Phóng to một hành tinh trong Hệ Mặt Trời thật (solar.js), cùng các vệ tinh lớn của nó.
   - Quả cầu quay theo góc tự quay thật (POLES), nửa sáng nửa tối theo hướng Mặt Trời thật. Trái Đất dùng ảnh của NASA trong thư mục
     globe/, chỉ tải khi bấm vào Trái Đất.
   - Vệ tinh (MOONS): hướng và kích thước thật, tính từ NASA JPL Horizons; khoảng cách thu gọn cho vừa màn hình.
   Quả cầu vẽ bằng một shader riêng trên cùng khung với Mặt Trời; quỹ đạo, tên và chữ vẽ ở khung 2D.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Globe = (() => {
    const RAD = Math.PI / 180, DAY = 86400000, J2000 = Date.UTC(2000, 0, 1, 12), EPOCH = Date.UTC(2026, 11, 27) - 69184;    // EPOCH: mốc của cột góc trong MOONS
    const TIME = 1.25;                      // giây phóng to
    const VIETNAM = [16, 107.5];

    // Cực bắc (xích kinh, xích vĩ) và góc tự quay lúc J2000, mỗi ngày quay thêm bao nhiêu độ (theo IAU)
    const POLES = {
        mercury: [281.01, 61.41, 329.6, 6.1385108], venus: [272.76, 67.16, 160.2, -1.4813688], earth: [0, 90, 190.4606, 360.9856123], mars: [317.68, 52.89, 176.63, 350.89198226],
        jupiter: [268.06, 64.5, 284.95, 870.536], saturn: [40.59, 83.54, 38.9, 810.7939024], uranus: [257.31, -15.18, 203.81, -501.1600928], neptune: [299.36, 43.46, 253.18, 536.3128492]
    };

    // Tên, bán kính (km), cách hành tinh (km), chu kỳ (ngày), góc lúc EPOCH (độ), trục quỹ đạo, màu.
    // Chu kỳ, góc và trục khớp từ vị trí của NASA JPL Horizons trong 10 năm từ 27/12/2026, lệch nhiều nhất khoảng 4 độ. Mặt Trăng tính riêng ở hàm luna.
    const MOONS = {
        earth: [['MẶT TRĂNG', 1737.4, 384400, 27.321661, 0, [0, 0, 1], [206, 204, 198]]],
        mars: [['PHOBOS', 11.1, 9376, 0.31891, 112.47, [0.4321, -0.0456, 0.9007], [160, 140, 124]], ['DEIMOS', 6.2, 23458, 1.2624411, 37.03, [0.404, -0.0591, 0.9129], [186, 168, 146]]],
        jupiter: [['IO', 1821.5, 421770, 1.7691372, 168.67, [-0.0144, -0.0362, 0.9992], [240, 216, 104]], ['EUROPA', 1560.8, 671111, 3.5511747, 86.45, [-0.0199, -0.0298, 0.9994], [224, 212, 192]],
            ['GANYMEDE', 2631.2, 1070419, 7.1545524, 116.45, [-0.0146, -0.0382, 0.9992], [168, 156, 142]], ['CALLISTO', 2410.3, 1882747, 16.6889758, -42.33, [-0.0134, -0.0313, 0.9994], [120, 108, 98]]],
        saturn: [['MIMAS', 198.2, 185577, 0.94241, -33.58, [0.0893, 0.4862, 0.8693], [206, 204, 200]], ['ENCELADUS', 252.1, 238039, 1.3702173, -81.02, [0.0854, 0.4624, 0.8826], [244, 250, 255]],
            ['TETHYS', 531.1, 294680, 1.8878048, -157.44, [0.069, 0.4713, 0.8793], [222, 220, 216]], ['DIONE', 561.4, 377423, 2.736917, -108.97, [0.0852, 0.4621, 0.8827], [212, 210, 206]],
            ['RHEA', 763.8, 527067, 4.5175018, -43.24, [0.0827, 0.4665, 0.8806], [204, 200, 194]], ['TITAN', 2574.7, 1222368, 15.9451613, 17.48, [0.0881, 0.4565, 0.8854], [236, 176, 84]],
            ['IAPETUS', 734.5, 3562318, 79.350249, 167.47, [0.192, 0.2197, 0.9565], [168, 150, 128]]],
        uranus: [['MIRANDA', 235.8, 129851, 1.4134817, 42.14, [0.2868, 0.9487, -0.1335], [186, 186, 188]], ['ARIEL', 578.9, 190927, 2.5203787, 97.6, [0.2117, 0.9681, -0.1343], [206, 202, 198]],
            ['UMBRIEL', 584.7, 265981, 4.1441785, 29.29, [0.2107, 0.9683, -0.1343], [124, 122, 122]], ['TITANIA', 788.4, 436379, 8.7058728, -23.26, [0.212, 0.9679, -0.1351], [196, 184, 174]],
            ['OBERON', 761.4, 583414, 13.4632433, 25.21, [0.2109, 0.9678, -0.1375], [178, 160, 150]]],
        neptune: [['TRITON', 1353.4, 354759, 5.8768435, 142.47, [-0.5284, 0.5681, -0.631], [228, 208, 204]]]
    };

    const VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';
    const FRAG = `precision highp float;
        uniform vec2 uC; uniform float uR; uniform mat3 uBody; uniform vec3 uLight; uniform vec3 uPole; uniform sampler2D uDay; uniform sampler2D uNight;
        uniform float uCity; uniform float uRing; uniform vec3 uAir; uniform float uAlpha;
        vec3 surface(vec3 n, vec2 p) {
            vec3 b = uBody * n;
            vec2 at = vec2(atan(b.y, b.x) / 6.2831853 + 0.5, 0.5 - asin(clamp(b.z, -1.0, 1.0)) / 3.1415927);
            vec3 base = pow(texture2D(uDay, at).rgb, vec3(1.6));
            if (uCity <= 0.0) base *= 0.66;
            float sun = dot(n, uLight), day = smoothstep(-0.10, 0.22, sun);
            vec3 col = base * (max(sun, 0.0) * 1.55 * day + 0.012);
            if (uCity > 0.0) {
                col += base * vec3(0.05, 0.07, 0.12) * (1.0 - day);
                float lamp = texture2D(uNight, at).r;
                col += vec3(1.0, 0.68, 0.32) * lamp * lamp * 1.5 * (1.0 - smoothstep(-0.16, 0.04, sun));
                float sea = smoothstep(0.02, 0.12, base.b - base.r);
                col += vec3(1.0, 0.80, 0.55) * pow(max(dot(reflect(-uLight, n), vec3(0.0, 0.0, 1.0)), 0.0), 14.0) * sea * 0.05 * day;
                col += vec3(0.9, 0.34, 0.12) * exp(-pow((sun - 0.05) / 0.08, 2.0)) * 0.012;
            }
            float rim = pow(1.0 - n.z, 2.6);
            return col + uAir * rim * smoothstep(-0.25, 0.5, sun) * 0.85;
        }
        vec4 ring(vec2 p, float z) {
            float d = length(vec3(p, z));
            if (d < 1.22 || d > 2.29) return vec4(0.0);
            float a = d < 1.53 ? 0.22 : d < 1.95 ? 0.92 : d < 2.03 ? 0.07 : 0.66;
            a *= 0.80 + 0.12 * sin(d * 96.0) + 0.08 * sin(d * 211.0);
            a *= smoothstep(1.22, 1.26, d) * smoothstep(2.29, 2.26, d);
            vec3 at = vec3(p, z);
            float along = dot(at, uLight), shade = along < 0.0 ? smoothstep(0.97, 1.03, length(at - uLight * along)) : 1.0;
            return vec4(vec3(0.80, 0.70, 0.54) * (0.05 + 0.95 * shade) * a, a);
        }
        void main() {
            vec2 p = (gl_FragCoord.xy - uC) / uR;
            float d = length(p), px = 1.0 / uR, disc = smoothstep(1.0 + px, 1.0 - px, d);
            vec4 col = vec4(0.0);
            float z = sqrt(max(0.0, 1.0 - d * d));
            if (disc > 0.0) col = vec4(surface(normalize(vec3(p, z)), p) * disc, disc);
            if (d > 1.0 - px) {
                vec3 edge = vec3(p / max(d, 0.001), 0.0);
                float glow = exp(-(d - 1.0) * 15.0) * smoothstep(-0.35, 0.6, dot(edge, uLight)) * smoothstep(1.24, 1.08, d) * (1.0 - disc);
                col.rgb += uAir * glow * 0.6;
            }
            if (uRing > 0.0) {
                float away = -(uPole.x * p.x + uPole.y * p.y) / (abs(uPole.z) < 0.02 ? 0.02 : uPole.z);
                vec4 r = ring(p, away);
                bool front = away > 0.0 || disc < 0.5;
                if (front) col = r + col * (1.0 - r.a); else col = col + r * (1.0 - col.a);
            }
            col.rgb = pow(clamp(col.rgb, 0.0, 1.0), vec3(0.62));
            gl_FragColor = col * uAlpha;
        }`;

    let target = null, open_ = false, k = 0, az = 0, el = 0.2, hold = null, frame = null, prog = null, at = {};
    const maps = {};

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, q) => a + (b - a) * q;
    const smooth = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

    // Từ hệ xích đạo sang hệ hoàng đạo (mặt phẳng quỹ đạo Trái Đất), là hệ dùng chung với solar.js
    const TILT = 23.4392911 * RAD;
    const sky = (ra, dec) => {
        const x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
        return [x, y * Math.cos(TILT) + z * Math.sin(TILT), z * Math.cos(TILT) - y * Math.sin(TILT)];
    };

    // Ba trục gắn với hành tinh lúc ms: kinh tuyến gốc, 90 độ đông, cực bắc
    function axes(type, ms) {
        const [ra, dec, w0, rate] = POLES[type], w = (w0 + rate * ((ms - J2000) / DAY) % 360) * RAD;
        const pole = sky(ra * RAD, dec * RAD), node = sky((ra + 90) * RAD, 0), side = cross(pole, node);
        const x = node.map((v, i) => v * Math.cos(w) + side[i] * Math.sin(w));
        return [x, cross(pole, x), pole];
    }

    // Mặt Trăng: các số hạng lớn nhất trong công thức của Meeus
    function luna(ms) {
        const T0 = ((ms - J2000) / DAY + 0.0008) / 36525, s = v => Math.sin(v * RAD), c = v => Math.cos(v * RAD);
        const D = 297.8501921 + 445267.1114034 * T0, S = 357.5291092 + 35999.0502909 * T0, M = 134.9633964 + 477198.8675055 * T0, F = 93.272095 + 483202.0175233 * T0;
        const lon = 218.3164477 + 481267.88123421 * T0 - 1.39697 * T0 + 6.288774 * s(M) + 1.274027 * s(2 * D - M) + 0.658314 * s(2 * D) + 0.213618 * s(2 * M) - 0.185116 * s(S) - 0.114332 * s(2 * F)
            + 0.058793 * s(2 * D - 2 * M) + 0.057066 * s(2 * D - S - M) + 0.053322 * s(2 * D + M) + 0.045758 * s(2 * D - S) - 0.040923 * s(S - M) - 0.03472 * s(D) - 0.030383 * s(S + M);
        const lat = 5.128122 * s(F) + 0.280602 * s(M + F) + 0.277693 * s(M - F) + 0.173237 * s(2 * D - F) + 0.055413 * s(2 * D - M + F) + 0.046271 * s(2 * D - M - F);
        const km = 385000.56 - 20905.355 * c(M) - 3699.111 * c(2 * D - M) - 2955.968 * c(2 * D) - 569.925 * c(2 * M) + 246.158 * c(2 * D - 2 * M) - 204.586 * c(2 * D - S) - 170.733 * c(2 * D + M);
        return { dir: [c(lat) * c(lon), c(lat) * s(lon), s(lat)], km };
    }

    // Hướng của một vệ tinh nhìn từ hành tinh, và hai trục nằm trong mặt phẳng quỹ đạo
    function plane(m) {
        const n = m[5], x = Math.hypot(n[0], n[1]) < 1e-6 ? [1, 0, 0] : unit([-n[1], n[0], 0]);
        return [x, cross(n, x)];
    }
    function moonDir(type, m, ms) {
        if (type === 'earth') return luna(ms).dir;
        const a = (m[4] + 360 * (((ms - EPOCH) / DAY / m[3]) % 1)) * RAD, [x, y] = plane(m);
        return x.map((v, i) => v * Math.cos(a) + y[i] * Math.sin(a));
    }

    // Vệ tinh ở cảnh toàn hệ: chấm nhỏ quanh hành tinh, đúng hướng, quỹ đạo thu gọn. pitch là góc nhìn của solar.js
    function dots(c, p, pitch, ms, alpha) {
        const list = MOONS[p.type];
        if (!list) return;
        const r = p.radius * p.scale, up = Math.sqrt(Math.max(0, 1 - pitch * pitch)), gap = Math.max(2.6, r * 0.13);
        list.forEach((m, i) => {
            const v = moonDir(p.type, m, ms), d = Math.max(9 + i * 3, r * (p.hasRings ? 2.4 : 1) + 5 + i * gap);
            const x = v[0] * d, y = -(v[1] * pitch + v[2] * up) * d;
            if (v[2] * pitch - v[1] * up < 0 && Math.hypot(x, y) < r) return;
            c.globalAlpha = alpha;
            c.fillStyle = `rgb(${m[6].join(', ')})`;
            c.beginPath(); c.arc(p.sx + x, p.sy + y, Math.max(0.9, r * m[1] / p.km), 0, Math.PI * 2); c.fill();
        });
    }

    // Tranh bề mặt: cỡ là luỹ thừa của 2, chọn vừa với độ lớn trên màn hình cho khỏi răng cưa
    function texture(source, wide) {
        const cv = document.createElement('canvas');
        cv.width = wide; cv.height = wide / 2;
        const c = cv.getContext('2d');
        c.imageSmoothingQuality = 'high';
        c.drawImage(source, 0, 0, cv.width, cv.height);
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return tex;
    }
    const detail = () => 2 * Math.PI * size('earth') * glDpr > 1200 ? 2048 : 1024;
    function photo(name, wide) {
        if (maps[name]) return;
        maps[name] = 'loading';
        const img = new Image();
        img.onload = () => { maps[name] = texture(img, wide()); holeAge = Infinity; };
        img.onerror = () => { maps[name] = null; };
        img.src = `globe/${name}.jpg`;
    }
    const ready = name => maps[name] && maps[name] !== 'loading' ? maps[name] : null;
    function load(type) {
        if (type === 'earth') { photo('earth-day', detail); photo('earth-night', () => 1024); photo('moon', () => 512); }
        maps[type] ??= texture(createPlanetTexture(type, 4), 1024);
    }

    function setup() {
        if (prog) return true;
        const make = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('Globe shader error:', gl.getShaderInfoLog(s));
            return s;
        };
        const pr = gl.createProgram();
        gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT));
        gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG));
        gl.bindAttribLocation(pr, gl.getAttribLocation(glProgram, 'aPos'), 'aPos');
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
        for (const u of ['uC', 'uR', 'uBody', 'uLight', 'uPole', 'uDay', 'uNight', 'uCity', 'uRing', 'uAir', 'uAlpha']) at[u] = gl.getUniformLocation(pr, u);
        prog = pr;
        return true;
    }

    function size(type) {
        const r = Math.min(width * (width < 640 ? 0.23 : 0.2), (height * 0.45 - Solar.bar) * 0.62);
        return type === 'saturn' ? r * 0.64 : r;
    }
    // Lúc bay lại gần, nền sao và Mặt Trời trôi về phía ngược lại
    const drift = (cx, cy) => { const q = smooth(0, 1, k) * 0.9; return target ? [cx + (cx - target.sx) * q, cy + (cy - target.sy) * q] : [cx, cy]; };
    // Hướng tới Mặt Trời nhìn từ hành tinh
    const sunward = p => { const a = Solar.locate(p.type, Solar.clock).lon + Math.PI; return [Math.cos(a), Math.sin(a), 0]; };

    function open(p) {
        if (!webglReady || !setup() || Nova.active || open_) return;
        target = p;
        open_ = true;
        hoveredPlanet = null;
        load(p.type);
        const s = sunward(p), noon = Math.atan2(s[1], s[0]);
        if (p.type === 'earth') {       // quay sẵn về phía Việt Nam, nhưng luôn chừa một phần ban ngày
            const v = place(axes('earth', Solar.clock), ...VIETNAM);
            az = noon + clamp(wrap(Math.atan2(v[1], v[0]) - noon), -88 * RAD, 88 * RAD);
            el = 0.12;
        } else { az = noon + 0.7; el = 0.26; }
        Sfx.play('bloom', { level: 0.6 });
        refresh();
    }
    function close(now) {
        open_ = false;
        hold = null;
        if (now === true) { k = 0; target = null; }
        refresh();
    }
    function refresh() {
        for (const b of document.querySelectorAll('[data-act="Globe.close"]')) b.hidden = !open_;
        document.getElementById('sfx-btn').hidden = open_;
        updatePlanetHUD(false);
    }
    const place = (ax, lat, lon) => {
        const a = lat * RAD, o = lon * RAD, b = [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)];
        return [0, 1, 2].map(i => ax[0][i] * b[0] + ax[1][i] * b[1] + ax[2][i] * b[2]);
    };

    function step(dt) {
        k = reduceShake.matches ? +open_ : clamp(k + (open_ ? dt : -dt) / TIME, 0, 1);
        if (!k && !open_) target = null;
        if (!target) { frame = null; return; }
        if (hold && hold.v) { az -= hold.v[0]; el = clamp(el + hold.v[1], -1.35, 1.35); hold.v = null; }
        const e = k * k * k * (k * (k * 6 - 15) + 10), p = target, ms = Solar.clock, cx = currentCx, cy = currentCy, R = size(p.type);
        const small = Math.max(0.6, p.radius * p.scale), r = small * Math.pow(R / small, e);         // lớn đều theo cấp số nhân, giống bay lại gần
        const x = mix(p.sx, cx, smooth(0, 0.8, e)), y = mix(p.sy, cy, smooth(0, 0.8, e));
        const toward = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], right = [-Math.sin(az), Math.cos(az), 0], up = cross(toward, right);
        const see = v => [dot(v, right), dot(v, up), dot(v, toward)];
        const ax = axes(p.type, ms), list = MOONS[p.type] || [];
        // Quỹ đạo vệ tinh: xa gần theo thang logarit, vừa khít khung nhìn
        let reach = 3.7;
        for (const m of list) {
            const n = see(m[5]), body = Math.max(3, R * m[1] / p.km) + (width < 640 ? 8 : 34);
            reach = Math.min(reach, (width / 2 - body) / R / Math.max(0.05, Math.sqrt(1 - n[0] * n[0])), (cy - Solar.bar - Math.min(body, R * m[1] / p.km + 12)) / R / Math.max(0.05, Math.sqrt(1 - n[1] * n[1])));
        }
        const first = p.hasRings ? 2.45 : 1.4, far = Math.max(first + 0.25, reach), a0 = list.length ? Math.log(list[0][2]) : 0, a1 = list.length ? Math.log(list[list.length - 1][2]) : 1;
        const moons = list.map(m => {
            const d = list.length === 1 ? Math.min(far, 2.7) : mix(first, far, (Math.log(m[2]) - a0) / (a1 - a0)), dir = moonDir(p.type, m, ms), v = see(dir), [u, w] = m === list[0] && p.type === 'earth' ? tilted(dir) : plane(m);
            return { m, dir, x: x + v[0] * d * r, y: y - v[1] * d * r, z: v[2], r: Math.max(1.7 * e, r * m[1] / p.km), d: d * r, u: see(u), w: see(w) };
        });
        frame = { p, e, x, y, r, see, ax, light: see(sunward(p)), moons, ms };
    }
    // Vòng quỹ đạo Mặt Trăng: mặt phẳng đi qua vị trí hiện tại, nghiêng ít so với hoàng đạo
    function tilted(dir) {
        const n = unit(cross(dir, unit(cross([0, 0, 1], dir))));
        return [dir, cross(n, dir)];
    }

    function ball(x, y, r, ax, tex, o) {
        const s = glDpr, half = r * (o.ring ? 2.36 : 1.26) + 2, px = x * s, py = glCanvas.height - y * s, F = frame;
        const X = F.see(ax[0]), Y = F.see(ax[1]), Z = F.see(ax[2]);
        gl.viewport(Math.floor(px - half * s), Math.floor(py - half * s), Math.ceil(half * 2 * s), Math.ceil(half * 2 * s));
        gl.uniform2f(at.uC, px, py);
        gl.uniform1f(at.uR, r * s);
        gl.uniformMatrix3fv(at.uBody, false, [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]);
        gl.uniform3f(at.uPole, ...Z);
        gl.uniform3f(at.uLight, ...F.light);
        gl.uniform1f(at.uRing, o.ring ? 1 : 0);
        gl.uniform1f(at.uCity, o.city ? 1 : 0);
        gl.uniform3f(at.uAir, ...o.air);
        gl.uniform1f(at.uAlpha, o.alpha);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.city || tex);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // Vẽ quả cầu lên khung WebGL, sau khi vẽ nền sao và Mặt Trời
    function paint() {
        if (!frame) return;
        const { p, e, x, y, r, ax, moons } = frame, alpha = smooth(0, 0.12, e);
        gl.useProgram(prog);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(at.uDay, 0);
        gl.uniform1i(at.uNight, 1);
        const luna_ = p.type === 'earth' && ready('moon') && moons[0];
        const drawMoon = () => {        // một mặt của Mặt Trăng luôn hướng về Trái Đất
            const face = luna_.dir.map(v => -v), pole = unit([0, 0, 1].map((v, i) => v - face[2] * face[i]));
            ball(luna_.x, luna_.y, luna_.r, [face, cross(pole, face), pole], ready('moon'), { air: [0, 0, 0], alpha });
        };
        if (luna_ && luna_.z < 0) drawMoon();
        const day = p.type === 'earth' && ready('earth-day');
        const air = { earth: [0.30, 0.58, 1], venus: [0.9, 0.7, 0.36], mars: [0.5, 0.26, 0.14], uranus: [0.4, 0.75, 0.8], neptune: [0.2, 0.4, 0.95] }[p.type] || (p.type === 'mercury' ? [0, 0, 0] : [0.35, 0.28, 0.18]);
        ball(x, y, r, ax, day || maps[p.type], { ring: p.hasRings, city: day && ready('earth-night'), air, alpha });
        if (luna_ && luna_.z >= 0) drawMoon();
        gl.disable(gl.BLEND);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }

    const num = (v, digits = 0) => v.toLocaleString(T('vi-VN', 'en-US'), { maximumFractionDigits: digits });

    // Lớp 2D: làm mờ cảnh toàn hệ, rồi vẽ trục, quỹ đạo vệ tinh, tên và chữ
    function draw(c) {
        if (!frame) return;
        const { p, e, x, y, r, see, ax, moons, light, ms } = frame, a = smooth(0.55, 1, e);
        c.save();
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = `rgba(0, 0, 0, ${smooth(0, 0.5, e)})`;
        c.fillRect(0, 0, width, height);
        c.restore();
        if (a <= 0) return;
        c.save();
        c.globalAlpha = a;
        const outside = () => { c.beginPath(); c.rect(0, 0, width, height); c.arc(x, y, r, 0, Math.PI * 2, true); c.clip('evenodd'); };
        const moonGl = p.type === 'earth' && ready('moon') ? moons[0] : null;
        const orbit = back => {
            c.save();
            if (moonGl) { c.beginPath(); c.rect(0, 0, width, height); c.arc(moonGl.x, moonGl.y, moonGl.r, 0, Math.PI * 2, true); c.clip('evenodd'); }
            c.strokeStyle = 'rgba(190, 210, 240, 0.2)';
            c.lineWidth = 0.9;
            for (const m of moons) {
                // nửa sau và nửa trước nối nhau đúng ở chỗ quỹ đạo cắt mặt phẳng màn hình
                const from = Math.atan2(m.w[2], m.u[2]) + Math.PI / 2 * (back ? 1 : -1);
                c.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const q = from + i / 40 * Math.PI, s = Math.sin(q), t = Math.cos(q);
                    c.lineTo(x + (m.u[0] * t + m.w[0] * s) * m.d, y - (m.u[1] * t + m.w[1] * s) * m.d);
                }
                c.stroke();
            }
            c.restore();
        };
        const body = m => {
            if (moonGl) return;
            const g = c.createRadialGradient(m.x + light[0] * m.r * 0.6, m.y - light[1] * m.r * 0.6, 0, m.x, m.y, m.r * 1.5), [q, s, t] = m.m[6];
            g.addColorStop(0, `rgb(${q}, ${s}, ${t})`); g.addColorStop(0.6, `rgb(${q * 0.6 | 0}, ${s * 0.6 | 0}, ${t * 0.6 | 0})`); g.addColorStop(1, `rgb(${q * 0.15 | 0}, ${s * 0.15 | 0}, ${t * 0.15 | 0})`);
            c.fillStyle = g;
            c.beginPath(); c.arc(m.x, m.y, m.r, 0, Math.PI * 2); c.fill();
        };
        // Trục quay: phần nằm sau quả cầu bị che
        const pole = see(ax[2]), stick = (from, to) => { c.beginPath(); c.moveTo(x + pole[0] * r * from, y - pole[1] * r * from); c.lineTo(x + pole[0] * r * to, y - pole[1] * r * to); c.stroke(); };
        c.save(); outside(); orbit(true); moons.filter(m => m.z < 0).forEach(body);
        c.strokeStyle = 'rgba(255, 214, 150, 0.6)'; c.lineWidth = 1.2; c.setLineDash([5, 4]);
        stick(-1.24, 1.24);
        c.restore();
        c.strokeStyle = 'rgba(255, 214, 150, 0.6)'; c.lineWidth = 1.2; c.setLineDash([5, 4]);
        pole[2] > 0 ? stick(1, 1.24) : stick(-1, -1.24);
        c.setLineDash([]);
        orbit(false);
        moons.filter(m => m.z >= 0).forEach(body);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '600 10px "JetBrains Mono", monospace';
        const taken = [];
        for (const m of moons) {
            if (m.z < 0 && Math.hypot(m.x - x, m.y - y) < r) continue;
            const text = m.m[0] === 'MẶT TRĂNG' ? T('MẶT TRĂNG', 'THE MOON') : m.m[0], w = c.measureText(text).width / 2 + 3;
            const hit = q => taken.some(b => Math.abs(b[0] - m.x) < b[2] + w && Math.abs(b[1] - q) < 12);
            let ty = m.y + m.r + 10;
            for (const q of [ty, m.y - m.r - 10, ty + 13, m.y - m.r - 23, ty + 26, m.y - m.r - 36]) if (!hit(q)) { ty = q; break; }
            const tx = clamp(m.x, w + 4, width - w - 4);
            taken.push([tx, ty, w]);
            c.fillStyle = 'rgba(223, 231, 241, 0.85)';
            c.fillText(text, tx, ty);
        }
        if (p.type === 'earth') {
            const v = see(place(ax, ...VIETNAM));
            if (v[2] > 0.06) {
                const vx = x + v[0] * r, vy = y - v[1] * r;
                c.fillStyle = '#ff5a4d';
                c.beginPath(); c.arc(vx, vy, 2.6, 0, Math.PI * 2); c.fill();
                c.strokeStyle = 'rgba(255, 255, 255, 0.8)'; c.lineWidth = 1; c.stroke();
                c.fillStyle = '#ffffff';
                c.shadowColor = 'rgba(0, 0, 0, 0.9)'; c.shadowBlur = 4;
                c.fillText(T('VIỆT NAM', 'VIETNAM'), vx, vy - 11);
                c.shadowBlur = 0;
            }
        }
        words(c, p, ms, moons, light);
        c.restore();
    }

    function words(c, p, ms, moons, light) {
        const now = new Date(ms), zone = { timeZone: 'Asia/Ho_Chi_Minh' }, lang_ = T('vi-VN', 'en-GB');
        const day = now.toLocaleDateString(lang_, { ...zone, day: '2-digit', month: '2-digit', year: 'numeric' }), time = now.toLocaleTimeString('en-GB', { ...zone, hour12: false });
        const turn = Math.abs(p.spin) * 24, spin = turn < 48 ? T(`${num(turn, 1)} giờ`, `${num(turn, 1)} hours`) : T(`${num(turn / 24, 1)} ngày`, `${num(turn / 24, 1)} days`);
        const lines = [T(`${time} giờ Việt Nam, ngày ${day}`, `${time} Vietnam time, ${day}`)];
        if (p.type === 'earth') {
            const m = luna(ms), lit = (1 - dot(m.dir, sunward(p))) / 2;
            lines.push(T('Phần sáng là nơi đang ban ngày thật', 'The bright side is where it is day right now'), T(`Mặt Trăng cách ${num(m.km / 1000)} nghìn km, sáng ${num(lit * 100)}%`, `The Moon is ${num(m.km / 1000)} thousand km away, ${num(lit * 100)}% lit`));
        } else lines.push(T(`Tự quay một vòng mất ${spin}`, `One turn takes ${spin}`) + (p.spin < 0 ? T(', quay ngược', ', backwards') : ''), T(`Đường kính ${num(p.km * 2)} km`, `${num(p.km * 2)} km across`));
        lines.push(!moons.length ? T('Không có vệ tinh nào', 'It has no moons') : p.type === 'earth' ? T('Khoảng cách Mặt Trăng đã thu gọn', 'Moon distance is compressed') : T(`${moons.length} vệ tinh lớn, hướng thật, khoảng cách thu gọn`, `${moons.length} large moon${moons.length > 1 ? 's' : ''}, real directions, compressed distances`));
        const narrow = width < 640, x = narrow ? width / 2 : 30, top = Solar.bar + (narrow ? 18 : 32);
        c.textAlign = narrow ? 'center' : 'left';
        c.fillStyle = '#ffd9a0';
        c.font = '600 14px "JetBrains Mono", monospace';
        c.fillText(T(...p.name), x, top);
        c.font = '500 10px "JetBrains Mono", monospace';
        lines.forEach((l, i) => { c.fillStyle = i ? 'rgba(223, 231, 241, 0.66)' : 'rgba(255, 255, 255, 0.92)'; c.fillText(l, x, top + 19 + i * 14); });
    }

    // Kéo để xoay góc nhìn, chạm ra ngoài quả cầu thì quay lại
    function press(x, y) { hold = { x, y, from: [x, y], at: performance.now() }; }
    function drag(x, y) {
        if (!hold) { fxCanvas.style.cursor = frame && Math.hypot(x - frame.x, y - frame.y) < frame.r ? 'grab' : 'default'; return; }
        const s = frame ? 1 / Math.max(60, frame.r) : 0.01, v = hold.v || [0, 0];
        hold.v = [v[0] + (x - hold.x) * s, v[1] + (y - hold.y) * s];
        hold.x = x; hold.y = y;
        fxCanvas.style.cursor = 'grabbing';
    }
    function lift() {
        const h = hold;
        hold = null;
        if (h && frame && k === 1 && Math.hypot(h.x - h.from[0], h.y - h.from[1]) < 8 && Math.hypot(h.x - frame.x, h.y - frame.y) > frame.r * 1.1) close();
    }
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && open_) close(); });

    return {
        open, close, drift, load, step, paint, draw, dots, press, drag, lift, luna, moonDir, axes, MOONS,
        get on() { return open_; }, get k() { return k; }, get full() { return k === 1; }, get frame() { return frame; },
        get hint() { return T('Kéo để xoay • Bấm ra ngoài để quay lại', 'Drag to look around • Click outside to go back'); }
    };
})();
