# REVIEW-097-FIXES · Soát loạt sửa 0.9.7 trước khi gộp (chỉ số chơi chung, Giày Gió, Khiên bong bóng, độc, HUD, atlas)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-764

Nguồn: `1f930254..e42c0bab` trên `origin/feat/duoc-si-097` (gồm K-751 của Charlie, câu mô tả K-753 của Hank và K-766). Mọi `tệp:dòng` theo `e42c0bab`. Tiêu chí: thẻ K-764, `US-097-DUOC-SI.md` v1.13, `REVIEW-DUOC-SI-C12.md` v1.00. Chỉ báo lỗi, không sửa mã.

## Kết luận: **Gộp được `e42c0bab` vào `release/0.9.7`**
- `release/0.9.7` (`1f930254`) là tổ tiên của `e42c0bab`: gộp thẳng, không xung đột.
- Không có lỗi Cao. 1 điểm Trung, 6 điểm Thấp, không điểm nào chặn gộp.
- **Nên lấy thêm `origin/fix/coop-set-tier-098` (`c195f620`, K-762) vào 0.9.7** để đóng điểm Trung F1. Chỉ `CHANGELOG.md` xung đột.
- Kết luận dựa trên vitest, mã `v0.9.6` chạy thật và đọc mã. Chưa mở trình duyệt, chưa chạy e2e, chưa chạy hai máy thật.

## Lệnh kiểm
| Lệnh | Ở commit | Kết quả |
|---|---|---|
| `npx tsc --noEmit`, `node tools/check-boundaries.mjs` | `943b409d`, `e42c0bab` | exit 0; `boundaries: OK` |
| `npx vitest run` 47 tệp đích (party, net, giày, khiên, độc, 💤, ảnh mạng, App, HUD, 3D) | `943b409d` | **430 / 430 đạt** |
| `npx vitest run` golden + bitparity, 1 luồng | `943b409d` | **38 / 38 đạt** |
| `npx vitest run` `fxLoopClips`, `fxBubblePopCalm`, `link` | `ded64440` | **251 / 251 đạt** |
| `npx vitest run src/game/view` + `partyStatSync` | `e42c0bab` | **432 / 432 đạt**. `castleLights` không nạp được vì bản chép tạm thiếu ảnh; tệp này đạt ở bản gộp thử có đủ ảnh |
| `git diff --stat v0.9.6 e42c0bab -- src/sim/golden` | `e42c0bab` | chỉ `scenarios.ts` +1 / −1 |
| 48 ván bot so với mã `v0.9.6` | `943b409d` | **48 / 48 giống từng khung** |
| 28 đột biến ở mục 1 và 2 (bản chép riêng) | `943b409d` | 18 bị bắt, 10 lọt |

Golden và 48 ván bot không chạy lại sau `943b409d`: các commit sau chỉ đổi `FxView.ts`, `CombatFeel.ts` (lớp hình) và một câu mô tả.

