# Nhật ký phiên bản

Theo [SemVer](https://semver.org/lang/vi/): `MINOR` khi thêm tính năng/đợt mới, `PATCH` khi chỉ sửa lỗi. Chi tiết kỹ thuật ở `Docs/PROGRESS.md`.

## [Chưa phát hành]
- K-251231-678: sửa bộ ca kiểm Giáp Cỗ Máy + T4 (0.9.7) lên v1.02 theo bản mô tả v1.02: boss bất tử hoặc có khiên thì không tích thanh dư và không vỡ giáp, tên khoá hồi vỡ giáp viết phẳng, thêm ca tinh anh tối đa 12 lần vỡ, biên chiêu T4 theo chiêu kho T3 cùng nghề, hai ca lệch bản chỉ ghi nhận; vẫn 100 ca, phủ 89/89, 34 ca còn [TẠM]; chưa chạy vì chưa có mã.
- K-251231-680: soát độc lập bộ ca kiểm nghề Dược Sĩ 0.9.7 v1.02: số đếm 163/163 yêu cầu, 212 ca, 71 ca tạm và 30 ô chiêu đều khớp; kết luận đạt có điều kiện, cần sửa 3 điểm (ghi rõ ca chơi chung chỉ chạy sau khi phòng chơi chặn được máy bản cũ, và số liệu 2 chiêu phụ của cây theo kế hoạch kỹ thuật mới).
- K-251231-677: sửa bộ ca kiểm nghề Dược Sĩ 0.9.7 lên v1.02 theo bản mô tả v1.02 và bảng số v1.02: 17 yêu cầu đổi (tầm nút tăng 5 % thay 50 %, số hai chiêu phụ của cây, độ xòe chùm bong bóng độc ≤ 3° và chùm buff 30°, sát thương tổng chiêu Vạc 9,0 / 7,4), 212 ca, phủ đủ 163/163 yêu cầu; chưa chạy vì chưa có mã.
- K-251231-670: cập nhật bộ ca kiểm Giáp Cỗ Máy + T4 (0.9.7) lên v1.01 theo bản mô tả mới: 100 ca, phủ đủ 89/89 yêu cầu (thêm 7, bỏ 4), sửa hết 9 điểm QC lead nêu (gồm dùng bản v0.9.6 thật để thử co-op lệch bản, quét máy hình tạm, ca buff +30 % của Dược Sĩ lên cỗ máy); chưa chạy vì chưa có mã.
- K-251231-664: sửa bộ ca kiểm nghề Dược Sĩ 0.9.7 lên v1.01 theo bản mô tả mới và soát của QC lead: 212 ca (206 chạy, 6 bỏ), phủ đủ 163/163 yêu cầu, điền số thật cho 30 ô chiêu, đổi các ca đang ngược quyết định mới (cộng dồn buff, trần độc, bình ném bạn gần nhất); chưa chạy vì chưa có mã.
- K-251231-667: soát lại hai bộ ca kiểm 0.9.7 (Dược Sĩ 204 ca, Giáp + T4 90 ca): phủ đủ 156/156 và 82/82 yêu cầu nhưng cần sửa trước khi chạy (Dược Sĩ 17 điểm, Giáp 9 điểm), gồm số liệu bảng chiêu và các quyết định mới của chủ sản phẩm.
- K-655: viết bộ test case cho nghề Dược Sĩ 0.9.7 (204 ca, phủ đủ 149 tiêu chí và 7 luật cấm của bản mô tả, gồm ca riêng cho 4 bài học 0.9.6: hình tạm, buff đi đường thật, cờ lệch giữa máy chủ và máy khách, golden một người); chưa chạy vì chưa có mã.
- K-251231-658: viết 90 ca kiểm Giáp Cỗ Máy và mở T4 (0.9.7): phủ đủ 82/82 yêu cầu, có cặp bật/tắt `t4Live` (tắt phải giống 0.9.6 từng bit), co-op, save cũ, cổng đo bật T4; chưa chạy vì chưa có mã.
- K-644: chạy nốt 52 ca còn lại của story và contracts trên release 0.9.6: đạt 52/52, không lỗi; 4 ca Lâu Đài/Cầu chạy trên 300 giây khi máy tải cao nên cần trần thời gian lớn hơn khi kiểm.
- K-634: đo lại 45 lượt Sát Thủ sau khi đổi số (dao 0,7, phi tiêu 0,7, vuốt 1,5, Liên Hoàn b 3 phi tiêu): đạt 1/5 ngưỡng (thời gian ±25 % cả 3 vũ khí), còn kẹt 1/45 và vuốt ngã tối đa 8 lần ở Rừng, dao/phi tiêu vẫn mạnh hơn Pháp sư; chưa bỏ nhãn [TẠM], đề xuất dao 0,65 / phi tiêu 0,55 / vuốt 1,8.
- K-629: chạy lại 7 TC Sát Thủ còn mở trên release 0.9.6 (3 đạt, 2 đạt có điều kiện, 2 lỗi: sao ★ còn là hình tạm, 3 test cũ đỏ sau bản sắc 3 nghề); lũy kế 183 TC: 153 đạt, 28 đạt có điều kiện, 2 lỗi.
