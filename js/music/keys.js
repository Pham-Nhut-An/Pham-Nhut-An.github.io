/* Đèn bàn phím nhảy cùng hố đen: vẽ một hố đen nhỏ lên đèn từng phím của bàn phím Logitech, dùng chung nhịp với beat.js.
   - Nói thẳng với bàn phím bằng WebHID (chỉ Chrome, Edge trên máy tính), người xem phải tự chọn bàn phím trong bảng của trình duyệt.
   - Giao thức HID++ của Logitech: hàm 6 của 0x8081 tô một màu cho 13 phím, hàm 7 cho hiện ra; hàm 5 của 0x8071 buông quyền đèn cho G HUB.
     Đã đo trên G913 TKL không dây: khoảng 4 ms một gói, 23 khung mỗi giây.
   - battery() đọc pin cho khung Pin và DPI (js/gear/gear.js), dùng chung đường nối này.
   - Trang không đọc được phím bấm (trình duyệt chặn) và không ghi gì vào bộ nhớ của bàn phím.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Keys = (() => {
    const STEPS = 11;           // số bậc sáng: phím cùng bậc đi chung một gói tin
    const PACE = 40;            // ít nhất chừng này mili giây mỗi khung
    const MID = [6.4, 2.9];     // tâm hố đen, giữa phím G và H
    const TAG = 0x0C;           // số riêng để nhận ra câu trả lời dành cho trang này, G HUB dùng số khác
    const CLUSTER = 0x8071, PERKEY = 0x8081;       // tên chức năng đèn trong giao thức HID++ của Logitech
    const POWER = 0x1004, VOLTAGE = 0x1001;        // hai kiểu báo pin: phần trăm, hoặc chỉ có điện áp
    const $ = id => document.getElementById(id), clamp = v => Math.max(0, Math.min(1, v));

    // ---------- vị trí phím: [mã đèn, ngang, dọc], tính bằng bề rộng một phím ----------
    const PAD = [];
    const put = (y, x, codes) => codes.forEach((code, i) => PAD.push([code >= 0xE0 ? code - 0x78 : code - 3, x + i, y]));
    const run = (from, n) => Array.from({ length: n }, (_, i) => from + i), abc = text => [...text].map(ch => ch.charCodeAt(0) - 93);
    put(0, 0, [0x29]); put(0, 2, run(0x3A, 4)); put(0, 6.5, run(0x3E, 4)); put(0, 11, run(0x42, 4)); put(0, 15.25, run(0x46, 3));
    put(1, 0, [0x35, ...run(0x1E, 10), 0x2D, 0x2E]); put(1, 13.5, [0x2A]); put(1, 15.25, run(0x49, 3));
    put(2, 0.25, [0x2B]); put(2, 1.5, [...abc('qwertyuiop'), 0x2F, 0x30, 0x31]); put(2, 15.25, run(0x4C, 3));
    put(3, 0.4, [0x39]); put(3, 1.75, [...abc('asdfghjkl'), 0x33, 0x34]); put(3, 13.4, [0x28]);
    put(4, 0.6, [0xE1]); put(4, 2.25, [...abc('zxcvbnm'), 0x36, 0x37, 0x38]); put(4, 13.1, [0xE5]); put(4, 16.25, [0x52]);
    put(5, 0.1, [0xE0]); put(5, 1.4, [0xE3]); put(5, 2.6, [0xE2]); put(5, 6.5, [0x2C]); put(5, 10.2, [0xE6]); put(5, 11.4, [0xE7]); put(5, 12.6, [0x65]); put(5, 13.9, [0xE4]);
    put(5, 15.25, [0x50, 0x51, 0x4F]);
    for (const [code, x] of [[0xD2, 0], [0x99, 5], [0x9E, 12], [0x9B, 13], [0x9D, 14], [0x9C, 15]]) PAD.push([code, x, -1]);     // logo, nút độ sáng, bốn nút nhạc

    let device = null, index = 1, zone = 0, cluster = 0, state = 'off', problem = null, round = 0, ticker = null, wake = null, clock = 0, asleep = false;
    let shown = new Map();
    const waiting = new Map();

    // ---------- nói chuyện với bàn phím ----------
    // Một câu gồm: thiết bị, chức năng, hàm, rồi tới số liệu. Bàn phím trả lời lại đúng ba số đầu.
    function answer(e) {
        if (e.reportId !== 0x11) return;
        const b = new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength), wrong = b[1] === 0xFF, key = wrong ? `${b[0]} ${b[2]} ${b[3]}` : `${b[0]} ${b[1]} ${b[2]}`;
        const done = waiting.get(key);
        if (done) { waiting.delete(key); done(wrong ? null : b.slice(3)); }
    }
    function ask(feature, func, data = [], patience = 400) {
        const body = new Uint8Array(19), key = `${index} ${feature} ${func << 4 | TAG}`;
        body.set([index, feature, func << 4 | TAG, ...data]);
        return new Promise((yes, no) => {
            const late = setTimeout(() => { waiting.delete(key); yes(null); }, patience);
            waiting.set(key, reply => { clearTimeout(late); yes(reply); });
            device.sendReport(0x11, body).catch(err => { clearTimeout(late); waiting.delete(key); no(err); });
        });
    }
    const feature = async code => (await ask(0, 0, [code >> 8, code & 255]))?.[0] || 0;

    // Tìm trong các thiết bị đã cho phép một bàn phím chỉnh được đèn từng phím
    async function find(list) {
        for (const d of list) {
            if (!d.collections.some(c => c.usagePage >= 0xFF00 && c.outputReports.some(r => r.reportId === 0x11))) continue;
            try {
                if (!d.opened) await d.open();
                device = d;
                d.addEventListener('inputreport', answer);
                for (index of [1, 1, 0xFF, 2, 3]) {       // 1 tới 3: qua đầu thu USB (hỏi hai lần vì bàn phím có thể đang ngủ); 0xFF: cắm dây
                    zone = await feature(PERKEY);
                    if (zone) { cluster = await feature(CLUSTER); return true; }
                }
            } catch (err) { /* thiết bị này không mở được, thử cái khác */ }
            d.removeEventListener('inputreport', answer);
            if (d.opened) d.close();
            device = null;
        }
        return false;
    }

    // Đang tìm bàn phím cho đèn thì phần pin chờ, và ngược lại
    let last = Promise.resolve();
    const turn = job => (last = last.then(job, job));
    const known = () => turn(async () => !!device || find(await navigator.hid.getDevices()));
    const choose = () => navigator.hid.requestDevice({ filters: [{ vendorId: 0x046D, usagePage: 0xFF00 }, { vendorId: 0x046D, usagePage: 0xFF43 }] });

    // Điện áp (mV) ứng với 100, 90, 80… 0 phần trăm, lấy từ bảng của Linux cho đồ chơi game Logitech
    // rồi kéo phần giữa lên 4 điểm cho khớp với G HUB (G913 TKL: 3795 mV là 49%)
    const VOLTS = [4186, 4059, 3976, 3902, 3837, 3797, 3768, 3741, 3710, 3666, 3500];
    function percent(mv) {
        const i = VOLTS.findIndex(v => mv >= v);
        if (i < 1) return i ? 0 : 100;
        return Math.round(100 - i * 10 + 10 * (mv - VOLTS[i]) / (VOLTS[i - 1] - VOLTS[i]));
    }
    // Đọc pin rồi đóng cổng, trừ khi đèn đang chạy. Không đọc được thì báo lỗi: none (chưa cho phép), cancel, asleep
    async function battery(prompt) {
        let ok = await known();
        if (!ok && prompt) {
            const picked = await choose();
            if (!picked.length) throw new Error('cancel');
            ok = await turn(async () => !!device || find(picked));
        }
        if (!ok) throw new Error((await navigator.hid.getDevices()).some(d => d.vendorId === 0x046D) ? 'asleep' : 'none');
        return turn(async () => {
            try {
                let at = await feature(POWER), r = at && await ask(at, 1);
                if (r) return { pct: r[0], charging: r[2] === 1 || r[2] === 2, volt: 0 };
                at = await feature(VOLTAGE);
                r = at && await ask(at, 0);
                if (!r) throw new Error('asleep');
                const volt = r[0] << 8 | r[1];
                return { pct: percent(volt), charging: (r[2] & 0x87) === 0x80, volt };
            } finally {
                if (state === 'off' && device) drop();
            }
        });
    }

    async function start(silent) {
        const mine = ++round;
        problem = null;
        state = silent ? 'joining' : 'asking';
        paint();
        try {
            let ok = await known();
            if (!ok && !silent) {
                const picked = await choose();
                if (!picked.length) return end(['Bạn chưa chọn bàn phím. Bàn phím không dây thì chọn USB Receiver.', 'No keyboard was selected. For a wireless keyboard, pick USB Receiver.']);
                ok = await turn(async () => !!device || find(picked));
            }
            if (mine !== round) return;
            if (!ok) return end(silent ? null : ['Không thấy bàn phím chỉnh được đèn từng phím. Bấm một phím cho bàn phím thức dậy, tắt tiết kiệm đèn rồi thử lại.', 'No keyboard with per-key lights found. Press a key to wake it up, then try again.']);
            shown = new Map();
            asleep = false;
            state = 'on';
            remember(true);
            tick();
        } catch (err) {
            if (mine === round) end(['Không nối được với bàn phím.', 'Couldn’t connect to the keyboard.']);
        }
        paint();
    }

    function drop() {
        const d = device;
        device = null;
        waiting.forEach(done => done(null));
        waiting.clear();
        if (d) { d.removeEventListener('inputreport', answer); d.close().catch(() => { /* đã rút ra rồi */ }); }
    }
    function end(why) {
        round++;
        drop();
        ticker?.terminate();
        ticker = null;
        problem = why || null;
        state = 'off';
        paint();
    }
    async function stop() {
        round++;
        state = 'leaving';
        remember(false);
        try { await giveBack(); } catch (err) { /* bàn phím đã tắt */ }
        end();
    }
    const giveBack = () => (cluster ? ask(cluster, 5, [1, 0, 0]) : Promise.resolve());      // buông quyền đèn, G HUB thấy vậy thì tự vẽ lại màu cũ
    const remember = yes => { try { yes ? localStorage.setItem('den-phim', '1') : localStorage.removeItem('den-phim'); } catch (e) { /* không lưu được thì lần sau bấm lại */ } };
    const toggle = () => { if (state === 'on') stop(); else if (state === 'off') start(); };

    // ---------- tranh trên phím ----------
    // Hố đen nổ (nova.js): ánh sáng dồn vào giữa, tắt ngấm một nhịp, rồi vòng lửa trắng quét ra hai bên, để lại tàn lửa
    function burst(d, x, y, t) {
        const age = t - Nova.BANG;
        if (age < 0) {
            const pull = clamp(t / (Nova.BANG - 0.3)), ring = 9.5 * (1 - pull * pull);
            return pull < 1 ? 0.1 * (1 - pull) + Math.exp(-(((d - ring) / 1.3) ** 2)) * (0.35 + 0.65 * pull) + Math.exp(-d * d) * pull * 0.9 : Math.exp(-d * d * 3) * 0.6;
        }
        const calm = reduceShake.matches ? 0.4 : 1, far = age * 11;
        const flash = Math.exp(-age * 3.2) * Math.exp(-d * 0.08), ring = Math.exp(-(((d - far) / 1.5) ** 2)) * Math.exp(-age * 0.5), second = Math.exp(-(((d - (age - 0.55) * 7) / 1.1) ** 2)) * (age > 0.55 ? 0.55 : 0);
        const ember = d < far ? Math.max(0, Math.sin(x * 12.9 + y * 78.2 + t * (2 + (x * 7 + y * 13) % 3))) ** 6 * Math.exp(-age * 0.55) * 0.75 : 0;
        return (flash + ring + second) * calm + ember;
    }
    // Hố đen ở giữa bàn phím, quầng sáng quanh nó, phổ nhạc mọc từ hàng dưới lên, nhịp trống lan ra hai bên
    function glow([, x, y], t, { bars, waves, power, lanes }) {
        const dx = x - MID[0], d = Math.hypot(dx, (y - MID[1]) * 1.15), bass = lanes[0] * power;
        const dive = Dive.keys(d, Math.atan2(y - MID[1], dx), t), boom = Nova.active ? clamp((Nova.BANG + 4.4 - Nova.time) / 1.6) : 0;
        if (dive !== null) return dive;
        const twin = Twin.keys(dx, (y - MID[1]) * 1.15, d);
        if (twin !== null) return twin;
        if (boom === 1) return burst(d, x, y, Nova.time);
        const swirl = 0.5 + 0.5 * Math.sin(Math.atan2(y - MID[1], dx) * 2 - t * 1.6);
        let v = 0.07 + Math.exp(-(((d - 1.95) / 0.75) ** 2)) * (0.42 + 0.22 * swirl + 0.5 * bass) + Math.exp(-d * 0.28) * 0.2 * swirl * (1 - power * 0.6);
        if (power) {
            const bar = bars[Math.min(46, 2 + Math.round(Math.abs(dx) * 3.7))] * power, reach = 5.4 - bar * 6.6;      // phím nằm dưới ngọn sóng thì sáng
            v = Math.max(v, clamp((y - reach) * 0.9) * (0.3 + bar * 0.55));
            for (const [far, light] of waves) if (light > 0) v += Math.exp(-(((d - (far - 0.6) * 3.1) / 1.15) ** 2)) * light * power * (reduceShake.matches ? 0.3 : 0.85);
        }
        if (d < 1.05) v *= 0.05;        // lòng hố đen
        return boom ? v + (burst(d, x, y, Nova.time) - v) * boom : v;        // tàn lửa nguội dần thành hố đen mới
    }
    // Bậc sáng thành màu: tối, màu của giao diện, rồi gần trắng
    function hue(step) {
        const v = step / STEPS, { core, mid } = Solar.on ? Solar.light() : getThemeColors(), hot = clamp((v - 0.72) / 0.28) * 0.6, strong = Math.pow(v, 1.7);
        return mid.map((m, i) => Math.round((255 * Math.pow(m / 255, 2.2) * (1 - hot) + core[i] * hot) * strong));     // đèn LED nhạt hơn màn hình nên phải đậm màu lên
    }

    async function draw(all) {
        const now = performance.now(), dt = Math.min(0.1, (now - clock) / 1000), data = Beat.data, groups = new Map();
        clock = now;
        if (Beat.idle > 150) Beat.step(dt, false, true);         // trang nằm nền thì màn hình thôi vẽ, đèn phím tự nghe tiếp
        const tone = hue(STEPS).join();
        if (tone !== draw.tone) { draw.tone = tone; all = true; }
        for (const key of PAD) {
            const step = Math.round(clamp(glow(key, now / 1000, data)) * STEPS);
            if (!all && shown.get(key[0]) === step) continue;
            shown.set(key[0], step);
            if (!groups.has(step)) groups.set(step, []);
            groups.get(step).push(key[0]);
        }
        if (!groups.size) return true;
        for (const [step, keys] of groups) for (let i = 0; i < keys.length; i += 13) {
            const part = keys.slice(i, i + 13);
            if (part.length < 13) part.push(0xFF);
            if (!await ask(zone, 6, [...hue(step), ...part])) return false;
            if (state !== 'on') return true;
        }
        return !!await ask(zone, 7);
    }

    // Đồng hồ chạy trong worker vì trình duyệt hãm đồng hồ thường khi trang nằm nền
    async function tick() {
        const mine = round;
        ticker = new Worker('js/music/tick.js?v=1');
        ticker.onmessage = () => { wake?.(); wake = null; };
        clock = performance.now();
        let missed = 0, frame = 0;
        while (mine === round) {
            const began = performance.now();
            try { missed = await draw(missed > 0 || frame++ % 250 === 0) ? 0 : missed + 1; }         // lâu lâu gửi lại hết, phòng khi G HUB vẽ đè
            catch (err) { missed += 10; }
            if (mine !== round) return;
            if (missed > 90) { end(['Mất kết nối với bàn phím.', 'Lost the keyboard.']); return; }
            if (asleep !== missed > 5) { asleep = !asleep; paint(); }       // bàn phím ngủ thì chờ, nó dậy là đèn chạy tiếp
            do await new Promise(yes => { wake = yes; }); while (mine === round && performance.now() - began < PACE - 4 + Math.min(1500, missed * 100));
        }
    }

    function paint() {
        const button = $('keys-btn');
        $('keys-row').hidden = !navigator.hid;
        button.setAttribute('aria-checked', state === 'on');
        // Đang chạy êm thì không cần ghi gì thêm
        const text = problem ? T(...problem) : state === 'asking' ? T('Chọn bàn phím trong bảng vừa hiện ra rồi bấm Kết nối', 'Pick your keyboard in the prompt, then choose Connect') : state !== 'on' ? '' : asleep ? T('Bàn phím đang ngủ, bấm một phím là đèn chạy tiếp', 'The keyboard is asleep. Press any key and the lights resume.') : Beat.on ? '' : T('Đã nối. Chọn cách nghe nhạc ở trên là đèn phím nhảy theo.', 'Connected. Choose how to listen above and the lights will dance.');
        $('keys-note').textContent = text;
        $('keys-note').classList.toggle('bad', !!problem);
    }

    // Lần trước có bật thì lần này tự nối lại lúc hố đen bắt đầu nhảy
    let tried = false;
    function follow() {
        if (tried || state !== 'off' || !navigator.hid) return;
        tried = true;
        try { if (localStorage.getItem('den-phim')) start(true); } catch (e) { /* không đọc được thì thôi */ }
    }
    navigator.hid?.addEventListener('disconnect', e => { if (e.device === device) end(['Bàn phím vừa ngắt kết nối.', 'The keyboard was disconnected.']); });
    window.addEventListener('pagehide', () => { if (state === 'on') giveBack().catch(() => { /* trang đang đóng */ }); });

    return { toggle, paint, follow, battery, glow, hue, PAD, get on() { return state === 'on'; }, get state() { return state; } };
})();
