/* Động đất thật trên Trái Đất (globe.js gọi, chỉ tải khi mở Trái Đất, chỉ hỏi số liệu khi bấm nút Động đất).
   - Số liệu của Cục Khảo sát Địa chất Mỹ (USGS, earthquake.usgs.gov), của công, cập nhật mỗi phút; web hỏi lại mỗi 3 phút lúc đang xem.
   - Bấm một chấm thì bay tới và cho sóng P, sóng S lan ra theo bảng thời gian gần đúng. Để xem cho biết, không dùng làm cảnh báo.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Quake = (() => {
    const RAD = Math.PI / 180, TAU = Math.PI * 2, FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/', FRESH = 180000, FAST = 90;     // mỗi 3 phút hỏi lại; sóng chạy nhanh 90 lần
    // Phút để sóng tới nơi cách tâm chấn bao nhiêu độ (gần đúng, theo bảng thời gian truyền sóng của Trái Đất)
    const P = [[0, 0], [10, 2.4], [20, 4.6], [30, 6.2], [60, 10.1], [90, 13], [100, 13.8]], S = [[0, 0], [10, 4.3], [20, 8.3], [30, 11.1], [60, 18.4], [90, 23.9], [100, 25.5]];
    const HOME = [10.79, 106.72];
    const WAYS = { N: 'Bắc', NNE: 'Bắc Đông Bắc', NE: 'Đông Bắc', ENE: 'Đông Đông Bắc', E: 'Đông', ESE: 'Đông Đông Nam', SE: 'Đông Nam', SSE: 'Nam Đông Nam', S: 'Nam', SSW: 'Nam Tây Nam', SW: 'Tây Nam', WSW: 'Tây Tây Nam', W: 'Tây', WNW: 'Tây Tây Bắc', NW: 'Tây Bắc', NNW: 'Bắc Tây Bắc' };
    const clamp01 = v => Math.max(0, Math.min(1, v)), smooth = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
    const spot = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)], gap = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
    const between = (table, x, from, to) => { for (let i = 1; i < table.length; i++) if (x <= table[i][from]) { const a = table[i - 1], b = table[i]; return a[to] + (b[to] - a[to]) * (x - a[from]) / (b[from] - a[from]); } return null; };

    let list = [], shown = false, k = 0, asked = 0, state = '', chosen = null, since = 0, card = 0, sats = true, dots = [], first = true;

    async function ask() {
        asked = Date.now();
        if (!list.length) state = 'wait';
        const get = name => fetch(FEED + name + '.geojson').then(r => (r.ok ? r.json() : Promise.reject(r.status)));
        try {
            const packs = await Promise.all(first ? [get('2.5_day'), get('4.5_week')] : [get('2.5_day')]), found = new Map(list.map(q => [q.id, q])), news = [];
            for (const f of packs.flatMap(p => p.features)) {
                const { mag, place, time, type } = f.properties, [lon, lat, deep] = f.geometry.coordinates;
                if (type !== 'earthquake' || !(mag > 0)) continue;
                if (!found.has(f.id)) news.push(f.id);
                found.set(f.id, { id: f.id, mag, place: String(place || ''), time, lat, lon, deep, seed: Math.abs(lat * 7.3 + lon * 3.1) % 1 });
            }
            list = [...found.values()].filter(q => Date.now() - q.time < 7 * 86400000).sort((a, b) => a.time - b.time);
            state = '';
            // Trận mạnh vừa xảy ra trong lúc đang xem thì bay tới đó; lần đầu mở thì xem trận mạnh mới nhất
            const big = [...list].reverse().find(q => q.mag >= 4.5 && (first || news.includes(q.id) && Date.now() - q.time < 3600000));
            if (shown && big && (first || !chosen)) choose(big);
            first = false;
        } catch (e) { state = list.length ? '' : 'none'; }
    }
    function toggle(on = !shown) {
        if (on === shown) return;
        shown = on;
        if (on) {       // bớt rối mắt: xem động đất thì cất vệ tinh, tắt đi thì trả lại
            if (typeof Satellites !== 'undefined') { sats = Satellites.shown; Satellites.shown = false; }
            if (Date.now() - asked > FRESH) ask();
        } else { chosen = null; if (typeof Satellites !== 'undefined') Satellites.shown = sats; }
        Globe.refresh();
    }
    function choose(q) {
        chosen = q;
        since = performance.now() + (reduceShake.matches ? 0 : 1500);
        Globe.flyTo(q.lat, q.lon, 1.75);
        Sfx.play('quake', { level: Math.min(1.3, 0.35 + (q.mag - 3) * 0.2) });
    }
    function step(dt) {
        k = clamp01(k + (shown ? dt : -dt) / 0.7);
        card = clamp01(card + (chosen && shown ? dt : -dt) / 0.5);
        if (shown && Date.now() - asked > FRESH) ask();
    }

    // Vòng sóng trên mặt cầu quanh hướng n, rộng far radian
    function ring(c, F, n, far) {
        const { x, y, r, see } = F, side = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], u0 = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]], l = Math.hypot(...u0), u = see(u0.map(v => v / l)), v = see(n), w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
        const N = Math.max(32, Math.min(96, far * r / 3 | 0)), cf = Math.cos(far), sf = Math.sin(far);
        let pen = false;
        c.beginPath();
        for (let i = 0; i <= N; i++) {
            const a = i / N * TAU, ca = Math.cos(a) * sf, sa = Math.sin(a) * sf, z = v[2] * cf + u[2] * ca + w[2] * sa;
            if (z < 0) { pen = false; continue; }
            const X = x + (v[0] * cf + u[0] * ca + w[0] * sa) * r, Y = y - (v[1] * cf + u[1] * ca + w[1] * sa) * r;
            pen ? c.lineTo(X, Y) : c.moveTo(X, Y);
            pen = true;
        }
        c.stroke();
    }
    function draw(c, F, a, place) {
        dots = [];
        const seen = a * k;
        if (seen < 0.01) return;
        const { x, y, r, see, ax } = F, now = performance.now(), wall = Date.now(), small = width < 640, calm = reduceShake.matches;
        c.save();
        c.lineCap = 'round';
        let waves = small ? 12 : 26;
        for (let i = list.length - 1; i >= 0; i--) {       // mới trước cũ sau, trận đang chọn vẽ sau cùng
            const q = list[i], age = (wall - q.time) / 3600000, n = place(ax, q.lat, q.lon), v = see(n);
            if (v[2] < -0.3) continue;
            const hue = age < 1 ? [255, 72, 60] : age < 24 ? [255, 146, 60] : [214, 150, 96], size = 1.4 + Math.pow(Math.max(0, q.mag - 2), 1.45) * 0.72, edge = smooth(0.02, 0.15, v[2]);
            if (age < 24 && waves > 0 && q !== chosen && !calm) {
                waves--;
                const t = (now / (2600 + q.mag * 260) + q.seed) % 1, far = (0.016 + 0.034 * Math.pow(1.62, q.mag - 3)) * (0.15 + 0.85 * t);
                c.strokeStyle = `rgba(${hue}, ${(seen * (1 - t) * 0.8).toFixed(3)})`; c.lineWidth = 0.8 + q.mag * 0.14;
                ring(c, F, n, Math.min(0.8, far));
            }
            if (edge <= 0) continue;
            const X = x + v[0] * r, Y = y - v[1] * r;
            c.fillStyle = `rgba(${hue}, ${(seen * edge * (age < 24 ? 0.92 : 0.5)).toFixed(3)})`;
            c.beginPath(); c.arc(X, Y, size, 0, TAU); c.fill();
            if (age < 24) { c.strokeStyle = `rgba(255, 244, 226, ${(seen * edge * 0.75).toFixed(3)})`; c.lineWidth = 0.8; c.stroke(); }
            if (edge > 0.4) dots.push({ q, x: X, y: Y, size });
        }
        if (chosen) spread(c, F, seen, place, now);
        c.restore();
        if (chosen && card > 0.01) plate(c, a * card);
    }
    // Trận đang xem: sóng P và sóng S lan ra khắp Trái Đất, rồi lặp lại
    function spread(c, F, a, place, now) {
        const n = place(F.ax, chosen.lat, chosen.lon), t = Math.max(0, (now - since) / 1000) % 19, min = t * FAST / 60, v = F.see(n);
        for (const [table, hue, wide] of [[P, '120, 220, 255', 2], [S, '255, 178, 84', 2.8]]) {
            const deg = reduceShake.matches ? 30 : between(table, min, 1, 0);
            if (deg === null || deg <= 0) continue;
            const fade = a * (1 - smooth(70, 99, deg)) * (reduceShake.matches ? 0.6 : 1);
            for (const [back, dim] of [[0, 1], [2.5, 0.45], [5, 0.2]]) { if (deg <= back) continue; c.strokeStyle = `rgba(${hue}, ${(fade * dim * 0.9).toFixed(3)})`; c.lineWidth = wide; ring(c, F, n, (deg - back) * RAD); }
        }
        if (v[2] > 0.03) {
            const X = F.x + v[0] * F.r, Y = F.y - v[1] * F.r, beat = 1 + 0.16 * Math.sin(now / 130);
            c.strokeStyle = `rgba(255, 255, 255, ${(a * 0.95).toFixed(3)})`; c.lineWidth = 1.6;
            c.beginPath(); c.arc(X, Y, (6 + chosen.mag * 0.9) * beat, 0, TAU); c.stroke();
        }
    }
    const num = (v, digits = 0) => v.toLocaleString(T('vi-VN', 'en-US'), { maximumFractionDigits: digits, minimumFractionDigits: digits });
    // '45 km SSW of Tobelo, Indonesia' đổi ra tiếng Việt; câu kiểu khác thì để nguyên
    function where(text) {
        const m = /^(\d+) km ([NESW]+) of (.+)$/.exec(text);
        return m && WAYS[m[2]] ? T(`Cách ${m[3]} ${m[1]} km về phía ${WAYS[m[2]]}`, text) : text;
    }
    function ago(ms) {
        const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
        return d ? T(`${d} ngày trước`, `${d} day${d > 1 ? 's' : ''} ago`) : h ? T(`${h} giờ ${m % 60} phút trước`, `${h} h ${m % 60} min ago`) : T(`${m} phút trước`, `${m} min ago`);
    }
    function plate(c, a) {
        const q = chosen, deg = gap(spot(q.lat, q.lon), spot(...HOME)) / RAD, when = new Date(q.time).toLocaleString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }), day = new Date(q.time).toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' }), wait = between(P, deg, 0, 1);
        Globe.plate(c, T(`Độ lớn ${num(q.mag, 1)}`, `Magnitude ${num(q.mag, 1)}`), [where(q.place), T(`${when} ngày ${day} giờ Việt Nam, ${ago(Date.now() - q.time)}`, `${when} on ${day} Vietnam time, ${ago(Date.now() - q.time)}`),
            T(`Sâu ${num(Math.max(0, q.deep))} km, cách TP.HCM ${num(Math.round(deg * 111.2 / 10) * 10)} km`, `${num(Math.max(0, q.deep))} km deep, ${num(Math.round(deg * 111.2 / 10) * 10)} km from Ho Chi Minh City`),
            T(`Vòng xanh: sóng P, cam: sóng S, nhanh gấp ${FAST} lần`, `Blue: P wave, orange: S wave, ${FAST}x real speed`), wait === null ? T('Sóng P không tới thẳng Việt Nam vì bị lõi Trái Đất chặn', "Earth's core blocks the direct P wave to Vietnam") : T(`Sóng P tới TP.HCM sau khoảng ${num(wait, wait < 3 ? 1 : 0)} phút`, `The P wave reaches Ho Chi Minh City in about ${num(wait, wait < 3 ? 1 : 0)} min`),
            T('Số liệu USGS, để tham khảo, không phải cảnh báo', 'USGS data, for interest only, not a warning service')], a, 2);
    }
    function lines() {
        if (state === 'wait') return [T('Đang lấy số liệu động đất…', 'Loading earthquake data…')];
        if (state === 'none') return [T('Chưa lấy được số liệu động đất, lát nữa thử lại', 'Could not load earthquake data, trying again soon')];
        const today = list.filter(q => Date.now() - q.time < 86400000).length;
        return [T(`${today} trận động đất trong 24 giờ qua (từ độ lớn 2,5)`, `${today} earthquakes in the last 24 hours (magnitude 2.5+)`), T('Đỏ: 1 giờ qua, cam: 24 giờ qua, nâu: tuần này', 'Red: last hour, orange: last 24 hours, brown: this week')];
    }
    const at = (x, y) => { let best = null, near = 16; for (const d of dots) { const g = Math.hypot(x - d.x, y - d.y) - d.size * 0.5; if (g < near) { near = g; best = d.q; } } return k > 0.5 ? best : null; };

    return { toggle, choose, step, draw, lines, at, where, between: (deg) => [between(P, deg, 0, 1), between(S, deg, 0, 1)], drop() { chosen = null; }, get shown() { return shown; }, get card() { return card; }, get list() { return list; }, get chosen() { return chosen; }, get state() { return state; } };
})();
