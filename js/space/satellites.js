/* Vệ tinh nhân tạo quanh Trái Đất (globe.js gọi, chỉ tải khi mở Trái Đất).
   - Vị trí thật theo giờ, tính từ số liệu quỹ đạo của CelesTrak. GitHub Actions lấy mới mỗi ngày vào file ve-tinh.json ở nhánh so-lieu
     (tools/ve-tinh.py). Không tải được thì dùng số liệu ngày 27/12/2026 ghi sẵn trong LIST, và không vẽ các chấm Starlink.
   - Độ cao vẽ thu gọn (hàm lift). Mô hình tự dựng bằng mã, phóng to, không đúng tỉ lệ. Thêm một vệ tinh: thêm một mục vào LIST, số của nó
     vào NAMED trong ve-tinh.py, và một hàm cùng tên vào BUILD.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Satellites = (() => {
    const RAD = Math.PI / 180, TAU = Math.PI * 2, DAY = 86400000, J2000 = Date.UTC(2000, 0, 1, 12), EARTH = 6378.137, MU = 398600.4418, J2 = 1.08262668e-3;
    const TILT = 23.4392911 * RAD, HOME = [10.79, 106.72];      // nơi tính giờ nhìn thấy trạm vũ trụ: TP. Hồ Chí Minh

    // Tên, giới thiệu, mốc thời gian, số vòng mỗi ngày, độ lệch tâm, độ nghiêng, điểm nút lên, góc cận điểm, góc trung bình, số vòng tăng thêm mỗi ngày
    const LIST = [
        { id: 'iss', no: 25544, name: ['TRẠM ISS', 'ISS'], about: ['Trạm Vũ trụ Quốc tế, dài 109 m, có người ở từ năm 2000', 'International Space Station, 109 m long, lived in since 2000'], seen: true, el: ['2026-12-26T16:04:20.616Z', 15.50007816, 0.0006566, 51.6322, 67.3895, 170.3643, 189.7473, 0.00005637] },
        { id: 'css', no: 48274, name: ['THIÊN CUNG', 'TIANGONG'], about: ['Trạm vũ trụ của Trung Quốc, bắt đầu lắp ráp năm 2021', "China's space station, assembled from 2021"], seen: true, el: ['2026-12-27T01:48:11.162Z', 15.59473346, 0.0005837, 41.4678, 229.7858, 146.548, 213.5728, 0.0000803] },
        { id: 'hubble', no: 20580, name: ['HUBBLE', 'HUBBLE'], about: ['Kính viễn vọng không gian, phóng năm 1990', 'Space telescope, launched in 1990'], seen: true, el: ['2026-12-26T20:49:58.163Z', 15.32696015, 0.00023378, 28.4712, 201.7019, 121.7083, 238.3742, 0.0000298] },
        { id: 'vnredsat', no: 39160, name: ['VNREDSAT-1', 'VNREDSAT-1'], about: ['Vệ tinh chụp ảnh mặt đất của Việt Nam, phóng năm 2013', "Vietnam's Earth-imaging satellite, launched in 2013"], el: ['2026-12-27T03:17:19.806Z', 14.6458267, 0.0000981, 97.8829, 46.8313, 92.3957, 267.7358, 0.00000156] },
        { id: 'vinasat', no: 32767, name: ['VINASAT-1 VÀ 2', 'VINASAT-1 AND 2'], about: ['Hai vệ tinh viễn thông của Việt Nam, phóng năm 2008 và 2012', "Vietnam's two telecom satellites, launched in 2008 and 2012"], el: ['2026-12-26T20:57:19.217Z', 1.0027089, 0.00017545, 0.0107, 10.6, 276.8504, 254.1942, 0] },
        { id: 'himawari', no: 41836, name: ['HIMAWARI-9', 'HIMAWARI-9'], about: ['Vệ tinh thời tiết của Nhật, theo dõi bão ở Biển Đông', "Japan's weather satellite, watches storms over Asia"], el: ['2026-12-26T22:42:24.156Z', 1.00271542, 0.0001464, 0.0158, 79.1957, 210.8269, 286.764, 0] },
        { id: 'gps', name: ['GPS', 'GPS'], about: ['Một trong 32 vệ tinh định vị mà điện thoại đang dùng', 'One of the 32 navigation satellites phones rely on'], el: ['2026-12-27T00:00:00Z', 2.00571559, 0.01668, 54.2, 72.1, 0, 235.6, 0] },
        { id: 'starlink', name: ['STARLINK', 'STARLINK'], about: ['Vệ tinh Internet của SpaceX', "SpaceX's internet satellite"], el: ['2026-12-27T00:00:00Z', 15.3439, 0, 53.2, 165.6, 0, 215.8, 0] }
    ];
    // 32 vệ tinh GPS: độ nghiêng, điểm nút lên, vị trí trên quỹ đạo lúc 27/12/2026 (phần mười độ)
    const GPS = '548 2075 1814,548 2073 3152,547 2679 1155,550 3171 1758,547 2654 1394,547 1437 424,549 2064 1024,549 2664 22,545 1422 2916,563 199 3103,542 2008 684,536 1357 1684,544 2611 2651,537 1414 2644,564 3240 582,555 808 3582,571 235 882,531 1962 3550,538 2591 2352,571 234 1958,557 818 1335,558 846 254,555 3235 2896,568 215 2269,540 2030 2047,551 3247 286,551 1409 684,548 3263 1500,553 234 3358,552 810 2567,549 2002 984';

    // ---------- vị trí ----------
    // Quỹ đạo Kepler, thêm độ dẹt của Trái Đất làm mặt phẳng quỹ đạo xoay dần (J2) và không khí hãm làm bay nhanh dần
    function orbit([at, n, e, inc, node, arg, mean, drag], born = Date.parse(at)) {
        const a = Math.cbrt(MU / (n * TAU / 86400) ** 2), i = inc * RAD, k = 1.5 * J2 * (EARTH / a) ** 2 / (1 - e * e) ** 2 * n * TAU;
        return { born, n, e, a, drag, ci: Math.cos(i), si: Math.sin(i), node: node * RAD, arg: arg * RAD, mean: mean * RAD, dNode: -k * Math.cos(i), dArg: k * (2 - 2.5 * Math.sin(i) ** 2) };
    }
    // Kinh tuyến gốc trong globe.js không tính độ đảo của trục Trái Đất, nên xoay quỹ đạo theo cho khớp với mặt đất
    const nudge = ms => -0.0000351 * ((ms - J2000) / DAY) * RAD;
    const frame = (x, y, z) => [x, y * Math.cos(TILT) + z * Math.sin(TILT), z * Math.cos(TILT) - y * Math.sin(TILT)];      // từ mặt phẳng xích đạo sang hoàng đạo
    function locate(o, ms) {
        const d = (ms - o.born) / DAY, near = Math.max(-20, Math.min(20, d)), M = o.mean + ((o.n * d + (o.drag || 0) * near * near) % 1) * TAU;
        let E = M;
        for (let i = 0; i < 3 && o.e; i++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
        const v = o.e ? 2 * Math.atan2(Math.sqrt(1 + o.e) * Math.sin(E / 2), Math.sqrt(1 - o.e) * Math.cos(E / 2)) : M;
        return along(o, d, v + o.arg + o.dArg * d, o.a * (1 - o.e * Math.cos(E)), ms);
    }
    function along(o, d, u, km, ms) {
        const node = o.node + o.dNode * d + nudge(ms), cn = Math.cos(node), sn = Math.sin(node), cu = Math.cos(u), su = Math.sin(u);
        return { km, u, d, dir: frame(cn * cu - sn * su * o.ci, sn * cu + cn * su * o.ci, su * o.si), ahead: frame(-cn * su - sn * cu * o.ci, -sn * su + cn * cu * o.ci, cu * o.si) };
    }
    const many = (text, born, extra) => text.split(',').map(s => { const v = s.split(' ').map(Number); return orbit([0, v[3] === undefined ? extra : extra + v[3] * 1e-4, 0, v[0] / 10, v[1] / 10, 0, v[2] / 10, 0], born); });
    for (const s of LIST) s.path = orbit(s.el);
    let gps = many(GPS, Date.UTC(2026, 11, 27), 2.00563), star = [], count = 0;
    // Thay số liệu ghi sẵn bằng số liệu lấy hôm nay
    fetch('https://raw.githubusercontent.com/Pham-Nhut-An/Pham-Nhut-An.github.io/so-lieu/ve-tinh.json').then(r => (r.ok ? r.json() : null)).then(data => {
        if (!data) return;
        for (const s of LIST) {
            const v = data.named[s.no];
            if (v && v[0] > s.path.born) s.path = orbit(v, v[0]);
        }
        gps = many(data.gps, data.at, 2.00563);
        star = many(data.star, data.at, 15);
        count = data.count;
    }).catch(() => { /* không có mạng thì dùng số liệu ghi sẵn */ });
    const speed = s => Math.sqrt(MU * (2 / s.now.km - 1 / s.path.a)) * 3600;

    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const smooth = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
    // Vẽ cách tâm bao xa: các vệ tinh bay thấp nâng cao lên cho dễ thấy, vệ tinh ở xa kéo lại gần
    const lift = km => 1 + 0.42 * Math.pow(Math.log(km / EARTH), 0.6);
    // Có đang được Mặt Trời chiếu không, hay nằm trong bóng Trái Đất
    const lit = (p, sun) => { const h = dot(p.dir, sun); return h > 0 || p.km * Math.sqrt(1 - h * h) > EARTH; };

    // Lần tới nhìn thấy bằng mắt thường: trời ở dưới đất đã tối mà vệ tinh trên cao còn nắng
    function sighting(s, from, ground, sunAt) {
        let best = null;
        for (let ms = from; ms < from + 7 * DAY; ms += 30000) {
            const p = locate(s.path, ms), me = ground(ms, ...HOME), up = dot(p.dir, me) * p.km - 6371;
            if (up <= 0) { if (best) return best; continue; }
            const far = Math.sqrt(p.km * p.km + 6371 * 6371 - 2 * p.km * 6371 * dot(p.dir, me)), high = Math.asin(up / far) / RAD;
            if (high < 10) { if (best) return best; ms += high < -5 ? 30000 : 0; continue; }
            const sun = sunAt(ms);
            if (dot(me, sun) > -0.105 || !lit(p, sun)) continue;
            if (high > 25 && (!best || high > best.high)) best = { ms, high, dir: p.dir.map((v, i) => v * p.km - me[i] * 6371), me };
        }
        return best;
    }

    // ---------- mô hình ----------
    // x: hướng bay, y: ngang, z: hướng lên trời
    const GOLD = [214, 164, 74], WHITE = [232, 234, 238], GREY = [150, 156, 166], CELL = [38, 62, 128], COPPER = [186, 124, 58], DARK = [58, 62, 74];
    const box = (x, y, z, a, b, c, col, cell) => {
        const f = (n, u, v) => ({ n, col, cell, at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + (n[0] + u[0] * p + v[0] * q) * a / 2, y + (n[1] + u[1] * p + v[1] * q) * b / 2, z + (n[2] + u[2] * p + v[2] * q) * c / 2]) });
        return [f([1, 0, 0], [0, 1, 0], [0, 0, 1]), f([-1, 0, 0], [0, 1, 0], [0, 0, 1]), f([0, 1, 0], [1, 0, 0], [0, 0, 1]), f([0, -1, 0], [1, 0, 0], [0, 0, 1]), f([0, 0, 1], [1, 0, 0], [0, 1, 0]), f([0, 0, -1], [1, 0, 0], [0, 1, 0])];
    };
    const AXES = { x: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], y: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], z: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] };
    // Ống tròn dọc theo một trục, hai đầu to nhỏ khác nhau được
    const tube = (axis, x, y, z, r, len, col, r2 = r, cap = col, N = 12) => {
        const [n, u, v] = AXES[axis], out = [], ring = (h, q) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [0, 1, 2].map(k => [x, y, z][k] + n[k] * h + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * q); }), A = ring(-len / 2, r), B = ring(len / 2, r2);
        for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = (i + 0.5) / N * TAU; out.push({ n: [0, 1, 2].map(k => u[k] * Math.cos(a) + v[k] * Math.sin(a)), col, at: [A[i], A[j], B[j], B[i]] }); }
        out.push({ n: n.map(q => -q), col: cap, at: A }, { n, col: cap, at: B });
        return out;
    };
    const both = f => [1, -1].flatMap(f);
    const BUILD = {
        iss: () => [
            ...box(0, 0, 0.1, 0.05, 1.96, 0.05, GREY),
            ...[-0.9, -0.62, 0.62, 0.9].flatMap(y => both(s => both(t => box(s * 0.3, y + t * 0.052, 0.1, 0.5, 0.085, 0.012, COPPER, [10, 1])))),
            ...both(s => box(-0.17, s * 0.3, 0.1, 0.26, 0.13, 0.012, WHITE, [1, 3])),
            ...tube('x', -0.46, 0, 0, 0.062, 0.3, WHITE, 0.075), ...tube('x', -0.16, 0, 0, 0.062, 0.26, GREY), ...tube('x', 0.08, 0, 0, 0.075, 0.18, WHITE), ...tube('x', 0.29, 0, 0, 0.075, 0.22, WHITE), ...tube('x', 0.48, 0, 0, 0.075, 0.14, GREY),
            ...tube('y', 0.48, 0.18, 0, 0.075, 0.2, WHITE), ...tube('y', 0.48, -0.21, 0, 0.075, 0.26, WHITE), ...both(s => box(-0.44, s * 0.2, 0, 0.09, 0.26, 0.012, CELL, [1, 4]))
        ],
        css: () => [
            ...tube('x', 0.2, 0, 0, 0.1, 0.5, WHITE), ...tube('x', -0.2, 0, 0, 0.075, 0.34, WHITE), ...tube('x', 0.5, 0, 0, 0.1, 0.14, GREY, 0.07), ...tube('x', -0.5, 0, 0, 0.07, 0.26, GREY),
            ...both(s => tube('y', 0.5, s * 0.4, 0, 0.09, 0.62, WHITE)), ...both(s => tube('y', 0.5, s * 0.78, 0, 0.045, 0.16, GREY)),
            ...both(s => both(t => box(0.5 + t * 0.36, s * 0.86, 0, 0.6, 0.15, 0.012, GOLD, [9, 2]))), ...both(s => box(-0.22, s * 0.27, 0, 0.13, 0.36, 0.012, CELL, [2, 6])), ...both(s => box(-0.55, s * 0.17, 0, 0.09, 0.2, 0.012, CELL, [2, 4]))
        ],
        hubble: () => [
            ...tube('x', 0.2, 0, 0, 0.2, 0.86, [208, 212, 220]), ...tube('x', -0.42, 0, 0, 0.27, 0.42, [186, 190, 200]), ...tube('x', 0.64, 0, 0, 0.205, 0.03, DARK, 0.205, [22, 24, 32]), ...box(0.72, 0, 0.26, 0.03, 0.38, 0.38, [214, 218, 226]),
            ...both(s => box(0, s * 0.33, 0, 0.04, 0.3, 0.04, GREY)), ...both(s => box(0, s * 0.68, 0, 0.72, 0.42, 0.015, CELL, [4, 5])), ...both(s => tube('z', 0.1, 0, s * 0.42, 0.02, 0.4, GREY, 0.02, GREY, 6))
        ],
        vnredsat: () => [
            ...box(0, -0.35, 0, 0.54, 0.54, 0.62, GOLD), ...tube('z', 0, -0.35, -0.42, 0.17, 0.24, DARK, 0.17, [20, 22, 30]), ...box(0, -0.35, 0.325, 0.36, 0.36, 0.03, WHITE), ...tube('z', 0.17, -0.5, 0.42, 0.03, 0.2, WHITE, 0.03, WHITE, 6),
            ...box(0, 0.02, 0.1, 0.05, 0.22, 0.05, GREY), ...box(0, 0.55, 0.1, 0.56, 0.86, 0.02, CELL, [5, 7])
        ],
        vinasat: () => [
            ...box(0, 0, 0, 0.34, 0.34, 0.5, GOLD), ...both(s => box(0, s * 0.24, 0, 0.04, 0.16, 0.04, GREY)), ...both(s => box(0, s * 0.64, 0, 0.25, 0.68, 0.014, CELL, [3, 12])),
            ...both(s => tube('x', s * 0.29, 0, -0.14, s > 0 ? 0.06 : 0.22, 0.09, WHITE, s > 0 ? 0.22 : 0.06)), ...tube('z', 0, 0, -0.34, 0.05, 0.18, WHITE, 0.09)
        ],
        himawari: () => [
            ...box(0, -0.25, 0, 0.4, 0.4, 0.5, GOLD), ...tube('z', 0.05, -0.25, -0.33, 0.12, 0.18, DARK, 0.12, [18, 20, 28]), ...tube('x', -0.27, -0.25, -0.12, 0.19, 0.08, WHITE, 0.05),
            ...box(0, 0.04, 0, 0.04, 0.2, 0.04, GREY), ...box(0, 0.54, 0, 0.36, 0.84, 0.016, CELL, [4, 9]), ...box(0, -0.66, 0, 0.03, 0.44, 0.03, GREY), ...box(0, -0.9, 0, 0.14, 0.14, 0.14, WHITE)
        ],
        gps: () => [
            ...box(0, 0, 0, 0.42, 0.36, 0.42, GOLD), ...both(s => box(0, s * 0.25, 0, 0.04, 0.16, 0.04, GREY)), ...both(s => both(t => box(0, s * (0.62 + t * 0.165), 0, 0.36, 0.31, 0.014, CELL, [4, 4]))),
            ...[-0.12, 0, 0.12].flatMap(x => [-0.1, 0.1].flatMap(y => tube('z', x, y, -0.29, 0.04, 0.18, WHITE, 0.03, GREY, 6)))
        ],
        starlink: () => [...box(0, 0, 0, 0.62, 0.42, 0.05, [196, 200, 208], [3, 2]), ...both(s => box(0, s * 0.25, 0.03, 0.05, 0.1, 0.03, GREY)), ...both(s => box(0, s * 0.64, 0.04, 0.4, 0.68, 0.012, CELL, [3, 9]))]
    };
    const built = {};

    // X, Y, Z: ba trục của mô hình nhìn trên màn hình; sun: hướng Mặt Trời trên màn hình; dark: đang ở trong bóng Trái Đất
    function model(c, id, x, y, u, X, Y, Z, sun, dark) {
        const faces = built[id] ||= BUILD[id](), show = [];
        const turn = p => [0, 1, 2].map(k => X[k] * p[0] + Y[k] * p[1] + Z[k] * p[2]);
        for (const f of faces) {
            const n = turn(f.n);
            if (n[2] <= 0.01) continue;
            const at = f.at.map(turn);
            show.push({ f, n, at, z: at.reduce((s, p) => s + p[2], 0) / at.length });
        }
        show.sort((a, b) => a.z - b.z);
        c.lineJoin = 'round';
        for (const { f, n, at } of show) {
            const day = dark ? 0 : Math.max(0, dot(n, sun)), glow = dark ? 0.3 : 0.42 + day * 0.78, shine = f.cell && day > 0.8 ? (day - 0.8) * 260 : 0;
            c.fillStyle = `rgb(${f.col.map((v, i) => Math.min(255, v * glow * (dark ? [0.8, 0.95, 1.25][i] : 1) + shine) | 0)})`;
            c.beginPath();
            at.forEach((p, i) => (i ? c.lineTo(x + p[0] * u, y - p[1] * u) : c.moveTo(x + p[0] * u, y - p[1] * u)));
            c.closePath();
            c.fill();
            if (u < 26) continue;
            c.strokeStyle = c.fillStyle; c.lineWidth = 0.6; c.stroke();        // lấp khe hở giữa các mặt
            if (!f.cell || Math.abs(f.n[2]) < 0.9) continue;
            // Lưới của tấm pin mặt trời
            const [q, r] = f.cell, spot = (s, t) => [0, 1].map(k => (at[0][k] * (1 - s) + at[1][k] * s) * (1 - t) + (at[3][k] * (1 - s) + at[2][k] * s) * t), line = (a, b) => { c.moveTo(x + a[0] * u, y - a[1] * u); c.lineTo(x + b[0] * u, y - b[1] * u); };
            c.strokeStyle = dark ? 'rgba(170, 190, 230, 0.16)' : 'rgba(255, 240, 214, 0.34)'; c.lineWidth = 0.7;
            c.beginPath();
            for (let i = 0; i <= q; i++) line(spot(i / q, 0), spot(i / q, 1));
            for (let i = 0; i <= r; i++) line(spot(0, i / r), spot(1, i / r));
            c.stroke();
        }
    }

    // ---------- vẽ quanh Trái Đất ----------
    let shown = true, age = 0, grow = {}, spots = [], spin = 0;
    const TURN = 4.2;           // giây bay vào chỗ lúc mới mở

    // Vị trí lúc này. Mới mở thì các vệ tinh bay vút theo quỹ đạo rồi chậm lại đúng chỗ thật.
    function step(ms, dt, ready, chosen) {
        age = shown && ready ? Math.min(TURN, age + dt) : ready ? Math.max(0, Math.min(age, 1) - dt * 1.6) : 0;
        spin += dt * 0.25;
        const q = reduceShake.matches ? 1 : age / TURN, late = Math.pow(1 - q, 3) * 50 * 60000;
        for (const s of LIST) {
            s.now = locate(s.path, ms - late);
            grow[s.id] = Math.max(0, Math.min(1, (grow[s.id] || 0) + (s === chosen ? dt : -dt * 1.6) / (reduceShake.matches ? 0.01 : 1)));
        }
        return late;
    }

    function draw(c, F, a, chosen, hover) {
        spots = [];
        const { x, y, r, see, ms, low, late } = F, seen = a * smooth(0, 0.7, age);
        if (seen <= 0.01) return;
        const narrow = width < 640, sun = F.sun, side = see(sun), put = (p, d) => { const v = see(p.dir), k = d ?? lift(p.km); return { x: x + v[0] * k * r, y: y - v[1] * k * r, z: v[2], hid: v[2] < 0 && Math.hypot(v[0], v[1]) * k < 1 }; };
        const small = (narrow ? 8 : 10.5) * (1 + low * 0.9), big = Math.min(124, width * 0.23, height * 0.17);
        // Sát mặt đất thì chỉ còn những vệ tinh ở phần trời, cho khỏi che thành phố
        const veil = p => (p.z > 0 && Math.hypot(p.x - x, p.y - y) < r ? 1 - smooth(0.5, 0.75, low) : 1);
        c.save();
        // Starlink và GPS: mỗi chấm một vệ tinh
        for (const [list, size, hue, jump] of [[star, 1.25, '176, 206, 255', narrow ? 2 : 1], [gps, 2, '255, 206, 120', 1]]) for (const near of [true, false]) {
            c.fillStyle = `rgba(${hue}, ${(seen * (near ? 0.8 * (1 - smooth(0.5, 0.75, low)) : 0.42)).toFixed(3)})`;
            c.beginPath();
            for (let i = 0; i < list.length; i += jump) {
                const o = list[i], d = (ms - late - o.born) / DAY, p = put(along(o, d, o.mean + ((o.n * d) % 1) * TAU + o.dArg * d, o.a, ms));
                if (!p.hid && (p.z > 0) === near) c.rect(p.x - size / 2, p.y - size / 2, size, size);
            }
            c.fill();
        }
        const list = LIST.map(s => ({ s, p: put(s.now), g: 1 - Math.pow(1 - grow[s.id], 3) }));
        // Vệt đuôi dọc quỹ đạo; vệ tinh đang chọn thì hiện cả vòng
        c.lineCap = 'round';
        for (const { s, g } of list) {
            const fixed = s.path.n < 1.1, on = s === chosen || s === hover;
            if (fixed && !on && !g) continue;
            const N = on || g ? 72 : 16, arc = on || g ? TAU : 1.25;
            let last = null;
            for (let i = 0; i <= N; i++) {
                const p = put(along(s.path, s.now.d, s.now.u - i / N * arc, s.now.km, ms));
                if (last && !p.hid && !last.hid) {
                    const tail = Math.max(0, 1 - i / N * arc / 1.25);
                    c.strokeStyle = `rgba(150, 200, 255, ${(seen * veil(p) * (p.z > 0 ? 1 : 0.5) * (tail * 0.55 + (on ? 0.3 : g * 0.3))).toFixed(3)})`;
                    c.lineWidth = 0.7 + tail * 0.9;
                    c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(p.x, p.y); c.stroke();
                }
                last = p;
            }
        }
        // Dây dọi từ vệ tinh đang chọn xuống mặt đất
        for (const { s, p, g } of list) if (g > 0.05 && p.z > 0) {
            const q = put(s.now, 1);
            c.strokeStyle = `rgba(255, 255, 255, ${0.5 * g * seen})`; c.lineWidth = 1; c.setLineDash([3, 4]);
            c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
            c.setLineDash([]);
            c.beginPath(); c.arc(q.x, q.y, 3.5, 0, TAU); c.stroke();
        }
        list.sort((m, n) => m.g - n.g || m.p.z - n.p.z);
        for (const { s, p, g } of list) {
            const fade = Math.max(veil(p), g) * seen;
            if (p.hid || fade < 0.02) continue;
            const u = small + (big - small) * g + (s === hover ? 2 : 0);
            if (p.x < -u || p.x > width + u || p.y < -u || p.y > height + u) continue;
            // Lúc nhỏ thì xoay cho dễ nhận ra, lúc chọn thì xoay chậm quanh trục đứng
            const w = spin + s.path.node, tip = 0.62 + 0.2 * Math.sin(spin * 0.7), X = [Math.cos(w), Math.sin(w) * Math.sin(tip), -Math.sin(w) * Math.cos(tip)], Y = [-Math.sin(w), Math.cos(w) * Math.sin(tip), -Math.cos(w) * Math.cos(tip)], Z = [0, Math.cos(tip), Math.sin(tip)];
            c.globalAlpha = fade;
            model(c, s.id, p.x, p.y, u, X, Y, Z, side, !lit(s.now, sun));
            c.globalAlpha = 1;
            spots.push({ sat: s, x: p.x, y: p.y, u });
        }
        // Tên
        c.font = '600 9px "JetBrains Mono", monospace';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 4;
        const taken = [];
        for (const { sat, x: sx, y: sy, u } of [...spots].reverse()) {
            if (grow[sat.id] > 0.3) continue;
            const text = T(...sat.name), wide = c.measureText(text).width / 2 + 3, ty = sy + u + 7;
            if (sat !== hover && taken.some(q => Math.abs(q[0] - sx) < q[2] + wide && Math.abs(q[1] - ty) < 10)) continue;
            taken.push([sx, ty, wide]);
            c.globalAlpha = seen * (1 - smooth(0, 0.3, grow[sat.id]));
            c.fillStyle = sat === hover ? '#ffffff' : 'rgba(190, 218, 255, 0.92)';
            c.fillText(text, Math.max(wide, Math.min(width - wide, sx)), ty);
        }
        c.restore();
    }

    const at = (x, y) => {
        let best = null, gap = Infinity;
        for (const s of spots) { const d = Math.hypot(x - s.x, y - s.y); if (d < Math.max(16, s.u) && d < gap) { best = s.sat; gap = d; } }
        return best;
    };

    return { box, tube, BUILD, forget: (...ids) => ids.forEach(id => delete built[id]), LIST, locate, sighting, speed, lit, step, draw, model, at, get count() { return count; }, get dots() { return width < 640 ? Math.ceil(star.length / 2) : star.length; }, get age() { return age; }, get shown() { return shown; }, set shown(v) { shown = v; }, get spots() { return spots; }, grown: s => grow[s.id] || 0 };
})();
