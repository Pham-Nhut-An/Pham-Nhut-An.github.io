/* Hệ Mặt Trời thật: cứ lần nổ thứ ba (EVERY) thì mảnh vụn thành Mặt Trời và 8 hành tinh ngoài đời, thay cho hệ ngẫu nhiên.
   - Vị trí: tính từ số liệu quỹ đạo của NASA JPL (ORBITS) cho đúng ngày đang hiện trên màn hình, nhìn từ phía bắc xuống.
   - Kích thước: tám hành tinh đúng tỉ lệ với nhau. Khoảng cách xếp theo thang logarit và Mặt Trời vẽ nhỏ lại, nếu không thì
     chẳng màn hình nào chứa nổi. Hành tinh quá nhỏ thì trỏ vào để xem thẻ thông tin, bấm vào để phóng to (globe.js).
   Mở thẳng cảnh này: thêm #he-mat-troi vào sau địa chỉ trang, hoặc bấm ô đếm hành tinh trên thanh menu (nút ẩn), bấm lần nữa thì về hố đen.
   Hai chế độ: Hôm nay (hành tinh đứng đúng chỗ của lúc này) và Ngày trôi (mỗi giây là một ngày, hành tinh tự quay đúng nhịp thật).
   nova.js gọi next lúc nổ; main.js gọi step, place, orbit, pull, home, drawSun, labels. Mặt Trời nằm trong shader (hàm sun ở index.html).
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Solar = (() => {
    const EVERY = 3;
    const PACE = 1, NEARBY = 1 / 24;       // chế độ Ngày trôi: số ngày mỗi giây; đang phóng to một hành tinh thì mỗi giây là một giờ
    const SINK = 1.35, RISE = 2.5;          // nút ẩn: giây gom cảnh cũ về một chấm sáng, rồi giây cảnh mới lớn lên từ chấm đó
    const SUN = 0.5;            // bán kính Mặt Trời so với hố đen
    // Màu ánh sáng Mặt Trời và màu chữ, đổi theo tông của trang: vàng cam hoặc xanh dương
    const tint = (warm, cool) => warm.map((v, i) => Math.round(v + (cool[i] - v) * currentTheme));
    const light = () => ({ core: tint([255, 246, 226], [230, 243, 255]), mid: tint([255, 206, 138], [120, 192, 255]) });
    const ink = () => `rgb(${tint([255, 217, 160], [186, 230, 253]).join(', ')})`;

    // ssd.jpl.nasa.gov/planets/approx_pos.html, bảng 1 (đúng cho năm 1800 tới 2050):
    // bán trục lớn (AU), độ dẹt, độ nghiêng, kinh độ trung bình, kinh độ cận nhật, kinh độ nút lên (độ); hàng sau là mức đổi mỗi thế kỷ
    const ORBITS = {
        mercury: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
        venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255], [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
        earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]],
        mars: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
        jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
        saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
        uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503], [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
        neptune: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]]
    };

    // km: bán kính trung bình, days: chu kỳ quanh Mặt Trời, spin: số ngày tự quay một vòng, âm là quay ngược (ssd.jpl.nasa.gov/planets/phys_par.html). tilt: độ nghiêng trục.
    // spinSpeed âm là quay từ tây sang đông; Sao Kim và Sao Thiên Vương quay ngược.
    const BODIES = [
        { type: 'mercury', name: ['SAO THỦY', 'MERCURY'], km: 2439.4, days: 87.97, spin: 58.6462, tilt: 0, spinSpeed: -0.08, atmoColor: [150, 146, 140], debrisA: [196, 184, 170], debrisB: [140, 122, 108] },
        { type: 'venus', name: ['SAO KIM', 'VENUS'], km: 6051.8, days: 224.7, spin: -243.018, tilt: 3, spinSpeed: 0.05 },
        { type: 'earth', name: ['TRÁI ĐẤT', 'EARTH'], km: 6371, days: 365.25, spin: 0.99727, tilt: 23.4, spinSpeed: -0.42 },
        { type: 'mars', name: ['SAO HỎA', 'MARS'], km: 3389.5, days: 686.98, spin: 1.02596, tilt: 25.2, spinSpeed: -0.40 },
        { type: 'jupiter', name: ['SAO MỘC', 'JUPITER'], km: 69911, days: 4332.8, spin: 0.41354, tilt: 3.1, spinSpeed: -0.70 },
        { type: 'saturn', name: ['SAO THỔ', 'SATURN'], km: 58232, days: 10755.7, spin: 0.44401, tilt: 26.7, spinSpeed: -0.62 },
        { type: 'uranus', name: ['SAO THIÊN VƯƠNG', 'URANUS'], km: 25362, days: 30687, spin: -0.71833, tilt: 82, spinSpeed: 0.46, atmoColor: [156, 226, 232], debrisA: [164, 236, 238], debrisB: [92, 176, 200] },
        { type: 'neptune', name: ['SAO HẢI VƯƠNG', 'NEPTUNE'], km: 24622, days: 60190, spin: 0.67125, tilt: 28.3, spinSpeed: -0.48 }
    ];

    const RAD = Math.PI / 180, DAY = 86400000, J2000 = Date.UTC(2000, 0, 1, 12);
    const NEAR = Math.log(0.36), FAR = Math.log(30.4);
    let bar = 62, checked = 0;      // mép dưới thanh menu, đo lại mỗi giây vì màn hình hẹp thì menu xuống hai hàng
    let mode = 'today', ahead = 0, rush = 0, back = 0;     // ahead: đang lệch hôm nay bao nhiêu mili giây; rush: 0 tới 1, lấy đà
    let swap = -1, waiting = false, shown = false, trip = null;       // trip: giờ do cảnh giao thừa đặt (year.js)
    let blasts = 0, on = false, view = 0, clock = 0, age = 0, fit = { inner: 0.86, outer: 5, unit: 28, pitch: 0.5 };

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smooth = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const mix = (a, b, k) => a + (b - a) * k;

    // Thông số quỹ đạo của một hành tinh vào ngày ms
    function elements(type, ms) {
        const T0 = (ms - J2000) / DAY / 36525, [base, rate] = ORBITS[type];
        const [a, e, tilt, mean, peri, node] = base.map((v, i) => v + rate[i] * T0);
        return { a, e, tilt: tilt * RAD, mean: mean * RAD, peri: peri * RAD, node: node * RAD };
    }

    // Kinh độ nhìn từ Mặt Trời (radian) và khoảng cách (AU): giải phương trình Kepler
    function locate(type, ms) {
        const o = elements(type, ms), M = Math.atan2(Math.sin(o.mean - o.peri), Math.cos(o.mean - o.peri));
        let E = M + o.e * Math.sin(M);
        for (let i = 0; i < 6; i++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
        const au = o.a * (1 - o.e * Math.cos(E));
        const u = Math.atan2(Math.sqrt(1 - o.e * o.e) * Math.sin(E), Math.cos(E) - o.e) + o.peri - o.node;     // góc tính từ nút lên
        return { lon: o.node + Math.atan2(Math.sin(u) * Math.cos(o.tilt), Math.cos(u)), au };
    }

    // AU đổi ra số bán kính hố đen trên màn hình, theo thang logarit
    const spread = au => mix(fit.inner, fit.outer, (Math.log(au) - NEAR) / (FAR - NEAR));

    // Quỹ đạo ở góc a: hình elip thật, không phải đường tròn
    function orbit(p, a) {
        const o = p.path;
        return Math.max(0.1, spread(o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(a - p.twist - o.peri))) - p.sink);
    }

    // Vừa khít màn hình: màn hình dọc thì nhìn gần như từ trên xuống, màn hình ngang thì nhìn nghiêng
    function measure() {
        const hole = Math.max(54, Math.min(width, height) * 0.145), narrow = width < 640;
        const outer = Math.min(5.3, (width / 2 - (narrow ? 14 : 60)) / hole);
        fit = { inner: narrow ? 0.8 : 0.86, outer, unit: Math.max(13, Math.min(34, outer * hole * 0.058)), pitch: Math.max(0.3, Math.min(0.94, Math.min(height * (narrow ? 0.33 : 0.35), height * 0.45 - bar - 18) / (outer * hole))) };     // hành tinh xa nhất không chui dưới thanh menu
    }

    // Gọi mỗi lần nổ. Tới lượt thì trả về bộ hành tinh thật, chưa tới thì trả về null
    function next() {
        on = ++blasts % EVERY === 0;
        if (on) open();
        return on ? specs() : null;
    }
    function open() {
        on = true;
        clock = Date.now();
        age = ahead = rush = 0;
        mode = 'today';
        measure();
    }
    // Mở thẳng, không cần nổ
    function show() {
        open();
        view = 1;
        if (!reduceShake.matches) swap = Math.max(swap, SINK);
        blasts = 0;             // kéo hết vào Mặt Trời thì lần nổ kế tiếp trở về hố đen
        return specs();
    }

    // Nút ẩn: hành tinh xoáy vào giữa, Mặt Trời hoặc hố đen co lại thành một chấm sáng, rồi cảnh kia lớn dần lên từ chính chấm đó
    // plain: chuyển cảnh kiểu thường, không rơi xuyên hố đen
    function toggle(plain) {
        if (Nova.active || Run.active || Dive.active || swap >= 0 || waiting) return;
        draggedPlanet = hoveredPlanet = null;
        mouse.down = false;
        if (reduceShake.matches) { change(); return; }
        if (!on && plain !== true && Dive.start()) return;        // từ hố đen thì rơi xuyên qua nó (dive.js); lúc đang lái tàu thì chuyển cảnh như thường
        for (const { type } of BODIES) planetTextures[type] ||= createPlanetTexture(type);      // vẽ sẵn để lúc đổi cảnh không khựng
        waiting = true;         // đang phóng to một hành tinh thì lùi ra trước đã
        if (Globe.on) Globe.close();
    }
    function change() {
        Globe.close(true);
        if (on) { on = false; view = 0; initPlanets(); } else initPlanets(show());
        if (reduceShake.matches) return;
        flare = 1.4;
        Sfx.play('bloom');
        const { core, mid } = light(), far = Math.max(width, height);
        for (let i = 0; i < 3; i++) shockwaves.push({ x: currentCx, y: currentCy, r: 6, maxR: far * (0.22 + i * 0.16), alpha: 0.85, color: i ? mid : core });
        spawnSparks(currentCx, currentCy, 60, false, 2.1, core, mid);
    }
    // Hình dạng Mặt Trời hoặc hố đen trong lúc chuyển cảnh, cùng kiểu với state ở nova.js
    function shape() {
        if (swap < 0) return null;
        if (swap < SINK) {
            const q = swap / SINK, crush = smooth(0.42, 1, q);
            return { surge: 1.5 * smooth(0, 0.7, q), flare: 1.1 * q * q, scale: (1 + 0.14 * smooth(0, 0.42, q)) * (1 - 0.975 * crush), birth: [1, 0, 1, 0], sun: 1 - 0.6 * smooth(0.2, 0.9, q), shake: 3 * q * q, tracks: 1 - smooth(0, 0.55, q) };
        }
        const t = swap - SINK, q = t / RISE, gas = smooth(0, 0.08, q) * (1 - smooth(0.55, 1, q)), whirl = [0.1 + 3.6 * (1 - Math.exp(-t * 1.5)), t * 1.7 + 5 * (1 - Math.exp(-t * 1.2))];
        return on ? { surge: 0, flare: 0.9 * (1 - smooth(0, 0.5, q)), scale: 0.025 + 1.075 * smooth(0, 0.62, q) - 0.1 * smooth(0.6, 1, q), birth: [1, gas * 0.8, ...whirl], sun: smooth(0.05, 0.7, q), shake: 0, tracks: smooth(0.45, 1, q) }
            : { surge: 0.6 * (1 - q), flare: 0.7 * (1 - smooth(0, 0.6, q)), scale: 0.025 + 0.5 * smooth(0, 0.55, q) + 0.475 * smooth(0.35, 0.92, q), birth: [smooth(0.3, 0.88, q), gas, ...whirl], sun: 1, shake: 0, tracks: smooth(0.5, 1, q) };
    }
    // Hành tinh xoáy vào chấm sáng rồi xoáy ra từ đó, cái trước cái sau
    function gather(p, i, cx, cy, pitch) {
        if (swap < 0) return;
        const late = i / Math.max(1, planets.length - 1) * 0.3, into = swap < SINK;
        const k = clamp01(((into ? swap / SINK : (swap - SINK) / RISE * 1.12) - late) / 0.7), g = into ? Math.pow(k, 2.6) : Math.pow(1 - k, 3);
        const a = (into ? 2.8 : -3.4) * g, dx = p.sx - cx, dy = (p.sy - cy) / pitch;
        p.sx = cx + (dx * Math.cos(a) - dy * Math.sin(a)) * (1 - g);
        p.sy = cy + (dx * Math.sin(a) + dy * Math.cos(a)) * (1 - g) * pitch;
        p.scale *= 1 - 0.94 * g;
        p.seen = !into ? (g > 0.01 ? 0 : p.seen) : p.real ? Math.min(p.seen || 0, 1 - smooth(0, 0.25, swap / SINK)) : (p.seen || 0) + 0.2;      // tên mờ đi trước, tới nơi mới hiện
        if (g > 0.04 && g < 0.9 && Math.random() < 0.5) spawnSparks(p.sx, p.sy, 1, into, 0.5, p.debrisA, p.debrisB);
    }
    // Chấm sáng lúc hai cảnh nối nhau, có vệt sáng ngang như ống kính máy quay
    function drawSwap(c, cx, cy) {
        if (swap < 0) return;
        const t = swap - SINK, a = t < 0 ? smooth(-0.55, 0, t) : (1 - smooth(0, 0.9, t)) ** 1.6;
        if (a <= 0) return;
        const { core, mid } = light(), unit = Math.min(width, height), r = unit * (t < 0 ? 0.05 + 0.1 * a : 0.15 + 0.3 * smooth(0, 0.7, t)), g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
        c.save();
        c.globalCompositeOperation = 'lighter';
        g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
        g.addColorStop(0.16, `rgba(${core.join(', ')}, ${a * 0.8})`);
        g.addColorStop(0.42, `rgba(${mid.join(', ')}, ${a * 0.2})`);
        g.addColorStop(0.7, `rgba(${mid.join(', ')}, ${a * 0.05})`);
        g.addColorStop(1, `rgba(${mid.join(', ')}, 0)`);
        c.fillStyle = g;
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
        const len = width * (0.08 + 0.42 * (t < 0 ? a * a : 1)), h = Math.max(1.2, unit * 0.006 * a), s = c.createRadialGradient(0, 0, 0, 0, 0, len);
        s.addColorStop(0, `rgba(${core.join(', ')}, ${a * 0.95})`);
        s.addColorStop(0.35, `rgba(${mid.join(', ')}, ${a * 0.4})`);
        s.addColorStop(1, `rgba(${mid.join(', ')}, 0)`);
        c.translate(cx, cy); c.scale(1, h / len);
        c.fillStyle = s;
        c.beginPath(); c.arc(0, 0, len, 0, Math.PI * 2); c.fill();
        c.restore();
    }

    // Hai nút Hôm nay, Ngày trôi (index.html) chỉ hiện khi đang ở Hệ Mặt Trời
    function setMode(name) {
        mode = name;
        back = Math.abs(ahead);
        buttons();
    }
    function buttons() {
        for (const el of document.querySelectorAll('[data-act^="Solar.mode"]')) {
            const active = el.dataset.act.endsWith(mode);
            el.hidden = !shown;
            el.setAttribute('aria-pressed', active);
            el.style.color = active ? 'var(--accent-secondary)' : '';
            el.style.borderColor = active ? 'var(--accent-primary)' : '';
        }
    }
    const pace = () => (Globe.on ? NEARBY : PACE);
    function tick(dt) {
        const run = mode === 'run' && !Nova.active && remainingPlanets > 0;
        rush = clamp01(rush + (run ? dt : -dt) / 2.5);
        if (run && !mouse.down) ahead += dt * DAY * pace() * smooth(0, 1, rush);
        else if (mode === 'today' && ahead) {       // tua ngược về hôm nay
            const move = Math.min(ahead * 2.5, Math.max(150 * DAY, back / 4)) * dt;
            ahead = ahead < 4000 ? 0 : ahead - move;
        }
        clock = trip ?? Date.now() + ahead;
        if (clock > Date.UTC(2050, 0, 1)) setMode('today');         // số liệu ORBITS chỉ đúng tới năm 2050
    }
    const specs = () => BODIES.map(b => ({ ...PLANET_SPECS.find(p => p.type === b.type), ...b, real: true, radius: b.km / 69911 * fit.unit, rFactor: 1, sink: 0, twist: 0, away: 0, path: elements(b.type, clock), drift: b.spinSpeed }));

    function step(dt) {
        view = reduceShake.matches ? +on : clamp01(view + (on ? dt : -dt) / 2.4);
        if (waiting && !Globe.k) { waiting = false; swap = 0; Sfx.play('pull', { level: 1.2 }); }
        if (swap >= 0) {
            const before = swap;
            swap += dt;
            if (before < SINK && swap >= SINK) change();
            if (swap >= SINK + RISE) swap = -1;
        }
        if (shown !== (on && !Nova.active)) { shown = !shown; buttons(); }
        if (!on) return;
        if ((checked -= dt) <= 0) { checked = 1; bar = document.querySelector('header').getBoundingClientRect().bottom; }
        measure();
        if (!Nova.active && !(swap >= 0 && swap < SINK + RISE * 0.7)) age += dt;
        tick(dt);
        const pulling = mouse.down && !Nova.active;
        for (const p of planets) {
            if (!p.real) continue;
            const { lon, au } = locate(p.type, clock);
            p.path = elements(p.type, clock);
            if (!pulling) { p.sink *= Math.pow(0.12, dt); p.twist *= Math.pow(0.12, dt); }      // thả tay thì trôi về đúng chỗ
            p.au = au;
            p.spinSpeed = mix(p.drift, -256 * pace() * dt / p.spin, smooth(0, 1, rush));     // hôm nay thì quay chậm cho đẹp
            p.angle = lon + p.twist;
            p.rFactor = Math.max(0.1, spread(au) - p.sink);
            // Lúc mới thành còn phồng lên vì nóng, nguội thì co về đúng cỡ
            const size = p.km / 69911 * fit.unit;
            p.radius = mix(size, Math.max(size, 6), p.formAt ? 1 : p.molten * p.molten);
        }
    }

    // Nhấn giữ: kéo hành tinh xoáy dần vào Mặt Trời
    function pull(p, dt) {
        const force = Math.max(0, (surge - 0.2) / 0.8), near = Math.max(0, 1 - (p.rFactor - 0.6) / 1.2) * force;
        p.sink += 0.24 * fit.outer * force * dt * (1 + near);
        p.twist += 0.9 * force * dt / Math.max(0.5, p.rFactor);
        p.heat += (near * 0.6 - p.heat) * 0.06;
        p.stretch += (1 + near * 0.7 - p.stretch) * 0.12;
        if (Math.random() < 0.08 + near * 0.3) spawnSparks(p.sx, p.sy, 1, true, 0.6, p.debrisA, p.debrisB);
        if (p.rFactor < 0.62) startConsumption(p);
    }

    // Kéo ra rồi thả thì hành tinh lướt về chỗ thật của nó
    function drop(p) {
        p.state = 'orbiting';
        p.stretch = 1;
        p.away = 1;
        p.from = [p.sx, p.sy];
    }
    function home(p, dt) {
        if (!p.away) return;
        p.away = Math.max(0, p.away - dt / 0.9);
        const k = p.away * p.away * (3 - 2 * p.away);
        p.sx = mix(p.sx, p.from[0], k);
        p.sy = mix(p.sy, p.from[1], k);
    }

    // Bề mặt hai hành tinh mà hệ thường không có
    function paint(type, ctx, W, H) {
        if (type !== 'mercury' && type !== 'uranus') return false;
        const blob = (x, y, rx, ry, color) => {
            ctx.fillStyle = color;
            for (const dx of [-W, 0, W]) { ctx.beginPath(); ctx.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
        };
        const g = ctx.createLinearGradient(0, 0, 0, H), stops = type === 'mercury' ? ['#6f6a64', '#a39a8f', '#8d857b', '#676159'] : ['#8fd0d8', '#b9eef0', '#a5e2e8', '#7cc0cf'];
        stops.forEach((c, i) => g.addColorStop(i / 3, c));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        if (type === 'uranus') {        // gần như trơn, chỉ có dải mờ
            for (let i = 0; i < 9; i++) blob((i * 67) % W, 8 + i * 14, 90, 4, i % 2 ? 'rgba(255, 255, 255, 0.07)' : 'rgba(70, 150, 176, 0.08)');
            return true;
        }
        for (let i = 0; i < 26; i++) blob(Math.random() * W, Math.random() * H, 12 + Math.random() * 22, 7 + Math.random() * 10, i % 2 ? 'rgba(66, 60, 54, 0.14)' : 'rgba(214, 200, 182, 0.12)');
        for (let i = 0; i < 95; i++) {  // hố va chạm: vành sáng, lòng tối
            const x = Math.random() * W, y = 6 + Math.random() * (H - 12), r = 1 + Math.pow(Math.random(), 3) * 9;
            blob(x, y, r * 1.18, r * 1.18, 'rgba(222, 212, 198, 0.34)');
            blob(x + r * 0.12, y + r * 0.12, r, r, 'rgba(72, 65, 58, 0.5)');
        }
        return true;
    }

    // Mặt Trời dự phòng khi máy không có WebGL
    function drawSun(c, cx, cy, R) {
        c.fillStyle = '#020307';
        c.fillRect(0, 0, width, height);
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 3);
        const halo = tint([255, 140, 34], [48, 140, 255]).join(', ');
        g.addColorStop(0, `rgb(${tint([255, 251, 232], [240, 249, 255]).join(', ')})`); g.addColorStop(0.3, `rgb(${tint([255, 194, 74], [104, 190, 255]).join(', ')})`); g.addColorStop(0.335, `rgba(${halo}, 0.5)`); g.addColorStop(1, `rgba(${halo}, 0)`);
        c.fillStyle = g;
        c.beginPath(); c.arc(cx, cy, R * 3, 0, Math.PI * 2); c.fill();
    }

    const num = (v, digits = 0) => v.toLocaleString(T('vi-VN', 'en-US'), { maximumFractionDigits: digits });
    const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };

    // Tên cạnh từng hành tinh, chọn chỗ không đè lên nhau; trên cùng là ngày của vị trí đang vẽ
    function labels(c, cx, cy, R, pal, planetPitch) {
        if (!on || !planets.length || !planets[0].real || Globe.full) return;
        const shown = planets.filter(p => !p.formAt && (p.state === 'orbiting' || p.state === 'dragging'));
        c.save();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '600 10px "JetBrains Mono", monospace';
        const taken = shown.map(p => { const r = p.radius * p.scale * (p.hasRings ? 1.9 : 1); const m = Math.max(r, 6); return [p.sx - m, p.sy - m, p.sx + m, p.sy + m]; });
        taken.push([cx - R, cy - R, cx + R, cy + R]);
        const cost = b => taken.reduce((s, t) => s + Math.max(0, Math.min(b[2], t[2]) - Math.max(b[0], t[0])) * Math.max(0, Math.min(b[3], t[3]) - Math.max(b[1], t[1])), 0)
            + (b[0] < 4 || b[2] > width - 4 ? 400 : 0);
        for (const p of shown) {
            Globe.dots(c, p, planetPitch, clock, Math.min(1, (p.seen || 0) * (1 - p.molten)));
            const text = T(...p.name), w = c.measureText(text).width / 2 + 3, r = p.radius * p.scale, gap = r * (p.hasRings ? 1.5 : 1) + 11, side = r * (p.hasRings ? 2.4 : 1) + w + 5;
            const spots = [[0, gap], [0, -gap], [side, 0], [-side, 0], [side * 0.8, gap], [-side * 0.8, gap], [side * 0.8, -gap], [-side * 0.8, -gap]];
            const area = ([dx, dy]) => [p.sx + dx - w, p.sy + dy - 6, p.sx + dx + w, p.sy + dy + 6];
            let best = p.spot || 0;
            if (cost(area(spots[best])) > 0) best = spots.reduce((b, s, i) => { const v = cost(area(s)); return v < b[0] ? [v, i] : b; }, [Infinity, 0])[1];
            p.spot = best;
            taken.push(area(spots[best]));
            if (swap < 0 || swap > SINK) p.seen = Math.min(1, (p.seen || 0) + 0.02);
            if (r < 4 && p.state === 'orbiting' && p !== hoveredPlanet) {      // vòng đánh dấu cho hành tinh quá nhỏ
                c.globalAlpha = p.seen * 0.6;
                c.strokeStyle = `rgb(${p.atmoColor.join(', ')})`;
                c.lineWidth = 0.9;
                c.beginPath(); c.arc(p.sx, p.sy, 5.5, 0, Math.PI * 2); c.stroke();
            }
            c.globalAlpha = p.seen * (p === hoveredPlanet ? 1 : 0.72);
            c.fillStyle = '#dfe7f1';
            c.fillText(text, p.sx + spots[best][0], p.sy + spots[best][1]);
        }
        if (!Nova.active && remainingPlanets) {
            const a = clamp01(age / 1.2) * (swap >= 0 && swap < SINK ? 1 - smooth(0, 0.3, swap / SINK) : 1), day = new Date(clock).toLocaleDateString(T('vi-VN', 'en-GB'), { day: '2-digit', month: '2-digit', year: 'numeric' });
            const small = width < 640, x = small ? width / 2 : 30, top = bar + (small ? 18 : 32);
            if (!small) c.textAlign = 'left';
            c.globalAlpha = a;
            c.fillStyle = ink();
            c.font = '600 12px "JetBrains Mono", monospace';
            const now = !ahead && mode === 'today';
            c.fillText(now ? T(`HỆ MẶT TRỜI HÔM NAY ${day}`, `THE SOLAR SYSTEM TODAY ${day}`) : T(`HỆ MẶT TRỜI NGÀY ${day}`, `THE SOLAR SYSTEM ON ${day}`), x, top);
            c.globalAlpha = a * 0.62;
            c.fillStyle = '#dfe7f1';
            c.font = '500 10px "JetBrains Mono", monospace';
            const notes = [T('Hướng và cỡ 8 hành tinh đúng thật', 'Planet directions and sizes are real'), T('Khoảng cách thu gọn, Mặt Trời vẽ nhỏ', 'Distances compressed, Sun drawn small')];
            notes.forEach((t, i) => c.fillText(t, x, top + 18 + i * 14));
        }
        c.restore();
        const p = hoveredPlanet;
        if (p && p.real && !Globe.k && shown.includes(p) && p !== draggedPlanet && !p.away) card(c, p, cx, cy, pal, taken);
    }

    // Thẻ phóng to: hành tinh vẽ lớn kèm số liệu
    function card(c, p, cx, cy, pal) {
        const lines = [
            T(`Đường kính ${num(p.km * 2)} km`, `${num(p.km * 2)} km across`) + (p.type === 'earth' ? '' : T(` • ${num(p.km / 6371, 2)} × Trái Đất`, ` • ${num(p.km / 6371, 2)} × Earth`)),
            T(`Cách Mặt Trời ${num(p.au * 149.597871)} triệu km`, `${num(p.au * 149.597871)} million km from the Sun`),
            p.days < 1000 ? T(`Một năm dài ${num(p.days)} ngày`, `One year lasts ${num(p.days)} days`) : T(`Một năm dài ${num(p.days / 365.25, 1)} năm Trái Đất`, `One year lasts ${num(p.days / 365.25, 1)} Earth years`)
        ];
        c.save();
        c.font = '500 10px "JetBrains Mono", monospace';
        const lens = 78, w = Math.max(...lines.map(l => c.measureText(l).width)) + lens + 26, h = 84, r = p.radius * p.scale * (p.hasRings ? 1.6 : 1);
        const small = width < 640, x = small ? (width - w) / 2 : Math.max(8, Math.min(width - w - 8, p.sx - w / 2)), up = p.sy - r - 26 - h, y = small ? Math.min(height - 258, cy + (width / 2 - 14) * fit.pitch + 4) : p.sy < cy && up > bar + 8 ? up : p.sy + r + 26;     // né Mặt Trời, né thanh menu; điện thoại thì nằm dưới các quỹ đạo
        c.fillStyle = 'rgba(5, 8, 16, 0.86)';
        c.strokeStyle = ink().replace(')', ', 0.35)').replace('rgb', 'rgba');
        c.lineWidth = 1;
        box(c, x, y, w, h, 14); c.fill(); c.stroke();
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillStyle = ink();
        c.font = '600 12px "JetBrains Mono", monospace';
        c.fillText(T(...p.name), x + lens + 12, y + 17);
        c.fillStyle = 'rgba(226, 232, 240, 0.9)';
        c.font = '500 10px "JetBrains Mono", monospace';
        lines.forEach((l, i) => c.fillText(l, x + lens + 12, y + 36 + i * 15));
        c.restore();
        const big = { ...p, radius: p.hasRings ? 15 : 27, scale: 1, sx: x + lens / 2 + 6, sy: y + h / 2, stretch: 1, heat: 0 };
        drawPlanet(big, big.sx + cx - p.sx, big.sy + cy - p.sy, pal, 0, R0());
    }
    const R0 = () => currentR || 50;

    const hint = touch => touch ? T('Chạm hành tinh để phóng to • Giữ để hút hết', 'Tap a planet to zoom in • Hold to pull all')
        : T('Bấm vào hành tinh để phóng to • Giữ chuột: hút hết vào Mặt Trời để nổ tiếp', 'Click a planet to zoom in • Hold: pull them all into the Sun');

    return {
        next, show, step, toggle, arrive: change, types: BODIES.map(b => b.type), setMode, drawSwap, orbit, pull, drop, home, paint, drawSun, labels, hint, locate, light, ink, shape, gather, SUN,
        get on() { return on; }, get moving() { return waiting || swap >= 0; }, get view() { return view; }, get pitch() { return fit.pitch; }, get clock() { return clock; }, set trip(v) { trip = v; }, get still() { return mode === 'today' && !ahead; }, get bar() { return bar; }, get soon() { return !on && blasts % EVERY === EVERY - 1; }
    };
})();
