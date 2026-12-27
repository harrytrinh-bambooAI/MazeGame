# Báo cáo nút đóng ✕ · HOTFIX 0.7.8
Phiên bản: v1.00 · 2026-12-27

Mở THẬT từng hộp thoại bằng Playwright (`tests/e2e/close_x_all.spec.ts`), đo ✕ bằng getBoundingClientRect. "P/T" = khoảng cách chữ ✕ tới mép phải/trên của hộp (px, mốc ≤ 12). "che" = số khối chữ/nút/ảnh bị ✕ đè (trước: tính theo khung vuông cũ; sau: tính theo chữ ✕). Ảnh: `<hộp>-<cỡ>-before|after.png` cùng thư mục.

| Hộp | Cỡ | Lệch? trước | Lệch? sau | Che chữ trước | Che chữ sau | Khung trước → sau | Ảnh |
|---|---|---|---|---|---|---|---|
| balo-trong-man | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](balo-trong-man-667x375-before.png) · [sau](balo-trong-man-667x375-after.png) |
| balo-trong-man | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](balo-trong-man-932x430-before.png) · [sau](balo-trong-man-932x430-after.png) |
| balo-trong-man | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-trong-man-1920x1080-before.png) · [sau](balo-trong-man-1920x1080-after.png) |
| balo-bag | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-bag-667x375-before.png) · [sau](balo-bag-667x375-after.png) |
| balo-bag | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-bag-932x430-before.png) · [sau](balo-bag-932x430-after.png) |
| balo-bag | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-bag-1920x1080-before.png) · [sau](balo-bag-1920x1080-after.png) |
| balo-shop | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-shop-667x375-before.png) · [sau](balo-shop-667x375-after.png) |
| balo-shop | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-shop-932x430-before.png) · [sau](balo-shop-932x430-after.png) |
| balo-shop | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-shop-1920x1080-before.png) · [sau](balo-shop-1920x1080-after.png) |
| balo-craft | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-craft-667x375-before.png) · [sau](balo-craft-667x375-after.png) |
| balo-craft | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-craft-932x430-before.png) · [sau](balo-craft-932x430-after.png) |
| balo-craft | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-craft-1920x1080-before.png) · [sau](balo-craft-1920x1080-after.png) |
| balo-pet | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-pet-667x375-before.png) · [sau](balo-pet-667x375-after.png) |
| balo-pet | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-pet-932x430-before.png) · [sau](balo-pet-932x430-after.png) |
| balo-pet | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-pet-1920x1080-before.png) · [sau](balo-pet-1920x1080-after.png) |
| balo-collection | 667×375 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-collection-667x375-before.png) · [sau](balo-collection-667x375-after.png) |
| balo-collection | 932×430 | lệch (P23/T15) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-collection-932x430-before.png) · [sau](balo-collection-932x430-after.png) |
| balo-collection | 1920×1080 | lệch (P40/T29) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](balo-collection-1920x1080-before.png) · [sau](balo-collection-1920x1080-after.png) |
| cai-dat | 667×375 | lệch (P29/T21) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](cai-dat-667x375-before.png) · [sau](cai-dat-667x375-after.png) |
| cai-dat | 932×430 | lệch (P29/T21) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](cai-dat-932x430-before.png) · [sau](cai-dat-932x430-after.png) |
| cai-dat | 1920×1080 | lệch (P902/T1666) | đúng góc (P8/T10) | che 3 chỗ | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](cai-dat-1920x1080-before.png) · [sau](cai-dat-1920x1080-after.png) |
| huong-dan | 667×375 | lệch (P32/T21) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](huong-dan-667x375-before.png) · [sau](huong-dan-667x375-after.png) |
| huong-dan | 932×430 | lệch (P32/T21) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](huong-dan-932x430-before.png) · [sau](huong-dan-932x430-after.png) |
| hanh-trinh | 667×375 | lệch (P16/T11) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hanh-trinh-667x375-before.png) · [sau](hanh-trinh-667x375-after.png) |
| hanh-trinh | 932×430 | lệch (P16/T11) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hanh-trinh-932x430-before.png) · [sau](hanh-trinh-932x430-after.png) |
| hanh-trinh | 1920×1080 | lệch (P16/T11) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hanh-trinh-1920x1080-before.png) · [sau](hanh-trinh-1920x1080-after.png) |
| tram-nhiem-vu | 667×375 | lệch (P30/T25) | đúng góc (P8/T4) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](tram-nhiem-vu-667x375-before.png) · [sau](tram-nhiem-vu-667x375-after.png) |
| tram-nhiem-vu | 932×430 | lệch (P30/T25) | đúng góc (P8/T4) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](tram-nhiem-vu-932x430-before.png) · [sau](tram-nhiem-vu-932x430-after.png) |
| tam-dung | 667×375 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](tam-dung-667x375-before.png) · [sau](tam-dung-667x375-after.png) |
| tam-dung | 932×430 | — | đúng góc (P8/T10) | — | không | — → viền 0, nền α0, op 1 | [trước](tam-dung-932x430-before.png) · [sau](tam-dung-932x430-after.png) |
| tam-dung | 1920×1080 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](tam-dung-1920x1080-before.png) · [sau](tam-dung-1920x1080-after.png) |
| the-huong-dan | 667×375 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](the-huong-dan-667x375-before.png) · [sau](the-huong-dan-667x375-after.png) |
| the-huong-dan | 932×430 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](the-huong-dan-932x430-before.png) · [sau](the-huong-dan-932x430-after.png) |
| the-huong-dan | 1920×1080 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](the-huong-dan-1920x1080-before.png) · [sau](the-huong-dan-1920x1080-after.png) |
| buoc-hoc-choi | 667×375 | lệch (P268/T319) | lệch (P268/T319) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](buoc-hoc-choi-667x375-before.png) · [sau](buoc-hoc-choi-667x375-after.png) |
| buoc-hoc-choi | 932×430 | lệch (P382/T374) | lệch (P382/T374) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](buoc-hoc-choi-932x430-before.png) · [sau](buoc-hoc-choi-932x430-after.png) |
| buoc-hoc-choi | 1920×1080 | lệch (P907/T1024) | lệch (P907/T1024) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](buoc-hoc-choi-1920x1080-before.png) · [sau](buoc-hoc-choi-1920x1080-after.png) |
| nhac-nghi | 667×375 | lệch (P30/T17) | lệch (P30/T17) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](nhac-nghi-667x375-before.png) · [sau](nhac-nghi-667x375-after.png) |
| nhac-nghi | 932×430 | lệch (P30/T17) | lệch (P30/T17) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](nhac-nghi-932x430-before.png) · [sau](nhac-nghi-932x430-after.png) |
| nhac-nghi | 1920×1080 | lệch (P30/T17) | lệch (P30/T17) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](nhac-nghi-1920x1080-before.png) · [sau](nhac-nghi-1920x1080-after.png) |
| bang-nhiem-vu | 667×375 | lệch (P24/T19) | đúng góc (P8/T10) | che 3 chỗ | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](bang-nhiem-vu-667x375-before.png) · [sau](bang-nhiem-vu-667x375-after.png) |
| bang-nhiem-vu | 932×430 | lệch (P24/T19) | đúng góc (P8/T10) | che 3 chỗ | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](bang-nhiem-vu-932x430-before.png) · [sau](bang-nhiem-vu-932x430-after.png) |
| bang-nhiem-vu | 1920×1080 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 1 | [trước](bang-nhiem-vu-1920x1080-before.png) · [sau](bang-nhiem-vu-1920x1080-after.png) |
| chon-qua-boss | 667×375 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](chon-qua-boss-667x375-before.png) · [sau](chon-qua-boss-667x375-after.png) |
| chon-qua-boss | 932×430 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](chon-qua-boss-932x430-before.png) · [sau](chon-qua-boss-932x430-after.png) |
| chon-qua-boss | 1920×1080 | lệch (P24/T19) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](chon-qua-boss-1920x1080-before.png) · [sau](chon-qua-boss-1920x1080-after.png) |
| hoi-thoai-npc | 667×375 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hoi-thoai-npc-667x375-before.png) · [sau](hoi-thoai-npc-667x375-after.png) |
| hoi-thoai-npc | 932×430 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hoi-thoai-npc-932x430-before.png) · [sau](hoi-thoai-npc-932x430-after.png) |
| hoi-thoai-npc | 1920×1080 | lệch (P24/T24) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](hoi-thoai-npc-1920x1080-before.png) · [sau](hoi-thoai-npc-1920x1080-after.png) |
| canh-ket | 667×375 | lệch (P22/T17) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](canh-ket-667x375-before.png) · [sau](canh-ket-667x375-after.png) |
| canh-ket | 932×430 | lệch (P22/T17) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](canh-ket-932x430-before.png) · [sau](canh-ket-932x430-after.png) |
| canh-ket | 1920×1080 | lệch (P22/T17) | đúng góc (P6/T8) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](canh-ket-1920x1080-before.png) · [sau](canh-ket-1920x1080-after.png) |
| goc-phu-huynh | 667×375 | lệch (P25/T22) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](goc-phu-huynh-667x375-before.png) · [sau](goc-phu-huynh-667x375-after.png) |
| goc-phu-huynh | 932×430 | lệch (P25/T22) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](goc-phu-huynh-932x430-before.png) · [sau](goc-phu-huynh-932x430-after.png) |
| goc-phu-huynh | 1920×1080 | lệch (P25/T22) | đúng góc (P8/T10) | không | không | viền 2, nền α1, op 1 → viền 0, nền α0, op 0.7 | [trước](goc-phu-huynh-1920x1080-before.png) · [sau](goc-phu-huynh-1920x1080-after.png) |
| thong-bao-loi | 667×375 | lệch (P161/T78) | lệch (P161/T78) | không | không | viền 1, nền α0, op 1 → viền 0, nền α0, op 0.7 | [trước](thong-bao-loi-667x375-before.png) · [sau](thong-bao-loi-667x375-after.png) |
| thong-bao-loi | 932×430 | lệch (P32/T24) | lệch (P32/T24) | không | không | viền 1, nền α0, op 1 → viền 0, nền α0, op 0.7 | [trước](thong-bao-loi-932x430-before.png) · [sau](thong-bao-loi-932x430-after.png) |
| thong-bao-loi | 1920×1080 | lệch (P32/T24) | lệch (P32/T24) | không | không | viền 1, nền α0, op 1 → viền 0, nền α0, op 0.7 | [trước](thong-bao-loi-1920x1080-before.png) · [sau](thong-bao-loi-1920x1080-after.png) |

