Phiên bản: v1.00 · 2027-01-02

# 1.0.3 · «Pet đi nhặt» (#55c) · User Story + AC Dev-Ready

Thẻ K-260101-292 · (BA) Celine (BA-1). Trạng thái: **Dev-Ready theo mặc định TẠM của mục 4**. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

**Story:** là bé có thú cưng, con muốn thú tự chạy đi nhặt vật nhỏ giúp con, để thấy thú cưng của con biết làm việc.

## 0. Nguồn và phạm vi

Số đo không có trong nguồn (thời gian, bán kính) là mặc định của BA, Mia / Ben đổi được.

Nguồn: `PLAN-100-103.md` v1.14 (#55c, cỡ M, Dev BE), PD-627, 630, `GAMEPLAY-NEXT-PLAN.md` mục 1.1 #10 («pet tự nhặt vật nhỏ, không lấy vật nhiệm vụ»), `FUN-IDEAS-POST10.md` mục 1, 4, `EST-098-103.md` (#55c: sim sau cờ), `GAMEPLAY-NEXT-TECH.md` (#10). Mã chỉ đọc: `origin/wk/103-int` @ `9480da8b`.

**Đã có:** `sim/pet.ts` (pet theo chủ, cộng vùng sáng, báo bí mật, tia hỗ trợ; mở từ cấp 10); vật bổ trợ K-393 rơi đất khi hạ quái và bé chạm thì nhặt (`world.ts` `maybeDropBuff`, `pickUpBuffs`; cờ `BUFF_DROPS_LIVE = true`). **Chưa có:** pet nhặt bất cứ thứ gì. Vàng và đồ từ quái vào thẳng balo, không nằm trên map.

**Trong phạm vi:** pet nhặt vật bổ trợ K-393, sau cờ. **Ngoài phạm vi:** chìa khoá, thùng vật tư, rương, manh mối và mọi vật nhiệm vụ; pet mới, chỉ số pet mới, nút mới, đổi luật rơi (15 %) hay hiệu lực vật bổ trợ.

## 1. Bé thấy gì

Quái rơi vật bổ trợ gần bé; pet bay hoặc chạy tới, chạm vật, vật có hiệu lực cho **chủ pet** (icon buff và tiếng như tự nhặt), pet quay về chỗ cũ. Bé vẫn tự nhặt được như trước.

## 2. User Story và AC

### US-103P-1 · Nhặt

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103P-1-1 | PLAN §1.1 #10 · Q-1, Q-3 | Cờ `petPickup` bật, bé có pet, đứng yên | Vật bổ trợ nằm cách chủ ≤ 3 ô | Pet tới và nhặt trong ≤ 3 s (drone, cáo), ≤ 5 s (rùa, chậm hơn) | vitest sim |
| AC-103P-1-2 | Q-1 | Vật cách chủ > 3 ô | Pet đang theo chủ | Pet không đi tới | vitest |
| AC-103P-1-3 | K-393 · Q-2 | Pet chạm vật | Nhặt | Vật biến mất; chủ pet nhận đúng hiệu lực như tự chạm (cùng `applyBuff`, làm mới hạn, không chồng); sự kiện `buffTaken` mang ghế của chủ | vitest |
| AC-103P-1-4 | PLAN §1.1 #10 | Trên map có chìa khoá, thùng vật tư, rương, manh mối, đèn, gương | Pet ở cạnh | Pet không nhặt, không mở, không tương tác; tiến độ nhiệm vụ và số chìa không đổi | vitest đủ từng loại |
| AC-103P-1-5 | mặc định | Nhiều vật trong tầm | Pet chọn | Nhặt vật gần pet nhất trước, mỗi lần một; vật đã bị bé nhặt thì bỏ, quay về | vitest |
| AC-103P-1-6 | mã hiện có | Chủ đi xa khi pet đang tới vật (pet cách chủ > 6 ô) | Cập nhật | Pet bỏ vật, bắt kịp chủ như hiện nay; không kẹt trong tường (pet đi bộ không xuyên tường) | vitest |
| AC-103P-1-7 | mã hiện có | Chủ đang ngã | Có vật gần | Pet không nhặt | vitest |
| AC-103P-1-8 | `sim/pet.ts` | Pet đang báo bí mật hoặc bắn tia | Có vật trong tầm | Báo bí mật và tia hỗ trợ giữ nguyên nhịp, sát thương; nhặt không làm mất hai việc đó | vitest |

### US-103P-2 · An toàn, cùng bạn, rớt mạng

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103P-2-1 | PD-627 · FUN-IDEAS §4 | Cờ tắt | Chơi một mình hoặc đội | Giống bản trước từng bit; golden, bitparity 0 khác biệt | golden |
| AC-103P-2-2 | luật sim | Cờ bật, cùng seed và cùng thao tác | Chạy hai lần | Kết quả giống nhau; việc nhặt không rút thêm số ngẫu nhiên, không dùng giờ máy; `check-boundaries` sạch | vitest |
| AC-103P-2-3 | Q-4 | 2–6 bé, vật nằm gần bé B hơn chủ pet A | Pet A thấy vật | Pet A không lấy; bé B chạm vẫn nhặt được | vitest 2 và 6 bé |
| AC-103P-2-4 | mặc định | Hai pet cùng nhắm một vật | Tới nơi | Đúng một pet nhặt, theo thứ tự ghế; vật không nhân đôi | vitest |
| AC-103P-2-5 | mã hiện có (máy chủ phòng tính sim) | Chơi chung | Pet nhặt | Mọi máy thấy pet đi tới, vật biến mất, buff ở đúng bé, lệch ≤ 1 s | e2e 2 máy |
| AC-103P-2-6 | mặc định | Chủ pet mất mạng (bé đứng chờ) hoặc rời hẳn | Có vật gần | Pet đó không nhặt; bé nối lại thì nhặt tiếp; bé rời thì pet đi theo bé như hiện nay | e2e cắt mạng |
| AC-103P-2-7 | EST-POST10 §2.3 | Đội có máy bản cũ | Pet của máy bất kỳ nhặt | Máy cũ không lỗi; `PROTOCOL_VERSION` giữ nguyên | e2e hai bản |
| AC-103P-2-8 | luật giao diện | 667×375 và 932×430 | Pet đi nhặt | Không thêm nút, bảng hay chữ; không cuộn dọc; pet không che nút điều khiển | ảnh 2 khổ |
| AC-103P-2-9 | giảm chuyển động | Bật giảm chuyển động | Pet nhặt | Pet vẫn đi tới vật (là vị trí trong game); không thêm vệt, tia hút hay nảy; chỉ hiện icon buff tĩnh | ảnh |

## 3. Gợi ý cho Dev (không phải luật)

Nhánh mới trong `Pet.update` sau cờ; hero đã nhặt trong lượt cập nhật của hero trước pet, nên bé luôn được trước. Bán kính 3 ô để thành số trong `pets.json`.

## 4. Câu hỏi cho Mia (mặc định đang dùng trong AC)

| ID | Câu hỏi | Mặc định TẠM | Đụng AC |
|---|---|---|---|
| Q-1 | «Vật nhỏ» là gì, tầm bao xa? (nguồn không nói) | Chỉ vật bổ trợ K-393; cách chủ ≤ 3 ô | 1-1, 1-2, 1-4 |
| Q-2 | Vật có hiệu lực tức thời hoặc ngắn (⭐ bất tử, 🔄 hồi chiêu): pet nhặt luôn có phí không? | Nhặt mọi loại, y như bé tự chạm | 1-3 |
| Q-3 | Bật cờ khi phát hành 1.0.3? | Bật; thử trước bằng `?petpick` | 1-1 |
| Q-4 | Chơi chung: pet có được lấy vật gần bạn hơn? | Không | 2-3 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-292. 17 AC.
