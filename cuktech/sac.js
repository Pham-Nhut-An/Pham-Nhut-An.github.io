/* Nói chuyện với củ sạc CUKTECH 10 Ultra (AD1204U) qua Web Bluetooth.
   Ba lớp: Login (chứng minh hai bên cùng biết mã 12 byte), khung MIOT mã hoá AES-CCM, rồi đọc và ghi từng thuộc tính.
   Cách nói chuyện này do cộng đồng tìm ra, mã ở đây viết lại từ đầu theo tài liệu của các dự án:
     zuyan9/ha-cuk-ble và akhilnarang/cuktech-app (Apache-2.0), Blank2007/cuktech-ultra-tray (MIT).
   Không có lệnh nạp firmware hay lệnh nhà máy nào trong file này.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
'use strict';

const uuid = x => `0000${x}-0000-1000-8000-00805f9b34fb`;
const FE95 = uuid('fe95');
const CH = { ver: uuid('0004'), ctl: uuid('0010'), auth: uuid('0019'), tx: uuid('001a'), rx: uuid('001b') };

const sleep = ms => new Promise(r => setTimeout(r, ms));
const bytes = (...a) => Uint8Array.from(a);
const join = (...p) => { const o = new Uint8Array(p.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of p) { o.set(a, i); i += a.length; } return o; };
const le16 = (b, i) => b[i] | (b[i + 1] << 8);
const lo = v => v & 255, hi = v => (v >> 8) & 255;
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const starts = (f, ...p) => f.length >= p.length && p.every((x, i) => f[i] === x);
const parcels = (data, size) => Array.from({ length: Math.ceil(data.length / size) }, (_, i) => data.slice(i * size, (i + 1) * size));

const READY = bytes(0, 0, 1, 1), DONE = bytes(0, 0, 1, 0), ACK = bytes(0, 0, 3, 0);

// Lỗi có mã, để giao diện biết nên nói gì và có nên tự nối lại không
class SacError extends Error { constructor(code, detail) { super(detail || code); this.code = code; } }

// ---------- AES-CCM (thẻ 4 byte, nonce 12 byte), ghép từ AES-CBC và AES-CTR có sẵn trong trình duyệt ----------
const TAG = 4;
class Ccm {
    static async make(raw) {
        const c = new Ccm();
        c.cbc = await crypto.subtle.importKey('raw', raw, 'AES-CBC', false, ['encrypt']);
        c.ctr = await crypto.subtle.importKey('raw', raw, 'AES-CTR', false, ['encrypt']);
        return c;
    }
    async mac(nonce, plain) {
        const pad = new Uint8Array((16 - plain.length % 16) % 16);
        const first = join(bytes(((TAG - 2) / 2) * 8 + 2), nonce, bytes(0, hi(plain.length), lo(plain.length)));
        const out = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv: new Uint8Array(16) }, this.cbc, join(first, plain, pad)));
        return out.slice(-32, -16);      // khối cuối là phần đệm của trình duyệt, bỏ
    }
    async stream(nonce, data) {
        return new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CTR', length: 24, counter: join(bytes(2), nonce, bytes(0, 0, 0)) }, this.ctr, data));
    }
    async seal(nonce, plain) {
        const o = await this.stream(nonce, join(await this.mac(nonce, plain), plain));
        return join(o.slice(16), o.slice(0, TAG));
    }
    async open(nonce, sealed) {
        const n = sealed.length - TAG;
        if (n < 0) return null;
        const o = await this.stream(nonce, join(sealed.slice(n), new Uint8Array(16 - TAG), sealed.slice(0, n)));
        const plain = o.slice(16);
        return same((await this.mac(nonce, plain)).slice(0, TAG), o.slice(0, TAG)) ? plain : null;
    }
}
const hmac = async (raw, data) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), data));
const nonceOf = (iv, n) => join(iv, bytes(0, 0, 0, 0, lo(n), hi(n), 0, 0));

// Mã của củ sạc thành khoá không xuất ra được: lưu lại rồi thì trang chỉ dùng được, không đọc lại được mã
const tokenKey = hex => crypto.subtle.importKey('raw', Uint8Array.from(hex.match(/../g), h => parseInt(h, 16)), 'HKDF', false, ['deriveBits']);

// ---------- Thuộc tính ----------
const ALL = [1, 2, 3, 4, 5, 6, 7, 13, 15, 16, 17, 18, 19, 20, 21];   // phải hỏi đủ 15 mục này, hỏi ít hơn thì sạc không trả lời
const TIMERS = [9, 10, 11, 12];
const TYPES = { bool: [1, 0, 1], u8: [1, 0x10, 1], u16: [2, 0x30, 2], u32: [4, 0x50, 4] };

function readProps(p, withStatus) {
    const out = new Map();
    let i = 6;
    for (let n = p[5]; n > 0; n--) {
        const siid = p[i], piid = le16(p, i + 1), status = withStatus ? le16(p, i + 3) : 0, at = i + (withStatus ? 5 : 3), size = p[at];
        if (![1, 2, 4].includes(size) || at + 2 + size > p.length) throw new SacError('format', 'số liệu lạ');
        let v = 0;
        for (let k = size - 1; k >= 0; k--) v = v * 256 + p[at + 2 + k];
        if (siid === 2 && !status) out.set(piid, v);
        i = at + 2 + size;
    }
    return out;
}

class Sac {
    // o: { onProps(map), onStage(tên), onLost(lỗi), small }
    constructor(device, key, o) {
        Object.assign(this, { device, key, o, seq: 2, sent: 0, seen: -1, recent: new Set(), box: { ctl: [], auth: [], tx: [] }, waits: new Set(), asks: Promise.resolve(), rxq: Promise.resolve(), txq: Promise.resolve() });
        this.gone = () => this.fail(new SacError('lost'));
    }
    fail(e) {
        if (this.dead) return;
        this.dead = e;
        for (const w of [...this.waits]) w.no(e);
        this.waits.clear();
        this.device.removeEventListener('gattserverdisconnected', this.gone);
        try { this.device.gatt.disconnect(); } catch (_) { /* đã ngắt */ }
        if (this.ready) this.o.onLost(e);
    }
    close() { this.ready = false; this.fail(new SacError('closed')); }

    // Chờ một việc có hạn giờ; mất kết nối thì mọi việc đang chờ dừng ngay
    wait(ms, code, start) {
        if (this.dead) return Promise.reject(this.dead);
        return new Promise((yes, no) => {
            const w = {}, end = f => v => { clearTimeout(t); this.waits.delete(w); f(v); };
            w.yes = end(yes); w.no = end(no);
            const t = setTimeout(() => w.no(new SacError(code)), ms);
            this.waits.add(w); start(w);
        });
    }
    // Khung kế tiếp trên một kênh. Khung tới trước khi có người chờ thì nằm trong hộp.
    next(ch, ok, ms, code) {
        const i = this.box[ch].findIndex(ok);
        if (i >= 0) return Promise.resolve(this.box[ch].splice(i, 1)[0]);
        return this.wait(ms, code, w => { w.ch = ch; w.ok = ok; });
    }
    drop(ch, f) {
        if (ch === 'ctl' && !this.ready && f.length === 4) {
            if (starts(f, 0x23)) return this.fail(new SacError(this.proved ? 'proof' : 'token', 'sạc từ chối (23), firmware ' + (this.version || '?')));
            if (starts(f, 0xe2)) return this.fail(new SacError('busy'));
            if (starts(f, 0xe0)) return this.fail(new SacError('unbound'));
            if (starts(f, 0xe1) || starts(f, 0xe3)) return this.fail(new SacError('auth'));
        }
        for (const w of this.waits) if (w.ch === ch && w.ok(f)) return w.yes(f);
        if (this.box[ch].push(f) > 12) this.box[ch].shift();
    }
    // Trình duyệt chỉ cho một lệnh Bluetooth mỗi lúc, nên mọi lần ghi xếp hàng ở đây
    write(ch, data) {
        const c = this.ch[ch];
        const job = this.txq.then(() => {
            if (this.dead) throw this.dead;
            return c.properties.writeWithoutResponse ? c.writeValueWithoutResponse(data) : c.writeValueWithResponse(data);
        });
        this.txq = job.catch(() => {});
        return job.catch(e => { throw e instanceof SacError ? e : new SacError('write', e.message); });
    }
    async listen(ch, on) {
        const c = this.ch[ch];
        c.addEventListener('characteristicvaluechanged', e => { const v = e.target.value; on(new Uint8Array(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength))); });
        const job = this.txq.then(() => c.startNotifications());
        this.txq = job.catch(() => {});
        await job;
    }

    async open() {
        this.device.addEventListener('gattserverdisconnected', this.gone);
        try { await this.login(); } catch (e) {
            const err = this.dead || (e instanceof SacError ? e : new SacError('bluetooth', e.message));
            this.fail(err);
            throw err;
        }
    }
    async login() {
        this.o.onStage('connect');
        const connecting = this.device.gatt.connect();
        connecting.catch(() => {});
        const gatt = await this.wait(20000, 'far', w => connecting.then(w.yes, e => w.no(new SacError('far', e.message))));
        const svc = await gatt.getPrimaryService(FE95);
        this.ch = {};
        for (const k of ['ctl', 'auth', 'tx', 'rx']) this.ch[k] = await svc.getCharacteristic(CH[k]);
        try {
            const v = await (await svc.getCharacteristic(CH.ver)).readValue();
            this.version = new TextDecoder().decode(v).replace(/\0[\s\S]*$/, '').trim();
        } catch (_) { /* không có số phiên bản cũng không sao */ }

        this.o.onStage('login');
        await this.listen('auth', f => this.drop('auth', f));
        await this.write('ctl', bytes(0xa4));
        for (let i = 0; i < 2; i++) {      // sạc chào hai lần, mỗi lần chào lại y vậy với byte thứ ba là 5
            const f = await this.next('auth', x => starts(x, 0, 0, 4), 8000, 'greet');
            f[2] = 5;
            await this.write('auth', f);
        }
        await this.listen('ctl', f => this.drop('ctl', f));

        const mine = crypto.getRandomValues(new Uint8Array(16));
        this.write('ctl', bytes(0x24, 0, 0, 0)).catch(() => {});      // khung kế phải đi liền ngay sau, chậm là sạc từ chối
        await this.sendAuth(0x0b, mine);
        const theirs = await this.recvAuth(0x0d), proof = await this.recvAuth(0x0c);
        if (theirs.length !== 16 || proof.length !== 32) throw new SacError('format');
        const k = new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: join(mine, theirs), info: new TextEncoder().encode('mible-login-info') }, this.key, 512));
        const devKey = k.slice(0, 16), appKey = k.slice(16, 32);
        this.devIv = k.slice(32, 36); this.appIv = k.slice(36, 40);
        if (!same(await hmac(devKey, join(theirs, mine)), proof)) throw new SacError('token', 'khoá không khớp, firmware ' + (this.version || '?'));
        this.proved = true;      // sạc đã chứng minh được là biết cùng một mã, vậy mã đúng
        this.o.onStage('proof');
        await this.sendAuth(0x0a, await hmac(appKey, join(mine, theirs)));
        await this.next('ctl', x => same(x, bytes(0x21, 0, 0, 0)), 8000, 'auth');
        this.enc = await Ccm.make(appKey); this.dec = await Ccm.make(devKey);

        await this.listen('tx', f => this.drop('tx', f));
        await this.listen('rx', f => this.incoming(f));
        const hello = join(bytes(5, 0x20), this.nextSeq(), bytes(0xf0));
        if (!same(await this.ask(hello, () => true), hello)) throw new SacError('format');
        this.o.onStage('read');
        // Lượt đọc đầu đôi khi bị hụt, thử lại một lần
        const all = await this.get(ALL).catch(e => { if (this.dead) throw this.dead; return this.get(ALL); });
        this.ready = true;
        this.o.onProps(all);
    }
    async sendAuth(code, data) {
        // Sạc ghép mảnh theo cỡ gói đã thoả thuận, nên đường truyền rộng thì phải gửi liền một gói, chẻ nhỏ là nó ghép sai
        const p = parcels(data, this.o.small ? 18 : 160);
        await this.write('auth', bytes(0, 0, 0, code, lo(p.length), hi(p.length)));
        await this.next('auth', x => same(x, READY), 8000, 'auth');
        for (let i = 0; i < p.length; i++) await this.write('auth', join(bytes(lo(i + 1), hi(i + 1)), p[i])).catch(e => { throw !this.dead && !this.o.small && p[i].length > 18 ? new SacError('big', e.message) : e; });
        await this.next('auth', x => same(x, DONE), 8000, 'auth');
    }
    async recvAuth(code) {
        const f = await this.next('auth', x => x.length >= 4 && x[0] === 0 && x[1] === 0 && x[3] === code && (x[2] === 2 || x[2] === 0), 8000, 'auth');
        if (f[2] === 2) { await this.write('auth', ACK); return f.slice(4); }
        const n = le16(f, 4), got = [];
        if (!(n >= 1 && n <= 8)) throw new SacError('format');
        await this.write('auth', READY);
        for (let i = 0; i < n; i++) { const p = await this.next('auth', x => x.length > 2 && le16(x, 0) >= 1 && le16(x, 0) <= n, 8000, 'auth'); got[le16(p, 0) - 1] = p.slice(2); }
        await this.write('auth', DONE);
        return join(...got.map(x => x || new Uint8Array(0)));
    }

    // ---------- Khung MIOT ----------
    nextSeq() { const s = this.seq; this.seq = s >= 0xffff ? 2 : s + 1; return bytes(lo(s), hi(s)); }

    // Hỏi một câu, chờ câu trả lời cùng số thứ tự. Mỗi lúc một câu.
    ask(plain, ok) {
        const job = this.asks.then(() => this.askNow(plain, ok));
        this.asks = job.catch(() => {});
        return job;
    }
    async askNow(plain, ok) {
        if (this.dead) throw this.dead;
        if (this.sent > 0xfff0) { this.fail(new SacError('worn')); throw this.dead; }     // hết số đếm: phải đăng nhập lại
        const n = this.sent++, sealed = await this.enc.seal(nonceOf(this.appIv, n), plain);
        const p = parcels(sealed, this.o.small ? 16 : 160);
        this.box.tx.length = 0;
        const answer = this.wait(6000, 'silent', w => { w.reply = f => f[2] === plain[2] && f[3] === plain[3] && ok(f); });
        answer.catch(() => {});
        try {
            await this.write('tx', bytes(0, 0, 0, 0, lo(p.length), hi(p.length)));
            await this.next('tx', x => same(x, READY), 4000, 'flow');
            for (let i = 0; i < p.length; i++) await this.write('tx', join(bytes(lo(i + 1), hi(i + 1), lo(n), hi(n)), p[i]));
            await this.next('tx', x => same(x, DONE), 4000, 'flow');
        } catch (e) {
            // Gói to không qua được thì phiên này coi như hỏng; giao diện nối lại với gói nhỏ
            if (!this.dead) this.fail(new SacError(!this.o.small && sealed.length > 16 ? 'big' : 'flow', e.message));
            throw this.dead;
        }
        return answer;
    }
    incoming(f) {
        const c = this.burst;
        if (starts(f, 0, 0, 2, 0) && f.length > 6) {
            this.write('rx', ACK).catch(() => {});
            return this.decode(le16(f, 4), f.slice(6));
        }
        if (c) {
            const i = le16(f, 0);
            if (f.length < 3 || i < 1 || i > c.n || c.got[i]) return;
            if (i === 1) c.count = le16(f, 2);
            c.got[i] = f.slice(i === 1 ? 4 : 2);
            if (++c.have < c.n) return;
            clearTimeout(c.timer);
            this.burst = null;
            this.write('rx', DONE).catch(() => {});
            return this.decode(c.count, join(...c.got.slice(1)));
        }
        if (starts(f, 0, 0, 0, 0) && f.length >= 6) {
            const n = le16(f, 4);
            if (n < 1 || n > 64) return;
            this.burst = { n, have: 0, got: [], timer: setTimeout(() => { this.burst = null; }, 5000) };
            this.write('rx', READY).catch(() => {});
        }
    }
    decode(n, sealed) {
        this.rxq = this.rxq.then(async () => {
            // Mỗi số đếm chỉ nhận một lần; khung tới lộn xộn trong khoảng 64 khung vẫn nhận
            if (this.dead || this.recent.has(n) || n <= this.seen - 64) return;
            const p = await this.dec.open(nonceOf(this.devIv, n), sealed);
            if (!p) return this.fail(new SacError('tamper'));
            this.recent.add(n);
            if (n > this.seen) { this.seen = n; for (const x of this.recent) if (x <= n - 64) this.recent.delete(x); }
            if (n > 0xfff0) return this.fail(new SacError('worn'));
            this.route(p);
        }).catch(() => {});
    }
    route(p) {
        if (p.length < 4 || p[1] !== 0x20) return;
        const push = p[0] === 0x0f || (p[0] === 0x0c && p[4] === 4);
        if (!push) { for (const w of this.waits) if (w.reply && w.reply(p)) return w.yes(p); return; }
        try { const m = readProps(p, false); this.pushed = Date.now(); if (this.ready) this.o.onProps(m); } catch (_) { /* khung lạ, bỏ qua */ }
    }

    async get(piids) {
        const r = await this.ask(join(bytes(0x33, 0x20), this.nextSeq(), bytes(2, piids.length), ...piids.map(p => bytes(2, p, 0))), f => f[0] !== 0x0b && f.length >= 6);
        return readProps(r, true);
    }
    // Ghi rồi đọc lại tới khi sạc báo đúng giá trị mới. Sạc có thể nhận lệnh mà không làm, nên không tin lời đáp suông.
    async set(piid, type, value) {
        const [t, mark, size] = TYPES[type], v = Array.from({ length: size }, (_, i) => Math.floor(value / 256 ** i) & 255);
        const r = await this.ask(join(bytes(0x0c, 0x20), this.nextSeq(), bytes(0, 1, 2, piid, 0, t, mark, ...v)), f => f[0] === 0x0b && f.length === 11 && le16(f, 7) === piid);
        if (le16(r, 9)) throw new SacError('refused', '0x' + le16(r, 9).toString(16));
        const timer = TIMERS.includes(piid);
        for (let i = 0; i < 5; i++) {
            await sleep(i ? 350 : 150);
            const m = await this.get(timer ? TIMERS : ALL), now = m.get(piid);
            this.o.onProps(m);
            if (now === value || (timer && value && now === value - 1)) return;
        }
        throw new SacError('ignored');
    }
}

