Phiên bản: v1.01 · 2027-01-02

# Màn hình trong ván «Giữ Cổng» (1.0.2)
Mẫu: mẫu design_spec v1.01 · Thẻ K-260101-210 · (Designer) Dom (DES-1) · cho thẻ lập trình C12 · trạng thái: Jarvis đã duyệt mẫu 02/01

- **Mục tiêu:** bé chưa biết đọc nhìn là biết cổng còn khoẻ không, sắp đánh loại quái nào, bấm đâu để bắt đầu, thua thì bấm đâu.
- **Nguồn:** `US-102-GIU-CONG.md` v1.10 (đã đối chiếu, AC như v1.09); `TECH-102-GIU-CONG.md` dòng C12; mã `wk/102-int` @ `21a89437` (`HudScene.ts`, `view/mech/hold.ts`); hình `props_hold` (`ART-102-HOLD-MAP.md` v1.00); `victory.tsx`, `victoryParty.tsx`.
- **Xong khi:** mẫu được duyệt; Dev chụp lại đúng các trạng thái ở mục 9 và qua bảng AC ở mục 1.
- **Ngoài phạm vi:** mã game, luật chơi, tính năng ngoài US.

**Khi lệch nhau:** tài liệu này thắng ảnh mẫu. Ảnh ở `Docs/design/giu-cong-hud-102/`. Mẫu vẽ đè lên HUD thật đang chạy trên map Giữ Cổng, phòng thật 1 và 3 bé.

## 1. AC → chỗ vẽ
| Yêu cầu (AC-102-…) | Màn | Ghi chú |
|---|---|---|
| 2-3 vừa vào ván thấy đủ thanh cổng, dấu đợt, quái đợt 1, ▶ | Chuẩn bị | ảnh 01 |
| 3-1 thanh luôn hiện, không cần đọc số | Chuẩn bị, Đang giữ | khung cổng cố định góc phải trên |
| 3-3 ba mức phân biệt không cần màu | Đang giữ | hình cổng, mép thanh, vết nứt, viền đứt, dấu ! (ảnh 05, 06, 07) |
| 3-6 báo bị đánh, chớp ≤ 3 lần/giây, V5 | Đang giữ | vệt trắng trên thanh, đĩa báo 🏰❗ |
| 3-2, 3-7, 3-9 quái đánh và bắn cổng | Đang giữ | đạn và dấu trúng, mục 5.4 |
| 4-1, 4-16 icon mỗi loại quái, không số, 4 dấu | Chuẩn bị, Đang giữ | bỏ cả «×n» ở cửa quái trên map |
| 4-2, 4-15 ▶, khách chỉ nghe V8 | Chuẩn bị | ảnh 01, 03 |
| 4-3 ô vai sáng kèm chân dung | Chuẩn bị | đã có ở `hold.ts`, giữ nguyên (ảnh 02) |
| 4-7, 4-17 boss nhỏ | Chuẩn bị, Đang giữ | ảnh 04, 08; cỡ giữ như tinh anh |
| 5-1, 6-1, 6-2, 6-4 thắng, thưởng | Thắng | ảnh 10, 11 |
| 5-2, 5-4, 5-11 thua, thử lại, khách ⏳ | Thua | ảnh 12, 13 |
| 5-7, 5-8 bé ngã 8 giây | Đang giữ | vòng và 💤 có sẵn (ảnh 09) |
| 8-1 tạm dừng một mình | Tạm dừng | màn Dừng có sẵn, ảnh 14 là bản hiện nay chưa sửa; DQ-4 |
| 9-1, 9-3, 9-4 không cần đọc, giảm chuyển động, hai cỡ màn | Chuẩn bị, Đang giữ, Thắng, Thua, Tạm dừng | mục 3, 5.5, 9 |
| 9-5 không đếm ngược, không xếp hạng | Thắng, Thua | không có số giờ, không nút mua |
| 8-2 đội mở Dừng | không UI: dùng bảng Dừng của đội như nay | — |

