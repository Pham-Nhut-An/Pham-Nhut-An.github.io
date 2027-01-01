# jardani-pham.work

Trang cá nhân của Phạm Nhựt An: đồ đang dùng, sở thích và dự án nhỏ.

```
index.html      trang chính
404.html        trang báo lỗi
dong-ho/        đồng hồ canh giờ sale (jardani-pham.work/dong-ho)
lich/           lịch tây và lịch ta (jardani-pham.work/lich)
cuktech/        điều khiển củ sạc CUKTECH 10 Ultra (jardani-pham.work/cuktech)
js/             mã chạy trang: main.js, i18n.js, menu.js
  space/        hố đen, hành tinh, tàu vũ trụ, Trái Đất
  music/        nhạc, nhảy theo nhạc, đèn bàn phím, Pomodoro
  gear/         pin và DPI của chuột, pin bàn phím
css/            kiểu dáng, và phông chữ trong css/fonts/
img/            ảnh, ảnh Trái Đất trong img/globe/
tools/          đồ nghề dựng CSS và lấy số liệu vệ tinh, web không tải
```

<details>
<summary>Từng file làm gì</summary>

**Trang**

- `index.html`: toàn bộ nội dung và kiểu dáng.
- `dong-ho/`: đồng hồ giờ Việt Nam để canh giờ sale. Các giờ bấm nhanh nằm ở `PRESETS` đầu file `dong-ho.js`. Thêm giờ vào link để đếm tới giờ đó, ví dụ `/dong-ho/#19:30`. `cua-so-noi.js` dựng video để đồng hồ chạy trong cửa sổ nổi khi mở app khác.
- `lich/`: lịch âm dương 1970 tới 2050. `am-lich.js` giữ bảng năm âm và 24 tiết khí tính theo UTC+7, `lich.js` lo giao diện. Ngày lễ ở `SOLAR` và `LUNAR`, đợt nghỉ từng năm ở `OFF` (mới có 2027, sang năm thêm vào). Link `/lich/#2027-02-06` mở đúng ngày, `/lich/#viec=Tên việc&tu=2027-01-01&moi=25` điền sẵn một việc lặp mỗi 25 ngày. Việc cần nhớ nằm trong localStorage `lich-nho`.
- `cuktech/`: điều khiển củ sạc CUKTECH 10 Ultra (AD1204U) qua Web Bluetooth, chỉ chạy trên Chrome hoặc Edge. `sac.js` lo kết nối và mã hoá, `app.js` lo giao diện. Cần mã 12 byte của củ sạc lấy từ tài khoản Xiaomi; mã cất trong trình duyệt dưới dạng khoá không đọc lại được. Cách nói chuyện với củ sạc dựa theo [ha-cuk-ble](https://github.com/zuyan9/ha-cuk-ble), [cuktech-app](https://github.com/akhilnarang/cuktech-app) và [cuktech-ultra-tray](https://github.com/Blank2007/cuktech-ultra-tray).
- `js/main.js`: các khung nội dung, cảnh hố đen với các hành tinh (nhấn giữ để hút dần, hoặc kéo thả từng cái), vòng lặp vẽ hình.
- `js/i18n.js`: đổi ngôn ngữ Việt / Anh. Thêm `?lang=en` vào địa chỉ để mở bản tiếng Anh.
- `js/menu.js`: các khung nhỏ mở từ thanh nút góc phải (nhảy theo nhạc, Pomodoro, pin và DPI, cài đặt), mỗi lúc một khung.
- `js/gear/gear.js`: khung pin và DPI. Đọc pin chuột Razer Viper V4 Pro, đổi mức DPI (ghi thẳng vào chuột rồi đọc lại để kiểm tra), xem pin bàn phím Logitech. Dùng WebHID nên chỉ hiện trên Chrome hoặc Edge ở máy tính. Pin G913 TKL chỉ có điện áp, phần trăm là số ước lượng.

**`js/space/`**

- `nova.js`: đoạn kết khi hố đen nuốt đủ các hành tinh: hút ngược, nổ, hố đen sinh lại từ một xoáy khí (hàm `whirl` trong shader ở `index.html`), sóng hấp dẫn làm nền sao và chữ gợn theo (`WAVE`), mảnh vụn va nhau thành hệ mới. Các mốc thời gian nằm ở đầu file.
- `dive.js`: rơi vào hố đen, một đoạn phim khoảng 12 giây: lao vào hố đen (tia sáng cong tính theo không gian Schwarzschild), xuyên lỗ sâu rồi ra Hệ Mặt Trời. Các mốc thời gian ở đầu file (`FADE`, `FALL`, `TUBE`, `END`). Mở bằng nút ẩn (ô đếm hành tinh trên menu). Bấm hoặc Escape để bỏ qua. Máy vẽ không kịp thì tự bớt nét.
- `year.js`: giao thừa dương lịch và Tết ta trên Trái Đất. Trong 10 ngày trước Tết dương và 41 ngày trước Tết ta thì có nút dưới tên; mở thẳng bằng `/#giao-thua` hoặc `/#tet`. Đúng nửa đêm mà trang đang mở thì tự đếm ngược. Pháo hoa ở Việt Nam phóng từ các điểm trong `SITES` (toạ độ gần đúng), sửa ở đó khi tỉnh thành công bố thêm. Ngày Tết ở bảng `TET`.
- `quake.js`: động đất thật từ USGS (số liệu công khai, không cần khoá), chỉ tải khi bấm nút Động đất ở cảnh Trái Đất. Bấm một chấm để xem thông tin và sóng P, sóng S lan ra (nhanh hơn thật 90 lần). Đây không phải hệ thống cảnh báo.
- `comet.js`: sao chổi bay ngang, chụp rồi ném vào hố đen để hệ sau có thêm hành tinh hiếm (ba loại, danh sách `RARES`).
- `solar.js`: cứ lần nổ thứ ba thì ra Hệ Mặt Trời thật. Vị trí 8 hành tinh tính theo ngày từ số liệu quỹ đạo NASA JPL, kích thước đúng tỉ lệ với nhau; khoảng cách theo thang logarit và Mặt Trời vẽ nhỏ lại cho vừa màn hình. Mở thẳng bằng `/#he-mat-troi` hoặc bấm ô đếm hành tinh trên menu (nút ẩn). Có hai chế độ: Hôm nay và Ngày trôi. Bấm nút ẩn ở hố đen thì rơi xuyên qua nó (`dive.js`); bấm lần nữa để về thì cảnh cũ xoáy lại thành một chấm sáng rồi cảnh mới lớn lên từ đó (`SINK`, `RISE`). Mặt Trời đổi màu theo tông của trang. Đổi số lần nổ ở `EVERY`.
- `globe.js` + `img/globe/`: bấm vào một hành tinh trong Hệ Mặt Trời để phóng to. Hành tinh quay theo giờ thật, ngày và đêm thật, kèm 20 vệ tinh lớn (hướng và kích thước thật theo NASA JPL Horizons, khoảng cách thu gọn). Ảnh trong `img/globe/` chỉ tải khi bấm vào Trái Đất. Trái Đất phóng được sâu tới sát mặt đất (lăn chuột, chụm hai ngón tay hoặc nút Lại gần); ảnh nét hơn chỉ tải lúc đó. Các hành tinh khác quay nhanh hơn thật 1.600 lần ở chế độ Hôm nay cho dễ thấy, chỉnh ở `HURRY`.
- `cities.js`: mô hình 3D của 61 thành phố và địa danh ở 50 nước (có 9 bang và thủ đô nước Mỹ), dựng hoàn toàn bằng mã, chỉ tải khi mở Trái Đất. Thêm thành phố: thêm một mục vào `LIST` và một hàm cùng tên vào `BUILD`. Mô hình phóng to, không đúng tỉ lệ; đổi file này thì tăng số `?v=` ở hàm `town` trong `globe.js`.
- `rocket.js`: lần phóng tên lửa thật sắp tới (lịch của [The Space Devs](https://thespacedevs.com)), đếm ngược, bay lên từ đúng bãi phóng khi tới giờ; bấm nút Tên lửa để xem bay thử. Cùng workflow với vệ tinh lấy lịch mỗi ngày (`tools/phong.py`).
- `satellites.js`: vệ tinh nhân tạo quanh Trái Đất (Trạm ISS, Thiên Cung, Hubble, VNREDSat-1, VINASAT, Himawari-9, GPS, Starlink), vị trí thật theo giờ tính từ số liệu quỹ đạo của [CelesTrak](https://celestrak.org). `.github/workflows/ve-tinh.yml` lấy số liệu mới mỗi ngày lúc khoảng 3 giờ 23 sáng, để vào nhánh `so-lieu`; muốn tắt thì vào tab Actions, chọn "Số liệu vệ tinh", bấm Disable workflow.
- `exo.js`: hành tinh lạ có thật ngoài hệ Mặt Trời, mỗi hệ một cái (danh sách `EXOS`, kèm nguồn NASA).
- `ship.js`: tàu vũ trụ đậu cạnh hố đen, bấm vào để lái.
- `run.js`: trò né chướng ngại vật khi lái tàu vào hố đen. Độ khó chỉnh ở `hard`, `spawn` và `step`.
- `hand.js`, `hand/`: lái tàu bằng tay qua webcam. `hand/worker.js` chạy mô hình nhận diện bàn tay của MediaPipe (bản 0.10.21, lưu sẵn trong thư mục), chỉ tải khi người xem bấm bật camera. Hình không gửi đi đâu. Trên điện thoại, lúc lái bằng tay thì nhận diện khoảng 15 lần mỗi giây và vẽ hố đen thưa hơn (`Hand.lean` trong `main.js`) cho đỡ nóng máy.

**`js/music/`**

- `music.js`: trình phát nhạc.
- `links.js`: phát nhạc bằng link YouTube Music, Apple Music, Spotify, SoundCloud, Zing MP3. Link muốn ai vào web cũng thấy thì thêm vào `MY_LINKS`.
- `beat.js`: hố đen (hoặc Mặt Trời) nhảy theo nhạc. Nghe nhạc của trang, micro hoặc tiếng máy tính, tách thành 5 dải tần và bắt nhịp trống. Phần vẽ là hàm `beats` và `corona` trong shader ở `index.html`. Tiếng chỉ xử lý trên máy người xem, không thu lại, không gửi đi đâu.
- `keys.js` + `tick.js`: đèn từng phím của bàn phím Logitech (đã đo trên G913 TKL) vẽ một hố đen nhỏ nhảy cùng nhịp với `beat.js`. Dùng WebHID nên chỉ chạy trên Chrome hoặc Edge ở máy tính; tắt thì G HUB tự lấy lại đèn.
- `sfx.js`: tiếng động, tự tổng hợp bằng Web Audio. Mặc định tắt, bật trong nút cài đặt.
- `pomodoro.js`: đồng hồ Pomodoro, có nút riêng ở góc phải. Bốn phiên học thì nghỉ dài gấp ba.

**Còn lại**

- `css/style.css`: CSS build sẵn từ Tailwind v3. Nếu thêm class Tailwind mới vào `index.html` thì phải build lại.
- `css/fonts.css`, `css/fonts/`: phông chữ tự lưu.
- `img/og-ho-den.jpg`: ảnh hiện ra khi chia sẻ link.
- `404.html`, `robots.txt`, `sitemap.xml`, `.well-known/security.txt`: trang báo lỗi, chỉ dẫn cho máy tìm kiếm, nơi báo lỗ hổng.
- `CNAME`: tên miền cho GitHub Pages.
- Các file trên phải nằm ngoài cùng thì GitHub và máy tìm kiếm mới thấy.

</details>

## Thêm file mã mới

Bỏ file vào `js/space/` hoặc `js/music/`, rồi thêm một dòng `<script defer src="...">` ở đầu `index.html`, phía trên `main.js`. Giữ chữ `defer`: nhờ nó các file tải cùng lúc, thiếu nó trang sẽ mở chậm. Sửa file nào thì tăng số `?v=` của file đó.

## Thêm dự án

Trong `index.html`, tìm `content-projects`, chép một khối `<article>` rồi đổi nội dung. Dùng lại các class có sẵn thì không cần build lại CSS.

## Thêm nhạc

Bỏ file vào thư mục `music/`, rồi thêm một dòng vào `MY_TRACKS` ở đầu `js/music/music.js`. Chỉ đăng nhạc bạn có quyền chia sẻ, vì ai vào web cũng tải được file.

## Dịch sang tiếng Anh

Bản tiếng Anh nằm cạnh bản tiếng Việt: `<p data-en="Hello">Xin chào</p>`. Sửa câu nào thì sửa cả hai.

## Build lại CSS

    npm install tailwindcss@3
    npx tailwindcss -c tools/tailwind.config.js -i tools/input.css -o css/style.css --minify

## Bảo mật

- Thẻ `Content-Security-Policy` ở đầu `index.html`, `dong-ho/index.html` và `cuktech/index.html` liệt kê những nơi trang được phép tải mã, mở khung và gửi dữ liệu. Thêm dịch vụ mới (ví dụ một trình phát nhạc khác) thì phải thêm địa chỉ của nó vào đó, nếu không trình duyệt sẽ chặn.
- Không viết `onclick="..."` hay `<script>` thẳng trong HTML. Nút dùng `data-act="tênHàm"`, khai báo trong `ACTIONS` ở `js/main.js`.
- Không đưa mật khẩu, client secret hay khoá API vào repo này: repo công khai, ai cũng đọc được.

## Bản quyền

© 2026 Phạm Nhựt An ([jardani-pham.work](https://jardani-pham.work)). Mã nguồn, chữ và hình của trang này theo giấy phép [CC BY 4.0](LICENSE): bạn được dùng lại, sửa và đăng lại, với điều kiện ghi rõ nguồn ở chỗ người xem thấy được, và nói rõ nếu đã sửa. Ví dụ:

> Dựa trên [jardani-pham.work](https://jardani-pham.work) của Phạm Nhựt An, CC BY 4.0.

*English: free to reuse and adapt under CC BY 4.0. Please credit Phạm Nhựt An with a visible link to jardani-pham.work, and say if you changed anything.*

Không thuộc giấy phép này: phông chữ trong `css/fonts/` (SIL OFL 1.1, xem các file `OFL-*.txt`), MediaPipe trong `js/space/hand/` (của Google, Apache 2.0, xem `js/space/hand/LICENSE-mediapipe.txt`; trừ `worker.js`), ảnh Trái Đất và Mặt Trăng trong `img/globe/` (ảnh gốc của NASA, lấy qua three-globe, globe.gl và three.js), và tên phim, thương hiệu của các hãng được nhắc tới.
