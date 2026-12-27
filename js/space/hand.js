/* Lái tàu bằng tay qua webcam. Lòng bàn tay ở đâu trong khung hình thì tàu bay tới đó, nắm tay lại thì tăng tốc.
   Chỉ mở camera và tải bộ nhận diện (thư mục hand/ cạnh file này, khoảng 9 MB) khi người dùng bấm nút. Hình xử lý ngay trên máy.
   Rời tàu, chuyển sang tab khác hoặc lâu không thấy tay thì tắt camera. Trên điện thoại nhận diện thưa hơn cho máy đỡ nóng.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Hand = (() => {
    const W = 320, H = 240, REACH = [0.30, 0.27], MIDDLE = [0.5, 0.55];     // vùng đưa tay để đi hết màn hình
    const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
    const LOOKING = 40000;      // không thấy tay chừng này mili giây thì tắt camera
    const $ = id => document.getElementById(id);
    const frame = document.createElement('canvas');
    frame.width = W; frame.height = H;

    let state = 'off';          // off, ask, camera, loading, on
    let problem = null, turn = 0, video = null, stream = null, worker = null;
    let phone = false, sentAt = 0, readAt = 0, busy = false, lastShot = -1, seen = 0, joints = null, spot = null, curl = 0, fist = false, armed = false, heldSince = 0;

    const dist = (a, b) => Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
    const clamp1 = v => Math.max(-1, Math.min(1, v));

    function note() {
        if (state === 'ask') {
            return problem ? T(...problem) : T('Đưa bàn tay trước camera để lái. Hình chỉ xử lý trên máy bạn, không gửi đi đâu. Lần đầu tải thêm khoảng 9 MB.', 'Steer by moving your hand in front of the camera. Video stays on your device and is never sent anywhere. Downloads about 9 MB the first time.');
        }
        if (state === 'camera') return T('Bấm Cho phép để mở camera', 'Allow the camera to continue');
        if (state === 'loading') return T('Đang tải bộ nhận diện bàn tay…', 'Loading hand tracking…');
        if (!joints) return T('Đưa bàn tay vào khung hình', 'Show your hand to the camera');
        if (Run.active && Run.over) return T('Xoè tay rồi nắm lại để bay tiếp', 'Open your hand, then make a fist to fly again');
        return Run.active ? T('Đưa tay để né', 'Move your hand to dodge') : fist ? T('Đang tăng tốc', 'Boosting') : T('Nắm tay lại để tăng tốc', 'Make a fist to boost');
    }

    function paint() {
        $('hand-box').hidden = state === 'off';
        $('hand-box').classList.toggle('asking', state === 'ask');
        $('hand-view').hidden = state !== 'on' && state !== 'loading';
        $('hand-go').hidden = state !== 'ask';
        $('hand-go').textContent = problem ? T('Thử lại', 'Try again') : T('Bật camera', 'Turn on camera');
        $('ship-hand').textContent = state === 'off' ? T('Lái bằng tay', 'Steer by hand') : T('Tắt lái bằng tay', 'Stop hand steering');
        const text = note();
        if ($('hand-note').textContent !== text) $('hand-note').textContent = text;
    }

    function release() {
        const lean = phone && state === 'on';
        turn++;
        if (stream) stream.getTracks().forEach(track => track.stop());
        if (worker) worker.terminate();
        if (video) video.srcObject = null;
        stream = worker = video = joints = spot = null;
        busy = fist = armed = false;
        curl = heldSince = 0;
        state = 'off';
        Ship.steer(null);
        if (lean) resizeCanvases();
    }
    function stop() { release(); state = 'off'; problem = null; paint(); Ship.tip(); }
    function ask() { problem = null; state = 'ask'; paint(); }
    function fail(vi, en) { release(); problem = [vi, en]; state = 'ask'; paint(); Ship.tip(); }
    function toggle() { if (state === 'off') ask(); else stop(); $('ship-hand').blur(); }

    // Nút trong mục Dự án: đóng khung, lên tàu rồi hỏi mở camera
    function open() { openPanel('home'); Ship.enter(); if (state === 'off') ask(); }

    async function start() {
        $('hand-go').blur();
        const mine = ++turn;
        phone = window.matchMedia('(pointer: coarse)').matches;
        state = 'camera';
        paint();
        try {
            if (!navigator.mediaDevices) throw new DOMException('', 'NotFoundError');
            const got = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: phone ? 480 : 640 }, height: { ideal: phone ? 360 : 480 }, frameRate: { ideal: phone ? 15 : 30 } } });
            if (mine !== turn) { got.getTracks().forEach(track => track.stop()); return; }
            stream = got;
            stream.getVideoTracks()[0].addEventListener('ended', () => { if (mine === turn) fail('Camera vừa bị ngắt.', 'The camera was disconnected.'); });
            video = document.createElement('video');
            video.muted = video.playsInline = true;
            video.srcObject = stream;
            state = 'loading';
            paint();
            await video.play();
        } catch (err) {
            if (mine !== turn) return;
            if (err.name === 'NotAllowedError') fail('Camera đang bị chặn. Cho phép camera cho trang này ở cạnh thanh địa chỉ rồi thử lại.', 'The camera is blocked. Allow it for this site next to the address bar, then try again.');
            else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') fail('Không thấy camera trên máy này.', 'No camera found on this device.');
            else fail('Không mở được camera. Có thể app khác đang dùng nó.', 'Couldn’t open the camera. Another app may be using it.');
            return;
        }
        if (mine !== turn) return;
        const lost = () => { if (mine === turn) fail('Không tải được bộ nhận diện bàn tay. Kiểm tra mạng rồi thử lại.', 'Couldn’t load hand tracking. Check your connection and try again.'); };
        worker = new Worker('js/space/hand/worker.js?v=1');
        worker.onerror = lost;
        worker.onmessage = e => {
            if (mine !== turn) return;
            if (e.data.failed) { console.warn(e.data.failed); lost(); return; }
            if (e.data.ready) { state = 'on'; seen = performance.now(); if (phone) resizeCanvases(); paint(); Ship.tip(); return; }
            busy = false;
            read(e.data.hand);
        };
        worker.postMessage({ start: true });
        requestAnimationFrame(() => look(mine));
    }

    // Mỗi khung hình mới: lật gương, vẽ khung xem trước, gửi cho worker nếu nó đang rảnh
    async function look(mine) {
        if (mine !== turn) return;
        requestAnimationFrame(() => look(mine));
        if (video.readyState < 2 || video.currentTime === lastShot) return;
        lastShot = video.currentTime;
        const k = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * k, h = video.videoHeight * k, ctx = frame.getContext('2d');
        ctx.setTransform(-1, 0, 0, 1, W, 0);
        ctx.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
        preview();
        const now = performance.now(), gap = joints ? (phone ? 60 : 0) : (phone ? 180 : 100);     // tìm bàn tay nặng hơn theo dõi, nên làm thưa
        if (state !== 'on' || busy || now - sentAt < gap) return;
        if (now - seen > LOOKING) { fail('Lâu không thấy bàn tay nên camera đã tự tắt.', 'No hand seen for a while, so the camera turned itself off.'); return; }
        busy = true;
        sentAt = now;
        const shot = await createImageBitmap(frame);
        if (mine === turn) worker.postMessage({ frame: shot, at: performance.now() }, [shot]); else shot.close();
    }

    // 21 điểm: 0 là cổ tay, 5 9 13 17 là gốc bốn ngón, 8 12 16 20 là đầu ngón, 6 10 14 18 là khớp giữa
    function read(hand) {
        const now = performance.now(), frames = Math.min(6, Math.max(0.5, (now - readAt) / 33)), ease = k => 1 - Math.pow(1 - k, frames);     // nhận diện thưa hay dày thì tàu vẫn phản ứng như nhau
        readAt = now;
        if (!hand) {
            if (joints && now - seen > 500) { joints = spot = null; fist = false; Ship.steer(null); }
            paint();
            return;
        }
        seen = now;
        joints = hand;
        const palm = [0, 5, 9, 13, 17].reduce((sum, i) => [sum[0] + hand[i].x / 5, sum[1] + hand[i].y / 5], [0, 0]);
        const to = palm.map((v, i) => clamp1((v - MIDDLE[i]) / REACH[i]));
        if (!spot) spot = to;
        const quick = ease(Math.min(0.9, 0.25 + Math.hypot(to[0] - spot[0], to[1] - spot[1]) * 2.5));     // tay đứng yên thì lọc rung, tay đưa nhanh thì theo sát
        spot = spot.map((v, i) => v + (to[i] - v) * quick);
        const folded = [8, 12, 16, 20].filter(i => dist(hand[i], hand[0]) < dist(hand[i - 2], hand[0])).length;
        curl += ((folded >= 3 ? 1 : 0) - curl) * ease(0.4);
        fist = fist ? curl > 0.3 : curl > 0.7;
        if (Run.active && Run.over) {
            if (!fist) { armed = true; heldSince = now; } else if (armed && now - heldSince > 450) { armed = false; Run.again(); }
        } else armed = false;
        Ship.steer(spot[0], spot[1], fist);
        paint();
    }

    function preview() {
        const ctx = $('hand-view').getContext('2d');
        ctx.drawImage(frame, 0, 0);
        ctx.fillStyle = 'rgba(2, 3, 7, 0.35)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.strokeRect((MIDDLE[0] - REACH[0]) * W, (MIDDLE[1] - REACH[1]) * H, REACH[0] * 2 * W, REACH[1] * 2 * H);
        ctx.setLineDash([]);
        if (!joints) return;
        ctx.strokeStyle = fist ? '#ffb45c' : '#7fe0ff';
        ctx.lineWidth = 5;
        ctx.lineCap = ctx.lineJoin = 'round';
        for (const bone of BONES) { ctx.beginPath(); bone.forEach(i => ctx.lineTo(joints[i].x * W, joints[i].y * H)); ctx.stroke(); }
        ctx.fillStyle = '#ffffff';
        for (const p of joints) { ctx.beginPath(); ctx.arc(p.x * W, p.y * H, 4, 0, Math.PI * 2); ctx.fill(); }
    }

    document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'on' || state === 'loading')) stop(); });

    return { toggle, start, stop, open, paint, read, get lean() { return phone && state === 'on'; }, get on() { return state === 'on'; }, get state() { return state; }, get fist() { return fist; }, get spot() { return spot; } };
})();
