# CRM offline: 1 file HTML, mở là dùng

Không cần cài đặt hay tài khoản. Mở `crm.html` bằng Chrome/Safari trên máy tính hoặc điện thoại.

- **Tổng quan trên cùng**: tổng khách, số khách theo mức A Nét · B Quan tâm · C Hời hợt · D Cần chăm · E Rác (bấm vào ô để lọc), tỷ lệ nét/rác, QC/Organic, số khách cần gọi hôm nay, quá hạn, chưa gọi lần nào.
- **Bấm vào khách** để gọi, mở Zalo, ghi kết quả, chọn mức. App tự hẹn ngày nhắc: A sau 1 ngày, B sau 3, C sau 5, D sau 10, E sau 20.
- **⋯ → Nhập khách**: copy cả bảng từ Google Sheet/Excel (có dòng tiêu đề) rồi dán vào. App tự nhận cột Tên, SĐT, Tình trạng, Note; bỏ qua ngày tháng và tên sales; bỏ số trùng.
- **⋯ → Xuất Excel/CSV**, **Sao lưu .json**.

⚠️ Dữ liệu lưu trong trình duyệt của máy đang mở. Mở trên máy khác sẽ không thấy phần đã sửa. Sao lưu `.json` hằng tuần. Muốn dùng nhiều máy hoặc cả nhóm, có báo Telegram, quét Facebook/TikTok thì dùng bản Google Sheet ở `../crm`.

Tạo bản có sẵn data cho từng người: thay `/*DATA*/[]/*END*/` bằng mảng khách (JSON), hoặc mở file trống rồi dùng ⋯ → Nhập khách.

## Bản dùng chung cho cả nhóm sale: `crm-dung-chung.html`
Cùng giao diện, nhưng dữ liệu lưu chung trên Claude: sale nào ghi kết quả thì người khác thấy ngay. Claude đăng trang này thành artifact (khai báo `db` + `user`), nạp khách vào collection `khach`, rồi chủ trang bấm **Share** trên claude.ai để mời sale với quyền **Contributor** (được ghi) hoặc **Viewer** (chỉ xem). Người xem cần đăng nhập Claude.
