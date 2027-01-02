/* Hố đen nhảy theo nhạc: nghe nhạc của trang, micro hoặc tiếng máy tính, bắt nhịp trống rồi đưa vào shader (index.html).
   Tiếng trầm đẩy vòng sáng lan trên đĩa, phổ nhạc thành quầng lửa quanh hố đen (hoặc Mặt Trời), mỗi hành tinh nghe một dải tần.
   Nhạc dồn thì hai cực phụt sáng, bụi trên đĩa nảy như trên mặt loa, quỹ đạo rung như dây đàn, tên nhún theo nhạc.
   Tiếng chỉ phân tích trên máy người xem, không thu lại, không gửi đi đâu.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const Beat = (() => {
    const BARS = 64, LOW = 40, HIGH = 11000;    // số vạch phổ và khoảng tần số (Hz) đưa vào quầng sáng
    const REST = 0.32;          // hai nhịp cách nhau ít nhất chừng này giây, cũng để ánh sáng không nháy quá 3 lần mỗi giây
    const LANES = [[35, 130], [130, 420], [420, 1500], [1500, 4500], [4500, 11000]];    // trầm tới cao, hành tinh trong nghe tiếng trầm
    const $ = id => document.getElementById(id), clamp = v => Math.max(0, Math.min(1, v));

    let mode = 'off';           // off, site (nhạc của trang), asking, mic, screen
    let asked = '', shared = '';       // asked: đang xin nguồn nào; shared: vừa chọn cửa sổ (window), thẻ (browser) hay cả màn hình (monitor)
    let problem = null, turn = 0, away = false, stream = null, ctx = null, node = null, ear = null, bins = null, muted = false;
    let power = 0, level = 0, hush = 0, hidden = 0;     // power: 0 tới 1, vào ra từ từ; level: có nhạc hay không
    let peak = -40, lift = 0, slow = -80, since = 9, spin = 0, painted = '';
    const lanes = LANES.map(() => 0), tops = LANES.map(() => -40), usual = LANES.map(() => -60), bars = new Float32Array(BARS), crest = new Float32Array(BARS), pixels = new Uint8Array(BARS);
    const waves = [[0, 0], [0, 0], [0, 0], [0, 0]];     // vòng sáng lan trên đĩa: bán kính (tính theo hố đen) và độ sáng
    let drive = 0, jet = 0, clock = 0;      // drive: nhạc đang dồn tới đâu; jet: độ mạnh của hai luồng sáng ở cực
    const dust = [];            // hạt bụi nảy trên đĩa
    let letters = null;
    let told = false;           // đã mở khung để chỉ cách sửa khi chia sẻ mà không có tiếng
    let tick = 0, stuck = 0, patience = 1.5;    // canh bộ phân tích có bị đứng khi đổi loa, tai nghe không
    let drawn = 0, next = 0, lean = false, texture = null, at = null;

    const phone = window.matchMedia('(pointer: coarse)');
    const canShare = () => !!navigator.mediaDevices?.getDisplayMedia && !phone.matches;

    // ---------- nguồn tiếng ----------
    function listen(context, source) {
        ctx = context;
        node = source;
        ear = ctx.createAnalyser();
        ear.fftSize = 2048;
        ear.smoothingTimeConstant = 0;
        ear.minDecibels = -110;
        bins = new Float32Array(ear.frequencyBinCount);
        node.connect(ear);
        peak = -40; slow = -80; hush = 0; since = 9;
        tops.fill(-40);
        crest.fill(-60);
    }
    // Đổi loa hay tai nghe có lúc làm đồng hồ âm thanh của trình duyệt đứng: dựng lại từ luồng đang chia sẻ, khỏi chọn lại màn hình
    function watch(dt) {
        if (ctx.currentTime !== tick) { tick = ctx.currentTime; stuck = 0; return; }
        if ((stuck += dt) < patience) return;
        stuck = 0;
        patience = Math.min(30, patience * 2);
        const old = ctx, fresh = new AudioContext();
        listen(fresh, fresh.createMediaStreamSource(new MediaStream(stream.getAudioTracks())));
        fresh.resume();
        old.close();
    }
    function release() {
        turn++;
        if (node && ear) try { node.disconnect(ear); } catch (e) { /* đã ngắt rồi */ }
        if (stream) { stream.getTracks().forEach(track => track.stop()); ctx.close(); }
        stream = node = ear = ctx = null;
        mode = 'off';
        away = false;
    }
    function stop() { release(); problem = null; muted = true; paint(); }
    function fail(vi, en) { release(); problem = [vi, en]; site(true); paint(); Menu.show('music'); }

    // Nhạc phát từ chính trang này: nghe thẳng, không cần micro
    function site(keep) {          // keep: giữ câu báo lỗi vừa hiện
        if (mode === 'mic' || mode === 'screen' || mode === 'asking') return;
        const tap = !muted && Music.tap();
        if (tap && tap.node === node) return;
        const wait = !tap && !muted && mode === 'site' && !Music.playing;      // nhạc chỉ tạm dừng: giữ nguyên, phát lại là nhảy tiếp
        release();
        if (tap) { listen(tap.context, tap.node); if (!keep) problem = null; }
        if (tap || wait) mode = 'site';
        paint();
    }

    async function start(kind) {
        release();
        const mine = turn;
        problem = null;
        muted = false;
        mode = 'asking';
        asked = kind;
        told = false;
        stuck = 0; patience = 1.5;
        paint();
        const raw = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };     // để nguyên tiếng, không thì trình duyệt lọc mất nhạc
        const context = new (window.AudioContext || window.webkitAudioContext)();      // tạo ngay lúc bấm, Safari mới cho chạy
        try {
            if (!navigator.mediaDevices) throw new DOMException('', 'NotFoundError');
            const got = kind === 'screen'
                ? await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor', width: 320, frameRate: 1 }, audio: { ...raw, suppressLocalAudioPlayback: false, restrictOwnAudio: true }, windowAudio: 'system', systemAudio: 'include', selfBrowserSurface: 'include' })      // mở sẵn ở mục toàn màn hình: Apple Music trên Windows phát tiếng từ một tiến trình riêng (AMPLibraryAgent), nghe riêng cửa sổ của nó thì im. Vì vậy chọn cửa sổ cũng xin tiếng cả máy (windowAudio).
                // restrictOwnAudio: bỏ tiếng của chính Chrome, đổi lại Windows cho nghe mọi loa và tai nghe; không có nó thì Chrome bám mãi vào loa lúc bấm chia sẻ, cắm tai nghe là im
                : await navigator.mediaDevices.getUserMedia({ audio: raw, video: false });
            if (mine !== turn) { got.getTracks().forEach(track => track.stop()); context.close(); return; }
            const sound = got.getAudioTracks()[0];
            if (!sound) { got.getTracks().forEach(track => track.stop()); throw new DOMException('', 'NoSound'); }
            await context.resume();
            stream = got;
            shared = got.getVideoTracks()[0]?.getSettings().displaySurface || '';
            listen(context, context.createMediaStreamSource(new MediaStream([sound])));
            const began = performance.now();
            for (const track of got.getTracks()) track.addEventListener('ended', () => {
                if (mine !== turn) return;
                release();
                if (kind === 'mic' && document.hidden) { rest(); return; }                     // iPhone tự ngắt micro khi trang nằm nền
                if (kind === 'mic' && performance.now() - began > 3000) { start('mic'); return; }     // vừa đổi tai nghe hay micro thì nối lại
                if (kind === 'screen') problem = ['Chia sẻ âm thanh đã ngắt, có thể vì app hay thẻ nhạc vừa đóng. Bấm Tiếng máy tính để chọn lại.', 'Audio sharing ended, maybe because the music app or tab was closed. Press Computer audio to choose again.'];
                site(true);
                paint();
            });
            mode = kind;
            paint();
        } catch (err) {
            if (!stream) context.close();
            if (mine !== turn) return;
            const screen = kind === 'screen';
            if (err.name === 'NoSound') fail('Chưa có tiếng. Bấm lại và nhớ bật ô chia sẻ âm thanh. Không thấy ô đó thì chọn Toàn bộ màn hình.', 'No sound was shared. Try again and turn on audio sharing. If that switch is missing, pick Entire screen.');
            else if (err.name === 'NotAllowedError' && screen) fail('Bạn chưa chọn nơi phát nhạc.', 'Nothing was selected to share.');
            else if (err.name === 'NotAllowedError') fail('Micro đang bị chặn. Cho phép micro cho trang này ở cạnh thanh địa chỉ rồi thử lại.', 'The microphone is blocked. Allow it for this site next to the address bar, then try again.');
            else if (err.name === 'NotFoundError') fail('Không thấy micro trên máy này.', 'No microphone found on this device.');
            else fail('Không mở được tiếng. Có thể app khác đang dùng micro.', 'Couldn’t open the sound. Another app may be using the microphone.');
        }
    }

    // Nút nhỏ cạnh tựa khung: tắt, hoặc cho nhảy lại theo nhạc nền đang phát
    function toggle() {
        if (mode !== 'off') { stop(); return; }
        muted = false;
        site();
    }

    // ---------- phân tích ----------
    const loud = (from, to) => {       // độ to trung bình của một dải tần, tính bằng dB
        const step = ctx.sampleRate / ear.fftSize, a = Math.max(1, Math.floor(from / step)), b = Math.max(a + 1, Math.ceil(to / step));
        let sum = 0;
        for (let i = a; i < b; i++) sum += Math.pow(10, bins[i] / 10);
        return Math.max(-120, 10 * Math.log10(sum / (b - a) + 1e-12));
    };

    function hear(dt) {
        ear.getFloatFrequencyData(bins);
        for (let i = 0; i < bins.length; i++) if (!(bins[i] > -140)) bins[i] = -140;
        const far = mode === 'mic' ? -79 : -84, bass = loud(...LANES[0]);        // nhỏ hơn mức này thì coi là im lặng
        // Tự chỉnh theo nhạc to hay nhỏ: đỉnh lên nhanh, xuống chậm
        LANES.forEach((lane, i) => {
            const db = i ? loud(...lane) : bass;
            tops[i] = Math.max(far - i * 5, db, tops[i] - 2.5 * dt);
            const fresh = clamp((db - usual[i]) / 8);      // tiếng ngân đều thì chỉ hơi phồng, tiếng mới bật lên mới phồng hẳn
            usual[i] += (db - usual[i]) * (1 - Math.exp(-dt * 2.2));
            const to = Math.pow(clamp((db - tops[i] + 20) / 20), 1.6) * (0.3 + 0.7 * fresh) * smooth(far - i * 5 - 4, far - i * 5 + 8, tops[i]);
            lanes[i] += (to - lanes[i]) * (1 - Math.exp(-dt * (to > lanes[i] ? 38 : 6.5)));
        });
        let top = -120, most = -120;       // top: sau khi nâng tiếng cao; most: độ to thật, để biết có nhạc hay không
        const ratio = Math.pow(HIGH / LOW, 1 / BARS), raw = [];
        for (let i = 0; i < BARS; i++) {
            const db = loud(LOW * ratio ** i, LOW * ratio ** (i + 1));
            most = Math.max(most, db);
            raw[i] = db + i * 0.32;       // tiếng cao vốn nhỏ hơn nên nâng dần lên
            top = Math.max(top, raw[i]);
        }
        peak = Math.max(far, top, peak - 3 * dt);
        level += ((most > far + 3 ? 1 : 0) - level) * (1 - Math.exp(-dt * 2.5));
        hush = most > far + 3 ? 0 : hush + dt;
        for (let i = 0; i < BARS; i++) {
            crest[i] = Math.max(raw[i], crest[i] - 3 * dt);      // so với cả bài lẫn với chính nó, để dải nào cũng có lúc bật lên
            const to = Math.pow(clamp((raw[i] - Math.max(far, crest[i] * 0.6 + peak * 0.4) + 24) / 24), 1.7) * level;
            bars[i] += (to - bars[i]) * (1 - Math.exp(-dt * (to > bars[i] ? 30 : 5)));
        }
        // Nhịp trống: tiếng trầm bật lên khỏi mức trung bình của nó
        since += dt;
        const jump = bass - slow;
        slow += (bass - slow) * (1 - Math.exp(-dt * (bass > slow ? 9 : 5)));
        if (jump > 4.5 && jump > lift * 0.55 && bass > tops[0] - 9 && since > REST && level > 0.3) {
            since = 0;
            lift = jump;
            waves[next] = [1.05, 0.55 + 0.45 * clamp((jump - 4) / 10)];
            next = (next + 1) % waves.length;
            drive = Math.min(1.35, drive + 0.12 + 0.2 * clamp((jump - 4) / 12));
            kick(clamp((jump - 3) / 11));
        }
        lift *= Math.exp(-dt * 0.6);
    }
    function smooth(a, b, v) { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }

    // busy: đang nổ hoặc đang chuyển cảnh thì hố đen thôi nhảy
    // blind: màn hình đang không vẽ, đèn bàn phím (keys.js) gọi thay
    function step(dt, busy, blind) {
        if (!blind) drawn = performance.now();
        if (mode === 'screen') watch(dt);
        if (ear && ctx.state === 'running') hear(dt);
        else { for (let i = 0; i < lanes.length; i++) lanes[i] *= Math.exp(-dt * 5); for (let i = 0; i < BARS; i++) bars[i] *= Math.exp(-dt * 5); level *= Math.exp(-dt * 3); }
        const dance = ear && !busy && hush < 2;        // nhạc ngừng thì hố đen về dáng thường, có tiếng lại thì nhảy tiếp
        power += ((dance ? 1 : 0) - power) * (1 - Math.exp(-dt * (busy ? 6 : dance ? 3 : 1.6)));
        if (power < 0.002 && !dance) power = 0;
        clock += dt;
        drive *= Math.exp(-dt * 0.24);
        jet += (smooth(0.5, 1.25, drive) * power - jet) * (1 - Math.exp(-dt * (busy ? 6 : 1.4)));
        if (jet < 0.004) jet = 0;
        bounce(dt);
        sway(busy);
        spin += dt * power * level * (0.35 + lanes[0] * 1.5);
        for (const w of waves) if (w[1] > 0) { w[0] += dt * 3.6; w[1] = w[0] > 5 ? 0 : w[1] * Math.exp(-dt * 0.9); }
        if (level > 0.5) told = true;
        if (mode === 'screen' && hush > 6 && !told) { told = true; Menu.show('music'); }      // chia sẻ rồi mà im thì mở khung ra cho thấy câu chỉ dẫn
        if (mode !== 'off') { const text = note(); if (text !== painted) paint(); meter(); }
    }

    // Đưa số liệu vào shader. Phổ nhạc là một ảnh 64 x 1 điểm.
    function shade(gl, program) {
        if (!texture) {
            texture = gl.createTexture();
            at = { bars: gl.getUniformLocation(program, 'uBars'), beat: gl.getUniformLocation(program, 'uBeat'), waves: gl.getUniformLocation(program, 'uWaves'), glow: gl.getUniformLocation(program, 'uGlow'), jet: gl.getUniformLocation(program, 'uJet') };
            gl.activeTexture(gl.TEXTURE3);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, BARS, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, pixels);
            gl.uniform1i(at.bars, 3);
            gl.activeTexture(gl.TEXTURE0);
        }
        gl.uniform4f(at.beat, power, lanes[0], (lanes[3] + lanes[4]) / 2, spin);
        gl.uniform1f(at.jet, power ? jet : 0);
        if (!power) return;
        for (let i = 0; i < BARS; i++) pixels[i] = Math.round(clamp(bars[i]) * 255);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BARS, 1, gl.LUMINANCE, gl.UNSIGNED_BYTE, pixels);
        gl.activeTexture(gl.TEXTURE0);
        const calm = reduceShake.matches ? 0.4 : 1;
        gl.uniform4f(at.waves, ...waves.map(w => w[0]));
        gl.uniform4f(at.glow, ...waves.map(w => w[1] * power * calm));
    }

    // Nhịp trống hất bụi trên đĩa lên. Vòng sáng lan tới đâu thì hạt ở đó mới nảy.
    function kick(force) {
        if (reduceShake.matches || !power) return;
        const n = Math.round((phone.matches ? 26 : 60) * (0.5 + force));
        for (let i = 0; i < n && dust.length < 260; i++) {
            const far = 1.35 + Math.random() * 2.1;
            dust.push({ far, turn: Math.random() * Math.PI * 2, up: 0, rise: (0.9 + Math.random() * 1.5) * (0.6 + force * 0.6), wait: (far - 1.05) / 3.6, size: 0.7 + Math.random() * 1.2, hot: Math.random(), old: null });
        }
    }
    function bounce(dt) {
        for (let i = dust.length - 1; i >= 0; i--) {
            const d = dust[i];
            if ((d.wait -= dt) > 0) continue;
            d.turn += dt * 1.5 / Math.pow(d.far, 1.5);
            d.rise -= dt * 3.4;
            d.up += d.rise * dt;
            if (d.up < 0) dust.splice(i, 1);
        }
    }
    // Vẽ hạt bụi. back: nửa sau của đĩa, bị hố đen che. at: tâm, bán kính, độ nghiêng của đĩa và góc xoay cả cảnh.
    function drawDust(c, back, { cx, cy, R, pitch, cosR, sinR, pal }) {
        if (!dust.length || !power) return;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (const d of dust) {
            if (d.wait > 0 || (Math.sin(d.turn) > 0) !== back) continue;
            const x0 = Math.cos(d.turn) * d.far * R, y0 = -(d.up + Math.sin(d.turn) * d.far * pitch) * R;
            const x = cx + x0 * cosR - y0 * sinR, y = cy + x0 * sinR + y0 * cosR, was = d.old || [x, y];
            d.old = [x, y];
            if (back && Math.hypot(x - cx, y - cy) < R * 1.02) continue;
            const hue = d.hot > 0.5 ? pal.core : pal.mid;
            c.strokeStyle = `rgba(${hue[0]}, ${hue[1]}, ${hue[2]}, ${(Math.min(1, d.up * 5) * power * (0.45 + d.hot * 0.5)).toFixed(2)})`;
            c.lineWidth = d.size;
            c.beginPath();
            c.moveTo(x - (x - was[0]) * 1.6 - 0.01, y - (y - was[1]) * 1.6);
            c.lineTo(x, y);
            c.stroke();
        }
        c.restore();
    }

    // Quỹ đạo rung như dây đàn: a là góc trên quỹ đạo, chỗ hành tinh đang đứng thì dây bị giữ lại
    function string(i, n, a, held) {
        const pin = Math.sin((a - held) / 2);
        return planet(i, n) * Math.sin(a * (7 + i)) * Math.cos(clock * (19 + i * 3)) * pin * pin;
    }

    // Tên nhún theo nhạc: mỗi chữ cái nghe một dải tần, chữ ở giữa nghe tiếng trầm
    function sway(busy) {
        const quiet = !power || busy || phone.matches || reduceShake.matches;
        if (quiet) {
            if (letters) { letters.title.textContent = letters.text; letters = null; }
            return;
        }
        if (!letters) {
            const title = document.querySelector('#hero-name h1'), text = title.textContent.trim();
            const box = document.createElement('span');
            box.setAttribute('aria-hidden', 'true');
            const spans = [...text].map(ch => { const s = document.createElement('span'); s.style.cssText = 'display:inline-block;white-space:pre'; s.textContent = ch; box.append(s); return s; });
            const said = document.createElement('span');        // trình đọc màn hình vẫn đọc nguyên tên
            said.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
            said.textContent = text;
            title.replaceChildren(said, box);
            letters = { title, text, spans };
        }
        const mid = (letters.spans.length - 1) / 2;
        letters.spans.forEach((s, i) => {
            const v = bars[Math.round(Math.abs(i - mid) / mid * 40) + 2] * power;
            s.style.transform = `translateY(${(-v * 9).toFixed(1)}px)`;
        });
    }

    // Hành tinh thứ i trong n cái: nghe dải tần nào, đang vang bao nhiêu (0 tới 1)
    function planet(i, n) {
        if (!power || reduceShake.matches) return 0;
        const x = n > 1 ? i / (n - 1) * (LANES.length - 1) : 0, a = Math.floor(x), b = Math.min(LANES.length - 1, a + 1);
        return (lanes[a] + (lanes[b] - lanes[a]) * (x - a)) * power;
    }

    // ---------- khung chọn nguồn trong khung nhạc ----------
    function note() {
        if (problem) return T(...problem);
        if (mode === 'asking') return asked === 'screen' ? T('Chọn Toàn bộ màn hình (nhạc trong Chrome thì chọn thẻ đó), bật ô chia sẻ âm thanh rồi bấm Chia sẻ', 'Pick Entire screen (or the Chrome tab playing music), turn on audio sharing, then press Share') : T('Chọn Cho phép trong bảng vừa hiện ra', 'Choose Allow in the prompt');
        if (mode === 'site' && !ear) return T('Nhạc đang dừng, phát lại là hố đen nhảy tiếp', 'Music is paused. Press play and the dancing resumes.');
        if (mode !== 'off' && hush > 4) return mode === 'site' ? T('Nhạc đang nhỏ hoặc đang tắt tiếng', 'The music is quiet or muted') : mode === 'mic' ? T('Chưa nghe thấy nhạc. Mở loa to hơn, hoặc để máy gần loa.', 'No music heard yet. Turn it up or move closer to the speaker.') : shared === 'browser' ? T('Thẻ bạn chọn đang im. Nhạc ở app khác thì bấm Tiếng máy tính hai lần rồi chọn Toàn bộ màn hình.', 'The tab you picked is silent. For music in another app, press Computer audio twice and pick Entire screen.') : T('Chưa nghe thấy nhạc. Nhạc trong thẻ Chrome thì bấm Tiếng máy tính hai lần rồi chọn đúng thẻ đó. Nhạc ở app thì chọn Toàn bộ màn hình.', 'No music heard. If it plays in a Chrome tab, press Computer audio twice and pick that tab. For an app, pick Entire screen.');
        if (mode === 'mic') return T('Đang nghe bằng micro', 'Listening through the microphone');
        if (mode === 'screen') return shared === 'browser' ? T('Đang nghe riêng thẻ bạn chọn', 'Listening to the tab you picked') : T('Đang nghe tiếng các app trên máy, trừ Chrome', 'Listening to every app except Chrome');
        if (mode === 'site') return T('Đang nghe nhạc của trang', 'Following the music on this page');
        return canShare()
            ? T('Bấm Tiếng máy tính để không dính tiếng ngoài. Nhạc ở app như Apple Music: chọn Toàn bộ màn hình. Nhạc trong Chrome: chọn đúng thẻ đó. Nhớ bật ô chia sẻ âm thanh. Tiếng chỉ xử lý trên máy bạn.', 'Press Computer audio to avoid room noise. Music in an app such as Apple Music: pick Entire screen. Music in Chrome: pick that tab. Turn on audio sharing. Sound stays on your device.')
            : T('Mở nhạc ở app nào cũng được rồi chọn cách nghe. Tiếng chỉ xử lý trên máy bạn, không gửi đi đâu.', 'Play music in any app, then choose how to listen. Sound stays on your device: nothing is recorded or sent.');
    }
    function paint() {
        const on = mode !== 'off' && mode !== 'asking';
        painted = note();
        if (lean !== (!!ear && phone.matches)) { lean = !lean; resizeCanvases(); }     // điện thoại đang nhảy theo nhạc thì vẽ bớt nét một chút cho đỡ nóng
        $('beat-note').textContent = painted;
        $('beat-note').classList.toggle('bad', !!problem);
        $('beat-mic').setAttribute('aria-pressed', mode === 'mic');
        $('beat-screen').setAttribute('aria-pressed', mode === 'screen');
        $('beat-screen').hidden = !canShare();
        $('beat-meter').hidden = !on;
        $('beat-btn').textContent = on ? T('Tắt', 'Turn off') : T('Bật', 'Turn on');
        $('beat-btn').hidden = !on && !(muted && Music.playing);
        $('music-pill').classList.toggle('is-playing', on);
        if (on) Keys.follow();
        if (Keys.on) Keys.paint();
    }
    function meter() {
        const cv = $('beat-meter');
        if (!cv.offsetParent) return;       // khung nhạc đang đóng
        const c = cv.getContext('2d'), w = cv.width / BARS;
        c.clearRect(0, 0, cv.width, cv.height);
        c.fillStyle = getComputedStyle(document.body).getPropertyValue('--accent-primary');
        for (let i = 0; i < BARS; i++) { const h = Math.max(2, bars[i] * cv.height); c.fillRect(i * w, cv.height - h, w - 2, h); }
    }
    const pick = kind => { if (mode === kind) stop(); else start(kind); };

    // Để trang nằm nền lâu thì nghỉ micro, quay lại thì tự mở lại. Tiếng máy tính thì giữ luôn, vì mở lại là phải chọn màn hình từ đầu.
    function rest() { release(); away = true; paint(); }
    document.addEventListener('visibilitychange', () => {
        clearTimeout(hidden);
        if (document.hidden) { if (mode === 'mic') hidden = setTimeout(() => { if (!Keys.on) rest(); }, 120000); }
        else if (away) start('mic');
        else if (ctx && ctx.state !== 'running') ctx.resume();
    });

    return { step, shade, planet, string, drawDust, paint, toggle, pick, site, stop, get on() { return mode !== 'off'; }, get lean() { return lean; }, get power() { return power; }, get mode() { return mode; }, get bass() { return lanes[0] * power; }, get beat() { return since; }, get idle() { return performance.now() - drawn; }, get data() { return { lanes, bars, waves, power, level, jet, drive, dust }; } };
})();
