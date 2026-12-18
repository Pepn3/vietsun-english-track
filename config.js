// =====================================================================
//  CẤU HÌNH WEBSITE – chỉ cần sửa file này
// =====================================================================

// 1) Dán cấu hình Firebase của bạn vào đây (xem README.md, mục "Bước 2").
//    Khi còn để "YOUR_..." thì web chạy ở CHẾ ĐỘ DEMO: đăng nhập bằng tên,
//    dữ liệu chỉ lưu trên máy đang mở web (để xem thử giao diện).
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID",
};

// 2) Các tuỳ chỉnh khác
export const CONFIG = {
  SITE_NAME: "VietSun English Track",

  // Ngày THỨ HAI của tuần đầu tiên. Mỗi tuần sau đó tự chuyển sang topic kế tiếp.
  START_DATE: "2026-12-14",

  // Lịch nhắc học (0 = Chủ nhật, 1 = Thứ 2, ... 6 = Thứ 7). Giờ theo máy người học.
  REMINDERS: [
    { day: 2, time: "19:30", session: "tue", title: "📚 Thứ 3 – Học 10 từ mới", body: "Đến giờ học 10 từ đầu tiên của tuần rồi! Chỉ 20 phút thôi nha." },
    { day: 5, time: "19:30", session: "fri", title: "📚 Thứ 6 – 10 từ tiếp theo + Speaking", body: "Hoàn thành 10 từ còn lại và luyện nói 1 phút về hình của tuần nhé!" },
  ],

  // Cách tính điểm thi đua
  DAY_BONUS: 0.05,        // +5% điểm cho mỗi ngày khác nhau có học trong tuần (tối đa 7 ngày = +35%)
  FULL_WEEK_BONUS: 0.2,   // +20% nếu làm đủ cả 9 bài của topic tuần (Thứ 3 + Thứ 6 kèm Speaking)
  TIME_POINTS_CAP: 150,   // 1 phút học = 1 điểm, tối đa 150 điểm/tuần
  PASS_SCORE: 50,         // Đạt từ 50% trở lên
};
