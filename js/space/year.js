/* Giao thừa và Tết ta: pháo hoa nở theo nửa đêm đi qua từng múi giờ trên Trái Đất, tới lượt Việt Nam thì bắn lớn nhất.
   - Bấm nút đếm ngược dưới tên (chỉ hiện khi gần tới ngày), hoặc mở /#giao-thua, /#tet để xem trước. Đúng đêm giao thừa thật mà đang mở
     trang thì tự đếm ngược từ 10 rồi bắn; đang mở Trái Đất thì thành phố nào vừa sang năm mới cũng bắn đúng giờ thật.
   - Ngày Tết các năm ở bảng TET. solar.js nhận đồng hồ của cảnh qua Solar.trip, globe.js nhận góc máy qua view.
   - Đoạn nhạc Tết ngắn trong sfx.js (tet) là giai điệu tự đặt.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Year = (() => {
    const HOUR = 3600000, DAY = 24 * HOUR, VN = 7 * HOUR, TAU = Math.PI * 2;
    // Mùng 1 Tết theo lịch Việt Nam (đã tính lại ngày trăng non theo giờ Việt Nam; năm 2030 sớm hơn Trung Quốc một ngày)
    const TET = { 2027: [1, 6], 2028: [0, 26], 2029: [1, 13], 2030: [1, 2], 2031: [0, 23], 2032: [1, 11], 2033: [0, 31], 2034: [1, 19], 2035: [1, 8] };
    const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const BEASTS = [['Chuột', 'Rat'], ['Trâu', 'Buffalo'], ['Hổ', 'Tiger'], ['Mèo', 'Cat'], ['Rồng', 'Dragon'], ['Rắn', 'Snake'], ['Ngựa', 'Horse'], ['Dê', 'Goat'], ['Khỉ', 'Monkey'], ['Gà', 'Rooster'], ['Chó', 'Dog'], ['Heo', 'Pig']];
    const SOON = { new: 10 * DAY, tet: 41 * DAY }, LATE = { new: 17.6 * HOUR, tet: 3 * DAY };      // nút hiện trước bao lâu, giữ lại sau giao thừa bao lâu
    const SWEEP = 0.62, SLOW = 0.2, HOLD = { new: 12, tet: 26 };        // giờ trôi trong một giây lúc đi vòng quanh Trái Đất, lúc đếm 3 2 1; số giây dừng ở Việt Nam
    // Điểm bắn pháo hoa lúc 0 giờ mà các tỉnh thành đã công bố, theo báo chí tới ngày 28/12/2026 (toạ độ lấy gần đúng). Tết ta: mới là dự kiến.
    // Tên để trống là chỗ chưa công bố, vẫn cho bắn nhưng không ghi tên.
    const SITES = {
        2027: {
            new: [
                ['Hồ Hoàn Kiếm, Hà Nội', 21.029, 105.852], ['Hồ Tây, Hà Nội', 21.058, 105.822], ['Trường đua F1, Hà Nội', 21.017, 105.765], ['Hồ Văn Quán, Hà Nội', 20.977, 105.79], ['Mailand Hanoi City, Hà Nội', 21.01, 105.7],
                ['Đầu hầm sông Sài Gòn, TP.HCM', 10.772, 106.715], ['Tòa Saigon Marina IFC, TP.HCM', 10.785, 106.708], ['Đầm Sen, TP.HCM', 10.765, 106.637], ['Cầu Rạch Đỉa, TP.HCM', 10.71, 106.7], ['Địa đạo Củ Chi, TP.HCM', 11.14, 106.46], ['Thành phố mới Bình Dương, TP.HCM', 11.054, 106.68], ['Tháp Tam Thắng, Vũng Tàu', 10.345, 107.09], ['The Grand Hồ Tràm, TP.HCM', 10.475, 107.4],
                ['Cầu Nguyễn Văn Trỗi, Đà Nẵng', 16.049, 108.231], ['Vườn tượng An Hội, Hội An', 15.876, 108.325], ['Công viên Sông Hậu, Cần Thơ', 10.045, 105.79], ['Swanbay, Đồng Nai', 10.72, 106.84], ['Quảng trường 30/10, Hạ Long', 20.951, 107.09], ['Quảng trường Nguyễn Tất Thành, Quy Nhơn', 13.766, 109.226], ['Quảng trường Đại Đoàn Kết, Pleiku', 13.98, 108.005], ['Quảng trường Nguyễn Văn Linh, Hưng Yên', 20.65, 106.055],
                ['Quảng trường 2 Tháng 4, Nha Trang', 12.239, 109.197], ['Quảng trường 16 Tháng 4, Phan Rang', 11.565, 109.01], ['Sân Quần, Sa Pa', 22.336, 103.842], ['Quảng trường Hồ Chí Minh, Vinh', 18.667, 105.68], ['Phố cổ Hoa Lư, Ninh Bình', 20.253, 105.955], ['Phan Đình Phùng, Thái Nguyên', 21.594, 105.848], ['Vạn Xuân, Thái Nguyên', 21.42, 105.87], ['Đức Xuân, Thái Nguyên', 22.147, 105.835],
                ['Nhà hát thành phố, Hải Phòng', 20.857, 106.682], ['Trung tâm Văn hóa xứ Đông, Hải Phòng', 20.935, 106.32], ['Danko Riverside, Bắc Ninh', 21.285, 106.175], ['Kim Phú, Tuyên Quang', 21.8, 105.19], ['Quảng trường 10 Tháng 3, Buôn Ma Thuột', 12.68, 108.043], ['Thị trấn Hoàng Hôn, Phú Quốc', 10.027, 104.008], ['Grand World, Phú Quốc', 10.334, 103.855]
            ],
            tet: [
                ['Đầu hầm sông Sài Gòn, TP.HCM', 10.772, 106.715], ['Thành phố mới Bình Dương, TP.HCM', 11.054, 106.68], ['Tháp Tam Thắng, Vũng Tàu', 10.345, 107.09], ['Đầm Sen, TP.HCM', 10.765, 106.637], ['Địa đạo Củ Chi, TP.HCM', 11.14, 106.46], ['Đền Rừng Sác, Cần Giờ', 10.41, 106.89], ['Cầu tàu 914, Côn Đảo', 8.683, 106.609], ['Quảng trường Lam Sơn, Thanh Hóa', 19.807, 105.776],
                ['', 21.029, 105.852], ['', 16.46, 107.59], ['', 16.068, 108.225], ['', 12.239, 109.197], ['', 10.045, 105.79]
            ]
        }
    };
    const sites = (year, kind) => (SITES[year] || { new: SITES[2027].tet, tet: SITES[2027].tet })[kind].map(([name, lat, lon]) => ({ name: SITES[year] ? name : '', lat, lon, viet: true }));
    const HUES = [[255, 92, 92], [255, 206, 92], [120, 226, 255], [150, 255, 150], [255, 140, 226], [186, 150, 255], [255, 244, 214]];
    const clamp01 = v => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
    const ease = q => q * q * q * (q * (q * 6 - 15) + 10), pick = a => a[Math.random() * a.length | 0], rgb = (h, a) => `rgba(${h[0] | 0}, ${h[1] | 0}, ${h[2] | 0}, ${a.toFixed(3)})`;

    // ---------- ngày giờ ----------
    const canchi = y => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12];
    function next(kind, now = Date.now()) {
        for (let y = new Date(now + VN).getUTCFullYear(); y < 2051; y++) {
            const day = kind === 'new' ? [0, 1] : TET[y];
            if (day && Date.UTC(y, ...day) - VN + LATE[kind] > now) return { kind, year: y, at: Date.UTC(y, ...day) - VN };
        }
        return null;
    }
    const soon = kind => { const e = next(kind); return e && e.at - Date.now() < SOON[kind] ? e : null; };
    function left(ms) {
        const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), two = v => String(v).padStart(2, '0'), clock = `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
        return d ? T(`${d} ngày ${clock}`, `${d} day${d > 1 ? 's' : ''} ${clock}`) : clock;
    }
    const title = e => (e.kind === 'new' ? T(`Giao thừa ${e.year}`, `New Year ${e.year}`) : T(`Tết ${canchi(e.year)}`, `Tết ${e.year}`));
    function label(e) {
        const ms = e.at - Date.now();
        if (ms <= 0) return e.kind === 'new' ? T(`Chào năm ${e.year}`, `Hello ${e.year}`) : title(e);
        return `${title(e)} · ${ms > 3 * DAY && e.kind === 'tet' ? T(`${Math.ceil(ms / DAY)} ngày`, `${Math.ceil(ms / DAY)} days`) : left(ms)}`;
    }
    // Lúc 0 giờ ngày 1 tháng 1 ở một múi giờ
    const shifts = {};
    function midnight(zone, year) {
        const key = zone + year;
        if (key in shifts) return shifts[key];
        const utc = Date.UTC(year, 0, 1), f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
        const v = Object.fromEntries(f.formatToParts(utc).map(p => [p.type, +p.value]));
        return (shifts[key] = 2 * utc - Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute));
    }

    // ---------- đi một vòng Trái Đất ----------
    let pending = null, waited = 0, tour = null, quiet = 0, loose = false, marks = [], pops = [], greeted = [], pads = [];      // pads: các điểm bắn ở Việt Nam đang thấy trên màn hình
    const idle = () => !tour && !pending && !show && !Nova.active && !Dive.active && !Run.active && !Ship.on;
    function play(kind) {
        const e = next(kind);
        if (!e || !idle()) return;
        openPanel('home');
        Menu.show();
        pending = e;
        waited = 0;
        if (!webglReady) { pending = null; begin(kind, e.year, -3); return; }
        if (!Solar.on) Solar.toggle(true);
    }
    function waiting(dt) {
        waited += dt;
        if (waited > 14) { const e = pending; pending = null; if (Globe.full) depart(e); else begin(e.kind, e.year, -3); return; }
        if (!Solar.on || Solar.moving) return;
        if (!Globe.on) { if (waited > 7) { pending = null; return; } const earth = planets.find(p => p.type === 'earth' && p.state === 'orbiting'); if (earth) Globe.open(earth); waited = Math.max(waited, 6.5); return; }
        if (Globe.full && typeof Cities !== 'undefined' && waited > 8.4) { const e = pending; pending = null; depart(e); }
    }
    // Đồng hồ của cả cảnh chạy tới đêm giao thừa: chọn đêm gần lúc này nhất để Trái Đất chỉ xoay nửa vòng là tới
    function depart(e) {
        const now = Date.now(), away = e.at - now, days = Math.round(away / DAY) * DAY, at = e.at - days;
        tour = { ...e, at, days, t: 0, phase: 'go', from: now, to: e.kind === 'new' ? at - 6.9 * HOUR : at - 0.62 * HOUR, clock: now, rate: 0, held: 0 };
        loose = false;
        marks = [];
        pops = [];
        greeted = [];
        Sfx.play('bloom', { level: 0.5 });
        Globe.refresh();
    }
    function travel(dt) {
        const s = tour, before = s.clock;
        s.t += dt;
        if (s.phase === 'go') {
            const q = clamp01(s.t / 3.2);
            s.clock = mix(s.from, s.to, ease(q));
            if (q === 1) { s.phase = 'run'; s.rate = 0; }
        } else if (s.phase === 'run') {
            const gap = (s.at - s.clock) / HOUR, home = gap > 0;
            const goal = home ? (gap < 0.8 ? SLOW : s.kind === 'new' ? SWEEP : SLOW) : s.held < HOLD[s.kind] ? 0.012 : 0.78;
            if (!home) s.held += dt;
            s.rate += (goal - s.rate) * (1 - Math.exp(-dt * (home ? 4 : 2)));
            s.clock += s.rate * HOUR * dt;
            const count = Math.ceil(gap / SLOW);
            if (home && gap < SLOW * 3 && count !== s.count) { s.count = count; Sfx.play('tick', { level: 0.9 }); }
            if (home && s.clock >= s.at) { s.count = 0; begin(s.kind, s.year, 0, HOLD[s.kind]); }
            if (s.kind === 'tet' ? s.held > HOLD.tet : s.clock > s.at + 17.7 * HOUR) finish();
        } else {
            const q = clamp01(s.t / 3);
            s.clock = mix(s.from, Date.now(), ease(q));
            if (q === 1) { tour = null; Solar.trip = null; Globe.refresh(); return; }
        }
        Solar.trip = s.clock;
        if (s.phase !== 'back' && s.kind === 'new' && s.clock > before) cross(before, s.clock, s.days, s.year);
    }
    function finish() {
        if (!tour || tour.phase === 'back') return;
        Object.assign(tour, { phase: 'back', t: 0, from: tour.clock });
        if (show) show.end = Math.min(show.end, show.t + 1);
        pops = [];
        Globe.refresh();
    }
    // Rời Trái Đất hoặc bấm dừng
    function stop() {
        pending = null;
        if (tour) finish();
    }
    // Thành phố nào vừa bước qua nửa đêm
    const towns = () => (typeof Cities === 'undefined' ? [] : Cities.LIST);
    function cross(a, b, days, year) {
        for (const city of towns()) {
            const m = midnight(city.zone, year) - days;
            if (m > a && m <= b) greet(city, performance.now());
        }
        if (tour.at > a && tour.at <= b) sites(year, 'new').forEach(s => greet(s, performance.now()));
    }
    function greet(city, at) {
        const viet = city.viet || city.zone === 'Asia/Ho_Chi_Minh';
        marks.push({ city, at, viet, last: viet ? (HOLD.new - 1) * 1000 : 3600 });
        if (city.land) { greeted = greeted.filter(g => at - g.at < 1500); if (!greeted.some(g => g.land === city.land || g.land[0] === city.land[0])) greeted.push({ at, land: city.land }); }
    }

    // Góc máy: nhìn vào nửa đêm, tới lượt Việt Nam thì lại gần Việt Nam
    function view(ax, place, sun) {
        if (!tour || loose) return null;
        if (tour.phase === 'back') return { dir: place(ax, 14, 106.6), low: 0, rate: 2 };      // xong thì quay về nhìn Việt Nam
        const near = tour.kind === 'tet' || Math.abs(tour.clock - tour.at) < 1.2 * HOUR;
        if (near) return { dir: place(ax, tour.kind === 'tet' ? 25 : 22, 106.8), low: 0.96, rate: 1.7 };       // nhắm lên phía Bắc để Việt Nam nằm nửa dưới, chừa chỗ cho hình và chữ
        return { dir: [-sun[0] * 0.95, -sun[1] * 0.95, 0.3], low: 0.2, rate: 1.7 };
    }

    // Đang bắn hoặc sắp bắn ở Việt Nam: mô hình thành phố nhường chỗ cho pháo hoa
    function clear() {
        if (show || tour?.phase === 'run' && Math.abs(tour.clock - tour.at) < 1.2 * HOUR) return true;
        return ['new', 'tet'].some(kind => { const e = next(kind), age = e ? Date.now() - e.at : -1e12; return age > -60000 && age < 15 * 60000; });
    }

    // ---------- pháo hoa nhỏ trên Trái Đất ----------
    function globe(c, F, a, place) {
        pads = [];
        const now = performance.now(), real = !tour && next('new'), wall = Date.now();
        let list = marks;
        if (real && wall > real.at - 8 * HOUR && wall < real.at + LATE.new && Solar.still) {       // đêm giao thừa thật: thành phố nào đang trong 15 phút đầu của năm mới
            list = towns().filter(city => { const m = wall - midnight(city.zone, real.year); return m >= 0 && m < 15 * 60000; }).map(city => ({ city, at: now, last: 1, viet: city.zone === 'Asia/Ho_Chi_Minh' }));
            if (wall >= real.at && wall < real.at + 15 * 60000) list.push(...sites(real.year, 'new').map(city => ({ city, at: now, last: 1, viet: true })));
        } else if (tour?.kind === 'tet' && tour.clock >= tour.at && tour.phase === 'run') list = sites(tour.year, 'tet').map(city => ({ city, at: now, last: 1, viet: true }));
        if (!list.length && !pops.length) return;
        const { x, y, r, see, ax } = F, put = (n, h) => { const v = see(n); return [x + v[0] * r * h, y - v[1] * r * h, v[2]]; }, most = width < 640 ? 34 : 64, base = Math.min(46, 15 + r * 0.075);
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (const m of list) {
            const n = place(ax, m.city.lat, m.city.lon), v = see(n), hot = now - m.at < m.last;
            if (v[2] < 0.03) continue;
            if (hot && m.city.viet) { const [px, py] = put(n, 1); if (px > 0 && px < width && py > 0 && py < height) pads.push({ x: px, y: py, name: m.city.name }); }
            const o = put(n, 1), glow = hot ? 1 : Math.max(0.16, Math.exp(-(now - m.at - m.last) / 900)), size = Math.min(26, base) * (m.city.viet ? 0.75 : m.viet ? 1.1 : 0.8) * glow, g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], size);
            g.addColorStop(0, `rgba(255, 214, 140, ${(m.city.viet ? 0.24 * Math.min(1, r / 800) : 0.6) * a * glow})`); g.addColorStop(1, 'rgba(255, 150, 60, 0)');
            c.fillStyle = g;
            c.beginPath(); c.arc(o[0], o[1], size, 0, TAU); c.fill();
            if (hot && pops.length < most && Math.random() < (m.city.viet ? 0.02 : m.viet ? 0.09 : 0.055) && !reduceShake.matches) pops.push({ city: m.city, side: (Math.random() - 0.5) * 1.5, high: 0.7 + Math.random() * 1.1, size: base * (m.viet ? 1.15 : 0.72) * (0.7 + Math.random() * 0.6), hue: pick(HUES), at: now, turn: Math.random(), rays: m.viet ? 20 : 14 });
        }
        pops = pops.filter(p => now - p.at < 1900);
        for (const p of pops) {
            const n = place(ax, p.city.lat, p.city.lon), v = see(n), o = put(n, 1), len = Math.hypot(v[0], v[1]) || 1, t = (now - p.at) / 1000;
            if (v[2] < 0) continue;
            // hướng lên: ra xa tâm quả cầu, ở giữa màn hình thì hơi ngả lên trên cho dễ thấy
            const ux = v[0] * 0.8, uy = -v[1] * 0.8 - (1 - len * 0.6), l = Math.hypot(ux, uy) || 1, h = base * p.high * 1.35, px = o[0] + ux / l * h - uy / l * p.side * base, py = o[1] + uy / l * h + ux / l * p.side * base, fade = a * smooth(0.02, 0.14, v[2]);
            if (t < 0.4) {
                const q = 1 - (1 - t / 0.4) ** 2, b = Math.max(0, q - 0.35);
                c.strokeStyle = rgb(p.hue, 0.8 * fade); c.lineWidth = 1.2;
                c.beginPath(); c.moveTo(mix(o[0], px, b), mix(o[1], py, b)); c.lineTo(mix(o[0], px, q), mix(o[1], py, q)); c.stroke();
                continue;
            }
            const s = t - 0.4, out = p.size * (1 - Math.exp(-s * 4.2)), tail = p.size * (1 - Math.exp(-Math.max(0, s - 0.12) * 4.2)), drop = p.size * 0.3 * s * s;
            c.strokeStyle = rgb(p.hue, fade * (1 - smooth(0.5, 1.5, s))); c.lineWidth = 1.5 * (1 - s * 0.4);
            c.beginPath();
            for (let i = 0; i < p.rays; i++) { const w = (i + p.turn) / p.rays * TAU, k = i % 2 ? 1 : 0.62, X = Math.cos(w) * k, Y = Math.sin(w) * k; c.moveTo(px + X * tail, py + Y * tail + drop * 0.7); c.lineTo(px + X * out, py + Y * out + drop); }
            c.stroke();
            if (s < 0.16) { c.fillStyle = rgb([255, 255, 255], fade * (1 - s / 0.16)); c.beginPath(); c.arc(px, py, p.size * 0.11, 0, TAU); c.fill(); }
        }
        c.restore();
    }
    // Bảng chữ lúc đi vòng quanh Trái Đất
    function caption(c, a) {
        if (!tour) return;
        const s = tour, k = a * quiet * (s.phase === 'back' ? 0 : 1);
        if (k < 0.02 || s.kind === 'tet' || show) return;
        const now = performance.now(), lands = greeted.filter(g => now - g.at < 5200).map(g => T(...g.land)), when = new Date(s.clock + s.days + VN), two = v => String(v).padStart(2, '0');
        const lines = [lands.length ? lands.slice(-5).join(' · ') : s.clock < s.at ? T('Nơi đón năm mới sớm nhất là các đảo ở Thái Bình Dương', 'Pacific islands are the first to greet the new year') : T('Giao thừa đang đi về phía Tây', 'Midnight is moving west'),
            T(`Lúc đó ở Việt Nam là ${two(when.getUTCHours())}:${two(when.getUTCMinutes())} ngày ${two(when.getUTCDate())}/${two(when.getUTCMonth() + 1)}`, `In Vietnam it is ${two(when.getUTCHours())}:${two(when.getUTCMinutes())} on ${when.getUTCDate()} ${when.getUTCMonth() ? 'December' : 'January'} at that moment`)];
        Globe.plate(c, T(`Đang đón năm ${s.year}`, `Welcoming ${s.year}`), lines, k, 1);
    }

    // ---------- màn bắn pháo hoa lớn, phủ cả màn hình ----------
    let show = null, played = {};
    function begin(kind, year, t = 0, last = kind === 'tet' ? 30 : 22) {
        const calm = reduceShake.matches, small = width < 640;
        show = { kind, year, t, end: last, shells: [], tags: [], wait: 0, bar: document.querySelector('header').getBoundingClientRect().bottom || 70, drones: null, petals: [], count: null, calm, small, from: last, tune: false };
        show.drones = fleet(kind, year, small ? 190 : 330);
        if (kind === 'tet') { show.petals = Array.from({ length: calm ? 0 : small ? 22 : 44 }, () => ({ x: Math.random(), y: -Math.random() * 1.4, v: 0.05 + Math.random() * 0.06, s: 0.6 + Math.random() * 0.8, w: Math.random() * TAU, k: Math.random() < 0.5 ? 0 : 1 })); show.trees = [branch(1, 0), branch(-1, 1)]; }
    }
    // Hình cho đàn đèn bay: vẽ lên khung ẩn rồi rải điểm lên nét vẽ
    function points(paint, n) {
        const S = 260, cv = document.createElement('canvas'), q = cv.getContext('2d', { willReadFrequently: true });
        cv.width = cv.height = S;
        q.translate(S / 2, S / 2); q.scale(S / 2.3, S / 2.3);
        q.lineCap = q.lineJoin = 'round'; q.lineWidth = 0.05;
        paint(q);
        const d = q.getImageData(0, 0, S, S).data;
        let list = [];
        for (let cell = 3; cell < 16; cell++) {
            list = [];
            const used = new Set();
            for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
                const i = (y * S + x) * 4, key = (y / cell | 0) * 1000 + (x / cell | 0);
                if (d[i + 3] > 150 && !used.has(key)) { used.add(key); list.push([(x / S - 0.5) * 2.3, (y / S - 0.5) * 2.3, [d[i], d[i + 1], d[i + 2]]]); }
            }
            if (list.length <= n) break;
        }
        while (list.length < n && list.length) { const p = pick(list); list.push([p[0] + (Math.random() - 0.5) * 0.03, p[1] + (Math.random() - 0.5) * 0.03, p[2]]); }
        return list.slice(0, n).sort((a, b) => a[0] - b[0]);
    }
    const word = (text, hue, size) => q => { q.fillStyle = hue; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `700 ${size}px "Space Grotesk", "Be Vietnam Pro", sans-serif`; q.save(); const k = Math.min(1, 2.15 / q.measureText(text).width); q.scale(k, k); q.fillText(text, 0, 0); q.restore(); };
    function mai(q) {       // hoa mai năm cánh
        for (let i = 0; i < 5; i++) {
            q.save(); q.rotate(i / 5 * TAU);
            q.strokeStyle = '#ffd23c';
            q.beginPath(); q.moveTo(0, -0.2); q.bezierCurveTo(-0.62, -0.45, -0.42, -1.05, 0, -0.93); q.bezierCurveTo(0.42, -1.05, 0.62, -0.45, 0, -0.2); q.stroke();
            q.strokeStyle = '#ff8a3c'; q.lineWidth = 0.035;
            q.beginPath(); q.moveTo(0, -0.14); q.lineTo(0, -0.42); q.stroke();
            q.fillStyle = '#ff6a3c'; q.beginPath(); q.arc(0, -0.45, 0.05, 0, TAU); q.fill();
            q.restore(); q.lineWidth = 0.05;
        }
    }
    function goat(q) {      // đầu dê nhìn thẳng, cho các năm Mùi
        for (const s of [1, -1]) {
            q.save(); q.scale(s, 1);
            q.strokeStyle = '#ffc94a'; q.lineWidth = 0.075;
            q.beginPath(); q.moveTo(0.14, -0.38); q.bezierCurveTo(0.24, -1.05, 0.98, -1.08, 1, -0.5); q.bezierCurveTo(1, -0.1, 0.6, -0.08, 0.6, -0.36); q.stroke();
            q.strokeStyle = '#ffa9b8'; q.lineWidth = 0.05;
            q.beginPath(); q.moveTo(0.34, -0.14); q.quadraticCurveTo(0.7, -0.06, 0.84, 0.2); q.quadraticCurveTo(0.52, 0.24, 0.33, 0.08); q.stroke();
            q.strokeStyle = '#ffffff';
            q.beginPath(); q.moveTo(0, -0.36); q.quadraticCurveTo(0.32, -0.36, 0.33, -0.12); q.quadraticCurveTo(0.33, 0.3, 0.15, 0.58); q.quadraticCurveTo(0.08, 0.66, 0, 0.66); q.stroke();
            q.beginPath(); q.moveTo(0.1, 0.7); q.quadraticCurveTo(0.08, 0.92, 0, 1.04); q.stroke();
            q.fillStyle = '#7fe3ff'; q.beginPath(); q.arc(0.16, 0.02, 0.055, 0, TAU); q.fill();
            q.strokeStyle = '#ffa9b8'; q.beginPath(); q.moveTo(0, 0.5); q.lineTo(0.08, 0.44); q.stroke();
            q.restore();
        }
    }
    function fleet(kind, year, n) {
        const acts = kind === 'new' ? [[0.7, word(String(year), '#ffe2a0', 1.2)]] : [[0.7, word(T('TẾT', 'TẾT'), '#ff8468', 1.2)], [6.2, mai], ...((year + 8) % 12 === 7 ? [[12.6, goat]] : []), [(year + 8) % 12 === 7 ? 19 : 13, word(String(year), '#ffd23c', 1.2)]];
        return { acts: acts.map(([at, paint]) => ({ at, dots: points(paint, n) })), seeds: Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random()]) };
    }
    function drones(c, s, a, cx, cy, size) {
        const { acts, seeds } = s.drones, last = s.end - s.t, i = acts.findLastIndex(q => q.at <= s.t);
        if (i < 0) return;
        const now = acts[i], old = acts[i - 1], bang = clamp01(1 - last / 1.5), boom = bang * bang;
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < now.dots.length; k++) {
            const [u, v, w] = seeds[k], q = s.calm ? 1 : ease(clamp01((s.t - now.at - u * 0.5) / 1.5)), to = now.dots[k], from = old ? old.dots[k] : [(v - 0.5) * 2.6, 2.6 + w, [255, 220, 160]], swirl = Math.sin(q * Math.PI) * 0.35;
            let X = mix(from[0], to[0], q) + Math.cos(u * TAU) * swirl, Y = mix(from[1], to[1], q) + Math.sin(u * TAU) * swirl;
            X += Math.sin(s.t * 1.3 + u * 9) * 0.006; Y += Math.cos(s.t * 1.1 + v * 9) * 0.006 + boom * boom * 0.5;
            X *= 1 + boom * (0.7 + w * 1.6); Y *= 1 + boom * (0.7 + v * 1.6);
            const hue = from[2].map((h, j) => mix(h, to[2][j], q)), lit = a * (old ? 1 : smooth(0.1, 0.5, q)) * (1 - boom) * (0.75 + 0.25 * Math.sin(s.t * 5 + w * 40)), x = cx + X * size, y = cy + Y * size, r = s.small ? 1.15 : 1.6;
            c.fillStyle = rgb(hue, lit * 0.2); c.beginPath(); c.arc(x, y, r * 2.7, 0, TAU); c.fill();
            c.fillStyle = rgb(hue, lit); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        }
        c.restore();
    }

    // Pháo lớn: vị trí từng tia tính thẳng từ tuổi của nó, khỏi phải nhớ vệt
    function shell(s, big = 1) {
        const type = pick(['ball', 'ball', 'ring', 'palm', 'twin']), n = s.small ? 34 : 62, unit = Math.min(width, height), hue = type === 'palm' ? [255, 196, 96] : pick(HUES), pad = pads.length && Math.random() < 0.8 ? pick(pads) : null;
        const rays = Array.from({ length: n }, (_, i) => { const w = (i + Math.random() * 0.6) / n * TAU, k = type === 'ring' ? 1 : type === 'palm' ? 0.55 + Math.random() * 0.5 : Math.sqrt(1 - (Math.random() * 2 - 1) ** 2) * (0.88 + Math.random() * 0.14); return [Math.cos(w) * k, Math.sin(w) * k * (type === 'ring' ? 0.45 : 1)]; });
        const side = Math.random() < 0.5 ? -1 : 1;      // chừa khoảng giữa cho hình và chữ
        const at = pad ? { x: pad.x + side * unit * (0.03 + Math.random() * 0.17), y: pad.y - unit * (0.09 + Math.random() * 0.17), from: pad.y, lean: pad.x, pad } : { x: width * (0.5 + side * (0.2 + Math.random() * 0.26)), y: height * (0.16 + Math.random() * 0.34), from: height + 10 };
        if (!pad) at.lean = at.x + (Math.random() - 0.5) * 70;
        s.shells.push({ ...at, born: s.t, fuse: 0.75 + Math.random() * 0.3, size: unit * (0.17 + Math.random() * 0.12) * big * (pad ? 0.6 : 1), type, hue, hue2: type === 'twin' ? pick(HUES) : [255, 255, 255], rays, done: false });
        if (pad?.name && !s.tags.some(g => g.name === pad.name || Math.abs(g.y - pad.y) < 17) && s.tags.length < (s.small ? 3 : 5)) s.tags.push({ ...pad, side: s.tags.length % 2 ? -1 : 1, born: s.t });
    }
    // Tên điểm bắn: hiện bên cạnh chỗ vừa phóng, có vạch nối
    function tags(c, s, a) {
        s.tags = s.tags.filter(g => s.t - g.born < 2.6);
        c.save();
        c.font = `500 ${s.small ? 10 : 12}px "Be Vietnam Pro", sans-serif`;
        c.textBaseline = 'middle'; c.shadowColor = 'rgba(0, 0, 0, 0.95)'; c.shadowBlur = 5;
        for (const g of s.tags) {
            const p = pads.find(q => q.name === g.name) || g, t = s.t - g.born, arm = s.small ? 26 : 74, wide = c.measureText(g.name).width, x = p.x + g.side * arm, end = g.side > 0 ? Math.min(x, width - wide - 12) : Math.max(x, wide + 12);
            c.globalAlpha = a * smooth(0, 0.3, t) * (1 - smooth(2.1, 2.6, t));
            c.strokeStyle = 'rgba(255, 226, 160, 0.8)'; c.lineWidth = 1;
            c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(end, p.y); c.stroke();
            c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(p.x, p.y, 2.4, 0, TAU); c.fill();
            c.fillStyle = '#ffffff'; c.textAlign = g.side > 0 ? 'left' : 'right';
            c.fillText(g.name, end + g.side * 5, p.y);
        }
        c.restore();
    }
    function fireworks(c, s, a) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        s.shells = s.shells.filter(p => s.t - p.born < p.fuse + (p.type === 'palm' ? 3 : 2.2));
        for (const p of s.shells) {
            const t = s.t - p.born;
            if (t < p.fuse) {
                const q = 1 - (1 - t / p.fuse) ** 2, b = Math.max(0, q - 0.12), g = c.createLinearGradient(0, mix(p.from, p.y, b), 0, mix(p.from, p.y, q));
                g.addColorStop(0, 'rgba(255, 190, 110, 0)'); g.addColorStop(1, `rgba(255, 236, 200, ${0.9 * a})`);
                c.strokeStyle = g; c.lineWidth = 2;
                c.beginPath(); c.moveTo(mix(p.lean, p.x, b), mix(p.from, p.y, b)); c.lineTo(mix(p.lean, p.x, q), mix(p.from, p.y, q)); c.stroke();
                continue;
            }
            if (!p.done) { p.done = true; Sfx.play('pop', { x: p.x / width * 1.6 - 0.8, level: 0.5 + p.size / Math.min(width, height) }); }
            const age = t - p.fuse, palm = p.type === 'palm', life = palm ? 2.8 : 1.9, drag = palm ? 1.9 : 2.9, at = z => [p.size * (1 - Math.exp(-z * drag)), p.size * (palm ? 0.2 : 0.13) * z * z], [r1, d1] = at(age), [r0, d0] = at(Math.max(0, age - (palm ? 0.32 : 0.11)));
            const lit = a * (1 - smooth(life * 0.45, life, age)) * (age > life * 0.5 ? 0.65 + 0.35 * Math.sin(age * 46 + p.x) : 1);
            for (const half of [0, 1]) {
                const k = half && p.type === 'twin' ? 0.55 : 1;
                c.strokeStyle = rgb(half ? p.hue2.map((v, i) => mix(v, p.hue[i], p.type === 'twin' ? 0 : smooth(0, 0.35, age))) : p.hue, lit); c.lineWidth = (s.small ? 1.4 : 1.9) * (1 - age / life * 0.5);
                c.beginPath();
                for (let i = half; i < p.rays.length; i += 2) { const [u, v] = p.rays[i]; c.moveTo(p.x + u * r0 * k, p.y + v * r0 * k + d0); c.lineTo(p.x + u * r1 * k, p.y + v * r1 * k + d1); }
                c.stroke();
            }
            if (age < 0.5) {
                const f = (1 - age / 0.5) ** 2, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 0.9);        // chớp sáng lúc nở
                g.addColorStop(0, rgb([255, 250, 235], 0.42 * f * a)); g.addColorStop(0.18, rgb(p.hue, 0.16 * f * a)); g.addColorStop(0.5, rgb(p.hue, 0.04 * f * a)); g.addColorStop(1, rgb(p.hue, 0));
                c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.size * 0.9, 0, TAU); c.fill();
            }
        }
        c.restore();
    }

    // ---------- hoa Tết ----------
    // Hai nhánh hoa mọc từ hai mép: mai vàng bên trái, đào hồng bên phải
    const blooms = [['#ffd93f', '#f7a81b', '#c2501a'], ['#ffb3c7', '#f2739a', '#b8305c']];
    function blossom(kind, petal) {
        const [light, deep, heart] = blooms[kind], cv = document.createElement('canvas'), q = cv.getContext('2d');
        cv.width = cv.height = 64;
        q.translate(32, 32);
        const leaf = () => { const g = q.createLinearGradient(0, 0, 0, -26); g.addColorStop(0, deep); g.addColorStop(0.6, light); q.fillStyle = g; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(-17, -10, -12, -29, 0, -25); q.bezierCurveTo(12, -29, 17, -10, 0, 0); q.fill(); };
        if (petal) { q.translate(0, 13); leaf(); return cv; }
        for (let i = 0; i < 5; i++) { q.save(); q.rotate(i / 5 * TAU); leaf(); q.restore(); }
        q.strokeStyle = heart; q.lineWidth = 1.2; q.fillStyle = '#fff3c4';
        for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, r = 8 + i % 3 * 1.6; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(w) * r, Math.sin(w) * r); q.stroke(); q.beginPath(); q.arc(Math.cos(w) * r, Math.sin(w) * r, 1.7, 0, TAU); q.fill(); }
        return cv;
    }
    let art = null;
    function branch(way, kind) {
        const twigs = [], buds = [];
        const grow = (x, y, w, len, thick, at, deep) => {
            let last = [x, y];
            for (let i = 1; i <= 5; i++) {
                w += (Math.random() - 0.5) * 0.5;
                if (last[1] < 0.02 && w < 0) w = -w * 0.6;       // đừng mọc vượt lên che thanh menu
                const p = [last[0] + Math.cos(w) * len / 5, last[1] + Math.sin(w) * len / 5], when = at + i * 0.09 * (deep ? 1 : 1.6);
                twigs.push({ a: last, b: p, thick: thick * (1 - i * 0.1), at: when });
                if (deep < 2 && i > 1 && Math.random() < 0.72) grow(...p, w + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5), len * 0.55, thick * 0.55, when, deep + 1);
                if (deep && Math.random() < 0.62) buds.push({ x: p[0] + (Math.random() - 0.5) * 0.03, y: p[1] + (Math.random() - 0.5) * 0.03, s: 0.55 + Math.random() * 0.6, w: Math.random() * TAU, at: when + 0.5 + Math.random() * 2.2 });
                last = p;
            }
        };
        grow(0, 0, 0.12, 0.72, 0.017, 0, 0);
        return { way, kind, twigs, buds };
    }
    function flowers(c, s, a) {
        art ||= [0, 1].map(k => [blossom(k), blossom(k, true)]);
        const unit = Math.min(height * 0.54, width * (s.small ? 0.29 : 0.38)), top = s.bar, t = s.t, sway = s.calm ? 0 : Math.sin(t * 0.9) * 0.012;
        for (const tree of s.trees) {
            c.save();
            c.globalAlpha = a * 0.95;
            c.translate(tree.way > 0 ? -6 : width + 6, top + height * (s.small ? 0.035 : 0.1));
            c.scale(tree.way * unit, unit);
            c.rotate(sway);
            c.lineCap = 'round';
            c.strokeStyle = tree.kind ? '#5a3a33' : '#5d4630';
            for (const g of tree.twigs) {
                const q = s.calm ? 1 : clamp01((t - g.at * 1.5) / 0.25);
                if (!q) continue;
                c.lineWidth = g.thick; c.beginPath(); c.moveTo(...g.a); c.lineTo(mix(g.a[0], g.b[0], q), mix(g.a[1], g.b[1], q)); c.stroke();
            }
            for (const b of tree.buds) {
                const q = s.calm ? 1 : clamp01((t - b.at * 1.5) / 0.7), z = q ? (1 + 1.9 * (q - 1) ** 3 + 0.9 * (q - 1) ** 2) * 0.082 * b.s : 0;
                if (z <= 0) continue;
                c.save(); c.translate(b.x, b.y); c.rotate(b.w + (1 - q)); c.drawImage(art[tree.kind][0], -z / 2, -z / 2, z, z); c.restore();
            }
            c.restore();
        }
        for (const p of s.petals) {
            const y = p.y + t * p.v * 1.6;
            if (y < -0.05 || y > 1.05) { if (y > 1.05 && s.end - t > 5) p.y -= 1.2; continue; }
            const x = p.x * width + Math.sin(t * 0.8 + p.w) * 40 + t * 6, z = 17 * p.s;
            c.save(); c.globalAlpha = a * 0.9; c.translate(x % (width + 40), y * height); c.rotate(p.w + t * 0.9); c.scale(1, Math.cos(t * 1.7 + p.w)); c.drawImage(art[p.k][1], -z / 2, -z / 2, z, z); c.restore();
        }
    }

    // ---------- vẽ và chạy ----------
    function number(c, n, part) {
        const big = Math.min(width, height) * 0.3, k = 1 + 0.35 * (1 - part);
        c.save();
        c.globalAlpha = smooth(0, 0.25, 1 - part) * smooth(0, 0.3, part) * 0.96;
        c.translate(width / 2, height * 0.4); c.scale(k, k);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `700 ${big}px "Space Grotesk", sans-serif`;
        c.shadowColor = 'rgba(255, 180, 80, 0.8)'; c.shadowBlur = 34;
        c.fillStyle = '#fff4d8';
        c.fillText(n, 0, 0);
        c.restore();
    }
    // Có danh sách điểm bắn thì nói rõ bao nhiêu điểm
    function note(s) {
        const n = SITES[s.year]?.new.length;
        return n && pads.length ? T(`Pháo bay lên từ ${n} điểm bắn đã công bố`, `Launched from ${n} announced firework sites`) : T('Từ Việt Nam gửi cả Trái Đất', 'From Vietnam to the whole Earth');
    }
    function over(c) {
        if (tour?.phase === 'run' && tour.clock < tour.at) { const g = (tour.at - tour.clock) / HOUR / SLOW; if (g < 3) number(c, Math.ceil(g), g - Math.floor(g) || 1); }
        const s = show;
        if (!s) return;
        if (s.t < 0) { if (s.t > -10) number(c, Math.ceil(-s.t), -s.t - Math.floor(-s.t) || 1); return; }
        const a = smooth(0, 0.6, s.t) * smooth(0, 1.2, s.end - s.t), last = smooth(0, 1.4, s.end - s.t), tet = s.kind === 'tet', size = Math.min(width * (s.small ? (tet ? 0.29 : 0.36) : 0.2), height * (tet ? 0.15 : 0.19)), cx = width / 2, cy = s.bar + size * (tet ? 1.12 : 0.6) + height * 0.015;
        c.save();
        c.fillStyle = `rgba(2, 4, 12, ${(pads.length ? 0.26 : 0.5) * a})`;
        c.fillRect(0, 0, width, height);
        fireworks(c, s, last);
        if (s.kind === 'tet') flowers(c, s, last);
        const shade = c.createRadialGradient(cx, cy, 0, cx, cy, size * 1.7);        // nền tối sau hình để không lẫn với pháo hoa
        shade.addColorStop(0, `rgba(2, 4, 12, ${0.62 * a})`); shade.addColorStop(1, 'rgba(2, 4, 12, 0)');
        c.fillStyle = shade; c.fillRect(cx - size * 1.7, cy - size * 1.7, size * 3.4, size * 3.4);
        drones(c, s, a, cx, cy, size);
        tags(c, s, last);
        const w = last * smooth(1.8, 3.2, s.t), y = cy + size * (tet ? 1.12 : 0.55) + (s.small ? 14 : 22), beast = T(...BEASTS[(s.year + 8) % 12]);
        c.globalAlpha = w;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.shadowColor = 'rgba(0, 0, 0, 0.9)'; c.shadowBlur = 10;
        c.fillStyle = s.kind === 'tet' ? '#ffdf7a' : '#fff4d8';
        c.font = `700 ${s.small ? 19 : 30}px "Be Vietnam Pro", sans-serif`;
        c.fillText(T('Chúc mừng năm mới', s.kind === 'tet' ? 'Happy Lunar New Year' : 'Happy New Year'), cx, y);
        c.font = `500 ${s.small ? 11 : 13}px "Be Vietnam Pro", sans-serif`;
        c.fillStyle = 'rgba(255, 255, 255, 0.86)';
        c.fillText(s.kind === 'tet' ? T(`Xuân ${canchi(s.year)}, năm con ${beast}`, `Tết ${s.year}, Year of the ${beast}`) : note(s), cx, y + (s.small ? 22 : 30));
        c.restore();
    }
    function step(dt) {
        quiet = clamp01(quiet + ((tour ? tour.phase !== 'back' : show && Globe.on) ? dt : -dt) / 0.9);
        if (pending) waiting(dt);
        if (tour && !Globe.on && !Globe.k) { tour = null; Solar.trip = null; }
        if (tour) travel(dt);
        buttons();
        // Giao thừa thật: đang mở trang thì đếm ngược từ 10 rồi bắn, mở trễ vài phút thì vẫn được xem
        for (const kind of ['new', 'tet']) {
            const e = next(kind), age = e ? (Date.now() - e.at) / 1000 : -1e9;
            if (age > -10.5 && age < 600 && !played[kind] && !show && !Nova.active && !Dive.active && !Run.active) { played[kind] = true; if (tour) finish(); begin(kind, e.year, Math.min(age, 0), kind === 'tet' ? 40 : 30); show.real = e.at; if (Globe.on) Globe.flyTo(22, 106.8, 99); }
        }
        const s = show;
        if (!s) return;
        const before = s.t;
        s.t = s.real && s.t < 0 ? Math.max(s.t, Math.min(0, (Date.now() - s.real) / 1000)) : s.t + dt;
        if (s.t < 0) { if (Math.ceil(-s.t) !== Math.ceil(-before)) Sfx.play('tick', { level: 0.9 }); return; }
        if (s.t >= s.end) { show = null; return; }
        if (!s.tune) { s.tune = true; Sfx.play(s.kind === 'tet' ? 'tet' : 'cheer', { level: 0.9 }); }
        if (s.calm || s.end - s.t < 2.6) return;
        if ((s.wait -= dt) <= 0) {
            const rush = s.t < 2.5 || s.end - s.t < 6;
            s.wait = (rush ? 0.16 : 0.42) * (0.6 + Math.random() * 0.8) * (s.small ? 1.5 : 1);
            if (s.shells.length < (s.small ? 7 : 13)) shell(s, rush ? 1.15 : 1);
        }
    }
    // Hai nút đếm ngược dưới tên, chỉ hiện ở cảnh hố đen và chỉ khi gần tới ngày
    let last = '';
    function buttons() {
        const free = idle() && !Solar.on && !Solar.moving && remainingPlanets > 0, texts = ['new', 'tet'].map(kind => { const e = free && soon(kind); return e ? label(e) : ''; });
        if (texts.join('|') === last) return;
        last = texts.join('|');
        ['new-btn', 'tet-btn'].forEach((id, i) => { const b = document.getElementById(id); b.hidden = !texts[i]; if (texts[i]) b.textContent = texts[i]; });
    }
    // Dòng đếm ngược cho bảng chữ ở góc khi đang xem Trái Đất
    function line() {
        const e = soon('new') || soon('tet');
        return e && e.at > Date.now() ? T(`${title(e)}: còn ${left(e.at - Date.now())}`, `${title(e)} in ${left(e.at - Date.now())}`) : '';
    }
    // Đèn bàn phím (keys.js): mỗi quả pháo nổ là một vòng sáng ở chỗ tương ứng
    function keys(x, y) {
        const s = show;
        if (!s || s.t < 0) return null;
        let v = 0.04;
        for (const p of s.shells) { const age = s.t - p.born - p.fuse; if (age > 0) v = Math.max(v, Math.exp(-(((Math.hypot(x - p.x / width * 17, (y - 2.5) * 1.2) - age * 4.5) / 1.1) ** 2)) * Math.exp(-age * 1.7)); }
        return v;
    }

    window.addEventListener('load', () => { const kind = { '#giao-thua': 'new', '#tet': 'tet' }[location.hash]; if (kind) setTimeout(() => play(kind), 2500); });

    return { play, stop, step, view, globe, get clear() { return clear(); }, caption, over, line, keys, begin, next, midnight, canchi, get on() { return !!tour; }, get quiet() { return quiet; }, get tour() { return tour; }, get show() { return show; }, set loose(v) { loose = v; } };
})();
