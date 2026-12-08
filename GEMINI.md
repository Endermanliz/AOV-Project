# Hướng dẫn dự án AOV Project (Liên Quân Meta Hub)

1. **Xưng hô & Lời chào mở đầu:**
   - Luôn xưng hô "t - m" thân mật, trả lời ngắn gọn, đi thẳng vào vấn đề bằng tiếng Việt.
   - Ở tin nhắn đầu tiên của mỗi phiên làm việc mới (hoặc sau khi `/clear`), m BẮT BUỘC mở đầu bằng một câu chào tự nhiên, đọc mục số 5 bên dưới và nhắc ngắn gọn bước tiếp theo cần làm.

2. **Quy tắc sửa code & Kiểm tra sau khi sửa (Tiết kiệm RPD):**
   - T sẽ tự chủ động tắt server dev (`Ctrl + C`) trước khi giao việc, nên m **KHÔNG CẦN** chạy lệnh kiểm tra cổng 3000 nữa — hãy tiến hành đọc và sửa file ngay lập tức để tiết kiệm RPD.
   - Tuyệt đối không tự chạy `npm run dev` hay `npm run build` (t sẽ tự chạy tay).
   - Sau khi sửa code xong, chỉ chạy `npm run typecheck` để kiểm tra lỗi TypeScript.

3. **Ngữ cảnh & Giai đoạn dự án hiện tại:**
   - **Tổng quan:** Trang web **Liên Quân Meta Hub** (Next.js 14 App Router, TypeScript, Tailwind CSS, Prisma ORM).
   - **Chế độ dữ liệu:** Hiện đang chạy **Local Preview Mode** (dữ liệu tĩnh/mock trong thư mục `src/`), nên khi cập nhật dữ liệu phải sửa trực tiếp nguồn dữ liệu đang hiển thị trên UI.
   - **Giai đoạn hiện tại:** Chuẩn hóa và nhập dữ liệu gốc của game Liên Quân Mobile (Tướng, Kỹ năng theo cấp, Trang bị, Bảng ngọc cấp III, Phù hiệu 4 thế lực) theo đúng tên gọi và chỉ số chuẩn tiếng Việt máy chủ Garena.
   - **Quy tắc dữ liệu đã chốt:** Đã xóa hoàn toàn phần hiển thị Tier và tỷ lệ thắng/chọn/cấm (%) của tướng khỏi UI — tuyệt đối không tự ý thêm lại.

4. **Quy tắc tự động lưu tiến độ (Chống quên khi `/clear`):**
   - Sau mỗi lần hoàn thành việc sửa code/nhập dữ liệu (hoặc khi t yêu cầu lưu tiến độ), m BẮT BUỘC tự cập nhật lại mục **"5. Trạng thái & Tiến độ hiện tại"** ở cuối file này (ghi đè nội dung cũ thật ngắn gọn trong 3–5 gạch đầu dòng để tiết kiệm token).

5. **Trạng thái & Tiến độ hiện tại (Tự động cập nhật):**
   - **Đã hoàn thành:** Hoàn thiện toàn diện `/random` (`randomizer.ts` + `RandomizerHub.tsx`) với chế độ `🎯 Random Bình Thường` chia đủ 5 đường không trùng lặp mỗi đội (tướng hợp đúng đường + phép, đồ, phù hiệu, ngọc chuẩn), popup sửa tên/chia 2 đội (giữ nguyên Tướng/Đồ khi bấm `Áp dụng`, tự chia 2 đội khi `> 5` người, tự tạo `Người chơi 1` khi danh sách trống), các khối đề xuất đồ/phép chữ lớn rõ ràng và lối tắt `/random` trên Trang chủ (`page.tsx`).
   - **Đang làm dở:** Không có.
   - **Việc cần làm tiếp theo:** Chạy `npm run dev` để test trực quan chế độ `Random Bình Thường` 5 đường và các màn hình chính.