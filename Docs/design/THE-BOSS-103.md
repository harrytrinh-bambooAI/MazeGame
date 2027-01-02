Phiên bản: v1.00 · 2027-01-02

# Design spec — Thẻ giới thiệu boss · #58 (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-298 · (Designer) Heather (DES-2).
- Mục tiêu: vào trận là bé biết ngay boss nào, thanh máu ở đâu, mà vẫn chạy và đánh được.
- Nguồn: `US-103-GON-MAT.md` v1.01 mục 3; PD-1127; `UX-REVIEW-093.md` UX-06; mã `wip/103-next` (`HudScene`, `sim/boss/base.ts`, `resolveLevel.ts`).
- Xong khi: dựng đúng ảnh mẫu `.claude/boards/K-298/58-*` (667×375 và 932×430).
- Ngoài phạm vi: nhạc, quay máy, dừng game, hình boss mới, trùm nhỏ của «Giữ Cổng» và «Giữ Đèn», bản thử 3D.

**Khi lệch nhau:** spec này thắng ảnh mẫu. Ảnh ghép từ hình thật của game bằng công cụ vẽ, chưa phải ảnh chụp game; nền luôn vẽ Rừng cho cả 5 boss.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| AC-103G-58-1 thẻ 1,5 s, một lần trong ván | B1 Thẻ boss | |
| AC-103G-58-2 thanh máu từ đầu | B2 Thanh máu | |
| AC-103G-58-3 không dừng, không nhận chạm, không che | B1 Thẻ boss | |
| AC-103G-58-4 giảm chuyển động | B2 Thanh máu | Không có thẻ |
| AC-103G-58-5 chơi chung, nối lại | B1 Thẻ boss | |
| AC-103G-58-6 tên dài nhất ≤ 2 dòng | B1 Thẻ boss | Đã đo, mục 9 |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Hang boss (`boss:<vùng>…`) | Ván bắt đầu chạy → thẻ vào, thanh máu đầy hiện cùng lúc → 1,5 s thẻ tắt, thanh ở lại | Boss thức sau đó: không hiện thẻ lần hai |
| Mê cung cốt truyện | Boss thức (`bossAwake`) → thẻ + thanh máu cùng lúc, toast «… thức giấc!» giữ | Chạy ra xa rồi quay lại: không hiện lại |
| Dựng lại HUD (xoay máy, đổi cỡ) | Thẻ đang hiện thì bỏ, không phát lại | Thanh máu vẽ lại như đang có |
| Nối lại, vào giữa ván | Boss đã thức: coi như đã xem thẻ, chỉ có thanh máu | Ở hang mà boss còn ngủ: có thẻ |
| Đổi đội trưởng | Dấu «đã xem» nằm ở máy mỗi bé nên không hiện lại | N/A: không có lỗi riêng |

## 3. Token dùng trong spec
| Token | Giá trị | Nguồn |
|---|---|---|
| `color/plate` | #181B3C | nền bảng đang có (`drawer-bg`) |
| `color/ink` | #14122B | `--bg` |
| `color/boss` | `gateColor` của vùng | `regions.json` |
| `size/card` | 667: 280×80 (`hud6`: 276×58) · 932: 320×92 | px màn hình |
| `size/art` | cao tối đa 667: 100 · 932: 116; rộng tối đa 116 | |
| `size/slant` | 14 px (cạnh trên lệch phải) | dáng truyện tranh |
| `font/boss` | Baloo 2, 800, 24 px, tự thu từng 1 px tới khi vừa 2 dòng, sàn 12 px | `FONT_TITLE` |
| `time/in` | 0,18 s (Cubic.out) | |
| `time/hold` | 1,14 s | |
| `time/out` | 0,18 s | tổng 1,5 s |

## 4. Cặp màu chữ / nền
| Cặp | Chữ / icon | Nền | Cỡ |
|---|---|---|---|
| Tên boss (viền mực 2 px) | #FFFFFF | #181B3C | lớn |

## 5. Màn → component → token → hành vi → trạng thái
| Màn | Component | Token | Hành vi | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| B1 Thẻ boss | Khung hình bình hành: viền mực 2 px, viền màu vùng 3 px, lòng `color/plate`; ô trái rộng 118 tô màu vùng 28 % | `size/card`, `size/slant`, `color/boss` | Giữa khe trống giữa cần ảo và nút «Dùng», đáy cách đáy màn 69 px (667) và 74 px (932), cộng `--sa-b`. Vào: trượt 24 px từ trái + hiện dần; ra: mờ dần tại chỗ | Vào, đứng, ra | N/A: vẽ trên canvas; tên boss đã có ở thanh máu và toast | Chỗ duy nhất trống ở mọi số bé: trên là thanh boss và nhân vật, trái là bản đồ và chân dung bạn, phải là nút |
| B1 Thẻ boss | Hình boss: `boss_<id>` khung `idle_down/00`, riêng Gấu Rêu `idle_side/00` | `size/art` | Cắt sát hình, giữ tỉ lệ, chân cách đáy thẻ 4 px, tâm cách mép trái 62; được nhô lên trên thẻ | Đứng yên, không chạy clip | N/A: hình trang trí | Dùng hình sẵn có; Gấu nhìn nghiêng rõ dáng hơn |
| B1 Thẻ boss | Tên boss `boss.displayName` | `font/boss` | Vùng chữ từ x = 124 (932: 128) tới mép phải trừ 20, căn giữa, dòng cao 1,12 lần cỡ chữ | 1 dòng, 2 dòng | N/A: như khung thẻ | AC-103G-58-6 |
| B2 Thanh máu | `bossBar` đang có | N/A: giữ màu, chỗ | Ở hang: hiện từ đầu cả khi boss ngủ, ghi tên như đang có. Ở mê cung: hiện khi boss thức như nay | Ngủ: đầy; còn lại như đang có | N/A: như đang có | Chỉ đổi điều kiện `show` trong `updateBossBar`: thêm «là hang» |

