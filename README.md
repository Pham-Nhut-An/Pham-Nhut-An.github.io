# jardani-pham.work

Trang cá nhân của Phạm Nhựt An: đồ đang dùng, sở thích và dự án nhỏ.

- `index.html`: toàn bộ nội dung và kiểu dáng.
- `main.js`: các khung nội dung, cảnh hố đen Gargantua với sáu hành tinh, vòng lặp vẽ hình.
- `library.js`: đăng nhập YouTube Music để chọn playlist, và tìm bài theo tên. Cần điền `GOOGLE_CLIENT_ID` ở đầu file, để trống thì nút đăng nhập ẩn đi.
- `duel.js`: bấm vào một nhân vật lúc hai bên đang đánh nhau trên Battleworld để điều khiển. Máu, sát thương, tốc độ nằm ở đầu file.
- `finisher.js`: tuyệt chiêu khi thanh năng lượng đầy (phím E, điện thoại có nút). Đối thủ do máy điều khiển cũng tung được. Bảng `MOVES` ghi mỗi nhân vật dùng kiểu nào.
- `eclipse.js`: trùm cuối Nguyệt Thực và đàn chim Lạc, ra sau khi thắng ba trận (`WINS` trong `skirmish.js`). Trùm, chim và kén búp sen là hình tự thiết kế cho trang này.
- `sky.js`: thiên thạch và kén cứu sinh búp sen SEN-07. Tần suất nằm ở `GAP`, `HIT_CHANCE`, `POD_CHANCE` đầu file.
- `sfx.js`: tiếng động, tự tổng hợp bằng Web Audio. Mặc định tắt, có nút "Bật tiếng".
- `incursion.js`: cảnh mở trang phỏng theo Avengers: Doomsday: ba Trái Đất xâm lấn, lắp pháo đẩy, Doom chiếm cả ba khẩu, Namor và Human Torch phá hai khẩu, khẩu còn lại bắn nổ Trái Đất của X-Men, Shang-Chi và Magneto cố giữ, rồi va chạm. Các mốc thời gian nằm ở dòng `RIFT` tới `END`. Ảnh bề mặt là `earth.jpg` (ảnh gốc của NASA, lấy qua gói three-globe).
- `battleworld.js`: vụ nổ và Battleworld ráp lại. Mở thẳng bằng `/#battleworld`.
- `title.js`: tựa phim BATTLEWORLD. Các mốc thời gian nằm ở dòng `IN`, `SWEEP`, `OUT`, `END`.
- `skirmish.js`: các trận đánh, phép của Doom và cảnh Doctor Strange quay ngược thời gian trên Battleworld. Màu và cặp đấu nằm ở `HEROES`, `FIGHTS` đầu file.
- `music.js`: trình phát nhạc.
- `pomodoro.js`: đồng hồ Pomodoro trong khung nhạc. Bốn phiên học thì nghỉ dài gấp ba.
- `links.js`: phát nhạc bằng link YouTube Music, Apple Music, Spotify, SoundCloud, Zing MP3. Link muốn ai vào web cũng thấy thì thêm vào `MY_LINKS`.
- `i18n.js`: đổi ngôn ngữ Việt / Anh. Thêm `?lang=en` vào địa chỉ để mở bản tiếng Anh.
- `dong-ho/`: đồng hồ giờ Việt Nam để canh giờ sale. Các giờ bấm nhanh nằm ở `PRESETS` đầu file `dong-ho.js`. `cua-so-noi.js` dựng video để đồng hồ chạy trong cửa sổ nổi khi mở app khác.
- `style.css`: CSS build sẵn từ Tailwind v3. Nếu thêm class Tailwind mới vào `index.html` thì phải build lại.
- `og.jpg`: ảnh hiện ra khi chia sẻ link.
- `fonts.css`, `fonts/`: phông chữ tự lưu.
- `404.html`, `robots.txt`, `sitemap.xml`, `.well-known/security.txt`: trang báo lỗi, chỉ dẫn cho máy tìm kiếm, nơi báo lỗ hổng.
- `CNAME`: tên miền cho GitHub Pages.

