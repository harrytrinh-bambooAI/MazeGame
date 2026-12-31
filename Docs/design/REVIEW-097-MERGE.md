# REVIEW-097-MERGE · Soát bản gộp Dược Sĩ + Giáp Cỗ Máy trước khi vào `release/0.9.7`
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-788

Nguồn: `origin/integrate/097-giap` = `dba7ae06`, gộp từ `b026a23b` (`feat/duoc-si-097`) và `7b3ce3aa` (`feat/giap-t4-097`), cờ `t4Live` tắt. So với bản đang phát hành `v0.9.6` (`49a957c2`). Mọi `tệp:dòng` theo `dba7ae06`. Chỉ báo lỗi, không sửa mã.

## Kết luận: **Gộp được `dba7ae06` vào `release/0.9.7`**
- `release/0.9.7` (`e42c0bab`) là tổ tiên của `dba7ae06`: gộp thẳng, không xung đột.
- Không có lỗi Cao hay Trung bình mới. 5 điểm Thấp, không điểm nào chặn gộp.
- Điều kiện kèm theo:
  1. Kết quả e2e của Helen là cổng riêng, vẫn phải đạt trước khi phát hành.
  2. Giữ `t4Live: false` (`src/content/data/talents.json:4`). Bản soát này không cho phép bật tầng 4: các điểm cân bằng H1, H2 của `REVIEW-GIAP-C3C5.md` vẫn chặn.
- Điểm Trung F1 của `REVIEW-097-FIXES.md` (thưởng bộ đồ khi chơi chung) vẫn còn trong bản gộp. Lỗi có sẵn từ 0.9.6 và đã dời sang 0.9.8 (K-251231-771), nên không tính là điều kiện.

## Phát hiện
| # | Mức | Tệp:dòng | Cách tái hiện | Có sẵn từ `v0.9.6`? | Đề xuất |
|---|---|---|---|---|---|
| M1 | Thấp | `src/party/link.ts:116` | Bé Kem rời hẳn, bé Moi vào phòng nhận đúng số ghế đó, rồi chủ phòng rời. Ở chủ mới, Thẻ Đội đổi "Kem, cấp 19, cung" thành "Moi, cấp 30, Hộ Vệ". Bản sửa F4 (`link.ts:273`) chỉ chặn ở chủ phòng cũ. Ván không đổi vì anh hùng của Kem vẫn bị gỡ | Mới, từ `28ba0039` (K-756) | Không lấy hồ sơ mới cho ghế mà anh hùng đã rời hẳn (Justin) |
| M2 | Thấp | `src/party/link.ts:21`, `:841` | Tin tới chủ phòng sau hơn 3 giây: bé thấy "Chưa nhanh thêm được", rồi giày hoặc khiên vẫn có tác dụng mà không mất món. Bấm lại thì trừ đúng 1 | Mới, từ `85eba2f7` | Chấp nhận: sai lệch có lợi cho bé |
| M3 | Thấp | `src/party/link.ts:826`, `src/app/App.ts:1049` | Trong lúc chờ, bấm lần hai (hoặc bấm món kia) bị từ chối kèm câu sai "Chưa nhanh thêm được" / "Chưa cần thêm khiên", dù lần đầu sắp thành công. Rời ván lúc đang chờ cũng hiện câu này. Số món vẫn trừ đúng | Mới, từ `85eba2f7` | Khi đang chờ thì không hiện câu nào (Justin) |
| M4 | Thấp | `src/party/link.ts:834` | Bé nhặt 🛡️ trên map đúng lúc chủ phòng áp Khiên bong bóng: khiên có tác dụng nhưng món không bị trừ | Mới, từ `85eba2f7` | Chấp nhận |
| M5 | Thấp | `src/app/App.ts:1046-1055` | Một mình hoặc chủ phòng: hai lần bấm lọt vào lúc lệnh trừ món đang chạy thì **trừ 2 món**, tác dụng như 1. Tôi tái hiện bằng hai lần gọi liền nhau và lệnh giả lập 100 ms. Balo đóng ngay khi lệnh xong nên bé khó gặp | Mới trong 0.9.7, từ K-746 / K-753, không phải do bốn commit này | Chặn bấm lại khi lệnh đang chạy (Hank) |

