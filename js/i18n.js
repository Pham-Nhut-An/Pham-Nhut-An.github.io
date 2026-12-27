/* Đổi ngôn ngữ Việt / Anh. Bản tiếng Anh nằm ngay cạnh bản tiếng Việt trong index.html:
     <p data-en="Hello">Xin chào</p>
   data-en-title dùng cho chú thích của nút (title và aria-label).
   © 2026 Phạm Nhựt An · https://jardani-pham.work · CC BY 4.0: dùng lại thì ghi tên tác giả và dẫn link.⁠​‌​​‌​‌​​‌​‌​​​​​‌​​‌‌‌​​‌​​​​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​‌​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​‌​​‌​​‌​‌‌​‌​‌‌‌​​​​​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​‌​​‌​‌‌‌​​‌‌‌​‌‌‌​‌‌​‌‌‌‌​‌‌‌​​‌​​‌‌​‌​‌‌⁠ */
let lang = 'vi';
try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'vi'; } catch (e) { /* chế độ riêng tư */ }
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'en' || urlLang === 'vi') lang = urlLang;

const T = (vi, en) => (lang === 'en' ? en : vi);

function applyLanguage() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach(el => {
        if (el.dataset.vi === undefined) el.dataset.vi = el.textContent.trim().replace(/\s+/g, ' ');
        el.textContent = T(el.dataset.vi, el.dataset.en);
    });
    document.querySelectorAll('[data-en-title]').forEach(el => {
        if (el.dataset.viTitle === undefined) el.dataset.viTitle = el.title;
        el.title = T(el.dataset.viTitle, el.dataset.enTitle);
        el.setAttribute('aria-label', el.title);
    });
    const label = document.getElementById('lang-label'), key = label.closest('button');
    label.textContent = lang === 'en' ? 'EN' : 'VI';
    key.setAttribute('aria-label', label.textContent + ' · ' + key.title);
}

function toggleLanguage() {
    lang = lang === 'en' ? 'vi' : 'en';
    try { localStorage.setItem('lang', lang); } catch (e) { /* chế độ riêng tư */ }
    applyLanguage();
    refreshDynamicText();   // mỗi trang tự định nghĩa
}

// Trang khác nhúng trang này vào khung của họ thì phủ một lớp dẫn về bản gốc, để không ai giả làm trang này được
let framed = false;
try { framed = top !== self && !top.location.href; } catch (e) { framed = true; }
if (framed) document.addEventListener('DOMContentLoaded', () => {
    const a = document.createElement('a');
    a.href = 'https://jardani-pham.work/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = T('Mở trang gốc: jardani-pham.work', 'Open the original: jardani-pham.work');
    a.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;background:#020307;color:#ffd89b;font:600 18px/1.5 sans-serif';
    document.body.append(a);
});

console.log('%c© 2026 Phạm Nhựt An%c\njardani-pham.work · CC BY 4.0', 'font:700 18px serif;color:#ff9d3b', 'color:inherit');
