# Hướng dẫn dự án AOV Project (Liên Quân Meta Hub)

1. **Quy tắc sửa code & Kiểm tra sau khi sửa (Tiết kiệm RPD):**
  - T sẽ tự chủ động tắt server dev (`Ctrl + C`) trước khi giao việc, nên m **KHÔNG CẦN** chạy lệnh kiểm tra cổng 3000 nữa — hãy tiến hành đọc và sửa file ngay lập tức để tiết kiệm RPD.
  - Tuyệt đối không tự chạy `npm run dev`, `npm run build` hay `npm run typecheck` (t sẽ tự chạy tay).
  - **Sau khi hoàn thành việc sửa code, BẮT BUỘC nhắn báo lại cho t biết đã xong để t tự chạy `npm run typecheck` kiểm tra lỗi.**

2. **Ngữ cảnh & Giai đoạn dự án hiện tại:**
  - **Tổng quan:** Trang web **Liên Quân Meta Hub** (Next.js 14 App Router, TypeScript, Tailwind CSS, Prisma ORM).
  - **Chế độ dữ liệu:** Hiện đang chạy **Local Preview Mode** (dữ liệu tĩnh/mock trong thư mục `src/`), nên khi cập nhật dữ liệu phải sửa trực tiếp nguồn dữ liệu đang hiển thị trên UI.
  - **Giai đoạn hiện tại:** Chuẩn hóa và nhập dữ liệu gốc của game Liên Quân Mobile (Tướng, Kỹ năng theo cấp, Trang bị, Bảng ngọc cấp III, Phù hiệu 4 thế lực) theo đúng tên gọi và chỉ số chuẩn tiếng Việt máy chủ Garena.
  - **Quy tắc dữ liệu đã chốt:** Đã xóa hoàn toàn phần hiển thị Tier và tỷ lệ thắng/chọn/cấm (%) của tướng khỏi UI — tuyệt đối không tự ý thêm lại.

3. **Quy tắc tự động lưu tiến độ (Chống quên khi `/clear`):**
  - Sau mỗi lần hoàn thành việc sửa code/nhập dữ liệu (hoặc khi t yêu cầu lưu tiến độ), m BẮT BUỘC tự cập nhật lại mục **"5. Trạng thái & Tiến độ hiện tại"** ở cuối file này (ghi đè nội dung cũ thật ngắn gọn trong 3–5 gạch đầu dòng để tiết kiệm token), rồi nhắn báo cho t chạy `npm run typecheck`.

4. **Trạng thái & Tiến độ hiện tại (Tự động cập nhật):**
  - **Đã hoàn thành:** Hỗ trợ quay ngay khi `Người chơi (0)` với slot mặc định (giữ nguyên state `players` rỗng `[]`), tự động quay 1 lần khi mở trang `/random` lần đầu, và tab kết quả chỉ hiển thị tên tướng khi chưa nhập tên người chơi.
  - **Đang làm dở:** Không có.
  - **Việc cần làm tiếp theo:** Chạy `npm run typecheck` để kiểm tra lỗi TypeScript.