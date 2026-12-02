# Quy chuẩn 1 bài viết (áp dụng cho người viết và AI)

## Mục tiêu
Mỗi bài trả lời trọn vẹn MỘT câu hỏi người mua thật sự gõ lên Google (1 từ khóa chính), và dẫn người đọc tới hành động: để lại số / nhắn Zalo.

## Khung bắt buộc
- `title`: 45–60 ký tự, chứa từ khóa chính ở nửa đầu, có yếu tố "mới/tháng/năm/con số". Không viết hoa toàn bộ, không giật tít sai sự thật.
- `description`: 120–160 ký tự, chứa từ khóa, nêu lợi ích + lời mời ("xem bảng giá", "so sánh chi tiết").
- Đoạn mở (2–3 câu): trả lời thẳng câu hỏi ngay câu đầu, có số liệu. (Đây là đoạn Google/AI hay trích.)
- 4–7 mục `##` (H2), ít nhất 1 H2 chứa từ khóa. Dùng `###` cho ý con.
- Ít nhất 1 bảng (giá, diện tích, tiến độ, so sánh) hoặc danh sách gạch đầu dòng có số.
- Dòng `[[CTA]]` đặt sau phần giá trị nhất (thường sau H2 thứ 2–3).
- Mục `## Câu hỏi thường gặp` với 3–5 câu `###` + trả lời 2–4 câu (build tự tạo FAQ schema).
- Độ dài 900–1.600 chữ. Không độn chữ.
- Link nội bộ: ≥ 1 link về trang chủ `[tên dự án](/)` + ≥ 1 link sang bài liên quan `/tin-tuc/<slug>/`. Anchor text là cụm mô tả, không dùng "tại đây".
- Ảnh: `![alt mô tả có tên dự án](img/ten-anh.jpg)`, ảnh đã nén < 250 KB, đặt tên file không dấu.

## Giọng văn
- Xưng "tôi"/tên chuyên viên, gọi người đọc là "anh chị". Câu ngắn, rõ, như đang tư vấn thật.
- Viết từ trải nghiệm: đã đi xem nhà mẫu, đã tính dòng tiền cho khách, câu hỏi khách hay hỏi. (Đây là chữ E – Experience trong E-E-A-T.)
- Mỗi bài có ít nhất 1 ý mà trang chủ đầu tư không có: phép tính, so sánh, lưu ý khi ký hợp đồng, kinh nghiệm chọn căn.

## Cấm
- Bịa giá, bịa chính sách, bịa tiến độ, bịa pháp lý. Chỉ dùng số liệu trong `site.config.json` và `content/facts.md`; thiếu thì ghi `[CẦN KIỂM TRA]`.
- Cam kết lợi nhuận, "cam kết tăng giá", "chắc chắn x2".
- Mạo danh chủ đầu tư ("trang chính thức", "phòng kinh doanh CĐT") nếu không phải.
- Copy nguyên văn bài báo/đối thủ. Viết lại bằng góc nhìn riêng + dẫn nguồn khi trích số liệu công khai.
- Nhồi từ khóa (cùng cụm lặp > 1 lần/100 chữ).
- Đăng 2 bài cùng ý định tìm kiếm (cannibalization) – nếu trùng thì CẬP NHẬT bài cũ, đổi `updated:`.

## Lịch
- 1–2 bài/ngày, giờ đăng cố định (07:30 và/hoặc 17:30).
- Mỗi tuần: ≥ 1 bài "dữ liệu mới" (bảng giá tháng, tiến độ thi công có ảnh thật, chính sách mới) + cập nhật lại 1–2 bài cũ đang ở top 5–20.
