# Web chúc mừng đám cưới mẹ, Đức Ngọc ♥ Hà Tuyên

## Mở xem
- **Cách nhanh:** nhấp đúp vào `index.html` để mở bằng Chrome hoặc Edge.
- **Trong VS Code:** cài tiện ích **Live Server**, chuột phải vào `index.html` rồi chọn *Open with Live Server*. Trang sẽ tự tải lại mỗi khi bạn lưu file.

## Sửa nội dung: chỉ cần mở `js/noi-dung.js`
- **Lời chúc trong 3 phong bì:** sửa phần chữ nằm giữa hai dấu `` ` ``. Muốn xuống đoạn thì để một dòng trống.
- **Album:** chép ảnh vào `assets/images/`, rồi thêm một dòng như sau:
  `{ anh: "assets/images/ten-anh.jpg", chu: "Chú thích" },`
- **Đổi ảnh bìa và ảnh từng phần:** sửa `anhBia`, `anhMe`, `anhNha`.

Các câu chữ còn lại (thư mở đầu, "Một người. Một đời…", cẩm nang, phần kết) nằm thẳng trong `index.html`. Bạn tìm câu cần sửa (Ctrl+F) rồi sửa trực tiếp.

## Thêm video chúc mừng
Quay xong thì đặt tên file là **`video-chuc-mung.mp4`** và chép vào `assets/video/`. Khi chưa có video, trang tự hiện dòng "Video đang được con quay…".
Nên để video dưới 30 MB. Nếu file lớn hơn, gửi lại cho Claude để nén.

## Nhạc nền
`assets/music/nhac-nen.mp3` là bản piano nhẹ do Claude tự soạn, nên không lo vướng bản quyền.
Muốn dùng bài khác (ví dụ một bài hát về mẹ mà bạn có file): chép file `.mp3` vào `assets/music/` rồi sửa dòng `nhac:` trong `js/noi-dung.js`.

## Cấu trúc
```
index.html          trang chính
css/style.css       giao diện, màu sắc
js/noi-dung.js      NỘI DUNG (sửa ở đây)
js/main.js          hiệu ứng, cuộn trang, phong bì, bộ đếm
js/ring3d.js        nhẫn kim cương 3D
js/lib/three.min.js thư viện 3D (chạy được cả khi không có mạng)
assets/             ảnh, nhạc, video
```