## 2. Lựa chọn
| Chọn | Vì sao | Đã bỏ |
|---|---|---|
| Thanh cổng, dấu đợt, icon quái **thay nội dung khung nhiệm vụ** góc phải trên | Khung đó đang ghi sai «Tìm lối thoát (cổng xanh lá)». Dùng lại đúng chỗ nên không che thêm điểm nào | Thanh ở giữa, dưới hàng nút (chỗ thanh trùm): che đầu bé ở 667 |
| ▶ **riêng, to, giữa dưới**, chỉ có lúc chuẩn bị | V2 dặn «bấm nút tam giác», phải thấy ngay. Lúc đó chưa có quái nên không che gì quan trọng | Biến nút «Dùng» thành ▶: hai việc một chỗ, bé bấm nhầm |
| Dấu thứ tư luôn là vương miện | Ngay từ đợt 1 đã thấy cuối ván có boss | Chỉ hiện ở đợt cuối |
| Đang giữ vẫn hiện quái đợt tới, nhỏ và tối hơn | Thẻ giao yêu cầu; US chỉ bắt buộc lúc chuẩn bị | — |
| Màn thắng, thua cùng một bố cục: hình cổng trái, hai nút phải | Bé chỉ học một lần | Dùng nguyên màn thắng mê cung: có EXP, rương, đom đóm, giờ, trái AC-6-5 |

## 3. Vị trí và cỡ (CSS px)
| Phần | 667×375 | 932×430 | Cách tính |
|---|---|---|---|
| Khung cổng | 429,13 · 224×60 | 656,15 · 259×69 | đúng khung `objPanel` ở trạng thái hai hàng; k = 1 / 1,15 |
| Hình cổng trong khung | 24×50 | 28×58 | cách mép trái 8k |
| Thanh máu cổng | 176×15 | 204×17 | bo 5, viền 2, vạch ở 30 % và 60 % |
| Dấu đợt / dấu boss | 16 / 22, cách tâm 20 | 18 / 25, cách tâm 23 | hàng dưới, sát trái thanh |
| Icon quái đợt tới | 25 chuẩn bị, 21 đang giữ | 29 / 24 | hàng dưới, sát phải |
| ▶ | 253,295 · 64×64 | 374,341 · 72×72 | giữa khe cần ảo và nút «Dùng»; đáy bằng đáy nút «Dùng» |
| Đĩa báo | 309,70 · 46×46 | 439,79 · 46×46 | `markAnchor()` có sẵn |
| Bảng kết quả 1 bé / 3 bé | 560×232 / 560×270 | 640×260 / 640×270 | thua: 560×232, 640×260 |
| Nút kết quả | 222×67 | 257×67 | `.btn.vic-big` |

Khung cổng và ▶ tính từ khung HUD và nút cảm ứng, hai thứ này đã trừ `--sa-*`, nên tự dời theo. Tay trái: ▶ vẫn ở giữa khe (ảnh 15). Trên máy tính không có cụm nút: ▶ 64×64 ở giữa, chỗ dòng nhắc (`placePrompt`).