## Đóng được bằng chạm / chuột / Esc / tay cầm ○ (667×375)

| Hộp | chạm | chuột | Esc | tay cầm ○ |
|---|---|---|---|---|
| balo-trong-man | ✅ | ✅ | ✅ | ✅ |
| balo-bag | ✅ | ✅ | ✅ | ✅ |
| balo-shop | ✅ | ✅ | ✅ | ✅ |
| balo-craft | ✅ | ✅ | ✅ | ✅ |
| balo-pet | ✅ | ✅ | ✅ | ✅ |
| balo-collection | ✅ | ✅ | ✅ | ✅ |
| cai-dat | ✅ | ✅ | ✅ | ✅ |
| huong-dan | ✅ | ✅ | ✅ | ✅ |
| hanh-trinh | ✅ | ✅ | ✅ | ✅ |
| tram-nhiem-vu | ✅ | ✅ | ✅ | ✅ |
| tam-dung | ✅ | ✅ | ✅ | ✅ |
| the-huong-dan | ✅ | ✅ | ✅ | ✅ |
| buoc-hoc-choi | ✅ | ✅ | ✅ | n/a |
| nhac-nghi | ✅ | ✅ | n/a | n/a |
| bang-nhiem-vu | ✅ | ✅ | ✅ | ✅ |
| chon-qua-boss | ✅ | ✅ | ✅ | ✅ |
| hoi-thoai-npc | ✅ | ✅ | ✅ | ✅ |
| canh-ket | ✅ | · | · | · |
| goc-phu-huynh | ✅ | ✅ | ✅ | ✅ |
| thong-bao-loi | ✅ | ✅ | n/a | n/a |

