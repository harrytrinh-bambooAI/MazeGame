Phiên bản: v1.00 · 2027-01-02

# Design spec — Đồ bay vào HUD, lên cấp · #63 (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-298 · (Designer) Heather (DES-2).
- Mục tiêu: bé thấy vàng và đồ đi đâu mà không phải đọc chữ; lên cấp thấy ngay trên người nhân vật.
- Nguồn: `US-103-GON-MAT.md` v1.01 mục 7; PD-1132; `UX-REVIEW-093.md` UX-16; mã `wip/103-next` @ `6794dc71`.
- Xong khi: dựng đúng ảnh mẫu `.claude/boards/K-298/63-*` (667×375 và 932×430).
- Ngoài phạm vi: vàng thưởng nhiệm vụ, màn chiến thắng, bản thử 3D (`?r3d`), luật rơi đồ, tự bán, tự mặc.

**Khi lệch nhau:** spec này thắng ảnh mẫu. Ảnh ghép từ hình thật của game bằng công cụ vẽ, chưa phải ảnh chụp game.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| AC-103G-63-1 vàng bay, «+N» cộng dồn | M1 Vàng | |
| AC-103G-63-2 đồ về Balo, món tự bán thành vàng | M2 Đồ | |
| AC-103G-63-3 lên cấp | M3 Lên cấp | |
| AC-103G-63-4 toast cảnh báo, hướng dẫn | không UI: giữ nguyên | |
| AC-103G-63-5 giảm chuyển động | M4 Đứng yên | |
| AC-103G-63-6 chơi chung | M1 Vàng | M2, M3 cũng vậy: mỗi máy chỉ vẽ phần của bé mình |
| AC-103G-63-7 không che, không nhận chạm | M1 Vàng | Tầng vẽ ở mục 5 |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Được vàng | Quái hạ hoặc rương mở → đồng vàng hiện ở chỗ đó → bay về ô vàng → ô vàng đổi thành «+N» → 1 s sau lần cộng cuối thì về tổng | Không được vàng (0) hoặc thưởng trùng: không vẽ gì |
| Được đồ | Món giữ hiện ở chỗ rơi → bay về nút Balo → nút nảy một nhịp | Món tự bán: hình món 0,12 s rồi thành đồng vàng, đi luồng trên |
| Lên cấp | Vòng sáng và cột sáng trên nhân vật + số cấp mới 1 s | Lên nhiều cấp một lúc: chỉ hiện số cuối |
| Rời ván giữa chừng | Đang bay mà đổi màn, tạm dừng hoặc mở Balo | Đổi màn: xoá hết, không phát lại. Tạm dừng, mở Balo: dừng theo ván |
| Nối lại sau rớt mạng | Không phát lại hiệu ứng cũ | Ô vàng và cấp hiện thẳng số mới |

## 3. Token dùng trong spec
| Token | Giá trị | Nguồn |
|---|---|---|
| `color/gold` | #FFD23F | `COLORS.gold`, `goldText` |
| `color/ink` | #14122B | `--bg` |
| `color/flash` | #FFF4C2 | màu điểm sáng `FxView` đang dùng |
| `size/coin` | 26 px → 18 px khi tới nơi | |
| `size/item` | 32 px → 22 px, trong đĩa nền `color/ink` 88 %, đường kính 40 px, viền 2,5 px màu độ hiếm | |
| `size/level` | số 60 px, hình cấp 48 px (932: nhân 1,1) | |
| `time/pop` | 0,08 s | |
| `time/fly` | 0,52 s, vào ra êm (Sine.inOut) | tổng 0,6 s, dưới trần 0,8 s của AC |
| `time/hold` | 1 s | AC |
| `font/num` | Be Vietnam Pro 800, cỡ `goldText` đang có (19) | `HudScene` |
| `font/level` | Baloo 2, 800 | `FONT_TITLE` |

Mọi số px là px màn hình (CSS); trong `HudScene` nhân với `W / canvasRect.width`.

## 4. Cặp màu chữ / nền
| Cặp | Chữ / icon | Nền | Cỡ |
|---|---|---|---|
| «+N» trong ô vàng | #FFD23F | #14122B | thường |
| Số cấp (viền mực 4,5 px) | #FFD23F | #14122B | lớn |

