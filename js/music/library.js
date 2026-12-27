/* Đăng nhập YouTube Music để chọn playlist của mình ngay trong khung nhạc, khỏi chép link.
   YouTube Music và YouTube dùng chung tài khoản và playlist, nên chỉ cần quyền xem của YouTube (youtube.readonly).

   GOOGLE_CLIENT_ID lấy ở Google Cloud Console (OAuth client, loại Web application, JavaScript origin là https://jardani-pham.work).
   Mã này không phải bí mật. Để trống thì nút đăng nhập ẩn đi, gõ tên bài sẽ mở trang tìm của YouTube Music.

   Mã truy cập chỉ nằm trong bộ nhớ của trang và hết hạn sau khoảng 1 giờ. Danh sách playlist được giữ lại
   trong trình duyệt này, nên lần sau nghe lại không cần đăng nhập; bấm ↻ mới cần.
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
const GOOGLE_CLIENT_ID = '50071497549-t6u50gka6fgqhu9abf7s7fvjekpvph4t.apps.googleusercontent.com';

const Library = (() => {
    const SCOPE = 'https://www.googleapis.com/auth/youtube.readonly', API = 'https://www.googleapis.com/youtube/v3/';
    const PLAY_MAX = 100, LISTS_MAX = 100, PRIVATE_MAX = 15;     // PRIVATE_MAX: số playlist riêng tư được tải sẵn danh sách bài
    const $ = id => document.getElementById(id);
    let token = '', expires = 0, client = null, waiting = null, busy = false, found = null;
    let lists = null;       // [{ title, count, url }], null là chưa đăng nhập
    try { lists = JSON.parse(localStorage.getItem('musicLibrary') || 'null'); if (!Array.isArray(lists)) lists = null; } catch (e) { lists = null; }

    const say = text => { $('link-msg').textContent = text; };
    const plain = html => new DOMParser().parseFromString(html, 'text/html').documentElement.textContent;   // API tìm kiếm trả tên bài dạng HTML
    const several = ids => 'https://www.youtube.com/watch_videos?video_ids=' + ids.slice(0, PLAY_MAX).join(',');
    function store() { try { lists ? localStorage.setItem('musicLibrary', JSON.stringify(lists)) : localStorage.removeItem('musicLibrary'); } catch (e) { /* chế độ riêng tư */ } }

    // Tải sẵn lúc mở khung nhạc: cửa sổ đăng nhập phải bật ra ngay trong cú bấm, chờ tải xong là trình duyệt chặn
    function load() {
        if (!GOOGLE_CLIENT_ID || load.done) return;
        load.done = true;
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => {
            client = google.accounts.oauth2.initTokenClient({
                client_id: GOOGLE_CLIENT_ID, scope: SCOPE,
                callback: r => {
                    if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return fail(T('Bạn chưa cho phép xem playlist YouTube.', 'Access to your YouTube playlists was not granted.'));
                    token = r.access_token;
                    expires = Date.now() + (r.expires_in - 60) * 1000;
                    const next = waiting;
                    waiting = null;
                    if (next) next();
                },
                error_callback: e => fail(e.type === 'popup_failed_to_open' ? T('Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép rồi bấm lại.', 'The sign-in window was blocked. Allow pop-ups and try again.') : '')
            });
        };
        s.onerror = () => { load.done = false; s.remove(); };
        document.head.append(s);
    }
    function fail(text) { waiting = null; busy = false; say(text); paint(); }

    // Gọi trong lúc xử lý cú bấm
    function signedIn(next) {
        if (token && Date.now() < expires) return next();
        if (!client) { load(); return say(T('Đang tải phần đăng nhập, bấm lại sau vài giây nhé.', 'Sign-in is still loading, try again in a few seconds.')); }
        waiting = next;
        client.requestAccessToken();
    }

    async function get(path, query) {
        const r = await fetch(API + path + '?' + new URLSearchParams(query), { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(15000) });
        if (r.ok) return r.json();
        const j = await r.json().catch(() => ({})), why = j.error && j.error.errors && j.error.errors[0] ? j.error.errors[0].reason : '';
        if (r.status === 401) { token = ''; }
        throw Object.assign(new Error(why || r.status), { why });
    }
    async function pages(path, query, max) {
        const all = [];
        let pageToken;
        do {
            const j = await get(path, { ...query, maxResults: 50, ...(pageToken && { pageToken }) });
            all.push(...(j.items || []));
            pageToken = j.nextPageToken;
        } while (pageToken && all.length < max);
        return all.slice(0, max);
    }
    const excuse = e => (e.why === 'quotaExceeded' ? T('Hôm nay đã dùng hết lượt hỏi YouTube, mai thử lại nhé.', 'Today’s YouTube quota is used up, try again tomorrow.') : T('Không lấy được dữ liệu từ YouTube, thử lại sau nhé.', 'Could not reach YouTube, try again later.'));

    async function sync() {
        busy = true; say(''); paint();
        try {
            const [mine, liked] = await Promise.all([
                pages('playlists', { part: 'snippet,status,contentDetails', mine: true }, LISTS_MAX).catch(e => { if (e.why === 'channelNotFound') return []; throw e; }),
                pages('videos', { part: 'snippet', myRating: 'like' }, PLAY_MAX * 2).catch(() => [])
            ]);
            const songs = liked.filter(v => v.snippet.categoryId === '10').map(v => v.id), out = [];
            if (songs.length) out.push({ liked: true, title: '', count: Math.min(songs.length, PLAY_MAX), url: several(songs) });
            let closed = 0;
            const rows = await Promise.all(mine.filter(p => p.contentDetails.itemCount).map(async p => {
                const row = { title: p.snippet.title, count: p.contentDetails.itemCount, url: 'https://music.youtube.com/playlist?list=' + p.id };
                if (p.status.privacyStatus !== 'private') return row;
                if (closed++ >= PRIVATE_MAX) return null;
                // Khung nhúng không mở được playlist riêng tư, nên phát theo danh sách bài
                const items = await pages('playlistItems', { part: 'contentDetails', playlistId: p.id }, PLAY_MAX).catch(() => []);
                const ids = items.map(i => i.contentDetails.videoId);
                return ids.length ? { ...row, count: ids.length, url: several(ids) } : null;
            }));
            lists = [...out, ...rows.filter(Boolean)];
            store();
            if (!lists.length) say(T('Tài khoản này chưa có playlist hay bài hát đã thích nào.', 'This account has no playlists or liked songs yet.'));
        } catch (e) { say(excuse(e)); }
        busy = false;
        paint();
    }

    function search(text) {
        if (!GOOGLE_CLIENT_ID) { window.open('https://music.youtube.com/search?q=' + encodeURIComponent(text), '_blank', 'noopener'); return; }
        signedIn(async () => {
            say(T('Đang tìm…', 'Searching…'));
            try {
                const j = await get('search', { part: 'snippet', type: 'video', videoCategoryId: 10, videoEmbeddable: true, maxResults: 8, q: text });
                found = (j.items || []).map(i => ({ title: plain(i.snippet.title), by: plain(i.snippet.channelTitle).replace(/ - Topic$/, ''), url: 'https://music.youtube.com/watch?v=' + i.id.videoId }));
                say(found.length ? '' : T('Không tìm thấy bài nào.', 'No songs found.'));
            } catch (e) { say(excuse(e)); }
            paint();
        });
    }

    function signOut() {
        if (token && window.google) google.accounts.oauth2.revoke(token, () => {});
        token = ''; expires = 0; lists = found = null;
        store();
        say('');
        paint();
    }

    function paint() {
        const box = $('library');
        box.hidden = !GOOGLE_CLIENT_ID;
        if (box.hidden) return;
        const button = (text, act, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = cls || ''; b.onclick = act; return b; };
        const row = (name, note, url) => {
            const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('small'), go = button('', () => { Links.open(url, name, false); paint(); }, 'link-open' + (Links.url === url ? ' on' : ''));
            a.textContent = name; b.textContent = note;
            go.append(a, b);
            li.append(go);
            return li;
        };
        const list = rows => { const u = document.createElement('ul'); u.className = 'lib-list custom-scroll'; u.append(...rows); return u; };
        const head = (text, ...keys) => { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'link-bar'; s.textContent = text; d.append(s, ...keys); return d; };
        const parts = [];
        if (found && found.length) parts.push(head(T('Kết quả tìm', 'Results'), button('×', () => { found = null; paint(); })), list(found.map(f => row(f.title, f.by, f.url))));
        if (lists) {
            const again = button(busy ? '…' : '↻', () => { if (!busy) signedIn(sync); });
            again.title = T('Cập nhật từ YouTube Music', 'Refresh from YouTube Music');
            again.setAttribute('aria-label', again.title);
            parts.push(head(T('Thư viện YouTube Music', 'YouTube Music library'), again, button(T('Đăng xuất', 'Sign out'), signOut)));
            parts.push(list(lists.map(l => row(l.liked ? T('Bài hát đã thích', 'Liked songs') : l.title, l.count + T(' bài', ' songs'), l.url))));
        } else parts.push(button(busy ? T('Đang lấy playlist…', 'Loading playlists…') : T('Đăng nhập YouTube Music', 'Sign in to YouTube Music'), () => { if (!busy) signedIn(sync); }, 'lib-login'));
        box.replaceChildren(...parts);
    }

    window.addEventListener('DOMContentLoaded', () => {
        $('music-pill').addEventListener('click', load);
        paint();
    });
    return { search, paint };
})();