## 1. Bản gộp có giữ đủ ý hai bên không: **có**
| Phần | Cách kiểm | Kết quả |
|---|---|---|
| Mã nguồn | Dựng lại phép gộp tự động của git rồi so với `dba7ae06` | Chỉ khác ở đúng chỗ xung đột và 2 dòng test đã biết. Không có sửa lén, không mất dòng nào |
| `src/party/link.ts:7` | Đọc | Giữ cả `enginesForParty` và `seatFromSummary` |
| `src/game/view/FxView.ts:381-394` | Đọc | Nhánh đứng yên của Giáp trước, rồi khối clip lặp của K-751; dòng `ANIMATION_COMPLETE` cũ đã bỏ |
| `art/src/skills_packs.mjs`, `CHANGELOG.md` | Đọc | Giữ cả hai bên |
| `src/sim/netSnapshotAlch.test.ts` | `tsc` | Đã thêm tham số thứ năm; `tsc` 0 lỗi |
| Atlas `fx_weapons` (99 khung), `icons_skills` (226 khung), 1× và 2× | So từng khung hình với `b026a23b`, `7b3ce3aa`, `v0.9.6` | 0 khung mất. 0 khung khác `b026a23b` và `v0.9.6`. Khác `7b3ce3aa` đúng 15 + 9 khung Dược Sĩ màu bạc hà cũ, như dự kiến |
| `public/assets/manifest.json` | So từng mục | 0 mục mất từ hai bên |

## 2. Bốn commit mới của Justin: **đạt**, còn M1 đến M4
| Tình huống (chơi chung, bé là khách) | Trừ món | Tác dụng |
|---|---|---|
| Bấm hai lần cách 200 ms, mạng trễ 1 giây | 1 | Có |
| Bấm Giày Gió rồi Khiên bong bóng trong lúc chờ | 1 giày, 0 khiên | Chỉ giày |
| Ảnh tới sau 3 giây | 0 | Có (M2) |
| Chủ phòng rời lúc đang chờ, bé vẫn là khách | 0 | Không; bấm lại được |
| Chủ phòng rời lúc đang chờ, máy bé lên làm chủ | 0 | Không; bấm lại được |
| Chủ phòng áp xong rồi mới rời | 1 | Giữ nguyên ở chủ mới |
| Rời ván lúc đang chờ | 0 | Không |
| Đang có khiên map hoặc khiên bộ đồ rồi bấm Khiên bong bóng | 1 | Có |
| Chủ phòng không áp món, khiên bộ đồ tự bật lúc chờ (90 lần, nhiều thời điểm) | 0 / 90 | Không |

- `d33564f9`: bé rớt mạng rồi nối lại với cấp và vũ khí mới vẫn được áp đúng (công 135, máu 724, nỏ). Chặn "đã rời" không chặn nhầm bé nối lại.
- `3d285fd3`: trần khiên bộ đồ giống lúc vào phòng.
- `b026a23b`: chỉ thêm test.

## 3. Cờ tắt có giống `v0.9.6` không: **phần Giáp có, trừ một điểm chủ ý**
Điểm chủ ý (K-251231-733): khi đổi chủ phòng giữa ván, cỗ máy của các bé **vẫn chạy tiếp**; ở 0.9.6 thì mất. `CHANGELOG.md` đã ghi.