## 5. Màn → component → token → hành vi → trạng thái
| Màn | Component | Token | Hành vi | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| M1 Vàng | Đồng vàng `icons_core/coin` | `size/coin`, `time/pop`, `time/fly` | Mỗi lần nhận thưởng một đồng. Đường cong bậc hai: S chỗ rơi, D tâm icon vàng, điểm kéo C = (lớn hơn của «mép phải khung + 40» và «Dx + 0,45·(Sx − Dx)»; Dy + 8) | Bay, tới nơi | N/A: hình trang trí, không vào cây đọc | Đường này vào ô vàng từ bên phải, không đi qua thanh máu, mana (mục 9) |
| M1 Vàng | Ô vàng `goldText` | `color/gold`, `font/num`, `time/hold` | Khi đồng tới: chữ tổng **đổi thành** «+N», nảy 1 → 1,22 → 1 trong 0,18 s. Đồng tới tiếp trong 1 s: cộng vào N, nảy lại, tính lại 1 s. Hết thì về tổng mới | Tổng, «+N» | N/A: chữ trên canvas như đang có | Hiện ngay trong ô nên không cần thêm chỗ, không đè hàng đồng đội hay thanh boss |
| M1 Vàng | Số «+N vàng» nổi trên sân | N/A: bỏ | Bỏ ở ba chỗ: quái, rương, boss. «+N EXP» giữ | N/A: đã bỏ | N/A: đã bỏ | Hai số vàng cùng lúc thì bé không biết nhìn đâu |
| M2 Đồ | Hình món trong đĩa | `size/item`, `time/pop`, `time/fly` | S chỗ rơi, D = giữa cạnh dưới nút Balo + 12 px, C = (Dx; giữa Sy và Dy, không cao hơn Dy + 30). Nhiều món cách nhau 0,09 s | Bay, tới nơi | N/A: hình trang trí | Dùng lại icon món của toast hiện nay |
| M2 Đồ | Nút Balo đang có | N/A: giữ màu nút | Nảy 1 → 1,08 → 1 trong 0,16 s mỗi khi món tới | Như đang có, kể cả lúc khoá trong phòng | button "Balo", không đổi | Chỉ phóng hình, không đổi vùng chạm |
| M2 Đồ | Món tự bán | `size/item`, `size/coin` | Hình món 0,12 s tại chỗ rơi, rồi đồng vàng bay. Tiền gộp chung «+N» của lần nhận đó, không cộng hai lần | Món, đồng vàng | N/A: hình trang trí | `RewardResult.gold` đã gồm tiền tự bán |
| M3 Lên cấp | Vòng sáng + cột sáng trên nhân vật | `color/flash`, `color/gold` | Vòng 80×26 đi từ chân lên đầu 0,45 s; cột rộng 84, cao 150, vàng mờ dần lên trên, tắt cùng số. Đi theo nhân vật. Hạt 24 và tiếng đang có giữ nguyên (đơn vị thế giới) | Đứng, chạy, đánh, gục đều như nhau | N/A: hình trang trí | Không dùng clip `levelup` có sẵn: clip quay mặt xuống và đứng yên, sẽ làm khựng bé đang đánh |
| M3 Lên cấp | Hình cấp `icons_core/exp` + số cấp | `size/level`, `font/level`, `time/hold` | Giữa nút Balo theo chiều ngang, tâm cách đáy nút 36 px. Vào 0,18 s (1,5 → 1), đứng 0,64 s, mờ 0,18 s | Có thanh boss: tâm dời xuống dưới tên boss 22 px, cỡ 40 | N/A: chữ trên canvas; cấp đã có ở khung nhân vật | AC-103G-63-3 |
| M4 Đứng yên | Ô vàng, món, số cấp, cột sáng | `time/hold` | Không bay, nảy, hạt, vòng. Ô vàng đổi thẳng «+N» 1 s. Món hiện 1 s ngay dưới nút Balo; từ 2 món thì xếp ngang, tối đa 3, cách 44 px. Cột sáng và số cấp hiện 1 s rồi tắt | Lên cấp cùng lúc với đồ: số cấp trước, món sau khi số tắt | N/A: như các hàng trên | AC-103G-63-5 |

**Tầng vẽ:** tất cả nằm trong `HudScene` (trừ vòng và cột sáng trong `MazeScene`), không gọi `setInteractive`. Nút cảm ứng, cần ảo và toast là lớp DOM nằm trên canvas nên vật bay luôn chui **dưới** chúng. Vật bay vẽ trên khung trái và bản đồ nhỏ.

