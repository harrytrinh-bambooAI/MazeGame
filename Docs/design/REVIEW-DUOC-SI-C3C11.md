# REVIEW-DUOC-SI-C3C11 · Soát độc lập C3..C9 + C11 nghề Dược Sĩ (S97-13, 14, 15, 18)
Phiên bản: v1.01 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-701, soát lại K-251231-713

Nguồn: diff `eda601ba..106e7bcb` trên `origin/feat/duoc-si-097` (C3..C5 Hank: `e2e94b16`, `8e565b49`, `62b0d367`; C6..C9, R1, sửa `applyPoison`, C11, `follow`, `spreadDeg` 60 Justin: `1d914bb3`..`106e7bcb`; 39 tệp, +3260 / −61). Tiêu chí: `TECH-DUOC-SI-097.md` v1.04; `US-097-DUOC-SI.md` v1.04 (`cf31a7ab`); `DUOC-SI-SKILL-NUMBERS.md` v1.03 (`41d60575`); PD-666..673. Mọi `tệp:dòng` theo `106e7bcb`. Chỉ báo lỗi, không sửa mã. Không soát C10 (Will) và C12 (Charlie).

## Soát lại v1.01 (K-251231-713): **Đạt, P1–P7 và D-5 đã sửa xong**
Soát `b3eb136e..885dd26e` và `ebdb6401` (Justin, K-707) ở đầu nhánh `ebdb6401`. Gộp được vào `release/0.9.7`; lệnh kiểm chung và phần còn thiếu ở `REVIEW-DUOC-SI-C10.md` v1.00. Phần từ "Kết luận v1.00" trở xuống giữ nguyên làm lịch sử, `tệp:dòng` ở đó theo `106e7bcb`.

| # | Trạng thái | Đo lại đúng cảnh cũ (trước → sau) | Hoàn tác bản sửa thì test đỏ? |
|---|---|---|---|
| P1 `b3eb136e` | ✅ Đã sửa | Vạc, 10 quái sẵn 4 lớp: 26 → **3** lần nổ; quái chịu nhiều nhất 94 → 12,3 × ATK; cả đám 938 → 114 × ATK. Dạng a, c cũng 3 lần. Độc Tích Lớp vẫn nổ trên từng quái | ✅ 2 đỏ; gộp nhầm cả `chainMax` 1: 1 đỏ |
| P2 `fb8cdcf6` (`cls3`) | ✅ Đã sửa | Ván kế: phòng Dược Sĩ + khách 0.9.6 → `null`. Lời mời: chặn cả hai chiều 🔄, và hỏi lại lúc bạn bấm ✔ | ✅ ván kế 2 đỏ; màn thắng không đưa cờ 1 đỏ; lời mời 4 đỏ; không hỏi lại 1 đỏ |
| P2 `74bd83b7` (`cls2`) | ✅ Đã sửa | Sát Thủ theo cùng luật. **Tổ chỉ có 3 nghề cũ không đổi:** 1152 / 1152 tổ 2–3 bé (đủ kiểu máy cũ, mới, không cờ) ra đúng kết quả của mã `v0.9.6`, 0 tổ bị chặn | ✅ ván kế 1 đỏ; lời mời 1 đỏ |
| P3 `b70ad169` | ✅ Đã sửa | Buff gắn ở host, qua ảnh thật. Trượt sau khi thả cần: RTT 80 ms 44,9 → **4,6 px**; 220 ms 81,0 → **4,6 px**. Dẫn host −26,1 → +13,9 và −25,6 → +32,2 px. Đạt AC-097-3-9 (≤ 6 px, dẫn không âm) | ✅ máy khách bỏ mức 3 đỏ; host gửi số cũ 4 đỏ |
| P4 `21427f24` | ✅ Đã sửa | Chuyển quyền ở phút thứ 5, thêm độc, 1 bước: 601 → **0** nhịp, mất 5409 → 0 máu | ✅ 1 đỏ |
| P5 `7903d0de` | ✅ Đã sửa | Hệ số thử 1,5 lên boss, Vạc mốc 10 / 20 / 30 / 50: 129 → 195, 129 → 195, 72 → 109, 115 → 173 (trước sửa: không đổi). Nghề cũ không bị ảnh hưởng: vùng của Sát Thủ không có `damageMul`, vùng của nghề khác không có hệ | ✅ 4 đỏ |
| P6 `b44c3cc7` | ✅ Đã sửa | Hệ số thử 1,5: đòn nổ 506 → 758, nổ lan 506 → 758 (trước sửa: không đổi) | ✅ mỗi chỗ 1 đỏ |
| P7 `44fa730f` | ✅ Đã sửa | Có ca sảnh khách thiếu cờ; bỏ phần so rng vô nghĩa | ✅ xoá `cls3ForParty` ở sảnh (`lobby.tsx:647`): 1 đỏ (trước: 0) |
| D-5 `885dd26e` (Helen) | ✅ Đã sửa | Đòn thường và 4 chiêu Ống Phun: tỏa đúng **3,000°**, trúng 5 / 5 ở 2 ô và 3,9 ô | ✅ đòn thường 1 đỏ; chiêu 5 đỏ |
| P8 | Giữ như v1.00 | Không sửa | — |
| P9 | ✅ Đóng | US v1.06 ghi luật "ghế nhỏ nhất", khớp mã | — |
| P10 | Còn mở | Thuộc C12 (Charlie, K-706), ngoài phạm vi lần này | — |

