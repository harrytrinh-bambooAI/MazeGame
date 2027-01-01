# REVIEW-DUOC-SI-C10 · Soát độc lập cây kỹ năng Dược Sĩ (S97-17) và 4 điểm Will tự quyết
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-713

Nguồn: `d5d86286` (Will, C10) trên `origin/feat/duoc-si-097`, đo ở đầu nhánh `ebdb6401`. Tiêu chí: `US-097-DUOC-SI.md` v1.07 và `DUOC-SI-SKILL-NUMBERS.md` v1.05 (bản v1.08 / v1.06 tới lúc đang soát, chỉ đổi 2 tên nút); `TECH-DUOC-SI-097.md` v1.05; PD-658, 659, 687, 688. Mọi `tệp:dòng` theo `ebdb6401`. Chỉ báo lỗi, không sửa mã. Không soát HUD của Charlie (K-706) và Giáp của Hank. Phần 8 bản sửa K-707 ở `REVIEW-DUOC-SI-C3C11.md` v1.01.

## Kết luận: **Gộp được `ebdb6401` vào `release/0.9.7`**
- Không còn lỗi nào ảnh hưởng bé khi `?cls3` tắt. Nghề cũ giữ 0.9.6 từng bit. `release/0.9.7` (`a7c4b702`) nằm sẵn trong nhánh nên gộp thẳng, không xung đột.
- Kết luận chỉ áp cho `ebdb6401`. Commit sau đó (HUD K-706) cần soát riêng.
- **Còn thiếu trước khi Helen đo S97-23 hoặc bật `?cls3` cho bé:** T1 (Kane quyết số Độc Chồng), T6 (hai tên nút và toast 🔒🔄 theo PD-687, 688).
- **Còn thiếu trước khi bật cờ `elements`:** T2.

## Lệnh kiểm
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `node tools/check-boundaries.mjs` | `boundaries: OK` (2 vi phạm cũ ở `cls3.test.ts` đã hết từ `ebdb6401`) |
| `npx vitest run` 83 tệp bị ảnh hưởng (alchemist*, talent*, classKit*, cls2 / cls3, link, netSnapshot*, nextRound, partyInvite, lobby, golden, bitparity, content, quest) | **985 đạt / 2 đỏ / 3 bỏ qua** (990), 944 s |
| 2 ca đỏ: `bitparity.test.ts` seed b, c | `Test timed out in 60000ms` khi máy tải 50–77, không phải lệch bit. Chạy riêng tệp này: **3 / 3 đạt**, 143 s (T7) |
| So 4 nghề cũ với mã `v0.9.6`: 10 vũ khí × 5 cấp × từng nút cây, mở hết, và hai nhánh rẽ (hiệu ứng nút, `kitCombat`, mọi chiêu ở ô, `characterStats`) | **1460 / 1460** tổ hợp giống từng byte (SHA-1 `73fe9ea1…` cả hai bên) |
| `git diff --stat v0.9.6 HEAD -- src/sim/golden` | chỉ `scenarios.ts` +1 / −1 (đã biết từ C1); `*.json` 0 dòng |
| 8 đột biến cho C10 (bản chép riêng) | 6 bị bắt, 2 lọt (bảng dưới) |