| Phần | Cách kiểm | Kết quả |
|---|---|---|
| Sim | 50 ván bot × 1000 khung, 4 nghề cũ và đội 3 bé, có cỗ máy và chiêu cây, đủ cờ tầng 4; so với mã `v0.9.6` | **50 / 50 giống từng khung** |
| Golden, bitparity, armorParity | vitest 1 luồng | 118 đạt, 0 đỏ, 3 bỏ qua |
| Cây, Kho chiêu, tầng Lối, kiểu hiệu ứng (dữ liệu) | 3492 mục: 4 nghề, 9 mức cấp, nhiều bộ cờ | Do Giáp: chỉ khác một số nội bộ (cấp mở sớm 35 → 40) không hiện khi cờ tắt. Do Dược Sĩ: câu mô tả Màn Đêm đã biết |
| Cây, Kho chiêu (màn hình) | Chụp 4 nghề ở 667×375 và 932×430 trên cả hai bản | Không có nút tầng 4. Cấu trúc trang giống nhau, trừ các điểm ghi ngay dưới bảng |
| HUD trong mê cung | Chụp 1 màn, Hộ Vệ cấp 1, 932×430 | Khác 1 điểm ảnh |
| Đồ rơi, cửa hàng, món bộ | 7420 nhóm quay có hạt giống, 4 nghề cũ | 0 khác |
| Gói tin mạng | Cùng một ván 3 bé: 149 ảnh của chủ phòng đầu | 149 / 149 giống hệt `v0.9.6` |
| Chơi lẫn với `v0.9.6` | Phát chéo 1580 tin mỗi chiều, gồm cả lúc đổi chủ phòng | 0 tin bị bỏ, 0 lỗi áp ảnh ở cả hai chiều |
| Tóm tắt ghế có khoá mới `element` | Cho schema `v0.9.6` đọc, 4 nghề × 2 mức cấp | 8 / 8 nhận, khoá lạ bị bỏ qua |

Khác biệt nhìn thấy trên ảnh đều đến từ nhánh Dược Sĩ và là sửa lỗi:
- Dấu ✔ trên cây tròn và nhỏ lại (`2fa2d988`).
- Cây Sát Thủ có màu nghề.
- Dao găm có hình thay cho ô trống.

Ở Pháp Sư 667×375, công lệch 1 (135 và 134) do vũ khí đầu quay ngẫu nhiên; quay cùng hạt giống thì hai bản giống nhau.

## Lệnh kiểm
| Lệnh (ở `dba7ae06`) | Kết quả |
|---|---|
| `npx tsc --noEmit`, `node tools/check-boundaries.mjs` | exit 0; `boundaries: OK` |
| `npx vitest run` 170 tệp đích (party, net, app, giao diện cây, hình, nội dung, cỗ máy, món) | **1935 đạt, 0 đỏ, 1 bỏ qua** |
| `npx vitest run` golden, bitparity, armorParity | **118 đạt, 0 đỏ, 3 bỏ qua** |
| Gộp thử thêm `c195f620` (F1, cho 0.9.8) | Xung đột `CHANGELOG.md` và `tests/unit/partyStatSync.test.ts` (giữ cả hai khối test). `tsc` 0 lỗi, 79 / 79 test liên quan đạt |

## Chưa kiểm
- Hai máy thật qua mạng thật; phòng thử là relay giả trong vitest.
- Hiệu ứng cỗ máy trên màn hình lúc đánh. Mới kiểm bằng đọc mã, kiểu hiệu ứng và khung hình atlas.
- HUD lúc đánh boss, HUD ở cấp cao và ở 667×375.
- Bản 3D (chỉ đọc mã).
- e2e có sẵn của dự án (phần của Helen và June).
- Chơi với `t4Live` bật.

Tệp dò: `/Users/harry/.claude/jobs/51cfd598/tmp/bn788-tmp/` (`bnwait`, `bnseat`, `bnsim`, `bnui`, `bnnet`, `bnloot`, `bnshot`, `bnhud`, `atlas.py`, ảnh ở `shots/`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát bản gộp `dba7ae06` (K-251231-788) | (Tech Lead) Ben |
