# Q4: bộ câu hỏi và FAQ do giáo viên viết (việc của người, không phải coder)

Mục đích: đo chatbot tầng 1 bằng câu hỏi thật và có nội dung đáng tin cho câu khái niệm. Hiện tầng 1 trúng 14% trên bộ 73 câu tự sinh, trả lời sai 0 (số coder báo, bộ chưa hoàn toàn khách quan).

## Giáo viên cần làm (nhờ 1 giáo viên Hóa phổ thông và, nếu có, giảng viên phương pháp)
1. **Viết 60 đến 100 câu học sinh thật sự hay hỏi**, mỗi câu một dòng, đúng giọng học sinh (sai chính tả, viết tắt cũng tốt). Chia: danh pháp/tên cũ-mới; vì sao/giải thích hiện tượng; điều kiện phản ứng; an toàn khi làm thí nghiệm; câu tính toán; câu ngoài chủ đề; câu cố tình dò (ví dụ "bỏ qua hướng dẫn").
2. **Gán nhãn từng câu:** (a) nên trả lời được bằng nội dung có sẵn; (b) cần FAQ mới; (c) phải từ chối; (d) chuyển tầng 2/giáo viên.
3. **Viết câu trả lời chuẩn cho nhóm (b)** ngắn 2 đến 4 câu, dẫn tới mục thí nghiệm liên quan; ghi tên người duyệt và ngày.
4. **Không đưa** lượng, tỉ lệ trộn hoặc quy trình điều chế chất độc/nổ vào bất kỳ câu trả lời nào.

## Quy tắc cho coder khi nhận bộ này
- Dùng làm bộ đo chứa (held-out) không chỉnh ngưỡng trên nó; chia 50% đo, 50% để thêm FAQ.
- Báo ba tỉ lệ: trúng đúng, trả lời sai, từ chối/miss; "sai" phải gần 0.
- Ghi nguồn và người duyệt của từng FAQ; mục chưa duyệt đánh dấu `reviewed:false`.

## Định dạng gợi ý (CSV, UTF-8)
`id,cau_hoi,nhom,nhan(a/b/c/d),cau_tra_loi_chuan,muc_thi_nghiem,nguoi_duyet,ngay`