Chưa chạy: toàn bộ vitest, e2e (`talent_ring_duocsi.spec.ts`), hai máy thật.

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất | Ai sửa |
|---|---|---|---|---|---|
| T1 | **Trung** | `src/domain/character/classKit.ts:317`; `src/sim/world.ts:1943-1957` | **Nút Độc Chồng (2 điểm) làm 5 / 15 ô chiêu Độc yếu đi khi dùng lẻ.** Mã đúng AC-097-9-4 (+1 lớp); lỗi nằm ở số. (a) Độc Tích Lớp a / b / c: 3 lớp chạm ngưỡng nổ ngay lần dùng đầu, độc về 0, nên một quái chịu **2,56 → 1,65**, 2,46 → 1,56, 2,59 → 1,61 × ATK (−36 % tới −38 %). (b) Vạc Bong Bóng Lớn b / c: chạm trần riêng 5 sớm hơn nên hạn độc không được làm mới, **7,40 → 6,20** (−16 %). Ngược lại, xoay 3 chiêu Độc trong 60 s lên một quái thì nút cho **+29 %** (Bình Ném) / **+35 %** (Vạc) / **+30 %** (Ống Phun), và Vạc Bong Bóng Lớn a lên 10,60, quá biên cấp 40 (10,5). Build mẫu Độc Lan có nút này | Kane quyết số trước S97-23. Gợi ý cho (b): nút cộng 1 vào cả `poisonMax`; đo thử ra 10,20, trong biên. Cho (a): chọn giữa giữ 2 lớp ở chiêu này, hoặc ghi rõ "nổ ngay" là chủ ý (Vạc trúng 6 quái: mỗi quái 2,46 → 6,28) | Kane quyết, Celine ghi AC, Will sửa |
| T2 | **Trung** | `src/net/protocol.ts:70`; `src/party/summary.ts:57` | **Chơi chung làm mất hệ của chiêu.** `element` không có trong tin nên host dựng mọi ghế (cả ghế của mình) từ tóm tắt không có hệ. Đo: `kit_alchemist_doc_30` qua `buildSummary` → `seatFromSummary` ra `element` = `undefined`. Hậu quả khi bật `elements`: thưởng +8 % của bộ Pháp Chế và khắc hệ không chạy khi chơi chung, chỉ chạy một mình. Sát Thủ có cùng lỗ từ 0.9.6. **Hôm nay chưa ảnh hưởng**: không ván thật nào bật `elements` (AC-097-12-3) | Thêm `element` tuỳ chọn vào `SkillWire` và vào dòng chép ở `summary.ts`, kèm một test đi qua tin thật. Máy 0.9.6 bỏ qua khoá lạ nên giữ `PROTOCOL_VERSION` 6 | Justin |
| T3 | Thấp | `src/net/protocol.ts:99-100` | Xoá `shotAdd` / `shotRange` khỏi tin, 351 test vẫn xanh. Nếu mất, Ống Dài chỉ chạy khi chơi một mình | Một ca: Dược Sĩ có `vk3.1` cầm Ống Phun, `buildSummary` giữ `shotAdd` 1, `shotRange` 0,05 | Will |
| T4 | Thấp | `src/game/view/FxView.ts:412, 423` | Hai chiêu phụ dùng `fx` `tal_alchemist_loi1_f0` / `_f1`, chưa có hình, nên vùng độc và vùng hồi cùng vẽ một vòng vàng giống nhau. Bé không phân biệt được (AC-097-5-8: Độc lime, Y dược hồng) | Tô hai màu theo hệ, hoặc dùng lại clip Dược Sĩ có sẵn | Charlie |
| T5 | Thấp | `src/domain/character/classKit.ts:282` | Vạc Lâu cộng 1 s cho cả Vạc mốc 20 / 30 / 50 (500 → 1500 ms). Ba vùng này không chậm, không thêm độc, nên chỉ hình ở lại lâu hơn. Ở mốc 40, quái đứng yên vẫn chịu 7,40; lợi ích thật là chậm thêm 1 s | Kane xem khi quyết T1; mã giữ | Kane |
| T6 | Thấp | `src/content/data/talents.json:2346, 2437, 2455`; `src/ui/victory.tsx:114, 121` | Hai quyết định chốt sau commit C10 chưa vào mã: PD-687 (Độc Gần → Độc Xa, Phước Hồng → Vùng Hồi) và PD-688 (toast 🔒🔄 khi máy cũ chặn "Chơi tiếp") | Làm theo PD | Will (687), Justin (688) |
| T7 | Thấp | `src/sim/engines/bitparity.test.ts:28` | Hạn 60 s ghi cứng nên `--testTimeout` không có tác dụng; máy tải cao thì đỏ giả ở đúng cổng "giống từng bit" | Bỏ số ghi cứng hoặc tăng lên 400 s | Justin |

## 4 điểm Will tự quyết
| Điểm | Kết quả | Căn cứ |
|---|---|---|
| 1. Độc Gần / Nảy / Chồng không áp lên 2 chiêu phụ | **Đúng** | AC-097-9-22 đòi `poisonStacks` = 1 ở [+1000, +2000) ms và tổng 2,2 ± 0,1; cộng thêm lớp là sai AC. AC-097-9-4 ghi "chiêu dòng Độc". Độc Gần và Độc Nảy có áp cũng không đổi gì: chiêu phụ không có `rangeTiles` / `bounces` |
| 2. Bình Nổ chỉ tăng vùng nổ của chiêu, không tăng đòn thường | **Tài liệu chưa nói; giữ mã** | US ghi "bong bóng nổ `radius` +1,0", mà đòn thường Bình Ném cũng nổ (AC-097-6-3, bán kính 64). Ống Dài được ghi rõ là áp đòn thường (AC-097-9-21), Bình Nổ thì không. Nút `radius` của nghề cũ cũng chỉ áp chiêu. Trong mã, nút áp 4 chiêu: mốc 10, 30, 40, 50 dòng Độc; không áp mốc 20 và các bình buff |
| 3. Vạc Rộng tăng cả vùng thuốc quanh mình | **Đúng theo chữ** | US ghi "khi cầm Vạc Thuốc: vùng `radius` +0,5", không giới hạn dòng Độc. Build mẫu Thầy Thuốc mua nút này ở mốc 40. AC chưa có ca đo cho bình buff |
| 4. 4 nhiệm vụ Thử Luyện chép số từ Sát Thủ | **Đúng** | G15: giữ cơ chế Sát Thủ, không viết nhiệm vụ mới; AC-097-9-5 cần đủ 4 mốc để có 12 điểm. So máy: 4 / 4 giống hệt trừ id và tên nghề. PD-687 giữ cả 4. Độ khó với Dược Sĩ chưa đo |

