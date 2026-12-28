/* Pin và DPI: đọc pin chuột Razer Viper V4 Pro, đổi mức DPI, đọc pin bàn phím Logitech (phần bàn phím nằm ở js/music/keys.js).
   - Nói thẳng với thiết bị bằng WebHID (chỉ Chrome, Edge trên máy tính), người xem tự chọn thiết bị trong bảng của trình duyệt.
   - Giao thức của Razer theo tài liệu của OpenRazer và rztray, đã đo trên chuột thật: khoảng 30 ms một câu, chạy cùng lúc với Synapse được.
   - Trang không đọc được nút bấm hay chuyển động của chuột (trình duyệt chặn).
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Gear = (() => {
    const RAZER = 0x1532, MICE = [0x00E5, 0x00E6];      // cắm dây, rồi tới đầu thu không dây
    const MIN = 100, MAX = 50000, LOW = 15;             // DPI nhỏ nhất, lớn nhất; dưới 15% là sắp hết pin
    const $ = id => document.getElementById(id), wait = ms => new Promise(yes => setTimeout(yes, ms));
    const mouse = { pct: null, charging: false, stages: [], active: 0, state: 'new', note: null };
    const board = { pct: null, charging: false, volt: 0, state: 'new', note: null };

    // ---------- nói chuyện với chuột ----------
    // Mỗi câu là 90 byte: số riêng 1F, độ dài, nhóm lệnh, lệnh, số liệu, rồi số kiểm tra. Lệnh có bit 7 là hỏi, không có là đổi.
    async function ask(d, group, command, size, data = []) {
        const body = new Uint8Array(90);
        body.set([0, 0x1F, 0, 0, 0, size, group, command, ...data]);
        for (let i = 2; i < 88; i++) body[88] ^= body[i];
        for (let again = 0; again < 3; again++) {
            await d.sendFeatureReport(0, body);
            for (let i = 0; i < 40; i++) {
                await wait(30);
                const view = await d.receiveFeatureReport(0), all = new Uint8Array(view.buffer, view.byteOffset, view.byteLength), b = all.length > 90 ? all.subarray(1) : all;
                if (b[0] < 2) continue;                                     // chuột chưa trả lời xong
                if (b[6] !== group || b[7] !== command) break;              // câu trả lời dành cho Synapse, hỏi lại
                if (b[0] === 2) return b.slice(8, 88);
                throw new Error(b[0] === 4 ? 'asleep' : 'refused');
            }
        }
        throw new Error('asleep');
    }

    // Lần lượt từng việc, mở cổng rồi đóng ngay để Synapse vẫn dùng được
    let last = Promise.resolve();
    const turn = job => (last = last.then(job, job));
    const mine = d => d.vendorId === RAZER && MICE.includes(d.productId) && d.collections.some(c => c.featureReports.some(r => r.reportId === 0));
    async function mice() { return (await navigator.hid.getDevices()).filter(mine).sort((a, b) => a.productId - b.productId); }
    const withMouse = job => turn(async () => {
        let why = new Error('none');
        for (const d of await mice()) {
            try {
                if (!d.opened) await d.open();
                return await job(d);
            } catch (err) { why = err; }
            finally { if (d.opened) await d.close().catch(() => { /* vừa rút ra */ }); }
        }
        throw why;
    });

    async function readTable(d) {
        const b = await ask(d, 0x04, 0x86, 80, [1]), stages = [];
        for (let i = 0; i < Math.min(5, b[2]); i++) {
            const s = b.subarray(3 + i * 7);
            stages.push([s[1] << 8 | s[2], s[3] << 8 | s[4]]);
            if (s[0] === b[1]) mouse.active = i;
        }
        mouse.stages = stages;
    }
    async function readMouse(d) {
        mouse.pct = Math.round((await ask(d, 0x07, 0x80, 2))[1] / 2.55);
        mouse.charging = !!(await ask(d, 0x07, 0x84, 2))[1];
        await readTable(d);
    }

    // Ghi cả bảng DPI rồi đọc lại, chuột nhận đúng thì mới báo xong
    async function writeTable(change) {
        mouse.state = 'busy';
        paint();
        let want;
        await run(mouse, () => withMouse(async d => {
            await readTable(d);                                              // lấy bảng mới nhất, phòng khi vừa đổi ở Synapse hay nút trên chuột
            const stages = mouse.stages.map(s => [...s]), active = change(stages, mouse.active);
            await ask(d, 0x04, 0x06, 3 + stages.length * 7, [1, active + 1, stages.length, ...stages.flatMap(([x, y], i) => [i, x >> 8, x & 255, y >> 8, y & 255, 0, 0])]);
            want = JSON.stringify([stages, active]);
            await readTable(d);
        }));
        if (mouse.state === 'ok' && want !== JSON.stringify([mouse.stages, mouse.active])) mouse.note = ['Chuột chưa nhận mức mới. Synapse có thể vừa đổi lại.', 'The mouse didn’t keep that value. Synapse may have changed it back.'];
        paint();
    }
    const pick = i => writeTable(() => +i);
    function setDpi() {
        const v = Math.round(+$('dpi-input').value);
        if (v >= MIN && v <= MAX) return writeTable((stages, active) => { stages[active] = [v, v]; return active; });
        mouse.note = [`Chuột này nhận DPI từ ${MIN} tới ${MAX}.`, `This mouse takes ${MIN} to ${MAX} DPI.`];
        paint();
    }

    // ---------- chung cho hai thiết bị ----------
    const SLEEP = {
        mouse: ['Chuột đang ngủ hoặc vừa đổi sang cắm dây. Nhúc nhích chuột, chưa được thì bấm Nối.', 'The mouse is asleep or has just switched to its cable. Move it, or choose Connect.'],
        board: ['Bàn phím đang ngủ, bấm một phím rồi chờ vài giây.', 'The keyboard is asleep. Press a key and give it a few seconds.']
    };
    async function run(what, job) {
        try {
            await job();
            what.state = 'ok';
            what.note = null;
        } catch (err) {
            const why = err.message;
            what.state = why === 'none' || why === 'cancel' ? 'none' : why === 'asleep' && what === board ? 'asleep' : 'lost';
            what.note = why === 'none' ? null : why === 'cancel' ? ['Bạn chưa chọn thiết bị.', 'Nothing was selected.'] : why === 'asleep' ? SLEEP[what === mouse ? 'mouse' : 'board'] : ['Không đọc được. Thử rút ra cắm lại, hoặc bấm Nối lần nữa.', 'Couldn’t read it. Replug it or connect again.'];
        }
    }
    const readBoard = async ask => { const got = await Keys.battery(ask); if (got.charging) got.pct = null; Object.assign(board, got); };

    let busy = null;
    function refresh() {
        if (!navigator.hid) return null;
        return busy ||= Promise.all([run(mouse, () => withMouse(readMouse)), run(board, () => readBoard(false))]).then(() => { busy = null; paint(); });
    }
    async function join(name) {
        if (name === 'board') await run(board, () => readBoard(true));
        else await run(mouse, async () => {
            if (!(await navigator.hid.requestDevice({ filters: MICE.map(productId => ({ vendorId: RAZER, productId, usagePage: 0x0C })) })).length) throw new Error('cancel');
            await withMouse(readMouse);
        });
        paint();
    }

    // ---------- giao diện ----------
    function power(name, what) {
        const cell = $(name + '-power'), known = what.state !== 'none' && (what.pct !== null || what.charging), low = what.pct !== null && what.pct <= LOW && !what.charging;
        cell.hidden = !known;
        cell.classList.toggle('low', low);
        cell.style.setProperty('--full', (what.pct ?? 100) + '%');
        const amount = what.pct === null ? '' : (what.volt ? '≈ ' : '') + what.pct + '%';
        cell.lastElementChild.textContent = !what.charging ? amount : amount ? T('sạc ', 'charging ') + amount : T('đang sạc', 'charging');
        cell.title = what.volt ? T(`Tính từ điện áp pin ${what.volt} mV, có thể lệch vài phần trăm`, `Estimated from the battery voltage, ${what.volt} mV`) : '';
        $(name + '-join').hidden = !['new', 'none', 'lost'].includes(what.state);
        $(name + '-note').textContent = what.note ? T(...what.note) : '';
        return low;
    }
    function paint() {
        if (!navigator.hid) return;
        const low = [power('mouse', mouse), power('board', board)].some(Boolean);
        $('gear-pill').classList.toggle('low', low);
        $('mouse-dpi').hidden = !mouse.stages.length || mouse.state === 'none';
        const row = $('dpi-stages');
        while (row.children.length < mouse.stages.length) row.append(Object.assign(document.createElement('button'), { type: 'button' }));
        while (row.children.length > mouse.stages.length) row.lastChild.remove();
        mouse.stages.forEach(([x, y], i) => {
            const b = row.children[i];
            b.textContent = x === y ? x : `${x}/${y}`;
            b.setAttribute('aria-pressed', i === mouse.active);
            b.disabled = mouse.state === 'busy';
        });
        $('dpi-go').disabled = mouse.state === 'busy';
        const input = $('dpi-input'), now = mouse.stages[mouse.active]?.[0];
        if (document.activeElement !== input && now) input.value = now;
    }

    window.addEventListener('DOMContentLoaded', () => {
        if (!navigator.hid) return;             // Safari, Firefox và điện thoại không nối được thì không hiện nút
        $('gear-item').hidden = false;
        $('dpi-stages').addEventListener('click', e => { const i = [...e.currentTarget.children].indexOf(e.target); if (i >= 0) pick(i); });
        $('dpi-input').addEventListener('click', e => e.target.select());      // bấm vào là gõ số mới luôn
        $('dpi-form').addEventListener('submit', e => { e.preventDefault(); $('dpi-input').blur(); setDpi(); });
        const open = () => !$('gear-panel').hidden;
        setTimeout(refresh, 4000);              // trang mở xong hẳn mới hỏi
        let round = 0;
        setInterval(() => { if (!document.hidden && mouse.state !== 'busy' && (open() || ++round % 20 === 0)) refresh(); }, 15000);      // đang mở khung thì 15 giây hỏi một lần, không thì 5 phút
        for (const kind of ['connect', 'disconnect']) navigator.hid.addEventListener(kind, () => { if (open()) refresh(); });
        paint();
    });
    return { join, refresh, paint, get mouse() { return mouse; }, get board() { return board; } };
})();
