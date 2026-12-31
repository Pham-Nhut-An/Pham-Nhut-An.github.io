/* Phóng to một hành tinh trong Hệ Mặt Trời thật (solar.js), cùng các vệ tinh lớn của nó.
   - Quả cầu quay theo góc tự quay thật (POLES), nửa sáng nửa tối theo hướng Mặt Trời thật. Trái Đất dùng ảnh của NASA trong thư mục
     img/globe/, chỉ tải khi bấm vào Trái Đất.
   - Vệ tinh (MOONS): hướng và kích thước thật, tính từ NASA JPL Horizons; khoảng cách thu gọn cho vừa màn hình.
   - Trái Đất phóng được tới sát mặt đất (zoom): lúc đó góc nhìn bám theo mặt đất và ngả xuống, ảnh nét hơn mới tải, các thành phố
     ở cities.js dựng lên. Bấm vào một thành phố thì bay tới đó.
   - Vệ tinh nhân tạo (satellites.js): bấm vào thì máy quay bay theo (chase). Nút Vệ tinh và nút Thành phố để ẩn hoặc hiện.
   Quả cầu vẽ bằng một shader riêng trên cùng khung với Mặt Trời; quỹ đạo, tên và chữ vẽ ở khung 2D.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Globe = (() => {
    const RAD = Math.PI / 180, DAY = 86400000, J2000 = Date.UTC(2000, 0, 1, 12), EPOCH = Date.UTC(2026, 11, 27) - 69184;    // EPOCH: mốc của cột góc trong MOONS
    const TIME = 1.25;                      // giây phóng to
    const VIETNAM = [16, 107.5];
    const HURRY = 1600;                     // ở chế độ Hôm nay, các hành tinh khác Trái Đất quay nhanh hơn thật bấy nhiêu lần cho dễ thấy
    const LEAN = 50 * Math.PI / 180;        // góc ngả của máy quay khi ở sát mặt đất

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
        uniform float uCity; uniform float uRing; uniform vec3 uAir; uniform float uAlpha; uniform float uNear; uniform float uMid;
        float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 19.19); return fract(p.x * p.y * 7.31); }
        float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        vec3 surface(vec3 n, vec2 p) {
            vec3 b = uBody * n;
            float c = cos(uMid), s = sin(uMid);       // chỗ nối hai mép ảnh luôn nằm ở mặt khuất
            vec2 at = vec2((atan(b.y * c - b.x * s, b.x * c + b.y * s) + uMid) / 6.2831853 + 0.5, 0.5 - asin(clamp(b.z, -1.0, 1.0)) / 3.1415927);
            vec3 raw = texture2D(uDay, at).rgb;
            if (uNear > 0.0) {          // ở gần: làm sắc nét ảnh, thêm hạt nhỏ trên đất liền
                vec2 e = vec2(1.0 / 4096.0, 1.0 / 2048.0);
                vec3 soft = (texture2D(uDay, at + e).rgb + texture2D(uDay, at - e).rgb) * 0.5;
                raw = clamp(raw + (raw - soft) * 0.9 * uNear * smoothstep(0.25, 0.7, n.z), 0.0, 1.0);
                float land = smoothstep(0.06, -0.04, raw.b - raw.r), g = noise(at * vec2(4400.0, 2200.0));
                raw *= 1.0 + (g - 0.5) * 0.24 * land * uNear;
            }
            vec3 base = pow(raw, vec3(1.6));
            if (uCity <= 0.0) base *= 0.66;
            float sun = dot(n, uLight), day = smoothstep(-0.10, 0.22, sun);
            vec3 col = base * (max(sun, 0.0) * 1.55 * day + 0.012);
            if (uCity > 0.0) {
                col += base * vec3(0.05, 0.07, 0.12) * (1.0 + 2.6 * uNear) * (1.0 - day);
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
            vec3 at = vec3(p, z), turn = uBody * at;
            float phi = atan(turn.y, turn.x);
            // Nan hoa trên vành B và các đám băng: quay cùng nhịp với hành tinh như ngoài đời
            float spoke = smoothstep(0.45, 1.0, sin(phi * 9.0 + 2.0 * sin(phi * 2.0)) * (0.62 + 0.38 * sin(phi * 4.0 + 1.0)));
            a *= 1.0 - 0.6 * spoke * smoothstep(1.52, 1.60, d) * smoothstep(1.95, 1.84, d);
            a *= 0.94 + 0.22 * sin(phi * 2.0 + d * 3.0) + 0.14 * sin(phi * 5.0 - d * 7.0);
            a = clamp(a, 0.0, 1.0);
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
    let zoom = 1, want = 1;                 // đang phóng và muốn phóng bao nhiêu lần so với lúc thấy cả quả cầu
    let ground = null;                      // [vĩ độ, kinh độ] đang nhìn, khi góc nhìn bám theo mặt đất
    let flight = null, pick = null, boost = 0;
    let chase = null, hover = null, sight = {};     // vệ tinh nhân tạo đang bay theo, đang trỏ vào, và lần tới nhìn thấy nó từ mặt đất
    const twirl = {};          // góc xoay của từng mô hình đang dựng to: luôn bắt đầu từ mặt trước
    let spots = [];                         // chỗ các thành phố đang vẽ trên màn hình
    const rise = {}, sprites = {};          // từng thành phố: đã dựng to lên bao nhiêu (0 tới 1), hình nhỏ vẽ sẵn
    let wish = null, townsOn = true, townK = 1;      // wish: người xem tự bật hay tắt thành phố; để trống thì tự ẩn lúc bắn pháo hoa giao thừa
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
        let cv = source;
        if (source.width !== wide || source.height !== wide / 2) {
            cv = document.createElement('canvas');
            cv.width = wide; cv.height = wide / 2;
            const c = cv.getContext('2d');
            c.imageSmoothingQuality = 'high';
            c.drawImage(source, 0, 0, cv.width, cv.height);
        }
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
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
        img.src = `img/globe/${name}.jpg`;
        img.decode().then(() => { maps[name] = texture(img, wide()); holeAge = Infinity; }, () => { maps[name] = null; });     // giải nén xong mới dùng cho khỏi khựng
    }
    const ready = name => maps[name] && maps[name] !== 'loading' ? maps[name] : null;
    function load(type) {
        if (type === 'earth') { town(); photo('earth-day', detail); photo('earth-night', () => 1024); photo('moon', () => 512); }
        maps[type] ??= texture(type === 'saturn' ? storms(createPlanetTexture(type, 4)) : createPlanetTexture(type, 4), 1024);
    }
    // Ảnh nét gấp đôi, chỉ tải khi phóng sâu
    function sharp() {
        const most = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        photo('earth-day-4k', () => Math.min(4096, most));
        photo('earth-night-2k', () => 2048);
    }
    let asked = false;
    const cities = () => (typeof Cities === 'undefined' ? null : Cities), sats = () => (typeof Satellites === 'undefined' || Year.quiet === 1 ? null : Satellites), rocket = () => (typeof Rocket === 'undefined' || !Rocket.next || !Solar.still || Year.quiet === 1 ? null : Rocket), quake = () => (typeof Quake === 'undefined' ? null : Quake);
    let early = false;      // bấm nút Động đất khi quake.js chưa tải xong thì nhớ lại, tải xong thì mở
    function toggleQuakes() {
        if (quake()) Quake.toggle();
        else { early = !early; refresh(); }
    }
    function town() {
        if (asked) return;
        asked = true;
        for (const src of ['js/space/cities.js?v=3', 'js/space/satellites.js?v=2', 'js/space/rocket.js?v=2', 'js/space/quake.js?v=1']) {
            const s = document.createElement('script');
            s.src = src;
            s.async = false;        // rocket.js dùng đồ của satellites.js nên phải chạy đúng thứ tự
            s.onerror = () => { asked = false; };
            s.onload = () => { if (early && quake()) { early = false; if (open_ && target.type === 'earth') Quake.toggle(true); } };
            document.head.append(s);
        }
    }
    // Sao Thổ: mây gợn, vài cơn bão trắng để thấy nó quay
    function storms(cv) {
        const c = cv.getContext('2d'), w = cv.width, h = cv.height;
        c.setTransform(1, 0, 0, 1, 0, 0);
        const blob = (x, y, a, b, color) => {
            for (const s of [-w, 0, w]) {
                c.save(); c.translate(x * w + s, y * h); c.scale(a * w, b * h);
                const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
                g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
                c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
            }
        };
        for (let i = 0; i < 70; i++) { const y = 0.12 + (i * 0.618) % 0.76; blob((i * 0.377) % 1, y, 0.03 + (i % 5) * 0.014, 0.008 + (i % 3) * 0.004, i % 2 ? 'rgba(255, 246, 220, 0.34)' : 'rgba(120, 88, 48, 0.3)'); }
        blob(0.3, 0.3, 0.05, 0.036, 'rgba(255, 252, 240, 0.95)');       // bão trắng lớn, đuôi kéo dài
        for (let i = 1; i < 9; i++) blob(0.3 + i * 0.035, 0.3 + Math.sin(i * 1.7) * 0.012, 0.034, 0.02, `rgba(255, 250, 234, ${0.6 - i * 0.055})`);
        blob(0.72, 0.68, 0.036, 0.026, 'rgba(255, 250, 236, 0.85)'); blob(0.1, 0.62, 0.03, 0.022, 'rgba(110, 74, 40, 0.6)'); blob(0.55, 0.4, 0.026, 0.02, 'rgba(116, 80, 44, 0.55)');
        return cv;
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
        for (const u of ['uC', 'uR', 'uBody', 'uLight', 'uPole', 'uDay', 'uNight', 'uCity', 'uRing', 'uAir', 'uAlpha', 'uNear', 'uMid']) at[u] = gl.getUniformLocation(pr, u);
        prog = pr;
        return true;
    }

    function size(type) {
        const r = Math.min(width * (width < 640 ? 0.23 : 0.2), (height * 0.45 - Solar.bar) * 0.62);
        return type === 'saturn' ? r * 0.64 : r;
    }
    const limit = type => (type === 'earth' ? Math.max(5, 960 / size(type)) : 2.4);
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
        zoom = want = 1;
        ground = flight = pick = chase = hover = null;
        boost = 0;
        const s = sunward(p), noon = Math.atan2(s[1], s[0]);
        if (p.type === 'earth') {       // quay sẵn về phía Việt Nam, nhưng luôn chừa một phần ban ngày
            const v = place(axes('earth', Solar.clock), ...VIETNAM);
            az = noon + clamp(wrap(Math.atan2(v[1], v[0]) - noon), -128 * RAD, 128 * RAD);
            el = 0.12;
        } else { az = noon + 0.7; el = 0.26; }
        Sfx.play('bloom', { level: 0.6 });
        refresh();
    }
    function close(now) {
        if (open_) Year.stop();
        open_ = early = false;
        quake()?.toggle(false);
        hold = flight = chase = hover = null;
        want = 1;
        if (now === true) { k = 0; target = null; }
        refresh();
    }
    function refresh() {
        for (const b of document.querySelectorAll('[data-act^="Globe."]')) b.hidden = !open_;
        const b = document.getElementById('sats-btn'), on = !sats() || Satellites.shown;
        b.hidden = !open_ || target.type !== 'earth';
        b.setAttribute('aria-pressed', on);
        document.getElementById('pad-btn').hidden = !open_ || target.type !== 'earth' || !rocket() || Year.on;
        const t = document.getElementById('towns-btn');
        t.hidden = !open_ || target.type !== 'earth' || Year.on;
        t.setAttribute('aria-pressed', townsOn);
        const q = document.getElementById('quake-btn');
        q.hidden = !open_ || target.type !== 'earth' || Year.on;
        q.setAttribute('aria-pressed', early || !!quake()?.shown);
        b.hidden ||= Year.on;
        if (!open_ && typeof Rocket !== 'undefined') { Rocket.watch = false; Rocket.time = null; }
        updatePlanetHUD(false);
    }
    const place = (ax, lat, lon) => {
        const b = spot(lat, lon);
        return [0, 1, 2].map(i => ax[0][i] * b[0] + ax[1][i] * b[1] + ax[2][i] * b[2]);
    };
    const spot = (lat, lon) => { const a = lat * RAD, o = lon * RAD; return [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)]; };
    const latlon = b => [Math.asin(clamp(b[2], -1, 1)) / RAD, Math.atan2(b[1], b[0]) / RAD];
    const under = (ax, v) => latlon(ax.map(a => dot(a, v)));        // hướng v đang ở trên chỗ nào của mặt đất
    const slide = (a, b, q) => { const w = Math.acos(clamp(dot(a, b), -1, 1)); return w < 1e-5 ? b : a.map((v, i) => (v * Math.sin((1 - q) * w) + b[i] * Math.sin(q * w)) / Math.sin(w)); };

    // Bay tới một thành phố: nhấc lên cao rồi hạ xuống, xa thì nhấc cao hơn
    function visit(city) {
        if (!frame || target.type !== 'earth') return;
        if (rocket()) Rocket.watch = false;
        quake()?.drop();
        chase = null;
        const from = spot(...(ground || under(frame.ax, frame.focus))), to = spot(city.lat, city.lon), far = Math.acos(clamp(dot(from, to), -1, 1));
        flight = { city, from, to, far, z0: Math.log(zoom), z1: Math.log(limit('earth') * 0.94), t: 0, time: reduceShake.matches ? 0.01 : 1.5 + far * 0.7 };
        Sfx.play('bloom', { level: 0.35 });
    }
    // Bay tới một vệ tinh nhân tạo rồi giữ nó ở giữa màn hình
    function follow(sat) {
        if (!frame || target.type !== 'earth') return;
        const from = spot(...(ground || under(frame.ax, frame.focus))), to = spot(...under(frame.ax, sat.now.dir)), far = Math.acos(clamp(dot(from, to), -1, 1));
        chase = sat;
        if (rocket()) Rocket.watch = false;
        flight = { sat, from, to, far, z0: Math.log(zoom), z1: Math.log(Math.min(1.9, limit('earth'))), t: 0, time: reduceShake.matches ? 0.01 : 1.3 + far * 0.6 };
        Sfx.play('bloom', { level: 0.35 });
    }
    // Bay tới bãi phóng sắp tới, đứng lùi về phía Nam một chút để thấy tên lửa vươn lên. rehearse: tới nơi thì cho tên lửa bay thử, còn phóng thật thì rocket.js tự lo
    function toPad(rehearse = true) {
        if (!frame || target.type !== 'earth' || !rocket()) return;
        const l = Rocket.next, from = spot(...(ground || under(frame.ax, frame.focus))), to = spot(clamp(l.lat - 17, -75, 75), l.lon), far = Math.acos(clamp(dot(from, to), -1, 1));
        chase = null;
        quake()?.drop();
        Rocket.watch = true;
        flight = { pad: true, rehearse, from, to, far, z0: Math.log(zoom), z1: Math.log(Math.min(3, limit('earth'))), t: 0, time: reduceShake.matches ? 0.01 : 1.4 + far * 0.6 };
        Sfx.play('bloom', { level: 0.35 });
    }
    // Bay tới một chỗ bất kỳ trên mặt đất
    function flyTo(lat, lon, near) {
        if (!frame || target.type !== 'earth') return;
        const from = spot(...(ground || under(frame.ax, frame.focus))), to = spot(clamp(lat, -75, 75), lon), far = Math.acos(clamp(dot(from, to), -1, 1));
        chase = null;
        if (rocket()) Rocket.watch = false;
        flight = { from, to, far, z0: Math.log(zoom), z1: Math.log(Math.min(near, limit('earth'))), t: 0, time: reduceShake.matches ? 0.01 : 1.3 + far * 0.6 };
        Sfx.play('bloom', { level: 0.35 });
    }
    function toggleSats() {
        if (!sats()) return;
        quake()?.toggle(false);
        Satellites.shown = !Satellites.shown;
        if (!Satellites.shown) chase = hover = null;
        refresh();
    }
    // Người xem chọn ngược với lúc tự động thì nhớ lại, trùng thì để tự động lo tiếp
    function toggleTowns() {
        const on = !townsOn;
        wish = on === !Year.clear ? null : on;
        townsOn = on;
        refresh();
    }
    // Phóng thêm hoặc lùi; có toạ độ chuột thì phóng về phía đó
    function scale(ratio, mx, my) {
        if (!open_ || !frame) return;
        const old = want;
        flight = null;
        want = clamp(want * ratio, 1, limit(target.type));
        if (want < 1.3) { chase = null; quake()?.drop(); }
        if (chase || mx === undefined || want <= old || target.type !== 'earth') return;
        const X = (mx - frame.x) / frame.r, Y = (frame.y - my) / frame.r, q = 1 - X * X - Y * Y;
        if (q <= 0) return;
        const { right, up, toward, focus } = frame, v = right.map((n, i) => n * X + up[i] * Y + toward[i] * Math.sqrt(q)), f = slide(focus, v, 1 - old / want);
        if (ground) { ground = under(frame.ax, f); ground[0] = clamp(ground[0], -75, 75); }
        else { az = Math.atan2(f[1], f[0]); el = clamp(Math.asin(f[2]), -1.35, 1.35); }
    }
    const back = () => (Year.on ? Year.stop() : want > 1.05 || flight ? scale(1 / limit(target.type)) : close());

    function step(dt) {
        k = reduceShake.matches ? +open_ : clamp(k + (open_ ? dt : -dt) / TIME, 0, 1);
        if (!k && !open_) target = null;
        if (!target) { frame = null; return; }
        const e = k * k * k * (k * (k * 6 - 15) + 10), p = target, ms = Solar.clock, cx = currentCx, cy = currentCy, R = size(p.type), earth = p.type === 'earth', max = limit(p.type);
        if (!earth && Solar.still && !reduceShake.matches) boost += dt * 1000 * HURRY;
        const ax = axes(p.type, ms + boost), late = earth && sats() ? Satellites.step(ms, dt, k === 1, chase) : 0, list = MOONS[p.type] || [];

        want = clamp(want, 1, max);
        if (flight) {
            const f = flight, t = f.t = Math.min(1, f.t + dt / f.time), s = t * t * t * (t * (t * 6 - 15) + 10);
            if (f.sat) f.to = spot(...under(ax, f.sat.now.dir));
            ground = latlon(slide(f.from, f.to, s));
            zoom = want = Math.exp(clamp(mix(f.z0, f.z1, s) - Math.sin(Math.PI * s) * f.far * 0.6, 0, Math.log(max)));
            if (t === 1) { flight = null; if (f.rehearse && rocket()) Rocket.begin(false); }
        } else zoom *= Math.pow(want / zoom, reduceShake.matches ? 1 : 1 - Math.exp(-dt * (Year.on ? 1.6 : 7)));
        const near = clamp(Math.log(zoom) / Math.log(max), 0, 1), low = earth ? near : 0;         // low: 0 = thấy cả Trái Đất, 1 = sát mặt đất
        if (low > 0.03) sharp();
        if (earth && typeof Rocket !== 'undefined') { if (Rocket.watch && !flight && want < 1.6) Rocket.watch = false; Rocket.step(dt); }
        if (earth) quake()?.step(dt);
        const view = earth && !hold ? Year.view(ax, place, sunward(p)) : null;      // cảnh giao thừa tự lái góc máy

        // Ở xa thì đứng yên nhìn Trái Đất quay, lại gần thì bám theo mặt đất
        const v = hold && hold.v;
        if (v || !Solar.still) chase = null;
        if (chase && !flight) ground = under(ax, chase.now.dir);
        if (ground) {
            if (v) { ground = [clamp(ground[0] + v[1] / RAD / Math.cos(LEAN * low), -75, 75), ground[1] - v[0] / RAD / Math.cos(ground[0] * RAD)]; flight = null; }
        } else if (v) { az -= v[0]; el = clamp(el + v[1], -1.35, 1.35); }
        if (v) hold.v = null;
        if (view) { flight = chase = null; want = Math.exp(view.low * Math.log(max)); }
        const locked = !view && (flight || low > 0.1);
        if (locked && !ground) ground = under(ax, [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)]);
        let focus = ground ? place(ax, ...ground) : [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
        if (!locked && ground) { az = Math.atan2(focus[1], focus[0]); el = clamp(Math.asin(focus[2]), -1.35, 1.35); ground = null; }
        if (view) {
            const to = unit(view.dir), q = reduceShake.matches ? 1 : 1 - Math.exp(-dt * view.rate);
            az += wrap(Math.atan2(to[1], to[0]) - az) * q;
            el += (Math.asin(to[2]) - el) * q;
            focus = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
        }
        const north = smooth(0.08, 0.5, low), ref = [0, 0, 1].map((n, i) => mix(n, ax[2][i], north)), right = unit(cross(ref, focus)), over = cross(focus, right);
        const lean = LEAN * smooth(0.12, 0.95, low), up = over.map((n, i) => n * Math.cos(lean) + focus[i] * Math.sin(lean)), toward = focus.map((n, i) => n * Math.cos(lean) - over[i] * Math.sin(lean));
        const see = v => [dot(v, right), dot(v, up), dot(v, toward)];

        const small = Math.max(0.6, p.radius * p.scale), r = small * Math.pow(R / small, e) * zoom;         // lớn đều theo cấp số nhân, giống bay lại gần
        const x = mix(p.sx, cx, smooth(0, 0.8, e)), y = mix(p.sy, cy, smooth(0, 0.8, e)) + r * Math.sin(lean) + height * 0.11 * low;

        // Thành phố gần giữa màn hình nhất thì dựng to lên
        pick = null;
        if (cities() && low > 0.55 && !chase && Year.quiet < 0.5 && !quake()?.chosen && !(rocket() && Rocket.watch)) {
            let best = Math.min(0.34, 230 / r);
            for (const c of cities().LIST) { const d = Math.acos(clamp(dot(place(ax, c.lat, c.lon), focus), -1, 1)); if (d < best) { best = d; pick = c; } }
            if (flight && (flight.t < 0.5 || pick !== flight.city)) pick = null;
        }
        if (townsOn !== (wish ?? !Year.clear)) { townsOn = !townsOn; refresh(); }
        townK = clamp(townK + (townsOn ? dt : -dt) / (reduceShake.matches ? 0.01 : 0.7), 0, 1);
        if (pick) rise[pick.id] ||= 0;
        for (const id in rise) rise[id] = clamp(rise[id] + (pick && pick.id === id ? dt : -dt * 1.6) / (reduceShake.matches ? 0.01 : 0.9), 0, 1);
        for (const id in rise) twirl[id] = rise[id] ? (twirl[id] ?? -0.5) + (reduceShake.matches || rise[id] < 1 && pick?.id === id ? 0 : dt * 0.22) : -0.5;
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
        frame = { p, e, x, y, r, see, ax, light: see(sunward(p)), moons, ms, low, far: earth ? 1 - smooth(0.02, 0.24, low) : 1, right, up, toward, focus, late, sun: sunward(p) };
    }
    // Vòng quỹ đạo Mặt Trăng: mặt phẳng đi qua vị trí hiện tại, nghiêng ít so với hoàng đạo
    function tilted(dir) {
        const n = unit(cross(dir, unit(cross([0, 0, 1], dir))));
        return [dir, cross(n, dir)];
    }

    function ball(x, y, r, ax, tex, o) {
        const s = glDpr, half = r * (o.ring ? 2.36 : 1.26) + 2, px = x * s, py = glCanvas.height - y * s, F = frame;
        const X = F.see(ax[0]), Y = F.see(ax[1]), Z = F.see(ax[2]);
        const x0 = Math.max(0, Math.floor(px - half * s)), y0 = Math.max(0, Math.floor(py - half * s)), w = Math.min(glCanvas.width, Math.ceil(px + half * s)) - x0, h = Math.min(glCanvas.height, Math.ceil(py + half * s)) - y0;
        if (w <= 0 || h <= 0) return;
        gl.viewport(x0, y0, w, h);
        gl.uniform2f(at.uC, px, py);
        gl.uniform1f(at.uR, r * s);
        gl.uniformMatrix3fv(at.uBody, false, [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]);
        gl.uniform3f(at.uPole, ...Z);
        gl.uniform3f(at.uLight, ...F.light);
        gl.uniform1f(at.uRing, o.ring ? 1 : 0);
        gl.uniform1f(at.uCity, o.city ? 1 : 0);
        gl.uniform3f(at.uAir, ...o.air);
        gl.uniform1f(at.uAlpha, o.alpha);
        gl.uniform1f(at.uNear, o.near || 0);
        gl.uniform1f(at.uMid, Math.atan2(Y[2], X[2]));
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
        const luna_ = p.type === 'earth' && ready('moon') && frame.far > 0 && moons[0];
        const drawMoon = () => {        // một mặt của Mặt Trăng luôn hướng về Trái Đất
            const face = luna_.dir.map(v => -v), pole = unit([0, 0, 1].map((v, i) => v - face[2] * face[i]));
            ball(luna_.x, luna_.y, luna_.r, [face, cross(pole, face), pole], ready('moon'), { air: [0, 0, 0], alpha: alpha * frame.far });
        };
        if (luna_ && luna_.z < 0) drawMoon();
        const fine = p.type === 'earth' && frame.low > 0.02 && ready('earth-day-4k'), day = fine || p.type === 'earth' && ready('earth-day');
        const air = { earth: [0.30, 0.58, 1], venus: [0.9, 0.7, 0.36], mars: [0.5, 0.26, 0.14], uranus: [0.4, 0.75, 0.8], neptune: [0.2, 0.4, 0.95] }[p.type] || (p.type === 'mercury' ? [0, 0, 0] : [0.35, 0.28, 0.18]);
        ball(x, y, r, ax, day || maps[p.type], { ring: p.hasRings, city: day && (fine && ready('earth-night-2k') || ready('earth-night')), air, alpha, near: fine ? smooth(0.05, 0.6, frame.low) : 0 });
        if (luna_ && luna_.z >= 0) drawMoon();
        gl.disable(gl.BLEND);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }

    const num = (v, digits = 0) => v.toLocaleString(T('vi-VN', 'en-US'), { maximumFractionDigits: digits });

    // Lớp 2D: làm mờ cảnh toàn hệ, rồi vẽ trục, quỹ đạo vệ tinh, tên và chữ
    let faded = 0;
    function draw(c) {
        const quiet = frame ? Math.max(smooth(0.1, 0.4, frame.low), Year.quiet, quake()?.card || 0) : 0;      // ở sát mặt đất thì tên trang mờ đi, nhường chỗ cho tên thành phố
        if (quiet !== faded) document.getElementById('hero-name').style.opacity = 1 - (faded = quiet);
        if (!frame) return;
        const { p, e, x, y, r, see, ax, moons, light, ms, far } = frame, a = smooth(0.55, 1, e);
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
        c.globalAlpha = a * far;
        if (far > 0) {
        c.save(); outside(); orbit(true); moons.filter(m => m.z < 0).forEach(body);
        c.strokeStyle = 'rgba(255, 214, 150, 0.6)'; c.lineWidth = 1.2; c.setLineDash([5, 4]);
        stick(-1.24, 1.24);
        c.restore();
        c.strokeStyle = 'rgba(255, 214, 150, 0.6)'; c.lineWidth = 1.2; c.setLineDash([5, 4]);
        pole[2] > 0 ? stick(1, 1.24) : stick(-1, -1.24);
        c.setLineDash([]);
        orbit(false);
        moons.filter(m => m.z >= 0).forEach(body);
        }

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '600 10px "JetBrains Mono", monospace';
        const taken = [];
        if (far > 0) for (const m of moons) {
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
                c.textAlign = 'left';
                c.fillText(T('VIỆT NAM', 'VIETNAM'), vx + 8, vy + 1);
                c.textAlign = 'center';
                c.shadowBlur = 0;
            }
            c.globalAlpha = a;
            towns(c, a * smooth(0, 1, townK));
            c.globalAlpha = a;
            const calm = a * (1 - Year.quiet);
            if (sats()) { Satellites.draw(c, frame, calm, chase, hover); if (chase) badge(c, calm); }
            if (rocket() && sats()) Rocket.draw(c, frame, calm, place);
            quake()?.draw(c, frame, calm, place);
            Year.globe(c, frame, a, place);
            Year.caption(c, a);
            c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = calm;
        }
        if (c.globalAlpha > 0.01) words(c, p, ms, moons, light);
        c.restore();
    }

    // Hình nhỏ của một thành phố, vẽ sẵn; chỉ vẽ lại khi góc nhìn hoặc ánh sáng đổi đáng kể
    let budget = 0;
    function icon(city, u, E, N, Z, sun) {
        const key = [Math.round(u), ...[E, N, sun].flat().map(v => Math.round(v * 14))].join(), s = sprites[city.id] ||= { cv: document.createElement('canvas') };
        if (s.key !== key && (budget > 0 || !s.key)) {
            budget--;
            s.key = key; s.u = u;
            s.cv.width = Math.ceil(u * 2.6 * 2); s.cv.height = Math.ceil(u * 3 * 2);
            const q = s.cv.getContext('2d');
            q.scale(2, 2);
            Cities.draw(q, city, u * 1.3, u * 2.4, u, E, N, Z, sun, false);
        }
        return s;
    }

    // Thành phố đang dựng to: vẽ sẵn ở cỡ lớn nhất rồi dán lên, xoay tối đa 30 lần/giây (điện thoại 20) cho nhẹ máy
    const hero = {};
    function raised(city, u, E, N, Z, sun) {
        const s = hero[city.id] ||= { cv: document.createElement('canvas') }, now = performance.now(), k = Math.min(2, window.devicePixelRatio || 1), key = [E, N, sun].flat().map(v => Math.round(v * 400)).join();
        if (s.u !== u || s.k !== k) { s.u = u; s.k = k; s.key = ''; s.cv.width = Math.ceil(u * 2.7 * k); s.cv.height = Math.ceil(u * 3.4 * k); }
        if (!s.key || s.key !== key && now - s.at > (width < 640 ? 46 : 30)) {
            s.key = key; s.at = now;
            const q = s.cv.getContext('2d');
            q.setTransform(k, 0, 0, k, 0, 0);
            q.clearRect(0, 0, u * 2.7, u * 3.4);
            Cities.draw(q, city, u * 1.35, u * 2.4, u, E, N, Z, sun, true);
        }
        return s.cv;
    }

    // Các thành phố trên mặt đất. Mô hình luôn đứng thẳng cho dễ nhìn, không theo tỉ lệ thật
    function towns(c, a) {
        spots = [];
        if (!cities() || a < 0.004) return;
        const { x, y, r, see, ax, low, p } = frame, narrow = width < 640, sun = sunward(p), ease = q => 1 - Math.pow(1 - q, 3);
        const small = (narrow ? 7.5 : 9.5) * mix(1, 2.3, low), big = Math.min(150, width * 0.27, height * 0.19);
        budget = narrow ? 2 : 4;
        const seen = [];
        for (const city of Cities.LIST) {
            const n = place(ax, city.lat, city.lon), v = see(n);
            if (v[2] < 0.04) continue;
            const g = rise[city.id] || 0, u = mix(small, big, ease(g)), px = x + v[0] * r, py = y - v[1] * r;
            if (px < -u * 2 || px > width + u * 2 || py < -u || py > height + u * 2) continue;
            seen.push({ city, n, v, g, u, x: px, y: py });
        }
        seen.sort((m, n) => n.g - m.g);         // chỗ hẹp thì thành phố đang dựng to được ưu tiên, sau đó theo thứ tự trong LIST
        for (const s of seen) if (!spots.some(o => o.g > 0.02 && Math.abs(o.x - s.x) < 150 && s.y > o.y && s.y < o.y + o.u * 0.72 + 80 || Math.hypot(o.x - s.x, (o.y - s.y) * 1.2) < (o.g ? mix(1.7 * small, o.u * 1.15, ease(o.g)) : 1.7 * small))) spots.push(s);
        const names = [];
        for (const s of [...spots].sort((m, n) => (m.g > 0) - (n.g > 0) || m.y - n.y)) {
            const { city, n, v, g, u } = s, high = dot(n, sun);
            const Z = unit([v[0] * 0.6, 0.77, 0.64]), east = see(cross(ax[2], n)), E0 = unit(east.map((q, i) => q - dot(east, Z) * Z[i])), N0 = cross(Z, E0), w = g ? twirl[city.id] * ease(g) : 0;
            const E = E0.map((q, i) => q * Math.cos(w) + N0[i] * Math.sin(w)), N = cross(Z, E), side = see(sun), h = [dot(side, E), dot(side, N)], l = Math.hypot(...h) || 1, flat = Math.sqrt(Math.max(0, 1 - high * high));
            const lamp = [h[0] / l * flat, h[1] / l * flat, high];
            c.globalAlpha = a * smooth(0.04, 0.2, v[2]);
            if (g > 0.02) c.drawImage(raised(city, big, E, N, Z, lamp), s.x - u * 1.35, s.y - u * 2.4, u * 2.7, u * 3.4);
            else { delete hero[city.id]; const i = icon(city, u, E, N, Z, lamp), q = u / i.u; c.drawImage(i.cv, s.x - u * 1.3, s.y - u * 2.4, i.cv.width / 2 * q, i.cv.height / 2 * q); }
            if (g > 0.4) card(c, s, a * smooth(0.4, 1, g), high);
        }
        for (const s of low > 0.3 && Year.quiet < 0.5 ? spots : []) {
            if (s.g < 0.02) {
                if (rocket() && Rocket.watch && Rocket.hit(s.x, s.y, 70)) continue;
                const text = T(...s.city.name), wide = c.measureText(text).width / 2 + 3, ty = s.y + small * 0.7 + 7;
                if (names.some(q => Math.abs(q[0] - s.x) < q[2] + wide && Math.abs(q[1] - ty) < 11) || spots.some(o => o.g > 0.02 && Math.abs(o.x - s.x) < o.u * 1.2 + wide && ty > o.y - o.u * 2 && ty < o.y + o.u + 60)) continue;
                names.push([s.x, ty, wide]);
                c.globalAlpha = a * smooth(0.04, 0.2, s.v[2]) * smooth(0.3, 0.5, low);
                c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 4;
                c.fillText(text, s.x, ty);
                c.shadowBlur = 0;
            }
        }
        c.globalAlpha = a;
    }
    const clocks = {};
    function card(c, s, a, high) {
        const { city } = s, clock = clocks[city.zone] ||= new Intl.DateTimeFormat('en-GB', { timeZone: city.zone, hour: '2-digit', minute: '2-digit' }), y = s.y + s.u * 0.72 + 20;
        c.save();
        c.globalAlpha = a;
        c.textAlign = 'center';
        c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 6;
        c.fillStyle = Solar.ink(); c.font = '600 15px "JetBrains Mono", monospace';
        c.fillText(T(...city.name), s.x, y);
        c.fillStyle = '#ffffff'; c.font = '500 11px "JetBrains Mono", monospace';
        c.fillText(`${T(...city.land)} · ${T(...city.sight)}`, s.x, y + 18);
        c.fillText(T(`${clock.format(frame.ms)} giờ địa phương, ${high > -0.0145 ? 'ban ngày' : 'ban đêm'}`, `${clock.format(frame.ms)} local time, ${high > -0.0145 ? 'daytime' : 'night'}`), s.x, y + 34);
        c.restore();
    }

    // Thông tin của vệ tinh nhân tạo đang bay theo
    const COMPASS = [['Bắc', 'north'], ['Đông Bắc', 'north-east'], ['Đông', 'east'], ['Đông Nam', 'south-east'], ['Nam', 'south'], ['Tây Nam', 'south-west'], ['Tây', 'west'], ['Tây Bắc', 'north-west']];
    function seenFrom(sat, ms) {
        const hour = Math.floor(ms / 3600000), old = sight[sat.id];
        if (old && old.hour === hour && old.path === sat.path) return old.text;
        const found = Satellites.sighting(sat, ms, (t, lat, lon) => place(axes('earth', t), lat, lon), t => { const a = Solar.locate('earth', t).lon + Math.PI; return [Math.cos(a), Math.sin(a), 0]; });
        let text = T('Tuần tới chưa có lúc nào thấy được từ TP.HCM', 'No good view from Ho Chi Minh City in the next week');
        if (found) {
            const north = axes('earth', found.ms)[2], east = unit(cross(north, found.me)), up = cross(found.me, east), way = COMPASS[Math.round(Math.atan2(dot(found.dir, east), dot(found.dir, up)) / RAD / 45 + 8) % 8];
            const when = new Date(found.ms), zone = { timeZone: 'Asia/Ho_Chi_Minh' }, time = when.toLocaleTimeString('en-GB', { ...zone, hour: '2-digit', minute: '2-digit' }), day = when.toLocaleDateString(T('vi-VN', 'en-GB'), { ...zone, day: '2-digit', month: '2-digit' }).replace('-', '/');
            text = T(`Thấy được từ TP.HCM lúc ${time} ngày ${day}: nhìn hướng ${way[0]}, cao ${Math.round(found.high)}°`, `Visible from Ho Chi Minh City at ${time} on ${day}: look ${way[1]}, ${Math.round(found.high)}° up`);
        }
        sight[sat.id] = { hour, path: sat.path, text };
        return text;
    }
    function badge(c, a) {
        const s = Satellites.spots.find(q => q.sat === chase), g = Satellites.grown(chase), cut = width < 640 ? '\n' : ', ';
        if (!s || g < 0.4) return;
        const now = chase.now, [lat, lon] = under(frame.ax, now.dir), away = Math.acos(clamp(dot(now.dir, place(frame.ax, ...VIETNAM)), -1, 1)) * 6371;
        const lines = [T(...chase.about), T(`Cao ${num(now.km - 6371)} km, bay ${num(Math.round(Satellites.speed(chase) / 100) * 100)} km/giờ`, `${num(now.km - 6371)} km up, moving at ${num(Math.round(Satellites.speed(chase) / 100) * 100)} km/h`),
            T(`Đang ở trên ${num(Math.abs(lat), 1)}° ${lat < 0 ? 'Nam' : 'Bắc'}, ${num(Math.abs(lon), 1)}° ${lon < 0 ? 'Tây' : 'Đông'}${cut}cách Việt Nam ${num(Math.round(away / 10) * 10)} km`, `Above ${num(Math.abs(lat), 1)}° ${lat < 0 ? 'S' : 'N'}, ${num(Math.abs(lon), 1)}° ${lon < 0 ? 'W' : 'E'}${cut}${num(Math.round(away / 10) * 10)} km from Vietnam`)];
        if (chase.seen && Math.abs(frame.ms - chase.path.born) < 7 * DAY) lines.push(seenFrom(chase, frame.ms));
        c.save();
        c.globalAlpha = a * smooth(0.4, 1, g);
        c.textAlign = 'center';
        c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 6;
        c.font = '500 11px "JetBrains Mono", monospace';
        const most = Math.min(width - 44, 460), rows = lines.join('\n').split('\n').flatMap(line => line.split(' ').reduce((out, word) => {       // màn hình hẹp thì xuống dòng
            const last = out[out.length - 1];
            if (last && c.measureText(last + ' ' + word).width <= most) out[out.length - 1] += ' ' + word; else out.push(word);
            return out;
        }, []));
        const wide = Math.max(...rows.map(row => c.measureText(row).width)) + 28, tall = rows.length * 16 + 34, y = Math.min(s.y + s.u * 0.95 + 18, height * 0.86 - tall);
        c.fillStyle = 'rgba(4, 8, 18, 0.62)';       // nền tối để đọc được cả khi bay qua mây và băng
        c.beginPath(); c.roundRect((width - wide) / 2, y - 20, wide, tall, 14); c.fill();
        c.fillStyle = '#ffffff';
        rows.forEach((row, i) => c.fillText(row, width / 2, y + 18 + i * 16));
        c.fillStyle = Solar.ink(); c.font = '600 15px "JetBrains Mono", monospace';
        c.fillText(T(...chase.name), width / 2, y);
        c.restore();
    }

    function words(c, p, ms, moons, light) {
        const now = new Date(ms), zone = { timeZone: 'Asia/Ho_Chi_Minh' }, lang_ = T('vi-VN', 'en-GB');
        const day = now.toLocaleDateString(lang_, { ...zone, day: '2-digit', month: '2-digit', year: 'numeric' }), time = now.toLocaleTimeString('en-GB', { ...zone, hour12: false });
        const turn = Math.abs(p.spin) * 24, spin = turn < 48 ? T(`${num(turn, 1)} giờ`, `${num(turn, 1)} hours`) : T(`${num(turn / 24, 1)} ngày`, `${num(turn / 24, 1)} days`);
        const lines = [T(`${time} giờ Việt Nam, ngày ${day}`, `${time} Vietnam time, ${day}`)];
        if (p.type === 'earth') {
            const m = luna(ms), lit = (1 - dot(m.dir, sunward(p))) / 2;
            if (quake()?.shown) lines.push(...Quake.lines());
            else if (frame.low > 0.3 && townsOn || chase) lines.push(T('Mô hình phóng to, không đúng tỉ lệ', 'Models are enlarged, not to scale'));
            else lines.push(T('Phần sáng là nơi đang ban ngày thật', 'The bright side is where it is day right now'), T(`Mặt Trăng cách ${num(m.km / 1000)} nghìn km, sáng ${num(lit * 100)}%`, `The Moon is ${num(m.km / 1000)} thousand km away, ${num(lit * 100)}% lit`));
        } else lines.push(T(`Tự quay một vòng mất ${spin}`, `One turn takes ${spin}`) + (p.spin < 0 ? T(', quay ngược', ', backwards') : ''), T(`Đường kính ${num(p.km * 2)} km`, `${num(p.km * 2)} km across`));
        if (p.type === 'earth' && sats() && Satellites.shown && !chase && frame.low <= 0.3) lines.push(T('Vệ tinh nhân tạo: đúng vị trí thật, độ cao thu gọn', 'Satellites: real positions, compressed heights'), Satellites.count ? T(`Chấm xanh: Starlink (vẽ ${Satellites.dots} trong ${num(Satellites.count)}), vàng: GPS`, `Blue dots: Starlink (${Satellites.dots} of ${num(Satellites.count)}), yellow: GPS`) : T('Chấm vàng: vệ tinh định vị GPS', 'Yellow dots: GPS satellites'));
        if (p.type === 'earth' && rocket() && !chase && !Rocket.watch && !quake()?.shown) lines.push(Rocket.line());
        if (p.type === 'earth' && Solar.still && !chase && Year.line()) lines.push(Year.line());
        if (Solar.still && p.type !== 'earth' && !reduceShake.matches) lines.push(T(`Đang quay nhanh ${num(HURRY)} lần cho dễ thấy`, `Spinning ${num(HURRY)} times faster so you can see it`));
        if (frame.low <= 0.3 && !chase && !quake()?.shown && !(p.type === 'earth' && width < 640 && (rocket() || Year.line()))) lines.push(!moons.length ? T('Không có vệ tinh nào', 'It has no moons') : p.type === 'earth' ? T('Khoảng cách Mặt Trăng đã thu gọn', 'Moon distance is compressed') : T(`${moons.length} vệ tinh lớn, hướng thật, khoảng cách thu gọn`, `${moons.length} large moon${moons.length > 1 ? 's' : ''}, real directions, compressed distances`));
        const narrow = width < 640, x = narrow ? width / 2 : 30, top = Solar.bar + (narrow ? 18 : 32);
        c.textAlign = narrow ? 'center' : 'left';
        c.fillStyle = Solar.ink();
        c.font = '600 14px "JetBrains Mono", monospace';
        c.fillText(T(...p.name), x, top);
        c.font = '500 10px "JetBrains Mono", monospace';
        lines.forEach((l, i) => { c.fillStyle = i ? 'rgba(223, 231, 241, 0.66)' : 'rgba(255, 255, 255, 0.92)'; c.fillText(l, x, top + 19 + i * 14); });
    }

    // Kéo để xoay góc nhìn, chạm ra ngoài quả cầu thì quay lại
    function press(x, y) { hold = { x, y, from: [x, y], at: performance.now() }; }
    function drag(x, y) {
        if (!hold) { hover = sat_(x, y); fxCanvas.style.cursor = hover || quake_(x, y) || frame && town_(x, y) ? 'pointer' : frame && Math.hypot(x - frame.x, y - frame.y) < frame.r ? 'grab' : 'default'; return; }
        if (Math.hypot(x - hold.from[0], y - hold.from[1]) > 8) Year.loose = true;       // người xem tự xoay thì thôi lái góc máy
        const s = frame ? 1 / Math.max(60, frame.r) : 0.01, v = hold.v || [0, 0];
        hold.v = [v[0] + (x - hold.x) * s, v[1] + (y - hold.y) * s];
        hold.x = x; hold.y = y;
        fxCanvas.style.cursor = 'grabbing';
    }
    function lift() {
        const h = hold;
        hold = null;
        if (!h || !frame || k !== 1 || h.pinch || Math.hypot(h.x - h.from[0], h.y - h.from[1]) >= 8) return;
        const s = town_(h.x, h.y), sat = sat_(h.x, h.y), shake = quake_(h.x, h.y);
        if (Year.on) return;
        if (shake) { Rocket.watch = false; Quake.choose(shake); }
        else if (rocket() && target.type === 'earth' && Rocket.hit(h.x, h.y)) toPad();
        else if (sat) { if (sat !== chase) follow(sat); } else if (s) visit(s.city);
        else if (Math.hypot(h.x - frame.x, h.y - frame.y) > frame.r * 1.1) back();
    }
    const sat_ = (x, y) => (frame && target.type === 'earth' && sats() && Satellites.age > 0.5 ? Satellites.at(x, y) : null);
    const quake_ = (x, y) => (frame && target.type === 'earth' && quake()?.shown ? Quake.at(x, y) : null);
    // Thành phố nằm dưới con trỏ
    function town_(x, y) {
        let best = null, gap = Infinity;
        if (target && target.type === 'earth' && townsOn) for (const s of spots) {
            const d = Math.hypot(x - s.x, y - (s.y - s.u * 0.7));
            if (d < Math.max(17, s.u * 1.2) && d < gap) { best = s; gap = d; }
        }
        return best;
    }
    // Hai ngón tay: khoảng cách đổi bao nhiêu thì phóng bấy nhiêu
    function pinch(a, b) {
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x = (a.clientX + b.clientX) / 2, y = (a.clientY + b.clientY) / 2;
        if (!hold || !hold.pinch) { hold = { x, y, from: [x, y], pinch: d }; return; }
        scale(d / hold.pinch, x, y);
        zoom = want;        // theo sát ngón tay
        hold.pinch = d;
    }
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && open_) back(); });

    // Bảng chữ ở nửa dưới màn hình: một dòng lớn rồi các dòng nhỏ, tự xuống dòng; white dòng đầu chữ trắng
    function plate(c, big, lines, a, white = 3) {
        const wide_ = Math.min(width - 44, 480);
        c.save();
        c.globalAlpha = a;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '500 11px "JetBrains Mono", monospace';
        const rows = lines.flatMap(text => text.split(' ').reduce((out, word) => {
            const last = out[out.length - 1];
            if (last && c.measureText(last + ' ' + word).width <= wide_) out[out.length - 1] += ' ' + word; else out.push(word);
            return out;
        }, []));
        const wide = Math.max(230, ...rows.map(row => c.measureText(row).width)) + 32, tall = rows.length * 16 + 46, y = height * (width < 640 ? 0.8 : 0.84) - tall;
        c.fillStyle = 'rgba(4, 8, 18, 0.8)';
        c.beginPath(); c.roundRect((width - wide) / 2, y, wide, tall, 14); c.fill();
        c.fillStyle = Solar.ink(); c.font = '600 20px "JetBrains Mono", monospace';
        c.fillText(big, width / 2, y + 22);
        c.font = '500 11px "JetBrains Mono", monospace';
        rows.forEach((row, i) => { c.fillStyle = i < white ? '#ffffff' : 'rgba(223, 231, 241, 0.66)'; c.fillText(row, width / 2, y + 48 + i * 16); });
        c.restore();
    }
    return {
        open, close, back, scale, pinch, visit, follow, flyTo, plate, toggleSats, toggleTowns, toggleQuakes, toPad, refresh, drift, load, step, paint, draw, dots, press, drag, lift, luna, moonDir, axes, MOONS,
        get on() { return open_; }, get k() { return k; }, get full() { return k === 1; }, get frame() { return frame; }, get spots() { return spots; }, get zoom() { return zoom; },
        get sky() {         // từ hàng này trở xuống quả cầu che kín cả bề ngang
            if (!frame || k < 1) return Infinity;
            const side = Math.max(frame.x, width - frame.x) + 2, { r, y } = frame;
            return r > side && y + Math.sqrt(r * r - side * side) > height ? Math.max(0, y - Math.sqrt(r * r - side * side) + 2) : Infinity;
        }, get moving() { return !!(flight || hold || Math.abs(want / zoom - 1) > 0.002); },
        get hint() {
            const touch = touchScreen.matches;
            if (target && target.type !== 'earth') return T('Kéo để xoay • Bấm ra ngoài để quay lại', 'Drag to look around • Click outside to go back');
            if (!townsOn) return touch ? T('Hai ngón tay để phóng • Bấm vào vệ tinh', 'Pinch to zoom • Tap a satellite') : T('Lăn chuột để phóng • Kéo để xoay • Bấm vào vệ tinh để bay tới', 'Scroll to zoom • Drag to look around • Click a satellite to fly there');
            return touch ? T('Hai ngón tay để phóng • Bấm vào thành phố, vệ tinh', 'Pinch to zoom • Tap a city or satellite') : T('Lăn chuột để phóng • Kéo để xoay • Bấm vào thành phố hoặc vệ tinh để bay tới', 'Scroll to zoom • Drag to look around • Click a city or satellite to fly there');
        }
    };
})();