**Tầng vẽ:** trong `HudScene`, độ sâu trên bản đồ nhỏ, dưới lớp nút (nút là DOM). Không `setInteractive`, không tạm dừng ván. Tạm dừng hoặc mở Balo: đồng hồ thẻ dừng theo cảnh.

**Một lần trong ván:** giữ dấu ở `MazeScene` (không ở `HudScene`, vì HUD dựng lại khi đổi cỡ).

**Tay trái:** khe lật bên, thẻ theo khe mới, hình boss vẫn ở bên trái thẻ. **Máy tính, không nút cảm ứng:** giữa ngang màn, đáy thẻ ở 82 % chiều cao, cỡ 932.

**Khe hẹp hơn thẻ + 12 px** (máy nhỏ, vùng an toàn lớn): thu cả thẻ theo tỉ lệ cho vừa khe.

**2–6 bé:** giống nhau. Toast «… thức giấc!» hai dòng nằm dưới thẻ, cách 9 px ở 667 và 31 px ở 932. 

**Đội có lưới 6 chân dung (`hud6`) ở 667:** lưới rộng tới x = 224 và thấp tới y = 295 nên thẻ dời sang phải: khung 276×58, x từ lưới + 8 (232) tới 508, đáy cách đáy màn 81 px (trên nút «Dùng»), hình cao tối đa 92, tên tối đa 22 px. Ảnh `58-9`. Ở 932 lưới dừng ở x = 239, thẻ thường không chạm nên giữ nguyên. Tay trái: lật gương, mép phải thẻ cách lưới 8.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Thẻ boss | Hình + tên | Ván không có boss: không thẻ | Boss bị hạ trong 1,5 s: thẻ tắt ngay | «Hình vọng Rồng Vành Nhật Thực · Rất khó»: 14 px, 2 dòng ở 667 | N/A: luôn có tên | Hình boss đã nạp cùng màn | Thiếu hình: chỉ tên, căn giữa cả thẻ | N/A: không có quyền |
| Thanh máu | Như đang có | Không có boss: không thanh | Boss hạ: ẩn như đang có | Như đang có | N/A: luôn có máu | N/A: dữ liệu trong máy | N/A: không tải | N/A: không có quyền |

## 7. Chỗ dùng lại trong mã
`HudScene.updateBossBar`, `placeBossBar`, `touchUi.geometry()` (khe trống), `placePrompt` (cách tính khe), sự kiện `bossAwake` của `MazeScene`, `bossLevelId` (nhận ra hang), `frameSource` (hình). Boss thức có sẵn 1,2 s chưa đánh (`base.ts` case `dormant`) nên thẻ không làm bé mất lượt né.

## 8. DQ mở
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | B1 | Ở hang, thẻ hiện lúc vào màn hay lúc boss thức? AC ghi «vào trận boss» | Lúc vào màn, cùng thanh máu | PO (Mia) | TẠM |
| DQ-2 | B1 | Tên trên thẻ có kèm độ khó («· Rất khó», «Hình vọng …») không? | Có, dùng đúng `displayName` để khớp thanh máu | PO (Mia) | TẠM |

## 9. Căn cứ quyết định
Đã đọc US, PD, mã và dựng đủ 5 boss. Đo bằng phông thật: 5 tên thường đều 24 px, 1 tới 2 dòng; tên dài nhất kèm độ khó 14 px ở 667, 17 px ở 932, 13 px với lưới 6 bé ở 667, đều 2 dòng. Khung thẻ không chạm nút, cần ảo, khung nhân vật ở cả hai cỡ (tính từ chỗ nút trong ảnh game thật). Phương án khác: thẻ lớn giữa màn; bỏ vì che nhân vật lúc bé vẫn phải chạy. Thẻ có thể che vật ngay dưới chân bé trong 1,5 s. Chưa chạy trong trình duyệt. Tin cậy: khá (80 %).

## Lịch sử
- v1.00 · 2027-01-02 · (Designer) Heather · bản đầu, K-260101-298.