**Mới, P11 · Thấp** · `src/sim/netSnapshot.ts:662`, `src/sim/hero.ts:284` · Sau P3, máy khách lên làm host giữ buff tốc độ dưới nguồn `net:speed`. Nếu bé nhận lại cùng loại bình trong lúc buff cũ chưa hết, hai nguồn cộng nhau, tốc độ lên tối đa +30 % thay vì +25 %, trong ≤ 6 s. Đọc mã, chưa đo. Đề xuất: chấp nhận, không cần sửa.

Hai đột biến khác không bị bắt, không phải lỗi mã: bỏ hỏi `cls3` ở dòng vẽ 🔒 trên ghế (`lobby.tsx:302`, chỉ là hình, cửa bắt đầu vẫn chặn), và gọi `mods` theo từng viên ở `power_shot` (không đổi hành vi, vì chùm chỉ có viên giữa mang độc).

Hiệu lực thật của P5 và P6 còn phụ thuộc cờ `elements` (chưa ván nào bật) và T2 ở `REVIEW-DUOC-SI-C10.md` (chơi chung mất hệ của chiêu).

## Kết luận v1.00: **Đạt có điều kiện**
Phần nền đúng: nghề cũ giữ 0.9.6 từng bit, thứ tự giáp / đỡ đòn, pet, trần +30 %, K-393, trần 6 lớp đều đúng và có test bắt được khi cố ý làm hỏng. **Chưa gộp vào `release/0.9.7`** cho đến khi sửa xong 3 lỗi Cao (P1, P2, P3) và P4; các lỗi này chỉ gặp khi bật `?cls3`. P5, P6, P7 sửa trước khi Helen đo S97-23 (đổi sát thương thì phải đo lại).