## Ghi chú
- Cỡ 1920×1080: Cẩm nang và Trạm nhiệm vụ dùng bố cục máy tính KHÔNG có ✕ (chỉ nút "Xong"/"Quay lại" ở đáy) → chỉ ghi nhận, không đo.
- Thẻ nổi không modal (Bước học chơi: ○ là chiêu K; Nhắc nghỉ; Thông báo nổi) không nghe Esc/○ → chỉ kiểm chạm/chuột (n/a ở bảng).
- Đã sửa kèm: Bảng nhiệm vụ trước đây không đóng được bằng Esc/○ (ref của useKeyboardNav chưa gắn vào khung).
- Chưa kiểm (không mở được trong một ván test đơn): Trao đổi đồ (trade), Thẻ Đội, Emote, Sảnh chơi chung, Hộp xác nhận cài iOS, Thẻ kỷ niệm, Lò Rèn nhỏ — cùng dùng `CloseX`/`.close-x` nên chịu cùng CSS; chưa có ảnh riêng.
- Lỗi có sẵn (ngoài phạm vi ✕): mở lại Góc phụ huynh lần 2 trong cùng phiên thì focus còn ở màn Tạm dừng nên Esc không đóng (useKeyboardNav trả focus trễ).
- Kiểm bằng máy: `tests/e2e/close_x_all.spec.ts` (19 hộp × 3 cỡ đo + 19 ca đóng 4 cách) xanh 80/80 hai lần liên tiếp (lần B, C).