## Phát hiện
| # | Mức | Tệp:dòng | Kịch bản lỗi | Đề xuất | Ai sửa |
|---|---|---|---|---|---|
| F1 | Trung | `src/party/summary.ts:36`, `:39` | Tóm tắt gửi cho chủ phòng thiếu thưởng bộ đồ theo màu (`setTier`), dù ván một mình có. Lỗi có từ 0.9.6, nhưng K-756 làm lộ thêm: chủ phòng mặc 6 món Vệ Binh Hoàng kim đang có 1344 máu, đổi chủ phòng xong còn **1297**. Khách mặc 6 món Lữ Khách Gió đổi đồ giữa ván được tốc **251,5** thay vì 260,6. Test hiện có không mặc bộ có màu nên vẫn xanh | Lấy `c195f620` (K-762). Đã thử: máu giữ 1344, tốc 260,6 | Jarvis + Mia chốt đưa vào 0.9.7 |
| F2 | Thấp | `src/sim/netSnapshot.ts:670`, `src/game/scenes/MazeScene.ts:431` | Phòng lẫn bản: chủ phòng 0.9.7 rời, máy 0.9.6 lên thay. Máy khách 0.9.7 vẫn giữ `boots` từ chủ cũ nên tưởng chủ mới hiểu Giày Gió và Khiên bong bóng. Bé bấm Dùng thì **mất món, không có tác dụng** (máy 0.9.6 bỏ cả tin `m: 2`, `m: 3`) | Khi chủ phòng đổi, đặt `boots` về null rồi chờ `wb` của chủ mới | Hank |
| F3 | Thấp | `src/party/link.ts:265-286` | `applySum` thiếu trần khiên bộ đồ 30 % (`liveRules.gearShieldMax`) mà lúc vào phòng có (`world.ts:417`). Đồ thật cao nhất 14 % nên bé không gặp, chỉ máy gửi số sửa tay mới vượt | Kẹp như `World.addSeat` | Justin |
| F4 | Thấp | `src/party/link.ts:265` | Bé rời hẳn giữa ván, bé mới vào phòng nhận lại đúng số ghế: tóm tắt của bé mới ghi đè lên chỗ của bé đã rời. Đo được: chỗ trống đổi từ "Kem, cấp 19, cung" thành "Moi, cấp 30, kiếm". Anh hùng vẫn bị gỡ nên ván không đổi, nhưng Thẻ Đội hiện sai bé | Bỏ qua khi chỗ trong sim đã `removed` vì bé rời hẳn | Justin |
| F5 | Thấp | `src/sim/world.ts:2321`, `src/sim/hero.ts:85` | `itemShieldUntil` là mã thừa: tới dòng 2321 thì `gearShield` luôn bằng 0 (còn khiên thì hàm đã thoát ở trên). Bỏ điều kiện này 0 test đỏ. Hành vi vẫn đúng | Bỏ trường và điều kiện khi có dịp | Hank |
| F6 | Thấp | `tests/unit/partyStatSync.test.ts`, `src/sim/windBoots.test.ts`, `src/sim/bubbleShield.test.ts` | Luật đúng trong mã nhưng chưa có test giữ, xem mục Đột biến. Đáng thêm nhất: không ghi lại cấp mới thì **mỗi lần đổi đồ sau khi lên cấp đều hồi đầy máu**, và hỏi thử (`check`) mà vẫn áp món | Thêm 6 ca: ngã rồi lên cấp; lên cấp rồi đổi đồ; chỉ số phụ + chí mạng sau đổi đồ; kẹp máu khi đổi chủ; `check` không đổi trạng thái; khách chưa có `wb` | Justin (chỉ số), Hank (món) |
| F7 | Thấp | `src/party/context.ts:159-165` | Bé lên cấp đúng lúc phòng đang trống chủ: chủ mới dựng đúng chỉ số cấp mới nhưng không hồi đầy máu (357 / 724). Không mất gì so với trước khi lên cấp | Chấp nhận | không ai |

## Trả lời từng câu
### 1. Chỉ số khi chơi chung
| Câu hỏi | Trả lời | Bằng chứng |
|---|---|---|
| Tin gửi lặp | Không đổi gì | 20 lần chào lại: máu 357 giữ 357. Lên cấp rồi gửi lặp 20 lần (chào + tính lại chỉ số): máu 217 giữ 217 |
| Tin tới muộn, sai thứ tự | An toàn | Relay giữ thứ tự của từng máy (đọc mã). Tin lên cấp tới muộn chỉ làm máu đầy muộn |
| Tin tới đúng lúc đổi chủ phòng | An toàn, trừ F7 | Tới trước khi đổi: chủ mới lấy bản mới nhất. Tới sau: áp như thường |
| Cứu sống bé đang ngã | Không | Ngã rồi lên cấp: vẫn `down`, máu 0 |
| Xoá buff, hồi chiêu, khiên, giày | Không | 14 trường trạng thái của bé giữ nguyên sau chào lại, lên cấp, đổi đồ |
| Xoá cỗ máy đang chạy | Không | `applySum` không đụng `World.engines` (đọc mã) |
| Tóm tắt không hợp lệ | Bị chặn như lúc vào phòng | Cùng schema `SeatSummary`: vũ khí lạ, máu không phải số, chí mạng × 99 đều bị bỏ cả tin, phòng vẫn chạy |
| Chỉ số quá lớn | **Không chặn, giống lúc vào phòng** | Schema chỉ đòi số hữu hạn: máu 1e300, tốc 1e6, máu 0 hoặc âm, thiếu máu đều được nhận ở cả hai đường. Chỉ máy bị sửa tay mới gửi được. Khác biệt duy nhất là F3 |
| Chủ phòng 0.9.7, khách 0.9.6 | Chạy đúng | Phát lại 71 tin của chủ 0.9.7 (giày, khiên, lên cấp, đổi nỏ) vào mã `v0.9.6`: 0 tin bị bỏ, 0 lỗi áp ảnh, máu / vũ khí khớp |
| Chủ phòng 0.9.6, khách 0.9.7 | Không lỗi | Chủ 0.9.6 giữ chỉ số lúc vào ván như trước, bỏ tin `m: 2`, `m: 3`. Khách không trừ món vì chưa thấy `wb`, trừ F2 |