Celine thêm một câu cho điểm 2 (nút không áp đòn thường) và một ca đo cho điểm 3.

## Đối chiếu C10
| Mục | Kết quả | Bằng chứng |
|---|---|---|
| 13 nút, giá, cổng, rẽ (AC-097-9-1, 9-5..9-10) | ✅ | Đọc lại dữ liệu khớp bảng US; test `talentsAlchemist` |
| Nút Dòng không có động cơ Lối (9-4) | ✅ | 0 `laneId`; `engines.json` không đổi |
| Vạc Độc `slowMul` 1, 2,2 ± 0,1 (9-22) | ✅ | 60 pha đặt: 2,30 ở 45 pha, 2,10 ở 15 pha; bỏ `slowMul` thì 3 test đỏ |
| Phước Hồng `healEveryMs` 500, `healTeamPct` 0,01 (9-9) | ✅ | 60 / 60 pha hồi đúng 10 nhịp (100 / 1000 máu); không chậm, không gây sát thương |
| Ống Dài đòn thường 6 viên, tầm 4,2 (9-21) | ✅ | test `alchemistTalent` |
| Chiến lực 3 build lệch ≤ 12 % (9-13) | ✅ | Không đồ: cấp 30 là 305 / 310 / 305, cấp 40 là 387 / 393 / 391; lệch 1,6 %. Con số này không thấy T1 |
| `sim/world.ts`, `hero.ts`, `skills.ts` với nghề cũ | ✅ | `shotAdd` / `shotRange` mặc định 0, `anyHealZone` false thì không chạy vòng hồi; golden và bitparity đạt |
| `shotAdd` / `shotRange` với máy 0.9.6 | ✅ | Chỉ có khi cầm Ống Phun đã mua Ống Dài; tin của 4 nghề cũ không đổi. Máy 0.9.6 không vào ván có Dược Sĩ (P2 đã sửa) |
| `PROTOCOL_VERSION` giữ 6 | ✅ đúng | Khoá thêm là tuỳ chọn, máy cũ bỏ qua; tăng số sẽ tách phòng cả các nghề cũ |

## Đột biến C10
| Cố ý làm hỏng | Test bắt được? |
|---|---|
| Vạc Độc và Phước Hồng thiếu `slowMul` | ✅ 3 đỏ |
| Phước Hồng chịu khoá 1 s | ✅ 5 đỏ |
| Hai vùng hồi cộng dồn | ✅ 1 đỏ |
| Độc Chồng áp lên chiêu phụ | ✅ 2 đỏ |
| Tầm của Độc Gần rò sang chiêu Y dược | ✅ 2 đỏ |
| Vạc Rộng bỏ vùng thuốc | ✅ 1 đỏ |
| Bỏ `shotAdd` / `shotRange` khỏi tin | ❌ 0 đỏ (T3) |
| `shotAdd` cộng cho mọi vũ khí xa | ❌ 0 đỏ; chấp nhận: `shotAdd` chỉ khác 0 khi cầm Ống Phun |

## Tư duy phía sau
Nguồn: diff `d5d86286` và các tài liệu ở đầu tệp (31/12). Cách làm: phần "nghề cũ y nguyên" so thẳng với mã `v0.9.6` trên mọi nút thay vì tin golden, vì golden không mua nút cây. Phần số của nút: chạy từng chiêu có và không có nút, nhờ vậy lộ T1, thứ mà test chỉ đọc tham số không thấy. Lựa chọn: T1 và T2 không chặn gộp vì Dược Sĩ còn ẩn sau `?cls3` và `elements` chưa bật ở ván nào. Giả định: sát thương đo lên quái đứng yên, `defense` 0, không đòn hiểm; vòng 60 s không tính mana. Độ tin cậy: cao cho T1, T2, T3, T6, T7 (có đo); trung bình cho T4 (đọc mã, chưa xem trên trình duyệt). Mindset: DV3, DV8, kiểm test bằng đột biến.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát C10 và 4 điểm Will tự quyết; 7 phát hiện (Trung 2 · Thấp 5); kết luận gộp được `ebdb6401` vào `release/0.9.7` (K-251231-713) | (Tech Lead) Ben |