## Lệnh kiểm
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `node tools/check-boundaries.mjs` | `boundaries: OK` |
| `npx vitest run` bộ tệp của thẻ (alchemist*, netSnapshot*, cls3, golden, bitparity) | **161 đạt / 0 đỏ / 3 bỏ qua** (164), 11 / 12 tệp đạt (1 bỏ qua), 46,7 s |
| `git diff --stat v0.9.6 106e7bcb -- src/sim/golden` | 1 tệp, +1 / −1: `alchemist: 'wand'` ở `scenarios.ts`; các tệp `*.json` 0 dòng |
| 9 đột biến (tạm, đã hoàn, `git status` sạch) | **8 bị bắt, 1 lọt** (bảng dưới) |
| Ca thăm dò tạm (đã xoá, không commit) | số ghi ở từng phát hiện |

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất | Ai sửa |
|---|---|---|---|---|---|
| P1 | **Cao** | `src/sim/world.ts:1944`; `src/sim/skills.ts:322` | **Dịch Bùng Phát dạng b (Vạc) vượt trần 3 lần nổ mỗi lần dùng** (AC-097-7-10). Chuỗi nổ tạo riêng cho từng quái trúng chiêu, nên mỗi quái đủ lớp mở một chuỗi 3 lần nổ mới. Đo: 10 quái đứng gần, sẵn 4 lớp → **26 lần nổ**, một quái nhận 94 × ATK, cả đám 938 × ATK (dạng a cùng cảnh: 3 lần nổ, 11 × ATK). Test sẵn có chỉ thử dạng a | Một chuỗi cho cả lần dùng: khi `chainMax > 1`, tạo `PoisonChain` một lần trong `poisonMods` (mỗi lần `release`) và để `applyPoison` dùng lại. **Không** gộp khi `chainMax` = 1: Độc Tích Lớp phải nổ trên từng quái đủ 3 lớp (AC-097-7-6). Thêm test dạng b, 10 quái → đúng 3 lần nổ | Justin |
| P2 | **Cao** | `src/party/nextRound.ts:59`, `src/ui/victoryParty.tsx:105`; `src/ui/partyInvite.tsx:39`, `src/party/link.ts:201` | **Hai cửa vào ván không hỏi `cls3`** (AC-097-10-8). (1) "Chơi tiếp" / "Chơi lại" / "Về làng" sau màn thắng dựng ván bằng `buildNextStart`, bỏ qua luật ở sảnh; (2) mời bạn giữa ván chỉ kiểm `mid` / `soc`. Đo: phòng Dược Sĩ + khách 0.9.6 → `cls3ForParty` = false nhưng `buildNextStart` vẫn ra ván; schema của `v0.9.6` **từ chối** cả tin `start` và `seat` có `flask` → khách kẹt ngoài ván, host có một bé đứng yên. Cửa (2) hỏng cả hai chiều: khách 0.9.6 vào tổ có Dược Sĩ, và Dược Sĩ vào tổ có máy 0.9.6 | Gọi `cls3ForParty` trong `buildNextStart` (trả `null`) và trong `inviteBlock` (trả 🔄 có sẵn), tính trên tổ + bạn sắp vào. `cls2` (Sát Thủ) có cùng lỗ từ 0.9.6: báo Jarvis quyết có sửa kèm không | Justin |
| P3 | **Cao** | `src/sim/netSnapshot.ts:664`; `src/party/link.ts:691` | **Buff Chạy Nhanh làm máy khách giật** (AC-097-3-9). `ab` không gửi mức, máy khách dựng `amt: 0` nên bước đoán vẫn chạy tốc độ cũ. Đo ở mục "Câu 1" dưới: thả cần rồi bé còn trượt 45 px (RTT 80 ms) và 81 px (RTT 220 ms), so với 3,6 px khi không buff. Test D10 `link.test.ts:842` tự gắn buff vào máy khách nên xanh giả | Theo TECH v1.05 §11.6 A1: ô thứ tư của `ab` gửi % tốc độ. Đổi test D10: gắn buff ở **host**, đo máy khách qua ảnh thật | Justin |
| P4 | **Trung** | `src/sim/netSnapshot.ts:851` (`promoteMirror`), `src/sim/world.ts:1972` | **Chuyển quyền chủ phòng khi quái đang độc → độc nổ dồn.** Ảnh quái chỉ có lớp và hạn, nên máy khách lên làm host có `poisonNextAt` = 0. Lần thêm độc kế tiếp lên quái đó chạy bù mọi nhịp từ đầu ván. Đo qua `promoteMirror` thật ở phút thứ 5: 1 bước sim → **601 nhịp**, mất 5409 máu (đúng ra tối đa 1 nhịp, ~9 máu). Boss không bị (gửi đủ trường) | Trong `promoteMirror`, xoá độc trên quái (`poisonStacks`, `poisonUntil` = 0): mất tối đa vài giây độc. Thêm test chuyển quyền. Buff đang chạy cũng mất hiệu lực tới khi hết hạn (≤ 6 s): chấp nhận | Justin |
| P5 | **Trung** | `src/sim/skills.ts:335` | **4 chiêu Độc dạng Vạc (10, 20, 30, 50) không nhận thưởng hệ lên boss**: nhánh boss của `slow_zone` thiếu `elementGearMul`. Đo với hệ số thử 1,5: Vạc 278 → 278, trong khi dạng a 309 → 463. Bộ Pháp Chế +8 % vì vậy không có tác dụng lên đòn trực tiếp của Vạc (PD-670 đòi áp cả boss) | Nhân `w.elementGearMul({ element: s.element, seat: h.seat })` như `world.ts:1280, 1743`. Không đổi nghề cũ khi `elementMul` = 1 hoặc chiêu không phải `am` / `doc` | Justin |
| P6 | **Trung** | `src/sim/world.ts:1952`, `:1306` | **Đòn nổ mất hệ Độc dược** (AC-097-5-10): strike của lần nổ không mang `element`; phần nổ lan của Bong Bóng Ngủ Gật a cũng vậy. Đo với quái hệ Sinh Vật: đòn trực tiếp 1,01 → 1,27, còn nổ 3,16 → 3,16 và lan 0,90 → 0,90. Hôm nay quái chưa có hệ (G7), nhưng thưởng +8 % của bộ Pháp Chế đã mất ở phần nổ, phần lớn nhất của chiêu 50 | Thêm `element: p.element` vào strike nổ; ở `:1306` chỉ thêm hệ khi `p.poison` có, để nghề cũ y nguyên | Justin |
| P7 | **Trung** | `src/ui/lobby.tsx:647`; `src/sim/alchemistGuard.test.ts:27` | **Hai chỗ test không canh được.** (1) Xoá dòng `cls3ForParty` ở sảnh, 38 / 38 test vẫn xanh. (2) Test "số lượt rng như cũ" so hai lần chạy của **cùng** một bản mã nên luôn bằng nhau; bảo vệ thật là golden và phần đếm `bad` | (1) Thêm một ca sảnh có khách thiếu cờ → không ra `start`, làm cùng P2. (2) Bỏ phần so rng hoặc ghi rõ golden mới là chỗ canh | Justin |
| P8 | Thấp | `src/sim/world.ts:1847` | Mỗi nhịp độc làm vỡ một lớp khiên pha lê của quái: 1 lớp độc phá 3 lớp khiên trong 1,5 s. Đòn cỗ máy của nghề cũ cũng vậy nên nhất quán, nhưng TECH và US chưa nói | Giữ. Kane / Helen để ý khi đo ải có Trụ Cộng Hưởng | Không sửa |
| P9 | Thấp | `src/sim/skills.ts:438` | Phước Vô Tận dạng c trúng nhiều bạn: tâm vòng là bạn có **số ghế nhỏ nhất**, không phải bạn gần nhất. AC-097-7-9 chỉ ghi "quanh bạn trúng" | Celine ghi rõ luật chọn; mã giữ đến khi có câu trả lời | Celine |
| P10 | Thấp | `src/sim/world.ts:903`; `src/sim/skills.ts:344` | Vạc Lớn dạng b đi theo bé trong sim, nhưng `zoneOn` chỉ phát một lần tại chỗ đặt và `slowZones` không có trong ảnh mạng. Hình vẽ sẽ đứng yên nếu lớp hình không tự bám theo bé | Charlie xử ở C12 (hình bám bé trong `ms`), không cần thêm trường mạng | Charlie |

