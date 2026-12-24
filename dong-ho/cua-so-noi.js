/* Cửa sổ nổi (Picture-in-Picture) để xem giờ trong lúc mở app khác.
   Điện thoại dừng JavaScript của trang khi bạn chuyển app, nên không vẽ đồng hồ trực tiếp được. Thay vào đó trang
   dựng sẵn một video, mỗi khung hình là một giây của giờ thật, rồi phát từ đúng giây hiện tại. Hệ điều hành tự phát video đó. */
const Pip = (() => {
    const W = 480, H = 208, LENGTH = 3600;   // giây
    const box = $('pipBox'), video = $('pipVideo'), btn = $('pip'), msg = $('pipMsg');
    const canPip = !!(video.requestPictureInPicture && document.pictureInPictureEnabled !== false)
        || !!(video.webkitSupportsPresentationMode && video.webkitSupportsPresentationMode('picture-in-picture'));
    let start = 0, built = false, job = 0, building = false, status = '';

    // ------------------------------------------------ đóng gói MP4: mỗi mẫu dài đúng 1 giây
    const u32 = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], u16 = n => [n >> 8, n & 255], zero = n => Array(n).fill(0);
    const bytes = parts => {
        const arr = parts.map(p => (typeof p === 'string' ? new TextEncoder().encode(p) : p)), out = new Uint8Array(arr.reduce((n, p) => n + p.length, 0));
        let i = 0;
        for (const p of arr) { out.set(p, i); i += p.length; }
        return out;
    };
    const atom = (name, ...parts) => { const b = bytes(parts); return bytes([u32(b.length + 8), name, b]); };
    const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);
    function mp4(chunks, config) {
        const n = chunks.length, ms = n * 1000;
        const entry = config.codec.startsWith('avc1')
            ? ['avc1', atom('avcC', new Uint8Array(config.description))]
            : ['vp09', atom('vpcC', [1, 0, 0, 0, 0, 10, 0x82, 1, 1, 1, 0, 0])];   // profile 0, level 1, 8 bit 4:2:0, BT.709
        const moov = at => atom('moov',
            atom('mvhd', zero(12), u32(1000), u32(ms), u32(0x10000), [1, 0], zero(10), MATRIX, zero(24), u32(2)),
            atom('trak',
                atom('tkhd', [0, 0, 0, 3], zero(8), u32(1), zero(4), u32(ms), zero(16), MATRIX, u32(W << 16), u32(H << 16)),
                atom('mdia',
                    atom('mdhd', zero(12), u32(1000), u32(ms), [0x55, 0xc4, 0, 0]),
                    atom('hdlr', zero(8), 'vide', zero(12), 'clock\0'),
                    atom('minf',
                        atom('vmhd', [0, 0, 0, 1], zero(8)),
                        atom('dinf', atom('dref', zero(4), u32(1), atom('url ', [0, 0, 0, 1]))),
                        atom('stbl',
                            atom('stsd', zero(4), u32(1), atom(entry[0], zero(6), u16(1), zero(16), u16(W), u16(H), u32(0x480000), u32(0x480000), zero(4), u16(1), zero(32), u16(24), [255, 255], entry[1])),
                            atom('stts', zero(4), u32(1), u32(n), u32(1000)),
                            atom('stss', zero(4), u32(chunks.filter(c => c.key).length), chunks.flatMap((c, i) => (c.key ? u32(i + 1) : []))),
                            atom('stsc', zero(4), u32(1), u32(1), u32(n), u32(1)),
                            atom('stsz', zero(8), u32(n), chunks.flatMap(c => u32(c.data.length))),
                            atom('stco', zero(4), u32(1), u32(at)))))));
        const head = atom('ftyp', 'isom', u32(512), 'isomiso2avc1mp41'), offset = head.length + moov(0).length + 8;
        return new Blob([head, moov(offset), atom('mdat', ...chunks.map(c => c.data))], { type: 'video/mp4' });
    }

    // ------------------------------------------------ vẽ và nén
    function drawFrame(c, t) {
        c.fillStyle = '#04050a';
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '600 96px "JetBrains Mono", monospace';
        c.fillText(clockText(Math.floor((t + VN) % DAY / 1000)), W / 2, H / 2 + 4, W - 16);
    }
    // Safari báo đọc được VP9 trong MP4 nhưng không phát được file, nên máy Apple phải dùng H.264.
    // Kiểu nào nén xong mà không nạp được thì bỏ luôn, thử kiểu còn lại
    let codecs = video.webkitSupportsPresentationMode ? ['avc1.42001f', 'vp09.00.10.08'] : ['vp09.00.10.08', 'avc1.42001f'];
    async function pickCodec() {
        for (const codec of codecs) {
            const config = { codec, width: W, height: H, bitrate: 400000, framerate: 30, ...(codec.startsWith('avc1') ? { avc: { format: 'avc' } } : {}) };
            try { if (video.canPlayType(`video/mp4; codecs="${codec}"`) && (await VideoEncoder.isConfigSupported(config)).supported) return config; } catch (e) { /* thử kiểu sau */ }
        }
        throw new Error(T('máy này không nén hoặc không phát được video đồng hồ.', 'this device cannot encode or play the clock video.'));
    }
    // Nạp video và chờ có hình. Trả về false khi máy không đọc được file
    function load(blob) {
        const old = video.src;
        return new Promise(resolve => {
            const done = ok => { clearTimeout(timer); video.removeEventListener('loadeddata', good); video.removeEventListener('error', bad); if (old) URL.revokeObjectURL(old); resolve(ok); };
            const good = () => done(true), bad = () => done(false), timer = setTimeout(bad, 8000);
            video.addEventListener('loadeddata', good);
            video.addEventListener('error', bad);
            video.src = URL.createObjectURL(blob);
            box.hidden = false;
            video.play().catch(e => { if (e.name === 'NotAllowedError') good(); });   // chờ người dùng bấm lần nữa
        });
    }
    async function build() {
        const mine = ++job;
        building = true;
        paint();
        try {
            const config = await pickCodec();
            await document.fonts.load('600 96px "JetBrains Mono"').catch(() => {});
            const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), chunks = [];
            canvas.width = W;
            canvas.height = H;
            let decoder = null, failed = null;
            const from = Math.floor(now() / 1000) * 1000;
            const enc = new VideoEncoder({
                output(chunk, meta) {
                    if (meta && meta.decoderConfig) decoder = decoder || meta.decoderConfig;
                    const data = new Uint8Array(chunk.byteLength);
                    chunk.copyTo(data);
                    chunks.push({ data, key: chunk.type === 'key' });
                },
                error(e) { failed = e; }
            });
            enc.configure(config);
            for (let i = 0; i < LENGTH; i++) {
                drawFrame(c, from + i * 1000);
                // Báo với bộ nén là 30 hình/giây cho nhẹ, thời lượng thật 1 giây ghi trong file MP4
                const f = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / 30) });
                enc.encode(f, { keyFrame: i % 30 === 0 });
                f.close();
                while (enc.encodeQueueSize > 12 && !failed) await sleep(1);
                if (failed) throw failed;
                if (mine !== job) { enc.close(); return false; }
                if (i % 90 === 0) { status = Math.round(i / LENGTH * 100) + '%'; paint(); }
            }
            await enc.flush();
            enc.close();
            if (mine !== job) return false;
            if (chunks.length !== LENGTH) throw new Error(T('bộ nén làm rơi hình.', 'the encoder dropped frames.'));
            if (!await load(mp4(chunks, { ...config, ...decoder }))) {
                built = false;
                codecs = codecs.filter(x => x !== config.codec);
                return build();
            }
            start = from;
            built = true;
            building = false;
            align(true);
            return true;
        } finally {
            if (mine === job) { building = false; status = ''; paint(); }
        }
    }

    // Kéo video về đúng giờ khi lệch nhiều: vừa nạp xong, hoặc vừa bị tạm dừng
    function align(force) {
        if (!built || building || video.readyState < 1) return;
        const err = (now() - start) / 1000 - video.currentTime;
        if (err + video.currentTime > LENGTH - 2 || !(force || Math.abs(err) > 0.4)) return;
        video.currentTime += err;
        tries = 5;
        shown = -1;
    }
    // Chỉnh tinh: currentTime có thể lệch với hình đang hiện cả trăm mili giây, nên đo ngay lúc hình nhảy giây rồi tua
    // bù phần lệch. Không đổi tốc độ phát, vì mỗi lần đổi hình lại giật
    let shown = -1, lateBefore = NaN, tries = 0;
    function watch(at, frame) {
        const sec = Math.round(frame.mediaTime);
        if (built && !building && sec === shown + 1) {
            const late = (performance.timeOrigin + frame.expectedDisplayTime + offset - start) / 1000 - sec;
            const steady = Math.abs(late - lateBefore) < 0.025;
            lateBefore = late;
            if (steady && tries > 0 && Math.abs(late) > 0.035 && Math.abs(late) < 0.4) {
                tries--;
                lateBefore = NaN;
                video.currentTime += late;
            }
        }
        shown = sec;
        video.requestVideoFrameCallback(watch);
    }
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(watch);

    const isOpen = () => document.pictureInPictureElement === video || video.webkitPresentationMode === 'picture-in-picture';
    async function open() {
        if (video.requestPictureInPicture) await video.requestPictureInPicture();
        else video.webkitSetPresentationMode('picture-in-picture');
    }
    async function toggle() {
        if (building) return;
        msg.textContent = '';
        try {
            if (isOpen()) { document.exitPictureInPicture ? await document.exitPictureInPicture() : video.webkitSetPresentationMode('inline'); return; }
            const fresh = built && now() < start + LENGTH * 1000 - 5 * 60e3;
            if (!fresh && !await build()) return;
            await video.play();
            await open();
            msg.textContent = T('Giờ bạn mở Shopee lên, đồng hồ vẫn nằm trên màn hình.', 'Now open your shopping app, the clock stays on screen.');
        } catch (e) {
            if (e.name !== 'NotAllowedError') built = false;   // lần bấm sau dựng lại từ đầu
            msg.textContent = e.name === 'NotAllowedError' && built
                ? T('Đã dựng xong. Bấm thêm lần nữa để bật cửa sổ nổi.', 'Ready. Tap once more to open the floating window.')
                : T('Không bật được cửa sổ nổi: ', 'Could not open the floating window: ') + e.message;
        }
        paint();
    }
    function paint() {
        btn.disabled = building;
        btn.textContent = building ? T('Đang chuẩn bị ', 'Preparing ') + status : isOpen() ? T('Đóng cửa sổ nổi', 'Close floating window') : T('Thu nhỏ thành cửa sổ nổi', 'Shrink to floating window');
        if (!canPip || !window.VideoEncoder) {
            btn.hidden = true;
            msg.textContent = T('Trình duyệt này không có cửa sổ nổi. Trên điện thoại, hãy mở bằng Chrome.', 'This browser has no floating window. On a phone, open this page in Chrome.');
        }
    }
    btn.onclick = toggle;
    for (const e of ['enterpictureinpicture', 'leavepictureinpicture', 'webkitpresentationmodechanged']) video.addEventListener(e, paint);
    video.addEventListener('play', () => align(false));
    video.addEventListener('ended', () => { build().catch(() => {}); });
    setInterval(() => align(false), 500);

    return { paint };
})();