**Giới hạn:** tối đa 10 vật bay cùng lúc (dùng lại đối tượng, như `numbers` của `FxView`). Quá 10: không vẽ vật mới, tiền vẫn cộng vào «+N», nút Balo vẫn nảy.

**Toast bỏ khi đang trong ván (màn `playing`):** `out.value.summary.text`, «tên · Cấp N» khi nhận thưởng, «🧥 tên · Cấp N» khi tự mặc, «Lên cấp N!». Ở ngoài ván giữ như cũ. Toast «Mở khoá kỹ năng…», nhặt chìa, nhiệm vụ xong: giữ.

**Cỡ màn:** 667 và 932 dùng cùng quy tắc; toạ độ lấy từ ô vàng, nút Balo và khung thật nên tự theo `--sa-*`, tay trái và máy tính. Máy tính không có nút Balo cảm ứng: D là chỗ nút Balo của HUD máy tính; không có thì chip cấp trên khung nhân vật (chạm vào đó mở Balo).

**2–6 bé:** không đổi chỗ nào. Với lưới 6 chân dung, 7/154 đường ở 667 và 15/420 ở 932 lướt qua mép lưới, lâu nhất 0,11 s. Chip nhặt của bạn (`onTeamPickup`) giữ nguyên.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Vàng bay, «+N» | Một đồng, «+43» | Thưởng 0 vàng: không vẽ | Tiêu vàng lúc đang hiện: hết 1 s về tổng đúng | Từ «+10.000»: chữ thu vừa khoảng tới icon chìa | N/A: không có trạng thái rỗng | Chờ `claim` trả về rồi mới vẽ | `claim` lỗi hoặc trùng: không vẽ | N/A: không có quyền |
| Đồ bay | Hình món | Không có món: không vẽ | Món bị bán sau đó: không đổi | N/A: không chữ | N/A: không có trạng thái rỗng | Như trên | Thiếu hình: dùng hình loại đồ (`itemIconFrame` đang làm) | Balo khoá trong phòng: vẫn bay về nút |
| Số cấp | Số mới | Không lên cấp: không có | N/A: cấp không giảm | 2 chữ số là dài nhất | N/A: luôn có số | N/A: dữ liệu trong máy | N/A: không tải | N/A: không có quyền |

## 7. Chỗ dùng lại trong mã
| Việc | Chỗ |
|---|---|
| Chỗ rơi và số vàng | `MazeScene` case `enemyDefeated`, `chestOpened`, `bossDefeated` (đang gọi `fx.number(… vàng)`) |
| Danh sách món, `autoSold`, `templateId`, `rarity` | `RewardResult.items`, chỗ toast trong `App.claim` |
| Đổi toạ độ sân → HUD | phép tính `cam.worldView` trong `HudScene.updateHint` |
| Mẫu vật bay về ô HUD | `HudScene.onTeamPickup` |
| Lên cấp | `bus 'levelUp'`, `MazeScene.onLevelUp` |
| Đáy thanh boss | `HudScene.bossCover()` |

## 8. DQ mở
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | M1 | Vàng thưởng nhiệm vụ («Hoàn thành … +N vàng») có bay không? AC chỉ nói quái và rương | Không bay; toast nhiệm vụ giữ | PO (Mia) | TẠM |
| DQ-2 | M2 | Nút tự mặc đồ trong ván: bỏ toast «🧥» rồi thì có cần dấu món đã được mặc không? | Không thêm gì; số ⚡ trên khung đã đếm lên và đổi màu xanh | PO (Mia) | TẠM |
| DQ-3 | M3 | Ở Làng (cũng là màn `playing`) có áp không? | Có, để một quy tắc | PO (Mia) | TẠM |

## 9. Căn cứ quyết định
Đã đọc US, PD, UX-REVIEW, mã. Đã thử bằng máy tính: 378 đường ở 667 và 878 đường ở 932 (chỗ rơi cách nhau 15–20 px), **0 đường chạm thanh máu, mana** của khung trái; 44 đường ở 932 chui dưới nút vì chỗ rơi sát nút. Phương án khác cho «+N»: số nổi cạnh khung; bỏ vì đè thanh boss hoặc thanh máu bạn. Chưa đo khung hình, chưa chạy trong trình duyệt. Tin cậy: khá (80 %).

## Lịch sử
- v1.00 · 2027-01-02 · (Designer) Heather · bản đầu, K-260101-298.
