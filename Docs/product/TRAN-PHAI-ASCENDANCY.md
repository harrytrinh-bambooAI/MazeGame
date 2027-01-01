# Trấn Phái kiểu Ascendancy: 6 cây cho 6 nghề, mỗi cây một hình, mỗi nhánh một loại vũ khí hoặc hỗ trợ chung, bé có 8 → 12 điểm (TRAN-PHAI-ASCENDANCY)
Phiên bản: v1.09 · 2027-01-01 · (PO) Mia (PO-1) · K-251231-942 (PD-835, 837) · trước đó K-251231-920 (PD-823) · trước đó thẻ K-251230-461 (Harry góp ý H-49 lần 2, 30/12), K-251230-459, K-251230-451, K-251230-448 · nhánh docs/us-093 · **chờ Harry duyệt (H-49)**
Nguồn: lời Harry 30/12 (giọng nói, nguyên văn): "Lưu ý không phải tree nào cũng giống tree nào. Mỗi hệ nhân vật sẽ khác nhau, tổng cộng có 6 hệ nhân vật. Cho tree trong có thể đi ra mỗi dòng thì hỗ trợ một loại vũ khí khác nhau, hoặc hỗ trợ chung để sao hỗ trợ tổng hợp đầy đủ." và đính chính của Harry (Jarvis chuyển 30/12): "Không phải mỗi hệ mà mỗi nhân vật một cây." (DECISIONS H49-FEEDBACK-3); bản v1.06 cùng tệp (`origin/docs/us-093` ee6151ab, đọc 30/12); PO-DECISIONS v1.54; REVIEW-TP-POE 44618394; **6 nghề, vũ khí, hệ, Lối: `GAMEPLAY-NEXT-PLAN.md` mục 0.4, 0B.1, 3.1 (`origin/release/0.9.3`, đọc 30/12) + DECISIONS PLAN-V003 / PLAN-V004 (28/12)**; 3 nghề có sẵn: `weaponTypes.json`, `engines.json`, `classKit.json` (`origin/release/0.9.3`).
Loại: yêu cầu sản phẩm (PO), **thay v1.06**: từ 1 khung chung 3 nghề → **6 cây riêng cho 6 nghề, hình khác nhau**; giữ luật chung (Tâm miễn phí, 22–24 điểm mở hết, bé 8 → 12, tên ≤ 2 từ, 0 trùng). Chỉ tài liệu, game không đổi. Xếp bản: 0.9.3 (3 nghề có sẵn); Sát Thủ 0.9.4, Dược Sĩ 0.9.5, Người Gọi Thú 0.9.6 (theo PLAN-1.0-GO).

## 1. Tóm tắt (đọc 30 giây)
- **Lời Harry hiểu thế này (giả định, mục 11):** mỗi nghề có **một cây riêng**, **6 nghề = 6 cây** (Hộ vệ, Pháp sư, Xạ thủ có sẵn; Sát Thủ, Người Gọi Thú, Dược Sĩ theo PLAN v0.03 / v0.04); **không giống nhau**: khác số nhánh, độ dài, chỗ rẽ, kiểu giá; **mỗi nhánh hỗ trợ một loại vũ khí của nghề đó, hoặc hỗ trợ chung** để cả cây hỗ trợ đầy đủ. (Bản nháp trước hiểu "6 hệ = 2 cây mỗi nghề": **bỏ**.)
- **Luật giữ từ v1.06:** Tâm miễn phí; mở hết cây **22–24 điểm** (rẽ tính 1 nút); bé có **8 → 12 điểm** (mốc cấp 10 / 20 / 30 / 40 = +2 / +3 / +3 / +4); hiệu lực chỉ dùng tham số / hành vi có sẵn; tên ≤ 2 từ, 0 trùng; tẩy ở Làng.
- **Bảng 6 cây** ở mục 3 (mỗi cây một dòng). Số nhánh 6 / 7 / 7 / 8 / 8 / 9; nút 13–16; tổng mở hết 22–24; chuỗi giá của từng cây khác nhau (script mục 12: 6 hình, 0 cặp trùng).
- **Mỗi nhánh VŨ KHÍ gắn đúng một loại vũ khí của nghề** (mỗi loại ≥ 1 nhánh); **mỗi cây ≥ 1 nhánh HỖ TRỢ chung**. Xạ thủ có 4 nhánh riêng cho Cung / Nỏ / Pháo / Súng (v1.06 gộp đôi).
- **3 nghề chưa có trong game** (Sát Thủ, Người Gọi Thú, Dược Sĩ): chốt **cấu trúc, giá, hướng hiệu ứng**; **số ghi [tạm]**, vũ khí và Lối theo PLAN, đợi Ben / Dom. 3 nghề có sẵn: số + hành vi có sẵn, viết đủ.
- Mỗi nghề **3 build mẫu, mỗi build ghi ở 8 điểm và mở rộng ở 12** (mục 8); lệch Chiến lực ≤ 12 % (ước).

