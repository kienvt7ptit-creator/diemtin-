# Bộ khung từ khóa cho 1 dự án BĐS

Thay `{DA}` = tên dự án (và các biến thể: tên ngắn, tên không dấu, tên + phân khu), `{CĐT}` = chủ đầu tư, `{KV}` = khu vực/quận, `{ĐT}` = dự án đối thủ gần đó.
Kiểm tra nhu cầu: gõ thử trên Google xem gợi ý tự động + "Mọi người cũng hỏi" + "Tìm kiếm liên quan"; trong Search Console sau 2–4 tuần lấy truy vấn thật.

| Cụm | Ý định | Mẫu từ khóa (mỗi dòng = 1 bài) |
|---|---|---|
| Tổng quan | thông tin | {DA} · {DA} ở đâu · {DA} có gì nổi bật · thông tin {DA} mới nhất |
| Giá bán | giao dịch | giá {DA} · bảng giá {DA} tháng {mm} · giá {DA} bao nhiêu 1m2 · giá căn 2PN/3PN {DA} · giá {DA} chuyển nhượng |
| Chính sách | giao dịch | chính sách bán hàng {DA} · chiết khấu {DA} · tiến độ thanh toán {DA} · ưu đãi {DA} tháng {mm} |
| Tài chính | giao dịch | vay mua {DA} · {DA} hỗ trợ lãi suất · cần bao nhiêu tiền mua {DA} · bảng tính dòng tiền {DA} |
| Sản phẩm | giao dịch | mặt bằng {DA} · căn studio/1PN/2PN/3PN {DA} · căn góc {DA} · duplex/penthouse {DA} · shophouse {DA} · nên chọn tòa nào {DA} |
| Pháp lý | điều tra | pháp lý {DA} · {DA} có sổ hồng không · {DA} sở hữu lâu dài hay 50 năm · giấy phép xây dựng {DA} |
| Tiến độ | điều tra | tiến độ {DA} · {DA} khi nào bàn giao · hình ảnh thực tế {DA} tháng {mm} |
| Vị trí | thông tin | vị trí {DA} · {DA} cách trung tâm bao xa · hạ tầng quanh {DA} · trường học gần {DA} |
| Tiện ích | thông tin | tiện ích {DA} · hồ bơi/gym/công viên {DA} · tiêu chuẩn bàn giao {DA} · phí quản lý {DA} |
| Đánh giá | điều tra | {DA} có nên mua không · review {DA} · ưu nhược điểm {DA} · {DA} có tốt không |
| Đầu tư | điều tra | {DA} cho thuê bao nhiêu · đầu tư {DA} · tiềm năng tăng giá {DA} (không hứa hẹn lợi nhuận) |
| So sánh | điều tra | so sánh {DA} và {ĐT} · nên mua {DA} hay {ĐT} |
| Chủ đầu tư | điều tra | {CĐT} là ai · dự án của {CĐT} · {CĐT} có uy tín không |
| Khu vực | thông tin | căn hộ {KV} · căn hộ {KV} giá dưới {x} tỷ · thị trường căn hộ {KV} {năm} |
| Sự kiện | giao dịch | nhà mẫu {DA} · mở bán {DA} · lễ ra mắt {DA} |

## Thứ tự viết
1. Giao dịch có từ khóa tên dự án (ra lead nhanh nhất).
2. Điều tra (review, so sánh, pháp lý) — tạo niềm tin.
3. Thông tin + khu vực — mở rộng độ phủ.

## Gợi ý cho Claude khi lập kế hoạch
- Sinh 40–60 dòng cho `content/keyword-plan.csv` (cột: keyword, intent, cluster, title_goi_y, status=todo).
- `title_goi_y` không dùng dấu phẩy (dùng ";" hoặc ":") hoặc đặt trong ngoặc kép.
- Không tạo 2 dòng cùng ý định (vd "giá {DA}" và "{DA} giá bao nhiêu" → gộp 1).