## Dùng lại cảnh hố đen

Cảnh hố đen được cất chứ không xoá. Xem riêng bằng `/#ho-den`. Muốn cho nó làm cảnh mở trang trở lại: trong `main.js`, tìm `const OPENING` rồi đổi `'incursion'` thành `'hole'`. Chữ và nút nói về hố đen (lớp `only-hole`) tự hiện lại, phần nói về cảnh xâm lấn (lớp `only-incursion`) tự ẩn. Ảnh xem trước khi chia sẻ link: đổi `og.jpg` thành `og-ho-den.jpg` trong thẻ `og:image`.

## Mật mã ẩn

Ở trang chủ, khi Battleworld đã ráp xong, gõ trên bàn phím: `sao` (mưa thiên thạch), `sen` (kén cứu sinh), `trum` (gọi trùm), `doom` (phép xanh), hoặc tên một nhân vật như `thor`, `loki`, `namor` để gọi ra đánh. Điện thoại: chạm nhanh năm lần vào tên PHẠM NHỰT AN. Thêm mật mã ở `SECRETS` trong `main.js`.

## Thêm dự án

Trong `index.html`, tìm `content-projects`, chép một khối `<article>` rồi đổi nội dung. Dùng lại các class có sẵn thì không cần build lại CSS.

## Thêm nhạc

Bỏ file vào thư mục `music/`, rồi thêm một dòng vào `MY_TRACKS` ở đầu `music.js`. Chỉ đăng nhạc bạn có quyền chia sẻ, vì ai vào web cũng tải được file.

## Dịch sang tiếng Anh

Bản tiếng Anh nằm cạnh bản tiếng Việt: `<p data-en="Hello">Xin chào</p>`. Sửa câu nào thì sửa cả hai.

## Build lại CSS

    npm install tailwindcss@3
    npx tailwindcss -c tailwind.config.js -i input.css -o style.css --minify

## Bảo mật

- Thẻ `Content-Security-Policy` ở đầu `index.html` và `dong-ho/index.html` liệt kê những nơi trang được phép tải mã, mở khung và gửi dữ liệu. Thêm dịch vụ mới (ví dụ một trình phát nhạc khác) thì phải thêm địa chỉ của nó vào đó, nếu không trình duyệt sẽ chặn.
- Không viết `onclick="..."` hay `<script>` thẳng trong HTML. Nút dùng `data-act="tênHàm"`, khai báo trong `ACTIONS` ở `main.js`.
- Không đưa mật khẩu, client secret hay khoá API vào repo này: repo công khai, ai cũng đọc được.

## Bản quyền

© 2026 Phạm Nhựt An ([jardani-pham.work](https://jardani-pham.work)). Mã nguồn, chữ và hình của trang này theo giấy phép [CC BY 4.0](LICENSE): bạn được dùng lại, sửa và đăng lại, với điều kiện ghi rõ nguồn ở chỗ người xem thấy được, và nói rõ nếu đã sửa. Ví dụ:

> Dựa trên [jardani-pham.work](https://jardani-pham.work) của Phạm Nhựt An, CC BY 4.0.

*English: free to reuse and adapt under CC BY 4.0. Please credit Phạm Nhựt An with a visible link to jardani-pham.work, and say if you changed anything.*

Không thuộc giấy phép này: phông chữ trong `fonts/` (SIL OFL 1.1, xem các file `OFL-*.txt`), ảnh Trái Đất `earth.jpg` (ảnh gốc của NASA, lấy qua gói three-globe), và tên nhân vật, thương hiệu của Marvel cùng các hãng được nhắc tới. Đây là trang của người hâm mộ, không liên quan tới Marvel hay Disney.
