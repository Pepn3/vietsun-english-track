# VietSun English Track – Website học tiếng Anh theo topic

**Nâng cấp bản thân – Tự tin thể hiện với khách hàng nước ngoài – Tăng thu nhập**

Website tĩnh (HTML + JavaScript), chạy miễn phí trên **GitHub Pages**, đăng nhập bằng **Google** và lưu bảng thi đua bằng **Firebase** (gói miễn phí).

## Có gì trong web

| Mục | Nội dung |
|---|---|
| ✍️ Viết từ qua hình | Nhìn hình minh hoạ + nghĩa tiếng Việt, gõ từ tiếng Anh (A1–B1), có phát âm 🔊 |
| 🧩 Điền từ vào câu | Chọn từ đúng để hoàn thành câu ví dụ |
| 🔀 Sắp xếp câu | Xếp từ theo mẫu câu, tô màu Danh từ / Động từ / Tính từ / Trạng từ |
| ✅ Đúng hay Sai | Kiểm tra hình, nghĩa và loại từ |
| 🎤 Speaking | Nói về hình theo chủ đề, thu âm, nghe lại, tự chấm điểm (đạt từ 50%) |
| 🏆 Thi đua | Điểm chất lượng + thời gian học, thưởng học đều, top 3 mỗi tuần, lịch sử top 3 |
| 💬 Động viên | Lời nhắn riêng theo tên, thứ hạng, khoảng cách đến top 3 – mỗi bạn thấy khác nhau |
| 🔔 Nhắc lịch | Thông báo trên máy tính Thứ 3 & Thứ 6 + nút thêm lịch lặp lại vào Google Calendar |

**Lịch mỗi tuần (20 từ/tuần):** Thứ 3 học 10 từ đầu · Thứ 6 học 10 từ sau + Speaking.

**Cách tính điểm:** Tổng = (Điểm chất lượng + Điểm thời gian) × Hệ số
- Điểm chất lượng: cộng điểm cao nhất của mỗi bài (0–100 mỗi bài)
- Điểm thời gian: 1 điểm/phút học thật (chỉ tính khi đang mở trang học và có thao tác), tối đa 150/tuần
- Hệ số: +5% cho mỗi ngày khác nhau có học, +20% nếu đạt đủ 9 bài của topic tuần

---

## Cách đưa lên GitHub (khoảng 15 phút)

### Bước 1 – Copy code vào GitHub
1. Vào repo GitHub muốn dùng → **Add file → Upload files**.
2. Kéo thả toàn bộ nội dung thư mục này (`index.html`, `css/`, `js/`, `firestore.rules`, `README.md`) → **Commit changes**.
3. Vào **Settings → Pages** → *Source*: **Deploy from a branch** → chọn nhánh `main`, thư mục `/ (root)` → **Save**.
4. Sau 1–2 phút web có địa chỉ dạng `https://<tên-github>.github.io/<tên-repo>/`.

> Lúc này web đã chạy ở **chế độ demo** (đăng nhập bằng tên, dữ liệu chỉ lưu trên máy đó). Làm tiếp bước 2 để có đăng nhập Google thật và bảng thi đua chung.

### Bước 2 – Tạo Firebase (miễn phí)
1. Vào <https://console.firebase.google.com> → **Add project** (tắt Google Analytics cũng được).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable → Save**.
3. Trong **Authentication → Settings → Authorized domains** → **Add domain** → thêm `<tên-github>.github.io`.
4. **Build → Firestore Database → Create database** → chọn vùng gần (ví dụ `asia-southeast1`) → *Start in production mode*.
5. Tab **Rules** của Firestore → dán nội dung file `firestore.rules` → **Publish**.
6. **Project settings (⚙️) → General → Your apps → biểu tượng Web `</>`** → đặt tên → **Register app**. Copy các giá trị `apiKey`, `authDomain`, `projectId`, `appId`.

### Bước 3 – Dán cấu hình
Mở `js/config.js` trên GitHub (bấm ✏️ để sửa), thay các chữ `YOUR_...`:

```js
export const firebaseConfig = {
  apiKey: "AIza....",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  appId: "1:123456:web:abc...",
};
```
Commit → đợi 1 phút → mở lại web là đăng nhập Google được.

> `apiKey` của Firebase được phép để công khai trên web; dữ liệu được bảo vệ bằng `firestore.rules` (mỗi người chỉ ghi được điểm của chính mình).

---

## Tuỳ chỉnh
- **Tên web, ngày bắt đầu, giờ nhắc, cách tính điểm:** sửa `js/config.js`.
  `START_DATE` phải là một **Thứ 2**; mỗi tuần web tự chuyển sang topic kế tiếp.
- **Thêm topic/từ vựng:** sửa `js/data.js`. Mỗi topic gồm `tue` (10 từ), `fri` (10 từ), câu sắp xếp `order` (ghi loại từ sau dấu `/`: `N`, `V`, `Adj`, `Adv`, `X`) và bài `speaking`. Hiện có 4 topic: Office & Work, Food & Restaurant, Travel & Directions, Meeting Foreign Clients.

## Lưu ý
- **Speaking** dùng nhận dạng giọng nói có sẵn trong **Google Chrome / Microsoft Edge trên máy tính**. Safari/Firefox vẫn thu âm được nhưng chưa chấm tự động. Điểm chấm gồm: dùng từ khoá (50%), độ dài câu trả lời (30%), độ rõ phát âm (20%) – mức đạt 50%.
- **Thông báo máy tính** hiện khi tab web đang mở (kể cả đang ẩn sau tab khác). Muốn nhắc cả khi đã tắt web, bấm nút *Thêm lịch vào Google Calendar* ở trang chủ.
- Thử trên máy mình trước khi đưa lên: mở terminal trong thư mục này và chạy `python -m http.server 8000`, rồi vào `http://localhost:8000` (mở trực tiếp file `index.html` sẽ không chạy).