// ---------- Đọc hiểu số liệu ----------
const PORTS = ['C1', 'C2', 'C3', 'A'];
const CAP_C = { 1: 22.5, 2: 33, 3: 45, 4: 55, 5: 60, 6: 65, 7: 70, 8: 80, 9: 90, 10: 100, 11: 120 };
const CAP_A = { 0x10: 7.5, 0x20: 10, 0x30: 12, 0x40: 15, 0x50: 18, 0x60: 22.5, 0x70: 33, 0x80: 45, 0x90: 24, 0xa0: 7.5 };
const PROTOCOL = [null, '5V', '5V', 'QC', 'AFC', 'FCP', 'SCP', 'PD', 'PPS', 'PPS', 'UFCS'];
// Bit của từng giao thức trong mục 21, theo cổng
const PROTO_BITS = [{ PD: 0, PPS: 1, UFCS: 2, miPPS: 3 }, { PD: 8, PPS: 9, UFCS: 10, miPPS: 11 }, { UFCS: 16, SCP: 17 }, { UFCS: 24, SCP: 25 }];

function port(i, props) {
    const w = props.get(i + 1) || 0, volt = Math.floor(w / 2 ** 24) / 10, amp = ((w >>> 16) & 255) / 10, active = !!(w & 1);
    const word = props.get(i < 2 ? 17 : 18) || 0, half = i % 2 ? word & 0xffff : word >>> 16;
    return {
        active, volt: active ? volt : 0, amp: active ? amp : 0, watt: active ? volt * amp : 0,
        cap: (i < 2 ? CAP_C : CAP_A)[(w >>> 8) & 255] || 0, proto: active ? PROTOCOL[half >>> 8] || null : null,
        on: props.has(16) ? !!(props.get(16) >> i & 1) : null, timer: props.get(9 + i) || 0
    };
}
// PPS cần PD: tắt PD thì tắt luôn PPS, bật PPS thì bật luôn PD
function protoMask(mask, i, name, on) {
    const b = PROTO_BITS[i], flip = (m, bit, v) => (v ? m | (1 << bit) : m & ~(1 << bit)) >>> 0;
    let m = flip(mask, b[name], on);
    if (name === 'PD' && !on) m = flip(m, b.PPS, false);
    if (name === 'PPS' && on) m = flip(m, b.PD, true);
    return m;
}
