/* Đổi ngôn ngữ Việt / Anh. Bản tiếng Anh nằm ngay cạnh bản tiếng Việt trong index.html:
     <p data-en="Hello">Xin chào</p>
   data-en-title dùng cho chú thích của nút (title và aria-label). */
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
    document.getElementById('lang-label').textContent = lang === 'en' ? 'EN' : 'VI';
}

function toggleLanguage() {
    lang = lang === 'en' ? 'vi' : 'en';
    try { localStorage.setItem('lang', lang); } catch (e) { /* chế độ riêng tư */ }
    applyLanguage();
    refreshDynamicText();   // mỗi trang tự định nghĩa
}