## Đột biến
| # | Cố ý làm hỏng | Test bắt được? |
|---|---|---|
| M1 | Pet nhận buff Dược Sĩ | ✅ 1 đỏ |
| M2 | Giáp nhân vào `mul` trước cờ đỡ đòn (lỗi H1) | ✅ 5 đỏ |
| M3 | Nhịp độc lên boss nhân buff lần hai | ✅ 1 đỏ |
| M4 | Bỏ luật trần riêng của vùng (B12c) | ✅ 1 đỏ |
| M5 | Nhịp độc làm quái khựng / bị đẩy | ✅ 1 đỏ |
| M6 | Bỏ trần +30 % | ✅ 5 đỏ |
| M7 | Bỏ thưởng hệ `doc` | ✅ 3 đỏ |
| M8 | Máy khách bỏ qua `ab` | ✅ 1 đỏ |
| M9 | Sảnh bỏ `cls3ForParty` | ❌ 0 đỏ (P7) |

## Đối chiếu từng điểm được giao
| Điểm | Kết quả | Bằng chứng |
|---|---|---|
| 1. Nghề cũ giữ 0.9.6 từng bit | ✅ | Golden + bitparity xanh, ảnh băm không đổi; tham số mới đều tuỳ chọn, vắng thì đi nhánh cũ; `dot` chỉ thoát sớm khi có cờ (`world.ts:1904`). `× 1` ở `enemy.ts:281` và `(1 + 0)` ở `world.ts:1083` không đổi bit |
| 2. Buff D1..D9, D11, D12 đi đường thật | ✅ | `alchemistBuff.test.ts` dựng bé qua đồ + Kit; giáp ở `world.ts:2252`, sau cờ đỡ đòn `:2243` |
| 2. D10 (máy khách đoán bước) | ❌ P3 | Số đo ở Câu 1 |
| 2. Pet, trần +30 %, K-393 lấy lớn nhất | ✅ | M1, M6; `hero.ts:287` |
| 2. Không cộng đôi khi đổi đồ | ✅ | Buff không sửa chỉ số gốc; test L2 gọi lại `applyGear` / `applyKit` |
| 3. Trần chung 6 lớp; trần vùng không làm mới mốc | ✅ | `world.ts:1939`; M4 |
| 3. Boss không chậm; độc không thành choáng | ✅ | Boss không có trường chậm; M5 |
| 3. Trần nổ chuyền | ❌ P1 | 26 lần nổ |
| 4. Sảnh chặn hai chiều với 0.9.6 | ✅ | Khách 0.9.6: `cls3ForParty` ở sảnh. Host 0.9.6: `cls3HostLock`, và schema 0.9.6 từ chối cả `hello` có `flask` nên host cũ không thể bắt đầu với Dược Sĩ |
| 4. Ván kế và mời giữa ván | ❌ P2 | `start` / `seat` bị 0.9.6 từ chối |
| 4. Kích thước ảnh | ✅ | Ảnh đầy đủ 3 bé + 60 quái dính độc + đủ 3 buff ≈ 7,8 KB (trần 15.000 ký tự); riêng `ab` + `pz` ≤ 2 KB có test |
| 4. `PROTOCOL_VERSION` giữ 6 | ✅ an toàn | `ab` / `pz` là khoá thêm, máy cũ bỏ qua; máy cũ không được vào ván có Dược Sĩ (sau khi sửa P2). Tăng số sẽ tách phòng cả các nghề cũ |
| 5. Ba câu hỏi | Trả lời ở `TECH-DUOC-SI-097.md` v1.05 §11.6 | |