## 4. Token và cặp màu
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/nen-khung` | #14122b, mờ 0,88 | `--bg` |
| `color/cong-lanh` | #2de2ff | `--cyan` |
| `color/cong-nut` | #ffd23f | `--gold` |
| `color/cong-sap-vo` | #ff4d4d | `COLORS.danger`, cùng nghĩa «sắp hết máu» của thanh bé |
| `color/xong` | #9bff3c | `--lime` |
| `color/chu` | #f4f1e8 | `--text` |
| `color/mo` | #8f96d8 | `--rim` của nút đồng hồ |
| `color/nen-icon` | #6a72b8 chuẩn bị, #474d86 đang giữ | **mới**: nền sáng hơn sau icon quái và cổng vì hình có viền tối |

Cam không dùng trong thế giới và khung cổng (cam là báo đòn). Nút cam ở bảng kết quả là `.btn.primary` sẵn có. Ảnh mẫu vẽ màu đỏ #ff3b4e và màu mờ #8d8ab0; khi dựng lấy giá trị trong bảng.

| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Thanh lành trên rãnh | #2de2ff | #000000 | icon |
| Thanh nứt trên rãnh | #ffd23f | #000000 | icon |
| Thanh sắp vỡ trên rãnh | #ff4d4d | #000000 | icon |
| Dấu ✓ | #14122b | #9bff3c | icon |
| Vòng chưa tới | #8f96d8 | #14122b | icon |
| «Thắng!» | #ffd23f | #222750 | lớn |
| «Người Giữ Cổng» | #f4f1e8 | #222750 | thường |

## 5. Màn → component → hành vi
| Màn | Component | Token | Hành vi (trigger → kết quả) | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Chuẩn bị | Khung cổng | `color/nen-khung`, `color/cong-lanh`, `color/xong` | đợt mới → dấu tới kế; tắt vùng chạm mở bảng nhiệm vụ | mục 5.1, 5.2 | img «Cổng lành», «Cổng nứt» hoặc «Cổng sắp vỡ»; `data-testid=hold-gate` | AC 2-3, 4-16 |
| Chuẩn bị | Nút ▶ (`.tb`, viền `--lime`, lõi #2c6b12) | `color/xong` | đội trưởng chạm → `hold.go()`, nút biến mất; khách chạm → chỉ đọc V8 | sáng / mờ kèm ⏳ | button «Bắt đầu đợt»; khách: button «Chờ đội trưởng», `aria-disabled=true`; `data-testid=hold-go` | AC 4-2 |
| Đang giữ | Đĩa báo | `color/nen-khung` | đợt ra → 🌊; boss ra → 👑 + quái; cổng xuống mức → 🏰❗ | mục 5.3 | img «Quái đến», «Trùm nhỏ tới», «Cổng yếu rồi» | V3, V4, V5 |
| Đang giữ | Đạn vào cổng, dấu trúng | `color/chu`, `color/nen-khung` | mỗi lần cổng bị trừ máu → một dấu trúng; quái bắn xa thêm đường đạn | mục 5.4 | N/A: không tương tác | AC 3-7, 3-9 |
| Thắng | Bảng kết quả | `color/cong-nut`, `color/chu` | 🔁 → ván mới; 🏠 → về làng | lần đầu / lần sau; đội trưởng / khách | button «Thử lại», button «Về làng»; `hold-again`, `hold-home` | AC 5-1, 6-1..6-4 |
| Thua | Bảng kết quả | `color/xong`, `color/mo` | 🔁 → đợt 1, cổng đầy; khách chạm 🔁 → đọc V8 | đội trưởng / khách ⏳ | button «Thử lại», button «Về làng» | AC 5-2, 5-11 |
| Tạm dừng | Màn Dừng có sẵn, ẩn ba khối sai (DQ-4) | `color/chu` | ▶ Tiếp tục → chạy tiếp đúng chỗ | một mình | button «Tiếp tục» (`resume`) | AC 8-1 |

### 5.1 Ba mức cổng (ngưỡng theo `gateStage`)
| Mức | Hình cổng | Thanh | Viền khung | Thêm |
|---|---|---|---|---|
| Lành > 60 | `gate_icon_whole` | mép phẳng, trơn | liền | — |
| Nứt 31–60 | `gate_icon_cracked` | mép răng cưa, một vết nứt | liền | đĩa báo một lần |
| Sắp vỡ ≤ 30 | `gate_icon_breaking` | mép răng cưa, hai vết nứt, viền thanh đứt | đứt | dấu ! trên hình cổng, đĩa báo một lần |

Hình cổng trong khung và trong đĩa báo 🏰❗: một khung `gate_icon_<mức>`, nền sáng đã nằm trong hình nên không vẽ thêm nền. Cổng to ở màn Thắng, Thua vẫn ghép bốn khung `gate_<mức>_0..3`. Bị đánh: đoạn vừa mất hiện trắng 300 ms.

### 5.2 Dấu đợt và icon quái
- Chưa tới: vòng mảnh rỗng. Sắp tới (chuẩn bị): vòng trắng dày, rỗng. Đang đánh: vòng trắng dày, có chấm giữa. Xong: đĩa đầy có ✓.
- Boss: vương miện `icons_ui/crown`. Tới lượt: vòng trắng dày. Xong: đĩa đầy.
- Icon quái: khung `idle_down/00` của từng loại, mỗi loại một hình, xếp cận chiến → bắn xa → giáp, mũi `>` đứng trước. Trước boss: quái cận chiến của vùng, vương miện trên đầu.
- Ở cửa quái trên map: bỏ nhãn «×n» trong `drawQueue`; trước boss vẽ `queue_slot_boss` và quái cỡ 1,1 ô (ảnh 04). `holdQueue` đang trả rỗng ở quãng này, Dev cần thêm.

### 5.3 Đĩa báo
Một chỗ, mỗi lúc một đĩa, không nhận chạm, không chữ: 🌊 và 👑 hiện 1,5 giây, 🏰❗ hiện 3 giây. 🏰❗ thắng 👑, 👑 thắng 🌊. Dấu 🌙 của Sát Thủ dời phải 54 px như khi có dấu vai.

### 5.4 Quái bắn cổng
- **Đạn:** hình `projectile_side` của chính loại quái, cao 0,6 ô, viền trắng mảnh, đuôi ba tới bốn chấm trắng viền tối. Bay thẳng từ miệng quái tới mặt trái cổng trong 350 ms, chạm đúng lúc máu bị trừ.
- **Chỗ trúng:** khung `hit_gate` (sao trắng tám cánh viền tối, trong vòng trắng), vẽ 0,9 ô, tâm ở mặt trái cổng, giữ 200 ms rồi tắt. Quái cận chiến và boss đánh cổng cũng dùng dấu này, không có đạn.
- Chỉ là hình: không va chạm, khiên không chặn (AC-3-7). Không phát dấu «báo đòn» cam, để bé không né nhầm.
- Nhiều con cùng trúng: mỗi con một dấu, nhưng cổng chớp vẫn theo nhịp chung ≤ 3 lần/giây (`PULSE_GAP`).

### 5.5 Giảm chuyển động
Đạn không bay: vẽ đường chấm liền từ quái tới cổng 300 ms. Dấu trúng hiện và tắt, không phóng. Không vệt trắng trên thanh, không chớp. Đĩa báo hiện, tắt ngay. ▶ không nhấp nháy ở mọi chế độ.

### 5.6 Bé ngã
Dùng nguyên lớp `partyMarks`: 💤, vòng cam rút dần theo 8 giây, vòng xanh lá khi bạn đỡ. Một mình cũng vậy, chỉ không có vòng xanh. Khung cổng vẫn sáng. **Dev bỏ hai câu báo** «Bạn ngủ rồi 💤 — chờ bạn đỡ dậy!» và «Bạn được đưa về điểm an toàn…» trong chế độ này: không có trong US và sai khi chơi một mình.

### 5.7 Phím và tay cầm
| Chỗ | Thứ tự | Bàn phím | Tay cầm |
|---|---|---|---|
| Trong ván | ▶ không nằm trong thứ tự Tab, như mọi nút HUD | E = ▶ lúc chuẩn bị; đang cạnh bạn ngã thì E là đỡ bạn | R1, cùng luật với E |
| Thắng, Thua | 🔁 (đứng sẵn) → 🏠 | mũi tên hoặc Tab, Enter; Esc = 🏠 | cần hoặc phím hướng, ✕; ○ = 🏠 |
| Thắng, Thua của khách | 🏠 (đứng sẵn) → 🔁 mờ | như trên | như trên |
| Tạm dừng | như màn Dừng nay | Esc = chơi tiếp | Options |

Nút «Dùng» trên màn cảm ứng không bắt đầu đợt. Khung viền đang đứng: `data-pad-nav` có sẵn.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Khung cổng | ba mức | khách chờ ảnh mạng đầu: khung trống, không vẽ thanh rỗng | N/A: cổng có suốt ván | N/A: thang 0..100 | 0 điểm: thanh trống, sang Thua | khung trống | thiếu atlas: vẫn có thanh, bỏ hình cổng | N/A: mọi bé cùng xem |
| Dấu đợt | 4 dấu | khung trống | 🔁: về dấu 1 | N/A: luôn 3 + 1 | N/A: luôn 4 | khung trống | vẽ bằng nét, chỉ vương miện cần hình: thiếu thì để vòng to | N/A: mọi bé cùng xem |
| Icon quái đợt tới | 1–3 loại | đang đánh boss: không hiện | đợt ra: đổi sang đợt sau | N/A: nhiều nhất 3 loại | không hiện mũi > | hình lùi sẵn có | hình lùi sẵn có | N/A: mọi bé cùng xem |
| Nút ▶ | sáng | ngoài quãng chuẩn bị: ẩn | đợt ra: ẩn | N/A: không chữ | N/A: nút | ẩn tới khi biết ai là đội trưởng | N/A: vẽ bằng nét | khách: mờ + ⏳; lên chủ thì sáng ngay |
| Thưởng ở màn Thắng | túi vàng + số, danh hiệu | lần sau: chỉ túi vàng | N/A: đã ghi | vàng 5 chữ số vẫn một dòng | N/A: luôn có vàng | ⏳ thay số | theo thông báo lỗi lưu sẵn có | bé vắng lúc thắng: không thấy màn này |
| Hàng ảnh đội | 2–3 bé, 👑 đội trưởng | một mình: bỏ hàng | bạn rời: bỏ ảnh | N/A: không tên | N/A: có mình | khung nghề | khung nghề | chỉ xem, không có 👢 |

## 7. Luồng và câu chữ
| Luồng | Bước | Nhánh lỗi / quay lại |
|---|---|---|
| Bắt đầu đợt | Chuẩn bị → vào ô vai hoặc chạm ▶ → 🌊, Đang giữ | khách chạm ▶: đọc V8, không đổi gì |
| Giữ cổng | quái đánh → thanh tụt, dấu trúng → hết quái → Chuẩn bị | cổng 0: Thua |
| Thử lại | Thua → 🔁 → Chuẩn bị đợt 1 | khách: 🔁 mờ ⏳; 🏠 rời riêng; đổi chủ thì 🔁 sáng cho chủ mới |
| Nghỉ tay | ⏸ → Tạm dừng → ▶ Tiếp tục | quá 150 giây mất mạng: về làng, V11 |

Chữ mới trên màn, đều lấy từ US: «Thắng!», «Thử lại», «Về làng», «Người Giữ Cổng». Ở màn Thắng nút 🔁 không có chữ vì US không cho câu nào.

## 8. Hình đã vẽ thêm (K-260101-216, nhánh `art/102-hold-icons`)
Cùng nằm trong atlas `props_hold` (gói `core`), có bản 1× và 2×.

| Khung | Cỡ nguồn | Hiện ở 667 / 932 | Nhận ra không cần màu |
|---|---|---|---|
| `gate_icon_whole` | 48×96 | 24×50 / 28×58 | liền khối, hai trụ đủ, lõi sáu cạnh nguyên |
| `gate_icon_cracked` | 48×96 | 24×50 / 28×58 | lõi gãy chéo, hai nửa trượt lệch, trụ trên sứt một góc |
| `gate_icon_breaking` | 48×96 | 24×50 / 28×58 | hai khúc rời, thép tối, khoảng trống ở giữa để đặt dấu «!» |
| `hit_gate` | 64×64 | 0,9 ô | sao trắng trong vòng đứt |
| `title_gate` | 64×64 | 30×30 | khiên mang hình cổng, hai cánh thép |

Huy hiệu danh hiệu dùng `title_gate`, không dùng `role_shield` như ảnh mẫu. Ảnh mẫu ở mục 9 chụp trước khi có các hình này; `hinh_moi.png` và `khung_hud_hinh_moi.png` là bản mới.

## 9. Ảnh và số đo
| Ảnh | Trạng thái |
|---|---|
| `667_1_be.webp`, `932_1_be.webp` | 01, 02, 04..12, 14 |
| `667_3_be.webp`, `932_3_be.webp` | 01..10, 12, 13, 15 |
| `667_xam.webp`, `932_xam.webp` | ba mức cổng, boss, chuẩn bị, thua ở ảnh xám |
| `nen_va_mau.webp` | HUD hiện nay cạnh mẫu, cùng cảnh |
| `hinh_moi.png`, `khung_hud_hinh_moi.png` | năm hình mới: phóng to, cỡ thật, ảnh xám; đặt trong khung HUD 667 |

01 chuẩn bị đầu · 02 đã chọn ô · 03 khách · 04 trước boss · 05 lành · 06 nứt · 07 sắp vỡ · 08 boss · 09 ngã · 10 thắng lần đầu · 11 thắng lại · 12 thua · 13 thua của khách · 14 tạm dừng · 15 tay trái.

**Đã đo bằng máy:** 50 ảnh (48 trạng thái có lớp mẫu, 2 ảnh Dừng nguyên bản). Trong 48: 0 lần khung cổng, ▶, đĩa báo đè lên nút, bản đồ nhỏ, khung máu, hàng đội; 0 nút dưới 44 px; 0 cuộn dọc; 0 bảng tràn. Tôi đã tự xem từng ảnh.

**Còn che, chấp nhận:** ở 667, khi bé đứng ô 🛡 thì ô ⚔️ nằm khuất sau hàng nút trên (máy quay hiện nay); ▶ che một góc ô ➕, tay trái thì che gần hết ô này và bé đứng trong đó, chỉ lúc chuẩn bị.

**Chưa kiểm:** máy thật; bé thật; vùng khác Rừng; vùng an toàn dưới 21 px; máy tính không cảm ứng; đạn khi đang chuyển động (ảnh tĩnh). Ảnh 03, 13 chụp từ máy đội trưởng rồi vẽ nút kiểu khách. Ảnh chụp dừng luật, vị trí quái và máu cổng do tôi đặt.

## 10. Câu đã chốt
Jarvis chốt theo mặc định đề xuất, 02/01/2027.

| Mã | Câu hỏi | Quyết định | Ai chốt |
|---|---|---|---|
| DQ-1 | Thẻ giao ghi «về sảnh», US ghi 🏠 «Về làng» | theo US | Jarvis |
| DQ-2 | Nút «Gợi ý» chỉ đường tới lối thoát, map này không có lối thoát | giữ nút, bấm không ra mũi tên hay câu sai | Jarvis |
| DQ-3 | Nút «Giúp bạn» hiện cả khi ván một ghế, đứng trên chân cổng ở 667 | ẩn khi một ghế, có bạn thì giữ chỗ cũ | Jarvis |
| DQ-4 | Màn Dừng (ảnh 14) đang ghi sai cho trò này: «Mở cổng ra khỏi map», «Ra lối thoát», «Trời tối, chỉ nhìn được gần» | ẩn ba khối Nhiệm vụ, Chú ý, Việc phụ; giữ «Quái ở đây», bản đồ và hàng nút | Jarvis |

**Lỗi có sẵn gặp trên đường (không sửa):** đội 3 bé, hàng bạn đồng đội đè lên viên đo cỗ máy dưới khung trạng thái, ở cả hai cỡ.

## Căn cứ quyết định
Đọc US, TECH, mã HUD; đo khung thật rồi mới đặt. Phương án bỏ ghi ở mục 2. Giả định: bé nối hình cổng trong khung với cổng trên map. Độ tin cậy: vị trí và cỡ cao (đo bằng máy); ba mức đọc được ở ảnh xám khá (tôi tự xem); giờ hiện đĩa báo và tốc độ đạn thấp (chưa chạy thật).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-02 | Mẫu được duyệt; DQ-1..4 chốt theo mặc định; năm hình mới ở mục 8 thay hình tạm (mục 5.1, 5.4) | (Designer) Dom |
| v1.00 | 2027-01-02 | Mẫu HUD trong ván, thắng, thua, tạm dừng, bé ngã; 1 và 3 bé; 667×375 và 932×430 | (Designer) Dom |