### 2. Giày Gió và Khiên bong bóng
| Câu hỏi | Trả lời |
|---|---|
| Chỉ trừ món khi áp được | Đúng ở ván một mình và chủ phòng. Máy khách hỏi theo ảnh mạng rồi mới trừ, nên còn khe bằng độ trễ mạng: ngã đúng lúc bấm thì mất món, giống bình máu từ trước. Xem thêm F2 |
| Khiên của món hết hạn có xoá khiên nguồn khác không | Không. 🛡️ nhặt trên map lấy hạn dài hơn; khiên bộ đồ bật lại như cũ |
| Ngã khi đang chạy | Giày và khiên vẫn đếm giờ, không cứu bé |
| Đổi màn | Màn mới dựng anh hùng mới nên hiệu ứng mất, như đèn lồng (đọc mã) |
| Đổi chủ phòng | Giữ đủ: giày còn 19 500 ms và khiên 214 còn 14 500 ms, trước và sau bằng nhau |
| `runSpeed` ở khách và chủ phòng | Bằng nhau: 271,11 px/s ở cả hai. Trượt khi thả cần 4,2 px (trần 6) ở RTT 80 và 220 ms |

### 3. Nghề cũ, ván một mình không dùng món
Giống `v0.9.6` từng khung ở **48 / 48** ván, mỗi ván 1200 khung. Ma trận: 11 cặp nghề và vũ khí (Hộ Vệ, Xạ Thủ, Pháp Sư, Sát Thủ) ở 4 màn (mê cung Rừng, mê cung Đầm Lầy, boss Mỏ, boss Lâu Đài), cộng 1 đội 3 bé mỗi màn. Băm gồm sự kiện, dòng ngẫu nhiên, vị trí, máu, năng lượng, tốc, khiên, hồi chiêu, buff.

### 4. Độc, 💤, HUD, atlas, hiệu ứng lặp
| Phần | Kết quả |
|---|---|
| Độc (`569660a1`) | Vạc Độc 12 nhịp, 2,3 × ATK ở 120 / 120 pha; Vạc Bong Bóng Lớn 19 nhịp. Đóng U1, U6 của REVIEW-DUOC-SI-C12 |
| 💤, HUD (`3ca41802`, `70237b38`) | Đóng U2, U3, U4, U7. e2e chỉ đọc, chưa chạy |
| Atlas `icons_skills` (`0679a85b`) | 206 khung cũ: **0 khung đổi điểm ảnh, 0 khung đổi siêu dữ liệu, 0 khung mất** ở cả 1× và 2×; thêm 14 khung |
| Clip lặp (`a9e3c4d7`, K-751) | Đúng: đòn một lần tự xoá sau một vòng clip, vùng sống bằng vùng, hình gắn trạng thái chờ bên gọi xoá |
| Vật bổ trợ, pin thử chiêu (`e42c0bab`, K-766) | Đúng: dừng tween trước khi huỷ hình |

