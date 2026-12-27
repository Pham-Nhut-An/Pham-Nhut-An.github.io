/* Phát nhạc từ YouTube Music, Apple Music, Spotify, SoundCloud... bằng trình phát nhúng chính thức của họ.
   Trang chỉ tải trình phát khi người xem bấm mở, và không thấy tài khoản của ai.

   Khung phát luôn hiện ở góc màn hình: quy định của YouTube không cho phát nhạc khi giấu trình phát.

   MY_LINKS là các link ai vào web cũng thấy. Thêm một dòng cho mỗi bài hoặc playlist, playlist phải để công khai.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const MY_LINKS = [
    // { title: 'Nhạc khuya', url: 'https://music.youtube.com/playlist?list=...' },
];

const Links = (() => {
    const KEEP = 12;
    const $ = id => document.getElementById(id);
    let saved = [], current = null;
    try { localStorage.removeItem('musicLibrary'); } catch (e) { /* danh sách của phần thư viện đã bỏ */ }
    try { saved = JSON.parse(localStorage.getItem('musicLinks') || '[]').filter(x => x && read(x.url)); } catch (e) { saved = []; }

    const words = slug => { try { return decodeURIComponent(slug).replace(/-/g, ' ').trim(); } catch (e) { return ''; } };

    // Đổi link chia sẻ thành link nhúng. Trả về null nếu không nhận ra, hoặc { why } nếu biết vì sao không mở được
    function read(text) {
        const found = String(text).match(/https?:\/\/\S+/);
        let u;
        try { u = new URL(found ? found[0] : 'https://' + String(text).trim()); } catch (e) { return null; }
        const host = u.hostname.replace(/^(www|m)\./, ''), path = u.pathname;
        let m;

        if (['youtube.com', 'music.youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) {
            const app = host === 'music.youtube.com' ? 'YouTube Music' : 'YouTube';
            // Nhiều bài nối nhau: .../watch_videos?video_ids=a,b,c (các playlist riêng tư đã lưu từ trước)
            const several = path === '/watch_videos' && (u.searchParams.get('video_ids') || '').split(',').filter(v => /^[\w-]{11}$/.test(v)).slice(0, 100);
            if (several && several.length) return { app: 'YouTube Music', name: 'Playlist', src: `https://www.youtube.com/embed/${several[0]}?${new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, ...(several[1] && { playlist: several.slice(1).join(',') }) })}`, height: 200 };
            const id = v => (/^[\w-]{11}$/.test(v || '') ? v : null);
            const video = id(host === 'youtu.be' ? path.slice(1) : u.searchParams.get('v') || (path.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/) || [])[1]);
            let list = u.searchParams.get('list');
            if (!/^[\w-]+$/.test(list || '')) list = null;
            if (list && /^(WL|LL|LM)$/.test(list)) { list = null; if (!video) return { why: T('Đây là danh sách riêng của bạn, YouTube không cho nhúng.', 'This is your private list, YouTube does not allow embedding it.') }; }
            if (list && video && /^RD/.test(list)) list = null;     // "mix" tự sinh, không nhúng được
            if (!video && !list) return { why: T('Hãy mở bài hát hoặc playlist rồi bấm Chia sẻ để chép link.', 'Open a song or playlist, then use Share to copy its link.') };
            const q = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0 });
            if (list) q.set('list', list);
            return { app, name: list ? 'Playlist' : T('Bài hát', 'Song'), src: `https://www.youtube.com/embed/${video || 'videoseries'}?${q}`, height: 200, info: `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(video ? 'https://www.youtube.com/watch?v=' + video : 'https://www.youtube.com/playlist?list=' + list)}` };
        }
        if (host === 'music.apple.com' && (m = path.match(/^\/([a-z]{2})\/(album|playlist|song|station|music-video)\/(?:([^/]+)\/)?([\w.-]+)\/?$/))) {
            const song = u.searchParams.get('i'), one = /^\d+$/.test(song || '') || m[2] === 'song' || m[2] === 'music-video';
            return { app: 'Apple Music', name: words(m[3] || '') || T('Bài hát', 'Song'), src: `https://embed.music.apple.com${path}?${/^\d+$/.test(song || '') ? 'i=' + song + '&' : ''}theme=dark`, height: one ? 175 : 450 };
        }
        if (host === 'open.spotify.com' && (m = path.match(/^\/(?:intl-[\w-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/(\w{22})/))) {
            const clean = `https://open.spotify.com/${m[1]}/${m[2]}`;
            return { app: 'Spotify', name: m[1], src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, height: m[1] === 'track' || m[1] === 'episode' ? 152 : 300, info: 'https://open.spotify.com/oembed?url=' + encodeURIComponent(clean) };
        }
        if (host === 'soundcloud.com' && (m = path.match(/^\/([\w-]+)\/((?:sets\/)?[\w-]+)/))) {
            const clean = `https://soundcloud.com/${m[1]}/${m[2]}`;
            return { app: 'SoundCloud', name: words(m[2].replace('sets/', '')), src: `https://w.soundcloud.com/player/?${new URLSearchParams({ url: clean, auto_play: true, color: '#ff9d3b' })}`, height: m[2].startsWith('sets/') ? 300 : 166, info: 'https://soundcloud.com/oembed?format=json&url=' + encodeURIComponent(clean) };
        }
        if (host === 'zingmp3.vn' && (m = path.match(/^\/(bai-hat|album|playlist|embed\/song|embed\/album)\/(?:([^/]+)\/)?(\w{8,12})(?:\.html)?$/))) {
            const one = /song|bai-hat/.test(m[1]);
            return { app: 'Zing MP3', name: words(m[2] || '') || T('Bài hát', 'Song'), src: `https://zingmp3.vn/embed/${one ? 'song' : 'album'}/${m[3]}?start=true`, height: one ? 200 : 220 };
        }
        if (/^(spotify\.link|on\.soundcloud\.com|deezer\.page\.link)$/.test(host)) return { why: T('Đây là link rút gọn. Hãy mở nó trong trình duyệt rồi chép link đầy đủ.', 'This is a short link. Open it in a browser and copy the full address.') };
        return null;
    }

    const box = () => $('link-input');
    const say = text => { $('link-msg').textContent = text; };
    function store() { try { localStorage.setItem('musicLinks', JSON.stringify(saved)); } catch (e) { /* chế độ riêng tư */ } }

    // keep: ghi vào danh sách đã mở
    function open(url, title, keep = true) {
        const x = read(url);
        if (!x || x.why) { say(x ? x.why : T('Chưa nhận ra link này. Dùng được: YouTube, YouTube Music, Apple Music, Spotify, SoundCloud, Zing MP3.', 'Link not recognised. Supported: YouTube, YouTube Music, Apple Music, Spotify, SoundCloud, Zing MP3.')); return false; }
        say('');
        Music.stop();
        url = (String(url).match(/https?:\/\/\S+/) || ['https://' + String(url).trim()])[0];
        const f = document.createElement('iframe');
        f.src = x.src;
        f.title = x.app;
        f.height = x.height;
        f.allow = 'autoplay; encrypted-media; fullscreen; clipboard-write; picture-in-picture';
        f.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube đòi biết tên miền nhúng
        $('link-frame').replaceChildren(f);
        $('link-app').textContent = x.app;
        $('link-out').href = url;
        $('link-player').hidden = false;
        current = url;
        if (innerWidth < 640) Menu.show();
        const mine = MY_LINKS.some(l => l.url === url), old = saved.find(l => l.url === url);
        if (keep && !mine && !old) {
            const item = { url, title: title || x.name };
            saved = [item, ...saved].slice(0, KEEP);
            store();
            // Hỏi tên bài, không được thì để tên tạm
            if (x.info) fetch(x.info, { signal: AbortSignal.timeout(6000) }).then(r => r.json()).then(j => { if (j.title) { item.title = String(j.title).slice(0, 90); store(); paint(); } }).catch(() => {});
        }
        paint();
        Music.paint();
        return true;
    }
    function close() {
        if (!current) return;
        current = null;
        $('link-frame').replaceChildren();
        $('link-player').hidden = true;
        paint();
        Music.paint();
    }
    function submit() {
        const box = $('link-input');
        const text = box.value.trim();
        if (!text) return;
        if (!read(text) && !/:\/\/|^\S+\.\S+$/.test(text)) { say(''); window.open('https://music.youtube.com/search?q=' + encodeURIComponent(text), '_blank', 'noopener'); return; }    // không phải link thì tìm trên YouTube Music
        if (open(text)) box.value = '';
    }
    function paint() {
        const box = $('link-input');
        box.placeholder = T('Gõ tên bài hoặc dán link', 'Type a song or paste a link');
        box.setAttribute('aria-label', box.placeholder);
        const row = (l, mine) => {
            const x = read(l.url), li = document.createElement('li'), go = document.createElement('button'), name = document.createElement('span'), app = document.createElement('small');
            if (!x || x.why) return null;
            name.textContent = l.title || x.name;
            app.textContent = x.app;
            go.append(name, app);
            go.className = 'link-open' + (l.url === current ? ' on' : '');
            go.onclick = () => open(l.url, l.title);
            li.append(go);
            if (!mine) {
                const del = document.createElement('button');
                del.textContent = '×';
                del.className = 'link-del';
                del.title = T('Xoá khỏi danh sách', 'Remove from list');
                del.setAttribute('aria-label', del.title);
                del.onclick = () => { saved = saved.filter(s => s !== l); store(); paint(); };
                li.append(del);
            }
            return li;
        };
        $('link-list').replaceChildren(...[...MY_LINKS.map(l => row(l, true)), ...saved.map(l => row(l, false))].filter(Boolean));
    }

    window.addEventListener('DOMContentLoaded', () => {
        $('link-form').addEventListener('submit', e => { e.preventDefault(); submit(); });
        $('link-input').addEventListener('paste', () => setTimeout(() => { if (read(box().value)) submit(); }, 0));
        paint();
    });
    return { read, open, close, submit, paint, get active() { return !!current; }, get url() { return current; } };
})();