## 2. Cấu trúc cây Ascendancy của PoE: giữ nguyên nghiên cứu v1.06 (PoE có **nhiều Ascendancy khác nhau**, mỗi nghề một hình; ta làm tương tự: mỗi nghề một cây)
Wiki chính (poewiki.net, poe2wiki.net) chặn trình đọc tự động (trang "Access Denied"), nên dùng tổng hợp tìm kiếm từ các nguồn bên dưới; số nào chỉ có 1 nguồn thì ghi rõ.
| Điểm cấu trúc | PoE1 | PoE2 | Nguồn |
|---|---|---|---|
| Tổng điểm | **8** (tối đa) | **8**, chia 4 cặp | [poewiki Ascendancy](https://www.poewiki.net/wiki/Ascendancy_class) · [maxroll PoE2](https://maxroll.gg/poe2/getting-started/trials-of-ascendancy) |
| Cách kiếm | Hoàn thành thử thách "Labyrinth": Thường +2, Khó +2 (tổng 4), Tối thượng +2 (tổng 6), rồi Labyrinth cuối trò +2 = 8 | Mỗi thử thách +2, 4 thử thách = 8; thử thách 1 mở nhánh nghề; thử thách sau khó hơn (cấp khoá, số tầng) | [poewiki](https://www.poewiki.net/wiki/Ascendancy_class) · [maxroll](https://maxroll.gg/poe2/getting-started/trials-of-ascendancy) · [mobalytics](https://mobalytics.gg/poe-2/guides/how-to-ascend) |
| Số nút một cây | **12–16** nút / nhánh nghề (nhỏ + lớn) | Mỗi nghề phụ **6–8 nút lớn** (Hiệp sĩ 7, Pathfinder 8) | [poewiki](https://www.poewiki.net/wiki/Ascendancy_skill_tree) · [rankedboost](https://rankedboost.com/path-of-exile-2/tier-list/knight/) |
| Nút lớn ↔ nhỏ | Mỗi nút lớn **nằm sau 1 nút nhỏ** ⇒ lấy 1 nút lớn tốn **2 điểm**; có nút lớn nằm sau nút lớn khác = 4 điểm (chỉ được 1 nút kiểu này tới khi đủ 8) | Mỗi nút lớn 2 điểm; nút xa nhất cách gốc 4 điểm | [poewiki](https://www.poewiki.net/wiki/Ascendancy_skill_tree) · [rankedboost](https://rankedboost.com/path-of-exile-2/tier-list/pathfinder/) |
| Hình dạng | Cụm nhỏ tách khỏi cây thường, **nhánh tỏa ra từ điểm gốc** | **Nhiều nhánh (ví dụ 6) tỏa từ trung tâm** | [gamertagmythras Knight](https://gamertagmythras.com/blog/path-of-exile-2/path-of-exile-2-knight-ascendancy) (tin cậy 70 %; "vòng tròn" chưa có nguồn chữ, theo hình ảnh quen thuộc) |
| Lấy được bao nhiêu nút lớn | 8 điểm ⇒ **khoảng 4 nút lớn** (hoặc 3 nếu có đường 4 điểm) | **4 nút lớn** | suy từ các dòng trên |
| Ngoại lệ | Một nghề đặc biệt có cấu trúc khác (nút lớn cần 2 nút nhỏ đứng trước, tối đa 3 nút lớn khi đủ 8 điểm) | — | [poewiki](https://www.poewiki.net/wiki/Ascendancy_class) |
**Bài học cấu trúc (không chép nội dung):** (1) ngân sách nhỏ cố định (8) so với cây to hơn nhiều ⇒ luôn phải bỏ lại; (2) nút nhỏ là "phí vào cửa" của nút lớn; (3) nhánh tỏa từ một gốc, mỗi nhánh một hướng chơi; (4) điểm đến từng đợt thử thách, mỗi đợt 2.

## 3. Bảng 6 cây (mỗi cây một dòng)
Ký hiệu chuỗi cấu trúc: mỗi nhánh `loại:giá nút 1>giá nút 2…`; `F2|2` = rẽ (chọn 1, mỗi nút giá 2), `1>F2|2` = rẽ ở **cuối** chuỗi sau nút giá 1. Loại: **L** DÒNG (Lối chơi) · **F** HỆ CHIÊU (rẽ từ Tâm) · **V** VŨ KHÍ · **H** HỖ TRỢ chung. Tổng mở hết tính rẽ là 1 nút; trong ngoặc là tổng mọi nút.
| Nghề | Hệ | Nhánh | Nút | Cấu trúc (giá từng nhánh) | Rẽ | Tổng mở hết | Vũ khí (mỗi loại ≥ 1 nhánh) |
|---|---|---|---|---|---|---|---|
| **Hộ vệ (Sữa)** (có sẵn) | Kim / Thổ | 8 (2 DÒNG, 2 rẽ, 2 VŨ KHÍ, 2 HỖ TRỢ) | 16 | `L:1>3 L:1>1 F:F2|2 F:F2|2 V:2>2 V:1>3 H:2>2 H:1>1` | rẽ: 2 nút (từ Tâm); 2 nút (từ Tâm) | **24** (28) | Kiếm, Búa |
| **Pháp sư** (có sẵn) | Lửa / Băng-Nước / Sét | 7 (2 DÒNG, 1 rẽ, 2 VŨ KHÍ, 2 HỖ TRỢ) | 16 | `L:1>1>2 L:2 F:F2|2|2 V:2>1 V:1>3 H:1>1>1 H:2>2` | rẽ: 3 nút (từ Tâm) | **22** (26) | Gậy phép, Quyền trượng |
| **Xạ thủ** (có sẵn) | Thực vật / Gió | 9 (2 DÒNG, 2 rẽ, 4 VŨ KHÍ, 1 HỖ TRỢ) | 14 | `L:1>3 L:1>1 F:F2|2 F:F2|2 V:2 V:2 V:2 V:2 H:2>2` | rẽ: 2 nút (từ Tâm); 2 nút (từ Tâm) | **22** (26) | Cung, Nỏ, Pháo tia sáng, Súng ánh sáng |
| **Sát Thủ** (chưa có, [tạm]) | Ám / Gió | 8 (2 DÒNG, 2 rẽ, 3 VŨ KHÍ, 2 HỖ TRỢ) | 16 | `L:1>F2|2 L:1>1 F:F2|2 V:2>2 V:1>1>2 V:3 H:2 H:1>2` | rẽ: 2 nút (cuối Lối Bóng); 2 nút (từ Tâm) | **23** (27) | Song Đoản Đao [tạm], Phi Tiêu Bóng [tạm], Móng Vuốt Bóng [tạm] |
| **Người Gọi Thú** (chưa có, [tạm]) | Sinh Vật / Thực vật | 7 (2 DÒNG, 2 rẽ, 3 VŨ KHÍ, 1 HỖ TRỢ) | 16 | `L:1>1>2 L:2 F:F2|2 V:2>2 V:1>2 V:1>F2|2 H:1>2>2` | rẽ: 2 nút (từ Tâm); 2 nút (cuối Vũ khí Roi) | **23** (27) | Còi Thú [tạm], Trượng Bạn Thú [tạm], Roi Dây Leo [tạm] |
| **Dược Sĩ** (chưa có, [tạm]) | Độc dược / Y dược | 6 (2 DÒNG, 1 rẽ, 3 VŨ KHÍ, 1 HỖ TRỢ) | 13 | `L:1>1>F2|2 L:2 V:1>3 V:2>2 V:3 H:2>2>2` | rẽ: 2 nút (cuối Lối Độc Lan) | **23** (25) | Bình Ném [tạm], Vạc Thuốc [tạm], Ống Phun Bong Bóng [tạm] |

**Vì sao 6 cây = 6 nghề (không phải 2 cây mỗi nghề):** Harry đính chính "mỗi nhân vật một cây". Mỗi bé đã có (bé, nghề) làm khoá điểm (PD-560), nên **một nghề = một cây** không thêm lựa chọn nào mới cho bé; khác biệt giữa các nghề đến từ **hình cây và vũ khí**, không từ chọn cây.

**Vì sao hình khác nhau (PO chọn, mỗi điểm đều có lý do từ nghề):**
| Cây | Điều làm hình riêng | Lý do theo nghề |
|---|---|---|
| Hộ vệ (8 nhánh) | Giữ đúng v1.06: 3 kiểu giá (lệch 1–3, đều 1–1, 2–2) + **2 hướng rẽ** Kim / Thổ | 2 hệ Kim và Thổ, 2 vũ khí (Kiếm, Búa) |
| Pháp sư (7 nhánh) | **Lối Sét chuỗi 3 nút** (1 > 1 > 2), Lối Phép **1 nút giá 2**, **rẽ 3 nút** (Băng / Lửa / Lửa), Gậy **2 > 1** (nút đầu đắt) | Pháp sư nhiều hệ nhất (Lửa, Băng-Nước, Sét): rẽ rộng; Gậy bắn xa ra tay sớm |
| Xạ thủ (9 nhánh) | **4 nhánh vũ khí 1 nút giá 2** (Cung, Nỏ, Pháo, Súng) + 2 rẽ; chỉ 1 nhánh HỖ TRỢ | 4 loại vũ khí riêng; cây "ngang", chọn súng nào là chọn nhánh nào |
| Sát Thủ (8 nhánh) | **Rẽ ở cuối Lối Bóng** (1 > F2\|2); Phi Tiêu **chuỗi 3 nút**; Móng Vuốt **1 nút giá 3**; 2 nhánh HỖ TRỢ ngắn | Lối NHÂN BẢN "bóng đẻ bóng" rẽ sau khi có bóng; 3 vũ khí rất khác nhau |
| Người Gọi Thú (7 nhánh) | **Lối Sói chuỗi 3 nút**, Lối Chim 1 nút; **Roi rẽ ở cuối**; HỖ TRỢ **chuỗi 3 nút 1 > 2 > 2** | Bầy thú tích dần; roi dây leo rẽ sang trói / hoa |
| Dược Sĩ (6 nhánh, ít nhất) | **Rẽ Độc / Y dược nằm cuối Lối Độc Lan** (1 > 1 > F2\|2); HỖ TRỢ **chuỗi 3 nút giá 2**; Ống Phun **1 nút giá 3** | Nghề buff: hai hệ Độc dược và Y dược chọn sau khi đã có Lối; cây hẹp nhưng HỖ TRỢ dài |

## 4. Luật chung
| # | Luật |
|---|---|
| L1 | Mỗi nghề đúng **1 cây**; cây = Tâm (miễn phí) + các **nhánh**. Nhánh có 4 loại: **DÒNG** (Lối chơi của nghề, 1–3 nút chuỗi), **HỆ CHIÊU** (rẽ 2 hoặc 3 nút khoá nhau, từ Tâm hoặc ở cuối một chuỗi), **VŨ KHÍ** (đúng **một** loại vũ khí của nghề), **HỖ TRỢ** (tham số chung, không cần vũ khí). Số nhánh, độ dài (1–3 nút), vị trí rẽ, kiểu giá **tuỳ cây**; không chép khuôn theo vị trí. |
| L2 | **Giá:** nút giá 1, 2 hoặc 3; chuỗi giá **tuỳ nhánh** (ví dụ 1>3 lệch, 1>1 đều, 2>2, 2>1, 1>1>2, 1>2>2, 2>2>2, một nút giá 2 hoặc 3, rẽ 2). **Mỗi cây mở hết 22–24 điểm** (rẽ tính 1 nút), cụ thể mục 3. |
| L3 | **Điểm kiếm** (giữ v1.06): 4 boss tinh anh cấp 10 / 20 / 30 / 40 cho **+2 / +3 / +3 / +4**; tích luỹ **2 / 5 / 8 / 12**; `spent ≤ earned ≤ 12` (PD-601). |
| L4 | **Cổng cấp** (kèm Thử Luyện `TL-<nghề>-<cấp>`): nút vị trí 1 của chuỗi cấp **10**, vị trí 2 cấp **20**, vị trí ≥ 3 cấp **30**; **nút giá 3 luôn cấp 30**; rẽ từ Tâm: rẽ thứ nhất cấp **20**, rẽ thứ hai (nếu có) cấp **30**; rẽ ở cuối chuỗi: cấp ≥ 20 theo vị trí. Không kẹt điểm: giá nút mở được theo cấp ≥ điểm đã kiếm (script mục 12). |
| L5 | **Tầng Lối (tổng quát hoá L5 v1.06):** chưa mua = T0; có **≥ 1 nút** của Lối = trần **T2**; có **≥ 2 nút** của Lối **hoặc** 1 nút giá ≥ 2 = trần **T3**; tầng thật = min(trần theo nút, tầng theo cổng cấp + Thử Luyện). **T4** khoá tới 0.9.7 (PD-516). Lối đang chọn vẫn miễn phí (T0). |
| L6 | **Khoá nhau:** mỗi rẽ (2 hoặc 3 nút) chọn 1; tẩy là gỡ khoá. Hộ vệ 2 rẽ, Pháp sư 1 (3 nút), Xạ thủ 2, Sát Thủ 2 (1 từ Tâm, 1 cuối Lối), Người Gọi Thú 2 (1 từ Tâm, 1 cuối Roi), Dược Sĩ 1 (cuối Lối Độc Lan). |
| L7 | **Hai Lối:** mỗi nghề 2 DÒNG; cả hai mua được nút; **chỉ Lối đang chọn chạy cỗ máy** (PD-597). |
| L8 | **Hiệu ứng chỉ dùng tham số / hành vi có sẵn, có trần** (DÒNG = `LaneParams`; VŨ KHÍ chỉ khi cầm **đúng loại** vũ khí của nhánh; `rangedDamage` + `rangedDamageCap` PD-596). **Số theo giá** như v1.06: giá 1 = 1 mức; giá 2 = ×1,5; giá 3 = ×2. **Chiến lực ước = hệ số × giá** (DÒNG 3,4 · VŨ KHÍ 3,3 · HỆ CHIÊU 3,1 · HỖ TRỢ 3,0) để **điểm nào cũng giá trị gần như nhau** và lệch build ≤ 12 %; QC đo thật, lệch > 12 % thì chỉnh số, không đổi cấu trúc. |
| L9 | Tẩy và đổi điểm chỉ ở Làng, miễn phí, `earned` không đổi. Điểm và cây theo (bé, nghề) (PD-560); đổi nghề (0.9.3) thì mở cây của nghề mới. |
| L10 | Tên ≤ 2 từ, 100 % tiếng Việt; **91 tên** duy nhất, quét 0 trùng (mục 12). 3 nghề có sẵn **giữ tên v1.05 / v1.06** (Hộ vệ không đổi), trừ: Pháp sư bỏ Nối Mạnh, Vùng Lạnh, thêm Sét Tầm, Hồi Phép; Xạ thủ bỏ Tên Dài, Đạn Mạnh, Sức Bền, Hồi Lực, thêm Nỏ Xa, Pháo Nặng. |
| L11 | **Nghề chưa có:** cấu trúc, giá, tên, icon chốt; **số hiệu lực, vũ khí, Lối [tạm]** (theo PLAN mục 0B.1 / 0.4); chỉ bật khi nghề lên game (cờ `cls2`, 0.9.4–0.9.6); đến lúc đó Ben đối chiếu tham số thật, Dev chỉnh số; cấu trúc không đổi. |

## 5. Điểm có được và tiêu (giữ v1.06)
| Mốc | Điều kiện | Điểm | Tích luỹ |
|---|---|---|---|
| 10 | boss tinh anh mốc 10 | **+2** | 2 |
| 20 | boss tinh anh mốc 20 | **+3** | 5 |
| 30 | boss tinh anh mốc 30 | **+3** | **8** |
| 40 | boss tinh anh mốc 40 | **+4** | **12** |
Save đã tiêu nhiều hơn điểm kiếm: `earned = max(earned, spent)` (giữ). Mọi cây đều mở được ≥ 12 điểm (nhỏ nhất 22).

## 6. Sơ đồ mỗi cây (cho Dom vẽ): mermaid theo nhánh
Mỗi cây một sơ đồ, **không dùng chung vòng 8 nan** (TRAN-PHAI-RING v1.00 chỉ vừa Hộ vệ). · nhỏ (đầu chuỗi) · ● lớn · (số) giá · `chọn 1` = khoá nhau.
### Hộ vệ (Sữa) · Kim / Thổ · Kiếm, Búa
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Nổ Sớm (1)"]
  loi1_1 --> loi1_2["● Nổ Rộng (3)"]
  TAM --> loi2_1["· Nảy Thêm (1)"]
  loi2_1 --> loi2_2["● Nảy Xa (1)"]
  TAM --> he1_f0["● Lao Cứu (2)"]
  TAM --> he1_f1["● Neo Bạn (2)"]
  he1_f0 -. chọn 1 .- he1_f1
  TAM --> he2_f0["● Núi Trấn (2)"]
  TAM --> he2_f1["● Đất Trói (2)"]
  he2_f0 -. chọn 1 .- he2_f1
  TAM --> vk1_1["· Kiếm Sắc (2)"]
  vk1_1 --> vk1_2["● Kiếm Nhanh (2)"]
  TAM --> vk2_1["· Búa Nặng (1)"]
  vk2_1 --> vk2_2["● Búa Dội (3)"]
  TAM --> ht1_1["· Da Dày (2)"]
  ht1_1 --> ht1_2["● Giáp Sắt (2)"]
  TAM --> ht2_1["· Chân Nhẹ (1)"]
  ht2_1 --> ht2_2["● Hồi Sức (1)"]
```

### Pháp sư · Lửa / Băng-Nước / Sét · Gậy phép, Quyền trượng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Nhảy Thêm (1)"]
  loi1_1 --> loi1_2["● Sét Tầm (1)"]
  loi1_2 --> loi1_3["● Sét Xa (2)"]
  TAM --> loi2_1["● Kích Hạ (2)"]
  TAM --> he1_f0["● Băng Chắn (2)"]
  TAM --> he1_f1["● Mưa Phép (2)"]
  TAM --> he1_f2["● Cầu Nảy (2)"]
  he1_f0 -. chọn 1 .- he1_f2
  TAM --> vk1_1["· Gậy Mạnh (2)"]
  vk1_1 --> vk1_2["● Gậy Tinh (1)"]
  TAM --> vk2_1["· Trượng Nặng (1)"]
  vk2_1 --> vk2_2["● Trượng Rộng (3)"]
  TAM --> ht1_1["· Nguồn Phép (1)"]
  ht1_1 --> ht1_2["● Phép Nhanh (1)"]
  ht1_2 --> ht1_3["● Hồi Phép (1)"]
  TAM --> ht2_1["· Áo Phép (2)"]
  ht2_1 --> ht2_2["● Gót Gió (2)"]
```

### Xạ thủ · Thực vật / Gió · Cung, Nỏ, Pháo tia sáng, Súng ánh sáng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Dấu Rộng (1)"]
  loi1_1 --> loi1_2["● Dấu Mạnh (3)"]
  TAM --> loi2_1["· Hạ Xa (1)"]
  loi2_1 --> loi2_2["● Hạ Mạnh (1)"]
  TAM --> he1_f0["● Bẫy Dây (2)"]
  TAM --> he1_f1["● Gai Rào (2)"]
  he1_f0 -. chọn 1 .- he1_f1
  TAM --> he2_f0["● Phát Xuyên (2)"]
  TAM --> he2_f1["● Tên Nảy (2)"]
  he2_f0 -. chọn 1 .- he2_f1
  TAM --> vk1_1["● Cung Căng (2)"]
  TAM --> vk2_1["● Nỏ Xa (2)"]
  TAM --> vk3_1["● Pháo Nặng (2)"]
  TAM --> vk4_1["● Đạn Sáng (2)"]
  TAM --> ht1_1["· Chân Nhanh (2)"]
  ht1_1 --> ht1_2["● Áo Nhẹ (2)"]
```

### Sát Thủ · Ám / Gió · Song Đoản Đao [tạm], Phi Tiêu Bóng [tạm], Móng Vuốt Bóng [tạm]
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Bóng Phụ (1)"]
  loi1_1 --> loi1_f0["● Bóng Nổ (2)"]
  loi1_1 --> loi1_f1["● Bóng Lâu (2)"]
  loi1_f0 -. chọn 1 .- loi1_f1
  TAM --> loi2_1["· Nhát Nhanh (1)"]
  loi2_1 --> loi2_2["● Nhát Sâu (1)"]
  TAM --> he1_f0["● Hóa Bóng (2)"]
  TAM --> he1_f1["● Lướt Gió (2)"]
  he1_f0 -. chọn 1 .- he1_f1
  TAM --> vk1_1["· Đao Sắc (2)"]
  vk1_1 --> vk1_2["● Đao Nhanh (2)"]
  TAM --> vk2_1["· Tiêu Nhanh (1)"]
  vk2_1 --> vk2_2["● Tiêu Xa (1)"]
  vk2_2 --> vk2_3["● Tiêu Nảy (2)"]
  TAM --> vk3_1["● Móng Xé (3)"]
  TAM --> ht1_1["● Áo Chàm (2)"]
  TAM --> ht2_1["· Bước Nhẹ (1)"]
  ht2_1 --> ht2_2["● Hồi Bóng (2)"]
```

### Người Gọi Thú · Sinh Vật / Thực vật · Còi Thú [tạm], Trượng Bạn Thú [tạm], Roi Dây Leo [tạm]
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Sói Con (1)"]
  loi1_1 --> loi1_2["● Sói Nhanh (1)"]
  loi1_2 --> loi1_3["● Sói Đàn (2)"]
  TAM --> loi2_1["● Chim Sáng (2)"]
  TAM --> he1_f0["● Gấu Chắn (2)"]
  TAM --> he1_f1["● Dây Siết (2)"]
  he1_f0 -. chọn 1 .- he1_f1
  TAM --> vk1_1["· Còi Vang (2)"]
  vk1_1 --> vk1_2["● Còi Gấp (2)"]
  TAM --> vk2_1["· Chỉ Thú (1)"]
  vk2_1 --> vk2_2["● Chỉ Rộng (2)"]
  TAM --> vk3_1["· Roi Dài (1)"]
  vk3_1 --> vk3_f0["● Roi Trói (2)"]
  vk3_1 --> vk3_f1["● Roi Hoa (2)"]
  vk3_f0 -. chọn 1 .- vk3_f1
  TAM --> ht1_1["· Lông Dày (1)"]
  ht1_1 --> ht1_2["● Bước Thú (2)"]
  ht1_2 --> ht1_3["● Hồi Thú (2)"]
```

### Dược Sĩ · Độc dược / Y dược · Bình Ném [tạm], Vạc Thuốc [tạm], Ống Phun Bong Bóng [tạm]
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> loi1_1["· Độc Gần (1)"]
  loi1_1 --> loi1_2["● Độc Nảy (1)"]
  loi1_2 --> loi1_f0["● Vạc Độc (2)"]
  loi1_2 --> loi1_f1["● Phước Hồng (2)"]
  loi1_f0 -. chọn 1 .- loi1_f1
  TAM --> loi2_1["● Độc Chồng (2)"]
  TAM --> vk1_1["· Bình Nhanh (1)"]
  vk1_1 --> vk1_2["● Bình Nổ (3)"]
  TAM --> vk2_1["· Vạc Rộng (2)"]
  vk2_1 --> vk2_2["● Vạc Lâu (2)"]
  TAM --> vk3_1["● Ống Dài (3)"]
  TAM --> ht1_1["· Áo Trắng (2)"]
  ht1_1 --> ht1_2["● Bước Thuốc (2)"]
  ht1_2 --> ht1_3["● Hồi Thuốc (2)"]
```

## 7. Bảng nút từng cây (91 nút)
Ghi chú: nút đầu chuỗi `requires` Tâm; nút kế `requires` nút trước; rẽ từ Tâm `requires` Tâm; rẽ cuối chuỗi `requires` nút cuối chuỗi; mọi rẽ có `excludes`. Hiệu lực số là [tạm] (QC / Ben đo); **nghề chưa có ghi [tạm] từng dòng**. Icon: icon đầu = hệ / loại, icon sau = hành vi.
### Hộ vệ (Sữa) · 16 nút · tổng mở hết 24
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Khiên (DÒNG) | · nhỏ · **1** | **Nổ Sớm** | 🛡⏱ | Lối Khiên: `threshold` −1 (sàn 1); tầng Lối tới T2 | cấp 10 + TL-guardian-10 | Tâm |  |
| `loi1.2` | Lối Khiên (DÒNG) | ● lớn · **3** | **Nổ Rộng** | 🛡💥 | Lối Khiên: `radius` +1,0; tầng Lối tới T3 | cấp 30 + TL-guardian-30 | `loi1.1` |  |
| `loi2.1` | Lối Giáo (DÒNG) | · nhỏ · **1** | **Nảy Thêm** | ⚔️➕ | Lối Giáo: `jumps` +1; tầng tới T2 | cấp 10 + TL-guardian-10 | Tâm |  |
| `loi2.2` | Lối Giáo (DÒNG) | ● lớn · **1** | **Nảy Xa** | ⚔️↗ | Lối Giáo: `range` +0,5; tầng tới T3 | cấp 20 + TL-guardian-20 | `loi2.1` |  |
| `he1.f0` | Hệ Kim (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Lao Cứu** | 🏃🛡 | chiêu phụ `dash` thuần (hệ Kim): lao tới | cấp 20 + TL-guardian-20 | Tâm | `he1.f1` |
| `he1.f1` | Hệ Kim (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Neo Bạn** | ⚓🛡 | chiêu phụ `anchor_shield` (hệ Kim): khiên neo che bạn gần nhất | cấp 20 + TL-guardian-20 | Tâm | `he1.f0` |
| `he2.f0` | Hệ Thổ (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Núi Trấn** | ⛰️🏔️ | chiêu phụ `slow_zone` thuần (hệ Thổ): vùng 4 ô 6 s, quái chậm | cấp 30 + TL-guardian-30 | Tâm | `he2.f1` |
| `he2.f1` | Hệ Thổ (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Đất Trói** | ⛰️🔗 | chiêu phụ `root_zone` (hệ Thổ): trói quái 2 s | cấp 30 + TL-guardian-30 | Tâm | `he2.f0` |
| `vk1.1` | Vũ khí Kiếm (VŨ KHÍ, Kiếm) | · nhỏ · **2** | **Kiếm Sắc** | ⚔️✨ | khi cầm Kiếm: đòn thường `basicMul` +9 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk1.2` | Vũ khí Kiếm (VŨ KHÍ, Kiếm) | ● lớn · **2** | **Kiếm Nhanh** | ⚔️⏱ | khi cầm Kiếm: `cdr` +6 % | cấp 20 + TL-guardian-20 | `vk1.1` |  |
| `vk2.1` | Vũ khí Búa (VŨ KHÍ, Búa) | · nhỏ · **1** | **Búa Nặng** | 🔨➕ | khi cầm Búa: đòn thường `basicMul` +8 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk2.2` | Vũ khí Búa (VŨ KHÍ, Búa) | ● lớn · **3** | **Búa Dội** | 🔨💥 | khi cầm Búa: chiêu theo vũ khí `radius` +1,0 | cấp 30 + TL-guardian-30 | `vk2.1` |  |
| `ht1.1` | Hỗ trợ bền (HỖ TRỢ, chung) | · nhỏ · **2** | **Da Dày** | 🧥➕ | `hp` +9 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht1.2` | Hỗ trợ bền (HỖ TRỢ, chung) | ● lớn · **2** | **Giáp Sắt** | 🛡🔩 | `def` +15 % | cấp 20 + TL-guardian-20 | `ht1.1` |  |
| `ht2.1` | Hỗ trợ chạy (HỖ TRỢ, chung) | · nhỏ · **1** | **Chân Nhẹ** | 👟 | `baseSpeed` +4 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht2.2` | Hỗ trợ chạy (HỖ TRỢ, chung) | ● lớn · **1** | **Hồi Sức** | 🌿⏱ | `hpRegenPct` +0,005 | cấp 20 + TL-guardian-20 | `ht2.1` |  |

### Pháp sư · 16 nút · tổng mở hết 22
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Sét (DÒNG) | · nhỏ · **1** | **Nhảy Thêm** | ⚡➕ | Lối Sét: `jumps` +1; tầng tới T2 | cấp 10 + TL-mage-10 | Tâm |  |
| `loi1.2` | Lối Sét (DÒNG) | ● lớn · **1** | **Sét Tầm** | ⚡📏 | Lối Sét: `range` +0,5; tầng tới T3 | cấp 20 + TL-mage-20 | `loi1.1` |  |
| `loi1.3` | Lối Sét (DÒNG) | ● lớn · **2** | **Sét Xa** | ⚡🌩 | Lối Sét: `range` +1,0 thêm | cấp 30 + TL-mage-30 | `loi1.2` |  |
| `loi2.1` | Lối Phép (DÒNG) | ● lớn · **2** | **Kích Hạ** | ⛓💀 | Lối Phép: `onKill` +1 (hạ quái cũng kích; PD-578); tầng tới T3 | cấp 10 + TL-mage-10 | Tâm |  |
| `he1.f0` | Hệ (rẽ 3) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Băng Chắn** | 🧊🧱 | chiêu phụ `ice_wall` (hệ Băng-Nước): tường chặn / làm chậm 4 s | cấp 20 + TL-mage-20 | Tâm | `he1.f1`, `he1.f2` |
| `he1.f1` | Hệ (rẽ 3) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Mưa Phép** | 🔥🌧 | chiêu phụ `rain` (hệ Lửa): mưa lửa vùng 6 s | cấp 20 + TL-mage-20 | Tâm | `he1.f0`, `he1.f2` |
| `he1.f2` | Hệ (rẽ 3) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Cầu Nảy** | 🔥⤴ | chiêu phụ `bounce_shot` (hệ Lửa): cầu lửa nảy qua quái | cấp 20 + TL-mage-20 | Tâm | `he1.f0`, `he1.f1` |
| `vk1.1` | Vũ khí Gậy (VŨ KHÍ, Gậy phép) | · nhỏ · **2** | **Gậy Mạnh** | 🪄➕ | khi cầm Gậy: `rangedDamage` +9 % (PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk1.2` | Vũ khí Gậy (VŨ KHÍ, Gậy phép) | ● lớn · **1** | **Gậy Tinh** | 🪄✨ | khi cầm Gậy: `manaRegen` +0,5 | cấp 20 + TL-mage-20 | `vk1.1` |  |
| `vk2.1` | Vũ khí Trượng (VŨ KHÍ, Quyền trượng) | · nhỏ · **1** | **Trượng Nặng** | 🔱➕ | khi cầm Quyền trượng: `rangedDamage` +8 % (PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk2.2` | Vũ khí Trượng (VŨ KHÍ, Quyền trượng) | ● lớn · **3** | **Trượng Rộng** | 🔱💥 | khi cầm Quyền trượng: chiêu theo vũ khí `radius` +1,0 | cấp 30 + TL-mage-30 | `vk2.1` |  |
| `ht1.1` | Hỗ trợ phép (HỖ TRỢ, chung) | · nhỏ · **1** | **Nguồn Phép** | 🔷➕ | `manaRegen` +0,5 | cấp 10 + TL-mage-10 | Tâm |  |
| `ht1.2` | Hỗ trợ phép (HỖ TRỢ, chung) | ● lớn · **1** | **Phép Nhanh** | 🔷⏱ | `cdr` +3 % | cấp 20 + TL-mage-20 | `ht1.1` |  |
| `ht1.3` | Hỗ trợ phép (HỖ TRỢ, chung) | ● lớn · **1** | **Hồi Phép** | 🌿 | `hpRegenPct` +0,005 | cấp 30 + TL-mage-30 | `ht1.2` |  |
| `ht2.1` | Hỗ trợ thân (HỖ TRỢ, chung) | · nhỏ · **2** | **Áo Phép** | 👘 | `hp` +9 % | cấp 10 + TL-mage-10 | Tâm |  |
| `ht2.2` | Hỗ trợ thân (HỖ TRỢ, chung) | ● lớn · **2** | **Gót Gió** | 👟💨 | `baseSpeed` +6 % | cấp 20 + TL-mage-20 | `ht2.1` |  |

### Xạ thủ · 14 nút · tổng mở hết 22
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Dấu (DÒNG) | · nhỏ · **1** | **Dấu Rộng** | 🌿🎯 | Lối Dấu: `radius` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `loi1.2` | Lối Dấu (DÒNG) | ● lớn · **3** | **Dấu Mạnh** | 🌿💥 | Lối Dấu: `burstMul` +~20 %; tầng tới T3 | cấp 30 + TL-ranger-30 | `loi1.1` |  |
| `loi2.1` | Lối Hạ (DÒNG) | · nhỏ · **1** | **Hạ Xa** | 🌿🔗 | Lối Hạ: `range` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `loi2.2` | Lối Hạ (DÒNG) | ● lớn · **1** | **Hạ Mạnh** | 🌿➕ | Lối Hạ: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-ranger-20 | `loi2.1` |  |
| `he1.f0` | Hệ Thực vật (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Bẫy Dây** | 🌿🪢 | chiêu phụ `root_zone` (hệ Thực vật): trói quái 3 s | cấp 20 + TL-ranger-20 | Tâm | `he1.f1` |
| `he1.f1` | Hệ Thực vật (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Gai Rào** | 🌿🌵 | chiêu phụ `slow_zone` (hệ Thực vật): bãi gai làm chậm 5 s | cấp 20 + TL-ranger-20 | Tâm | `he1.f0` |
| `he2.f0` | Hệ Gió (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Phát Xuyên** | 🌪🏹 | chiêu phụ `power_shot` xuyên hàng quái (hệ Gió) | cấp 30 + TL-ranger-30 | Tâm | `he2.f1` |
| `he2.f1` | Hệ Gió (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Tên Nảy** | 🌪⤴ | chiêu phụ `bounce_shot` (hệ Gió): tên nảy qua quái | cấp 30 + TL-ranger-30 | Tâm | `he2.f0` |
| `vk1.1` | Vũ khí Cung (VŨ KHÍ, Cung) | ● lớn · **2** | **Cung Căng** | 🏹✨ | khi cầm Cung: `crit.rate` +4,5 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk2.1` | Vũ khí Nỏ (VŨ KHÍ, Nỏ) | ● lớn · **2** | **Nỏ Xa** | 🏹📏 | khi cầm Nỏ: chiêu theo vũ khí `range` +15 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk3.1` | Vũ khí Pháo (VŨ KHÍ, Pháo tia sáng) | ● lớn · **2** | **Pháo Nặng** | 🔫➕ | khi cầm Pháo: `rangedDamage` +9 % (PD-596) | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk4.1` | Vũ khí Súng (VŨ KHÍ, Súng ánh sáng) | ● lớn · **2** | **Đạn Sáng** | 🔫✨ | khi cầm Súng: `crit.mul` +0,4 | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht1.1` | Hỗ trợ chạy (HỖ TRỢ, chung) | · nhỏ · **2** | **Chân Nhanh** | 👟 | `baseSpeed` +7,5 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht1.2` | Hỗ trợ chạy (HỖ TRỢ, chung) | ● lớn · **2** | **Áo Nhẹ** | 🧥 | `def` +15 % | cấp 20 + TL-ranger-20 | `ht1.1` |  |

### Sát Thủ · 16 nút · tổng mở hết 23
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Bóng (DÒNG) | ● lớn · **1** | **Bóng Phụ** | 🌙👥 | [tạm] Lối Bóng Đánh Theo: thêm 1 bóng đánh theo (như `jumps` +1) | cấp 10 + TL-assassin-10 | Tâm |  |
| `loi1.f0` | Lối Bóng (DÒNG) | ● lớn (rẽ) · **2** | **Bóng Nổ** | 🌙💥 | [tạm] bóng hết giờ nổ nhỏ (như `radius` +0,5 khi nổ) | cấp 20 + TL-assassin-20 | `loi1.1` | `loi1.f1` |
| `loi1.f1` | Lối Bóng (DÒNG) | ● lớn (rẽ) · **2** | **Bóng Lâu** | 🌙⏱ | [tạm] bóng ở lâu +1 s (tham số thời gian có sẵn) | cấp 20 + TL-assassin-20 | `loi1.1` | `loi1.f0` |
| `loi2.1` | Lối Nhát (DÒNG) | · nhỏ · **1** | **Nhát Nhanh** | 🌙🗡 | [tạm] Lối Nhát Nối Nhát: lướt sang quái kế nhanh hơn (như `cdr` +3 %) | cấp 10 + TL-assassin-10 | Tâm |  |
| `loi2.2` | Lối Nhát (DÒNG) | ● lớn · **1** | **Nhát Sâu** | 🌙🗡➕ | [tạm] Lối Nhát: `burstMul` +~10 % | cấp 20 + TL-assassin-20 | `loi2.1` |  |
| `he1.f0` | Hệ (Ám / Gió) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Hóa Bóng** | 🌙👤 | [tạm] chiêu phụ Hóa Bóng (hệ Ám): tàng hình 3 s, quái bỏ mục tiêu | cấp 20 + TL-assassin-20 | Tâm | `he1.f1` |
| `he1.f1` | Hệ (Ám / Gió) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Lướt Gió** | 💨🗡 | [tạm] chiêu phụ Lướt (hệ Gió): lướt qua tối đa 3 quái | cấp 20 + TL-assassin-20 | Tâm | `he1.f0` |
| `vk1.1` | Vũ khí Đoản Đao (VŨ KHÍ, Song Đoản Đao [tạm]) | · nhỏ · **2** | **Đao Sắc** | ⚔️🌙 | [tạm] khi cầm Song Đoản Đao: đòn thường `basicMul` +9 % | cấp 10 + TL-assassin-10 | Tâm |  |
| `vk1.2` | Vũ khí Đoản Đao (VŨ KHÍ, Song Đoản Đao [tạm]) | ● lớn · **2** | **Đao Nhanh** | ⚔️⏱ | [tạm] khi cầm Song Đoản Đao: `cdr` +6 % | cấp 20 + TL-assassin-20 | `vk1.1` |  |
| `vk2.1` | Vũ khí Phi Tiêu (VŨ KHÍ, Phi Tiêu Bóng [tạm]) | · nhỏ · **1** | **Tiêu Nhanh** | ⭐⏱ | [tạm] khi cầm Phi Tiêu: tốc độ phi tiêu +5 % | cấp 10 + TL-assassin-10 | Tâm |  |
| `vk2.2` | Vũ khí Phi Tiêu (VŨ KHÍ, Phi Tiêu Bóng [tạm]) | ● lớn · **1** | **Tiêu Xa** | ⭐📏 | [tạm] khi cầm Phi Tiêu: `range` +0,5 | cấp 20 + TL-assassin-20 | `vk2.1` |  |
| `vk2.3` | Vũ khí Phi Tiêu (VŨ KHÍ, Phi Tiêu Bóng [tạm]) | ● lớn · **2** | **Tiêu Nảy** | ⭐⤴ | [tạm] khi cầm Phi Tiêu: nảy thêm 1 lần | cấp 30 + TL-assassin-30 | `vk2.2` |  |
| `vk3.1` | Vũ khí Móng Vuốt (VŨ KHÍ, Móng Vuốt Bóng [tạm]) | ● lớn · **3** | **Móng Xé** | 🐾🌙 | [tạm] khi cầm Móng Vuốt: chiêu theo vũ khí `radius` +1,0 | cấp 30 + TL-assassin-30 | Tâm |  |
| `ht1.1` | Hỗ trợ áo (HỖ TRỢ, chung) | ● lớn · **2** | **Áo Chàm** | 🧥 | [tạm] `def` +15 % | cấp 10 + TL-assassin-10 | Tâm |  |
| `ht2.1` | Hỗ trợ bước (HỖ TRỢ, chung) | · nhỏ · **1** | **Bước Nhẹ** | 👟 | [tạm] `baseSpeed` +4 % | cấp 10 + TL-assassin-10 | Tâm |  |
| `ht2.2` | Hỗ trợ bước (HỖ TRỢ, chung) | ● lớn · **2** | **Hồi Bóng** | 🌿🌙 | [tạm] `hpRegenPct` +0,0075 | cấp 20 + TL-assassin-20 | `ht2.1` |  |

### Người Gọi Thú · 16 nút · tổng mở hết 23
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Sói (DÒNG) | · nhỏ · **1** | **Sói Con** | 🐺➕ | [tạm] Lối Bầy Sói: gọi thêm 1 sói con | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `loi1.2` | Lối Sói (DÒNG) | ● lớn · **1** | **Sói Nhanh** | 🐺⏱ | [tạm] Lối Bầy Sói: sói hồi nhanh (như `cdr` +3 %) | cấp 20 + TL-beastmaster-20 | `loi1.1` |  |
| `loi1.3` | Lối Sói (DÒNG) | ● lớn · **2** | **Sói Đàn** | 🐺👥 | [tạm] Lối Bầy Sói: số sói tối đa +1 | cấp 30 + TL-beastmaster-30 | `loi1.2` |  |
| `loi2.1` | Lối Chim (DÒNG) | ● lớn · **2** | **Chim Sáng** | 🐦🎯 | [tạm] Lối Chim Đánh Dấu: quái bị đánh dấu chịu thêm +6 % từ cả đội | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `he1.f0` | Hệ (Sinh Vật / Thực vật) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Gấu Chắn** | 🐻🧱 | [tạm] chiêu phụ gấu đứng chắn 4 s (hệ Sinh Vật, như `slow_zone`) | cấp 20 + TL-beastmaster-20 | Tâm | `he1.f1` |
| `he1.f1` | Hệ (Sinh Vật / Thực vật) (HỆ CHIÊU) | ● lớn (rẽ) · **2** | **Dây Siết** | 🌿🪢 | [tạm] chiêu phụ `root_zone` (hệ Thực vật): trói quái 3 s | cấp 20 + TL-beastmaster-20 | Tâm | `he1.f0` |
| `vk1.1` | Vũ khí Còi (VŨ KHÍ, Còi Thú [tạm]) | · nhỏ · **2** | **Còi Vang** | 🎺📏 | [tạm] khi cầm Còi Thú: tầm sóng còi +0,5 ô | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `vk1.2` | Vũ khí Còi (VŨ KHÍ, Còi Thú [tạm]) | ● lớn · **2** | **Còi Gấp** | 🎺⏱ | [tạm] khi cầm Còi Thú: thú nhỏ lao nhanh hơn (như `cdr` +6 %) | cấp 20 + TL-beastmaster-20 | `vk1.1` |  |
| `vk2.1` | Vũ khí Trượng Thú (VŨ KHÍ, Trượng Bạn Thú [tạm]) | · nhỏ · **1** | **Chỉ Thú** | 🔱🐾 | [tạm] khi cầm Trượng Bạn Thú: `basicMul` +8 % | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `vk2.2` | Vũ khí Trượng Thú (VŨ KHÍ, Trượng Bạn Thú [tạm]) | ● lớn · **2** | **Chỉ Rộng** | 🔱💥 | [tạm] khi cầm Trượng Bạn Thú: vùng `radius` +0,5 | cấp 20 + TL-beastmaster-20 | `vk2.1` |  |
| `vk3.1` | Vũ khí Roi (VŨ KHÍ, Roi Dây Leo [tạm]) | ● lớn · **1** | **Roi Dài** | 🌿〰 | [tạm] khi cầm Roi Dây Leo: tầm quất `range` +0,5 | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `vk3.f0` | Vũ khí Roi (VŨ KHÍ, Roi Dây Leo [tạm]) | ● lớn (rẽ) · **2** | **Roi Trói** | 🌿🪢 | [tạm] khi cầm Roi: trói thêm 0,1 s (PD-823) | cấp 20 + TL-beastmaster-20 | `vk3.1` | `vk3.f1` |
| `vk3.f1` | Vũ khí Roi (VŨ KHÍ, Roi Dây Leo [tạm]) | ● lớn (rẽ) · **2** | **Roi Hoa** | 🌿🌸 | [tạm] khi cầm Roi: hoa nở hồi nhẹ cho mình và bạn gần (PD-835) | cấp 20 + TL-beastmaster-20 | `vk3.1` | `vk3.f0` |
| `ht1.1` | Hỗ trợ lông (HỖ TRỢ, chung) | · nhỏ · **1** | **Lông Dày** | 🧥 | [tạm] `def` +7,5 % | cấp 10 + TL-beastmaster-10 | Tâm |  |
| `ht1.2` | Hỗ trợ lông (HỖ TRỢ, chung) | ● lớn · **2** | **Bước Thú** | 👟 | [tạm] `baseSpeed` +6 % | cấp 20 + TL-beastmaster-20 | `ht1.1` |  |
| `ht1.3` | Hỗ trợ lông (HỖ TRỢ, chung) | ● lớn · **2** | **Hồi Thú** | 🐾 | [tạm] `hpRegenPct` +0,0075 | cấp 30 + TL-beastmaster-30 | `ht1.2` |  |

### Dược Sĩ · 13 nút · tổng mở hết 23
| id | Nhánh (loại) | Loại nút · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `loi1.1` | Lối Độc Lan (DÒNG) | · nhỏ · **1** | **Độc Gần** | 🧪↗ | [tạm] Lối Độc Lan: `range` +0,5; tầng tới T2 | cấp 10 + TL-alchemist-10 | Tâm |  |
| `loi1.2` | Lối Độc Lan (DÒNG) | ● lớn · **1** | **Độc Nảy** | 🧪➕ | [tạm] Lối Độc Lan: `jumps` +1; tầng tới T3 | cấp 20 + TL-alchemist-20 | `loi1.1` |  |
| `loi1.f0` | Lối Độc Lan (DÒNG) | ● lớn (rẽ) · **2** | **Vạc Độc** | 🧪🫧 | [tạm] chiêu phụ vùng độc nhẹ 5 s (hệ Độc dược, như `slow_zone`) | cấp 30 + TL-alchemist-30 | `loi1.2` | `loi1.f1` |
| `loi1.f1` | Lối Độc Lan (DÒNG) | ● lớn (rẽ) · **2** | **Phước Hồng** | 🧪🌿 | [tạm] chiêu phụ vùng hồi nhẹ cho bạn 5 s (hệ Y dược) | cấp 30 + TL-alchemist-30 | `loi1.2` | `loi1.f0` |
| `loi2.1` | Lối Độc Tích (DÒNG) | ● lớn · **2** | **Độc Chồng** | 🧪🫧➕ | [tạm] Lối Độc Tích: chồng thêm 1 lớp độc (trần có sẵn); tầng tới T3 | cấp 10 + TL-alchemist-10 | Tâm |  |
| `vk1.1` | Vũ khí Bình (VŨ KHÍ, Bình Ném [tạm]) | · nhỏ · **1** | **Bình Nhanh** | 🧪⏱ | [tạm] khi cầm Bình Ném: `cdr` +3 % | cấp 10 + TL-alchemist-10 | Tâm |  |
| `vk1.2` | Vũ khí Bình (VŨ KHÍ, Bình Ném [tạm]) | ● lớn · **3** | **Bình Nổ** | 🧪💥 | [tạm] khi cầm Bình Ném: bong bóng nổ `radius` +1,0 | cấp 30 + TL-alchemist-30 | `vk1.1` |  |
| `vk2.1` | Vũ khí Vạc (VŨ KHÍ, Vạc Thuốc [tạm]) | · nhỏ · **2** | **Vạc Rộng** | 🧪🫧💥 | [tạm] khi cầm Vạc Thuốc: vùng `radius` +0,5 | cấp 10 + TL-alchemist-10 | Tâm |  |
| `vk2.2` | Vũ khí Vạc (VŨ KHÍ, Vạc Thuốc [tạm]) | ● lớn · **2** | **Vạc Lâu** | 🧪🫧⏱ | [tạm] khi cầm Vạc Thuốc: bong bóng ở lâu +1 s | cấp 20 + TL-alchemist-20 | `vk2.1` |  |
| `vk3.1` | Vũ khí Ống (VŨ KHÍ, Ống Phun Bong Bóng [tạm]) | ● lớn · **3** | **Ống Dài** | 🧪📏 | [tạm] khi cầm Ống Phun: chùm thêm 1 bong bóng, `range` +0,5 | cấp 30 + TL-alchemist-30 | Tâm |  |
| `ht1.1` | Hỗ trợ thuốc (HỖ TRỢ, chung) | · nhỏ · **2** | **Áo Trắng** | 🧥 | [tạm] `def` +15 % | cấp 10 + TL-alchemist-10 | Tâm |  |
| `ht1.2` | Hỗ trợ thuốc (HỖ TRỢ, chung) | ● lớn · **2** | **Bước Thuốc** | 👟 | [tạm] `baseSpeed` +6 % | cấp 20 + TL-alchemist-20 | `ht1.1` |  |
| `ht1.3` | Hỗ trợ thuốc (HỖ TRỢ, chung) | ● lớn · **2** | **Hồi Thuốc** | 🌿 | [tạm] `hpRegenPct` +0,0075 | cấp 30 + TL-alchemist-30 | `ht1.2` |  |

## 8. Build mẫu: 8 và 12 điểm (mỗi cây 3 build)
Bé có 8 điểm tại mốc 30 và 12 tại mốc 40; **build 12 = build 8 + 4 điểm** (không bỏ nút đã mua). Chiến lực ước theo L8 (hệ số × giá).
**Hộ vệ (Sữa)**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Hai Lối** | Nổ Sớm · Nổ Rộng · Nảy Thêm · Nảy Xa · Kiếm Sắc (8) | + Da Dày · Chân Nhẹ · Hồi Sức (+4) | +27 % → +39 % |
| **Núi Búa** | Núi Trấn · Búa Nặng · Búa Dội · Chân Nhẹ · Hồi Sức (8) | + Da Dày · Giáp Sắt (+4) | +25 % → +37 % |
| **Cứu Hộ** | Lao Cứu · Đất Trói · Nảy Thêm · Nảy Xa · Kiếm Sắc (8) | + Búa Nặng · Chân Nhẹ · Hồi Sức · Nổ Sớm (+4) | +26 % → +38 % |

Lệch lớn nhất: **5.9 %** (8 điểm), **4.1 %** (12 điểm), ≤ 12 %.

**Pháp sư**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Sét Xa Chuỗi** | Nhảy Thêm · Sét Tầm · Sét Xa · Kích Hạ · Gậy Mạnh (8) | + Gậy Tinh · Nguồn Phép · Phép Nhanh · Hồi Phép (+4) | +27 % → +39 % |
| **Trượng Băng** | Băng Chắn · Trượng Nặng · Trượng Rộng · Áo Phép (8) | + Gót Gió · Nguồn Phép · Phép Nhanh (+4) | +25 % → +37 % |
| **Mưa Lửa** | Mưa Phép · Gậy Mạnh · Gậy Tinh · Nguồn Phép · Phép Nhanh · Hồi Phép (8) | + Kích Hạ · Áo Phép (+4) | +25 % → +38 % |

Lệch lớn nhất: **7.0 %** (8 điểm), **4.8 %** (12 điểm), ≤ 12 %.

**Xạ thủ**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Hai Lối** | Dấu Rộng · Dấu Mạnh · Hạ Xa · Hạ Mạnh · Cung Căng (8) | + Nỏ Xa · Chân Nhanh (+4) | +27 % → +40 % |
| **Súng Gió** | Phát Xuyên · Pháo Nặng · Đạn Sáng · Chân Nhanh (8) | + Áo Nhẹ · Cung Căng (+4) | +25 % → +38 % |
| **Thợ Bẫy** | Bẫy Dây · Tên Nảy · Hạ Xa · Hạ Mạnh · Cung Căng (8) | + Nỏ Xa · Chân Nhanh (+4) | +26 % → +38 % |

Lệch lớn nhất: **5.9 %** (8 điểm), **4.0 %** (12 điểm), ≤ 12 %.

**Sát Thủ**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Bóng Đông** | Bóng Phụ · Bóng Nổ · Nhát Nhanh · Nhát Sâu · Hóa Bóng · Bước Nhẹ (8) | + Đao Sắc · Áo Chàm (+4) | +26 % → +39 % |
| **Phi Tiêu Gió** | Lướt Gió · Tiêu Nhanh · Tiêu Xa · Tiêu Nảy · Áo Chàm (8) | + Bóng Phụ · Nhát Nhanh · Nhát Sâu · Bước Nhẹ (+4) | +25 % → +39 % |
| **Vuốt Mèo** | Móng Xé · Hóa Bóng · Đao Sắc · Bước Nhẹ (8) | + Hồi Bóng · Áo Chàm (+4) | +26 % → +38 % |

Lệch lớn nhất: **3.1 %** (8 điểm), **2.8 %** (12 điểm), ≤ 12 %.

**Người Gọi Thú**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Đàn Sói** | Sói Con · Sói Nhanh · Sói Đàn · Chim Sáng · Còi Vang (8) | + Gấu Chắn · Lông Dày · Chỉ Thú (+4) | +27 % → +40 % |
| **Bạn Cây** | Dây Siết · Roi Dài · Roi Hoa · Chỉ Thú · Chỉ Rộng (8) | + Lông Dày · Bước Thú · Sói Con (+4) | +26 % → +38 % |
| **Gấu Giữ** | Gấu Chắn · Còi Vang · Còi Gấp · Lông Dày · Chỉ Thú (8) | + Bước Thú · Sói Con · Roi Dài (+4) | +26 % → +38 % |

Lệch lớn nhất: **4.8 %** (8 điểm), **2.8 %** (12 điểm), ≤ 12 %.

**Dược Sĩ**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực ≈ 8 → 12 |
|---|---|---|---|
| **Độc Lan** | Độc Gần · Độc Nảy · Vạc Độc · Độc Chồng · Vạc Rộng (8) | + Bình Nhanh · Bình Nổ (+4) | +27 % → +40 % |
| **Thầy Thuốc** | Độc Gần · Độc Nảy · Phước Hồng · Áo Trắng · Bước Thuốc (8) | + Hồi Thuốc · Vạc Rộng (+4) | +26 % → +38 % |
| **Ống Phun** | Ống Dài · Bình Nhanh · Bình Nổ · Độc Gần (8) | + Vạc Rộng · Áo Trắng (+4) | +26 % → +39 % |

Lệch lớn nhất: **5.2 %** (8 điểm), **5.0 %** (12 điểm), ≤ 12 %.

## 9. Ảnh hưởng: giữ, bỏ, việc làm lại
**Giữ nguyên:** Tâm miễn phí, lịch điểm 2 / 3 / 3 / 4, 22–24 điểm, `engines.json` và cỗ máy LAN / TÍCH / CHUỖI + ⭐, tẩy ở Làng, golden n=1 (0 khác biệt; không tạo lại `src/sim/golden/*`; nút chưa mua = sim không đổi), cổng cấp + Thử Luyện, 0 tên trùng.
**Đổi so với v1.06**
| Mục | v1.06 | v1.07 |
|---|---|---|
| Số cây | 1 khung chung × 3 nghề | **6 cây riêng, 6 nghề** (hình khác nhau) |
| Số nút | 48 (16 × 3) | **91** (13–16 mỗi cây) |
| Loại nhánh | 4 loại × 2 hướng cố định | số nhánh 6–9, chuỗi 1–3 nút, rẽ 2 hoặc 3 nút, rẽ từ Tâm hoặc ở cuối chuỗi |
| VŨ KHÍ | 2 hướng (nhóm vũ khí) | **mỗi nhánh đúng 1 loại vũ khí**; Xạ thủ 4 nhánh (Cung / Nỏ / Pháo / Súng) |
| Nghề | 3 (Hộ vệ, Pháp sư, Xạ thủ) | **6**: + Sát Thủ, Người Gọi Thú, Dược Sĩ (cấu trúc + giá chốt; số [tạm]) |
| Tầng Lối | min theo nút nhỏ / lớn | tổng quát hoá L5 (≥ 1 nút T2; ≥ 2 nút hoặc giá ≥ 2 T3) |
**Dom vẽ** (TRAN-PHAI-RING v1.00 → v1.01, mock hình làm sau, không thuộc thẻ này): (1) **6 bố cục cây khác nhau** theo mục 6 (không còn vòng 8 nan cố định; Tâm vẫn là chân dung; nhánh tỏa theo sơ đồ), kiểm vừa 667×375 và 932×430 không cuộn; (2) chữ giá 1 / 2 / 3 trên từng nút; (3) mỗi nhánh VŨ KHÍ ghi **icon loại vũ khí** (nhánh chỉ sáng khi cầm đúng vũ khí) và nhánh HỖ TRỢ một dấu "chung"; (4) rẽ cuối chuỗi vẽ nhánh Y; (5) dải ◆ n / 12 và mốc +2 / +3 / +3 / +4 (giữ v1.06); (6) 3 cây nghề chưa có: vẽ sau khi nghề có atlas (0.9.4–0.9.6), dùng cấu trúc ở đây. DQ-R-3 (màu Lửa / Gió) vẫn để Harry.
**Ben ước lại** (E2-1..E2-6; đề xuất PO ± Ben xác nhận, số là **ước PO**)
| Thẻ | Phải sửa so với v1.06 | Ước thêm |
|---|---|---|
| E2-1 `talents.json` | 91 nút (từ 48); cấu trúc cây theo dữ liệu (nhánh, chuỗi, rẽ, rẽ cuối chuỗi, vũ khí của nhánh); 3 nghề chưa có chỉ nạp khi cờ `cls2` | ≈ +1,0 |
| E2-3 giao diện | vẽ cây **từ dữ liệu** (không vẽ cứng vòng 8 nan); 6 bố cục theo Dom | ≈ +1,5 |
| E2-4 `characterStats` | hiệu ứng nhánh VŨ KHÍ theo loại vũ khí (thêm Nỏ / Pháo / Súng riêng); Pháp sư thêm vài nút; kiểm trần | ≈ +0,5 |
| E2-6 test / migration | AC-TP-2, 12, 16, 17 + test hình cây từng nghề + quy đổi save | ≈ +0,5 |
Tổng thêm ≈ **+3,5 ng-ngày** so với v1.06 (Ben xác nhận hoặc sửa); không đổi lõi sim. Phần nghề chưa có tính vào đợt 0.9.4–0.9.6 (đã có trong ước của từng nghề; chỉ cộng thêm dữ liệu cây ≈ 0,5 / nghề).
**Save 0.9.2 (sửa PD-592, 3 nghề có sẵn):** với mỗi Lối, `n` = số cờ `t1..t3` đã mua (mỗi cờ cũ 1 điểm): `n ≥ 1` ⇒ có nút đầu chuỗi Lối; `n ≥ 2` ⇒ thêm nút thứ hai; `n = 3` ⇒ thêm nút thứ ba nếu chuỗi có 3 nút (Lối Sét của Pháp sư). **Chỉ giữ, không lấy bớt:** giá mới của nút nhận được **≤** điểm đã tiêu ở Lối đó ⇒ hoàn phần chênh; **>** ⇒ giữ nút, không thu thêm (`earned = max(earned, spent)`); tầng Lối không giảm. Nghề chưa có: không có save cũ.
**Sửa US-093-4b / US-093-4a** (cho Celine / Kane): 4b: "cây giống nhau mọi nghề" → "6 cây riêng, mỗi nghề một cây, 22–24 điểm"; 4a: giữ +2 / +3 / +3 / +4 = 12.
**PD mới (PO-DECISIONS v1.55):** PD-604 (6 cây = 6 nghề, bỏ "2 cây / nghề") · PD-605 (hình khác nhau, luật L1–L2) · PD-606 (nhánh VŨ KHÍ đúng 1 loại, mỗi loại ≥ 1 nhánh, ≥ 1 nhánh HỖ TRỢ chung, Xạ thủ 4 nhánh) · PD-607 (3 nghề chưa có: cấu trúc chốt, số [tạm]) · PD-608 (tầng Lối tổng quát, cổng cấp theo vị trí, Chiến lực = hệ số × giá) · PD-609 (91 tên, tên đổi ở 3 nghề có sẵn).

## 10. AC: chỗ phải đổi (BA viết, PO chỉ liệt kê)
| AC | Đề xuất cho BA (kiểm được bằng máy) |
|---|---|
| AC-TP-2 | **6 cây** theo mục 3: mỗi nghề đúng 1 cây; tổng mở hết **22–24** (rẽ tính 1 nút); **0 cặp cây cùng chuỗi cấu trúc**; mỗi rẽ chọn 1 |
| AC-TP-12 | 3 build 8 điểm **và** 3 build 12 điểm mỗi cây lệch Chiến lực **≤ 12 %** (QC đo) |
| AC-TP-16 | Quy đổi save 0.9.2 theo "Save 0.9.2" ở mục 9; tầng Lối không giảm |
| AC-TP-17 | Lịch điểm 2 / 3 / 3 / 4; `earned ≤ 12`; không kẹt điểm ở mốc 10 / 20 / 30 / 40 (mỗi cây) |
| AC-TP-18 (mới) | Mỗi nhánh VŨ KHÍ chỉ tác dụng khi cầm **đúng loại** vũ khí của nhánh; mỗi loại vũ khí của nghề có ≥ 1 nhánh; mỗi cây có ≥ 1 nhánh HỖ TRỢ chung (tác dụng mọi vũ khí) |
| AC-TP-19 (mới) | Cây nghề chưa có (Sát Thủ, Người Gọi Thú, Dược Sĩ) không hiện / không nạp khi cờ `cls2` tắt |
Các AC-TP khác giữ nghĩa v1.06 (AC-TP-9: số theo giá L8; AC-TP-10: dải ◆ n / 12).

## 11. Điểm mở và giả định tạm (PO ghi, không chờ trả lời)
| # | Điểm | Giả định tạm | Tin cậy |
|---|---|---|---|
| Q1 | "6 hệ nhân vật" và "mỗi nhân vật một cây" | **6 cây = 6 nghề** theo PLAN (Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ, Người Gọi Thú, Dược Sĩ), mỗi nghề đúng 1 cây; không chọn 1 trong 2 | 80 % |
| Q2 | "mỗi dòng hỗ trợ một loại vũ khí khác nhau, hoặc hỗ trợ chung" | Mỗi nhánh VŨ KHÍ = **một loại** vũ khí của nghề; nhánh HỖ TRỢ = chung (mọi vũ khí); DÒNG và HỆ CHIÊU không gắn vũ khí | 70 % |
| Q3 | Xạ thủ: Cung / Nỏ / Pháo / Súng là 4 loại | 4 nhánh riêng 1 nút giá 2 (sửa v1.06 gộp Cung / Nỏ, Pháo / Súng) | 70 % |
| Q4 | Vũ khí, Lối, hệ của 3 nghề chưa có | Theo PLAN 0B.1 / 0.4 [tạm]; Ben / Dom có thể đổi tên, cấu trúc giữ | 65 % |
| Q5 | Số hiệu lực nghề chưa có | [tạm]; viết bằng tham số có sẵn gần nhất (`range`, `radius`, `cdr`, `burstMul`, `jumps`, `basicMul`) | 60 % |
| Q6 | Chuỗi tối đa 3 nút, rẽ tối đa 3 nút | Giữ tay bé dễ nhìn trên màn điện thoại; nếu Harry muốn dài hơn thì thêm nút, giữ tổng ≤ 24 | 65 % |
| Q7 | Chiến lực = hệ số × giá | Ước PO để các build ngang giá trị; QC đo thật (v1.06 Q6) | 60 % |
| Q8 | Giữ từ v1.06: 24 so với 22, lịch 2 / 3 / 3 / 4, nút giá 3 cấp 30, `rangedDamage` | Như v1.06 (Q9–Q12), tổng từng cây nay 22–24 | 60 % |
| Q9 | Màu Lửa / Gió (DQ-R-3) | Không chốt, Harry duyệt cùng H-49 | — |

## 12. Kiểm bằng máy (script tự đếm, chạy 30/12)
Script (`data.py` → `check.py`, từ dữ liệu bảng nút mục 7 và build mục 8) in: **6 cây**; mỗi cây tổng mở hết = **24 / 22 / 22 / 23 / 23 / 23** (22–24); **6 cấu trúc khác nhau, 0 cặp cùng hình**; số nhánh 6 / 7 / 7 / 8 / 8 / 9; mỗi cây **mỗi loại vũ khí của nghề có ≥ 1 nhánh** và **≥ 1 nhánh HỖ TRỢ chung**; vũ khí 3 nghề có sẵn có trong `weaponTypes.json` (8 loại); **không kẹt điểm** (mở được ≥ 2 / 5 / 8 / 12 ở cấp 10 / 20 / 30 / 40, mọi cây); **mọi build đúng 8 và 12 điểm** (18 build 8 điểm + 18 build 12 điểm), nút sau có nút trước, không chọn cả 2 nút khoá, cổng cấp ≤ 30 / ≤ 40; lệch Chiến lực **≤ 7.0 % (8 điểm), ≤ 5.0 % (12 điểm)** (≤ 12 %); **91 tên duy nhất, 0 trùng** với 561 tên `name` ở `src/content/data` + `public/config` của `origin/release/0.9.3` (trừ `talents.json` cũ); mọi tên ≤ 2 từ. Kết quả: ĐẠT.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.09 | 2027-01-01 | Bỏ tim còn sót ở bảng mục 7 (PD-837, Hồi Thú 🐾); Roi Hoa hồi cả bé cầm Roi (PD-835) | (PO) Mia (PO-1) |
| v1.08 | 2027-01-01 | Roi Trói: trói thêm 0,5 → 0,1 s (PD-823, K-251231-920) | (PO) Mia (PO-1) |
| v1.07 | 2026-12-30 | Theo lời Harry (H-49 lần 2): **6 cây cho 6 nghề, mỗi cây một hình** (số nhánh 6–9, chuỗi 1–3 nút, rẽ 2 / 3 nút từ Tâm hoặc cuối chuỗi, chuỗi giá khác nhau; tổng 22–24); mỗi nhánh VŨ KHÍ đúng 1 loại vũ khí của nghề, mỗi cây ≥ 1 nhánh HỖ TRỢ chung; thêm cây Sát Thủ / Người Gọi Thú / Dược Sĩ (cấu trúc chốt, số [tạm]); 91 tên; tầng Lối tổng quát; build 8 / 12 mỗi cây; ảnh hưởng Dom / Ben / save; script kiểm; PD-604..609; **thay hiểu nhầm "2 cây / nghề"** · K-251230-461 | (PO) Mia (PO-1) |
| v1.06 | 2026-12-30 | Theo lời Harry (H-49): giá không đồng dạng (đều 1–1, lệch 1–3, 2–2, rẽ 2), tổng mở hết 24 (chọn 24, không 22), điểm bé 8 → 12 theo mốc 2 / 3 / 3 / 4; 16 nút và 48 tên giữ; hiệu lực theo giá (×1,5 / ×2), nút giá 3 mở cấp 30; build mẫu 8 và 12 điểm; quy đổi save theo giá mới; ảnh hưởng Dom / Ben; script kiểm tổng 24, kiểu nhánh, build 8 / 12, tên 0 trùng; PD-600..603 · K-251230-459 | (PO) Mia (PO-1) |
| v1.05 | 2026-12-30 | Chốt P1–P6 của Ben (3 nút vũ khí bắn xa sang `rangedDamage`, đổi tên Gậy Nhanh → Gậy Mạnh, Đạn Nhanh → Đạn Mạnh; Lao Cứu = `dash`, Núi Trấn = `slow_zone` thuần; sửa L5, L7, L8, AC-TP-9, AC-TP-16), DQ-R-1 (◆) + DQ-R-2 (HỆ CHIÊU hai nan trên cùng) vào §6; quét trùng tên 0 (PD-596..599); DQ-R-3 để Harry · K-251230-448 | Mia (PO-1) |
| v1.04 | 2026-12-30 | **Thay hẳn v1.03** theo lời Harry 30/12 "16 điểm, bé chọn 8, nhiều dòng / hệ / vũ khí, y hệt Ascendancy PoE": nghiên cứu cấu trúc PoE (mục 2, có nguồn); vòng tròn 8 hướng × (nhỏ → lớn), 2 hướng rẽ; 16 nút / nghề, mở hết 16 điểm; bỏ chuỗi Lối T1–T4 tốn điểm; bảng 48 nút; 3 build / nghề lệch ≤ 12 % (ước); ảnh hưởng + việc Dev làm lại; PD-590..595 (đề xuất); chờ Harry duyệt H-49; thẻ K-251230-451 | (PO) Mia (PO-1) |
| v1.03 | 2026-12-30 | Nút `phep_kich_phep.m2a` đổi thành "Hạ Nối" (PD-575 sửa, PD-578) | (PO) Mia (PO-1) |
| v1.02 | 2026-12-30 | Chốt 6 điểm PO của Ben (PD-571..577) | (PO) Mia (PO-1) |
| v1.01 | 2026-12-29 | 20 nút / 4 hướng, Lối có nút nhỏ + rẽ T2 | (PO) Mia (PO-1) |
| v1.00 | 2026-12-29 | Bản đầu 16 nút / 4 hướng (PD-560) | (PO) Mia (PO-1) |