## Câu 1: số đo giật khi có buff tốc độ +25 %
Giàn `link.test.ts` thật (host + máy khách), buff gắn ở host, chạy phải 100 khung rồi thả cần. "Dẫn host" dương là máy khách đi trước như thiết kế; âm là bị host kéo đi.
| RTT | Cảnh | Dẫn host (TB) | Bước mỗi khung | Trượt sau khi thả cần |
|---|---|---|---|---|
| 80 ms | Không buff | +11,2 px | 3,65 ± 0,00 | 3,6 px |
| 80 ms | Mã hiện tại | **−26,1 px** | 4,36 ± **0,67** | **44,9 px** |
| 80 ms | Máy khách biết mức 0,25 | +13,9 px | 4,57 ± 0,00 | 4,6 px |
| 220 ms | Không buff | +25,8 px | 3,65 ± 0,00 | 3,6 px |
| 220 ms | Mã hiện tại | **−25,6 px** | 3,84 ± **0,43** | **81,0 px** |
| 220 ms | Máy khách biết mức 0,25 | +32,2 px | 4,57 ± 0,00 | 4,6 px |

## Tư duy phía sau
Nguồn: diff và bốn tài liệu ở đầu tệp (đều 31/12); trước lúc push, nhánh tài liệu có US v1.05 và bảng số v1.04 (K-251231-700: ghi góc chùm theo góc toàn phần, cách đo vạc), khớp `spreadDeg` 60 trong mã. Cách làm: chạy bộ test trước, rồi thăm dò đúng những chỗ test đang bỏ trống (dạng b nhiều quái, buff gắn ở host, schema 0.9.6 thật, chuyển quyền), vì cả bốn lỗi nặng đều nằm sau test xanh. Giả định: chưa chạy trên trình duyệt hay hai máy thật; số giật là của giàn giả lập trễ đều. Độ tin cậy: cao cho P1..P6 (có số đo), trung bình cho P10 (đọc sim, chưa đọc lớp hình của C12). Mindset: DV3 (không tin bên kia đã chặn), DV8 (lỗi phải lộ), kiểm test bằng đột biến.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Soát lại 8 bản sửa K-707 và phần `cls2`: P1–P7, D-5 đã sửa, đo lại đúng cảnh cũ, 17 đột biến hoàn tác đều bị bắt; đóng P9; thêm P11 (Thấp); kết luận gộp được (K-251231-713) | (Tech Lead) Ben |
| v1.00 | 2026-12-31 | Bản đầu: soát C3..C9 + C11 (39 tệp); 10 phát hiện (Cao 3 · Trung 4 · Thấp 3); 9 đột biến (8 bắt, 1 lọt); kết luận Đạt có điều kiện (K-251231-701) | (Tech Lead) Ben |