### 5. Gộp với `origin/feat/giap-t4-097` (`7b3ce3aa`, đã có 6 icon của Dom)
Đã gộp thử `ded64440` với `20e4462b` trong worktree tạm, không push. Sau đó thêm hình và test của `7b3ce3aa` (không đổi mã game) để thử atlas và icon. Bảng dưới là danh sách xung đột của `e42c0bab` với `7b3ce3aa`: 12 tệp, cộng 1 chỗ git không báo.

| Tệp | Cách giải |
|---|---|
| `src/party/link.ts:7` | `import { enginesForParty, seatFromBase, seatFromSummary } from './summary';` |
| `src/game/view/FxView.ts` (`skillSprite`) | Giữ nhánh `o.still` của Giáp trước, rồi khối `loop` / `end` của K-751; bỏ dòng `s.once(ANIMATION_COMPLETE…)` cũ |
| `CHANGELOG.md` | Giữ dòng của cả hai bên |
| `art/src/skills_packs.mjs:20`, `:882` | Giữ cả hai dòng import và cả hai lời gọi (`addTalentSkillIcons`, `addTalentT4Icons`) |
| Atlas `fx_weapons` (2 PNG + ảnh xem trước) và `icons_skills` (2 PNG, 2 JSON + ảnh xem trước) | **Không chọn tệp của bên nào.** Lấy của Giáp thì 15 khung hiệu ứng và 9 icon Dược Sĩ về màu bạc hà cũ; lấy PNG `fx_weapons` của Dược Sĩ thì lệch với JSON khung của Giáp. Gộp nguồn SVG trước, rồi dựng lại bằng `npm run assets`. Đã dựng thử riêng hai atlas: `fx_weapons` 99 khung, `icons_skills` 226 khung (206 cũ + 14 + 6), **0 khung khác nhánh Dược Sĩ** |
| `src/sim/netSnapshotAlch.test.ts:205`, `:222` | **Git không báo xung đột nhưng `tsc` đỏ** (nên `npm run build` hỏng): `promoteMirror` của Giáp cần tham số thứ năm. Thêm `, null` |

Sau khi giải: `tsc` 0 lỗi, `boundaries: OK`, **1172 test đạt, 0 đỏ, 2 bỏ qua** (100 tệp: party, net, engines, view, scenes, món, độc).

`PartyContext.promote` (K-756) và bản sửa đổi chủ phòng `af4d3d67` **không làm hỏng nhau**: Giáp dựng lại cỗ máy trong `takeOver`, sau đó K-756 mới gán chỉ số. Test của cả hai bên đều đạt trên bản gộp. Test icon và clip lặp với hai atlas dựng lại: 225 / 225 đạt.

Lưu ý cho người gộp: `npm run assets` dựng mọi atlas, chạy quá 20 phút trên máy đang tải nên tôi đã dừng. Lần dựng thử ở trên chỉ gồm hai atlas xung đột (17 giây). Golden chưa chạy trên bản gộp, cần chạy trước khi phát hành.

## Đột biến
| Kết quả | Đột biến |
|---|---|
| Bị bắt (18) | Lên cấp luôn đúng / luôn sai; không đổi vũ khí; không đổi chiêu; chủ mới giữ cấp cũ; đổi chủ không lấy chỉ số; đổi chủ hồi đầy; chủ phòng không gửi lại; giày cộng dồn buff; giày bỏ trần; giày không hết hạn; không gửi `wb`; khách không đọc hạn `wb`; giày khi ngã; khiên đè khiên lớn; khiên khi ngã; App trừ món không hỏi; chủ phòng nhầm khiên thành giày |
| Lọt, cần test (8, xem F6) | Bỏ chặn ngã; không ghi lại cấp mới; không áp chỉ số phụ; không áp chí mạng / hồi máu nghề; đổi chủ không kẹp máu; `check` vẫn áp khiên; `check` vẫn áp giày; khách không cần `wb` |
| Lọt, không đổi hành vi (2) | Bỏ so trùng tóm tắt (kết quả tính ra như nhau); bỏ điều kiện `itemShieldUntil` (F5) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát `1f930254..e42c0bab`, gộp thử với nhánh Giáp (K-251231-764) | (Tech Lead) Ben |
