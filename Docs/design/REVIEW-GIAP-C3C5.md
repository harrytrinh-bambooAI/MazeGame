# REVIEW-GIAP-C3C5 · Soát độc lập C3 + C4 + C5 và phần sửa G1–G6 Giáp Cỗ Máy (S97-19)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-724

Nguồn: diff `d8b42f6f..228f612e` trên `origin/feat/giap-t4-097` (C3 `5f03fb46`, C4 `02b8d5ae`, G1–G6 `706746eb`, C5 `228f612e`; 13 tệp, +505 / −49). Tiêu chí: `TECH-GIAP-T4-097.md` v1.01, `US-097-GIAP-T4.md` v1.05, PD-675 / 676 / 678 / 684 / 685 / 689 / 690 / 693, `REVIEW-GIAP-C0C2.md` v1.00. Mọi `tệp:dòng` theo `228f612e`. Chỉ soát, không sửa mã. Không soát C6 và các commit sau `228f612e`.

## Kết luận
- **Gộp Giáp (cờ `t4Live = false`) vào `release/0.9.7`: được**, tính tới `228f612e`. Cờ tắt giống `v0.9.6` ở mọi ca đã so; 0 phát hiện chặn gộp. Gộp thử chỉ xung đột `CHANGELOG.md`.
- **Bật `t4Live` (C10): chưa được.** H1 và H2 (cân bằng) vượt ngưỡng 16,7 % của AC-097G-8-3 / PD-689; H3 cần xong trước lượt đo S97-23.
- G1–G6: sáu mục đều đã sửa thật.

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất | Ai |
|---|---|---|---|---|---|
| H1 | **Cao** (chặn C10) | `engines/chain.ts` (`burstMul`), `engines.json` `phep_kich_phep` | CHUỖI **Phép Kích Phép T3** rút thời gian hạ boss **17,5–38,5 %** ở cả 6 ô đo (2 boss × 3 thứ tự bấm), dps +25…+50 %. Vượt ngưỡng PD-689 | Theo PD-689 thì chuyển sang (a). Hai điều Mia cần cân trước khi ghi: (1) T3 cho **đúng số đó cả khi `t4Live = false`**, tức bé đang có sẵn ở 0.9.6; (a) sẽ làm Lối này yếu đi lúc bật cờ. (2) Trần chưa chắc kéo về dưới ngưỡng: xem H2. **(a) chưa được đo** | Mia |
| H2 | **Cao** (chặn C10) | `combat.json` `engineArmor.capPctBoss` 0,04 | **Dấu Chồng đã bị trần mà vẫn vượt xa:** T3 −39 / −41 %, T4 −61 / −62 % (9 / 9 seed mỗi ô). Trần 4 % máu mỗi giây cho phép tối đa 240 % máu boss trong 60 s, nên ở T3 cửa sổ lớn nhất mới 1 489 / 1 544 (chưa chạm) | Mia / Kane chỉnh số [TẠM] trước S97-23. Dev không tự đổi | Mia, Kane |
| H3 | **Trung** (trước S97-23) | `engines/armor.ts:69`; `sim/types.ts:119` | `bossHit` do cỗ máy phát **không có dấu phân biệt** (`enemyHit` thì có `eng: true`). AC-097G-8-1 / 8-2 bắt đo `engineDmgMax1s` bằng log Chromium: không tách được đòn cỗ máy khỏi đòn bé. Chơi chung: `party/eng.ts` cũng không gộp các đòn này | Thêm `eng: true` vào `bossHit` ở `hitBoss` (cờ tắt không đi vào nhánh này). Việc gộp mạng quyết ở C6 | Dev làm C6 |
| H4 | **Trung** | `engines/armorParity.test.ts:35` | Test so 0.9.6 dựng pháp sư và xạ thủ nhưng **không gán vũ khí**, nên cả hai cầm kiếm (`hero.ts:35` mặc định `sword`). Đường **đạn**, **strike** và **chiêu** (`skills.ts`) lên boss không được phủ: bỏ điều kiện `armor` ở các chỗ đó thì 50 / 50 vẫn xanh. Mã hiện tại đúng (phép so riêng của tôi bắt được: lệch 112, 24 và 38 ca) | Thêm ca có `h.weapon` (cung, gậy) và bộ chiêu `kitSkillsFor`, chụp ảnh băm mới trên tag `v0.9.6`; giữ ảnh cũ | Hank |
| H5 | **Trung** | AC-097G-3-1, PD-525 | "`engRun` = 0 trong trận boss ở mọi Lối, có / không Lối bằng nhau" **không đúng** với Phép Kích Phép: ở `t4Live = false` có 15–18 lượt kích / 60 s và sát thương lên boss cao hơn. Đây là hành vi có sẵn của 0.9.6, không phải lỗi C4 | Sửa chữ AC 3-1: trừ Lối kích bằng tung chiêu | Mia, June |
| H6 | Thấp | `boss/base.ts:421`; `engines/index.ts:97`; `armor.ts:92`; `schemas.ts:506` | 4 đột biến không test nào của Hank bắt: bỏ `trial.damageMul`; cho boss bất tử vào `query`; `prune` xoá luôn trạng thái boss; bỏ `.strict()` của `diff` | Mỗi mục 1 ca test ngắn | Hank |
| H7 | Thấp | `boss/base.ts:531` | `reset()` (bé được giải cứu, boss về chỗ) không xoá thanh dư và dấu TÍCH của boss; US chỉ nói "chết hoặc rời ván" | Giữ như hiện tại nếu Mia không ghi khác | Mia xác nhận |
| H8 | Thấp | `engines/chain.ts` (`onHit`, `depth: 0`); PD-689, AC-097G-3-9 | Hank đúng: quái bị chiêu CHUỖI hạ mở kích hoạt mới ở độ sâu 0, nên `maxDepth` 4 **không** chặn chuỗi "hạ quái". Có sẵn từ 0.9.2a, không do C4. Không có nguy cơ treo khung hình (mục 2) | Số đo khớp PD-693 (Mia đã chốt ghi đúng giới hạn, không thêm chặn). Không cần làm gì thêm | — |

## 1. `t4Live = false` so với mã `v0.9.6`
Cùng một tệp dump chạy trên `git archive v0.9.6` và trên `228f612e`, băm mọi sự kiện, máu / trạng thái boss, `rng` mỗi tick và `stateKey` mỗi 5 tick.

| Lượt | Phạm vi | Kết quả |
|---|---|---|
| Vũ khí thật, xoay 2–3 loại mỗi nghề | 325 ván: 6 Lối T0 / T3 + Sát Thủ × 5 boss × 3 mức, cờ ván thật và cờ golden; đội 3 bé; đấu trường ký ức; mê cung có bầy tinh anh | **0 / 325 lệch**, 9 193 đòn trúng boss |
| Không gán vũ khí (hai lượt đầu) | 325 + 260 ván | 0 lệch |

Độ nhạy: bỏ điều kiện `armor` ở đường đạn → lệch 112 / 325; ở strike → 24 / 325; ở chiêu → 38 / 325; bỏ dòng `lastDamagedAt` của `applyDamage` → 225 / 325. So nguyên văn `takeHit`: đuôi `applyDamage` giữ đúng thứ tự cũ, chỉ thêm dòng `if (w.engines?.armor)`; khác biệt còn lại (`noBuff`, `buffAmt`) là của Dược Sĩ. `src/sim/golden` không đổi trong khoảng soát.

## 2. Trần lên boss (C4) và vỡ giáp (C5)
Chạy 30 ván đội 3 bé (cả 6 Lối, T4, ⭐5, có quái phụ và tinh anh thêm liên tục) × 5 boss × 3 mức, tối đa 150 s mỗi ván:

| Điểm | Kết quả |
|---|---|
| Cửa sổ giây vượt `cap` (boss / tinh anh) | 0 / 0 |
| Trừ máu lúc boss bất tử | 0 |
| Kích mỗi tick mỗi bé | tối đa 8 (đúng `ENGINE_CAP`), hàng đợi không treo |
| Boss hạ giữa chuỗi (16 ván hạ được) | `bossDefeated` đúng 1 lần; sau đó chỉ có `bossHit` của chính đòn hạ, như 0.9.6 |
| Dấu TÍCH / thanh dư sau khi hạ | sạch ở cả 16 ván |

Sáu đường `onHit` kích đúng 1 lần, sau `takeHit` trả > 0. Không lặp vô hạn: đòn cỗ máy không gọi `onHit`, LAN chặn bằng `jumps`, CHUỖI khi tung chiêu bằng hồi chiêu, mana và `maxDepth`; CHUỖI khi hạ quái bằng hồi chiêu, mana và số quái (H8). Vỡ giáp boss chỉ phát sự kiện và đưa thanh về 0, không choáng (PD-675); hình chỉ có `shockwave`, khớp PD-690.

**Chuỗi hạ quái (H8):** Hạ Một Nổ Nhiều T3 / T4 (hai tầng cho số như nhau), đám quái 1 máu, 600 nhịp.
| Ca | Kích (đều ở độ sâu 0) | Chiêu thả | Tối đa mỗi nhịp | Hàng đợi dài nhất | Dừng ở nhịp |
|---|---|---|---|---|---|
| 20 quái, hồi chiêu + mana thật | 14 | 1 | 8 | 5 | 8 |
| 30 quái, hồi chiêu + mana thật | 19 | 1 | 8 | 10 | 9 |
| 30 quái, bỏ hồi chiêu và mana (trường hợp xấu nhất) | 29 | 28 | 8 | 10 | 56 |

Số kích không vượt số quái hạ được, vì mỗi quái chỉ chết một lần. Nhịp lâu nhất đo được 0,2–36 ms khi tải máy khoảng 125; ca xấu nhất không chậm hơn ca thường, nên đây là nhiễu của máy.

## 3. CHUỖI lên boss (PD-689)
Bot trong World không giao diện, `medium`, n = 1, 9 seed, trung vị; đồ tham chiếu, vũ khí khởi đầu và bộ chiêu mặc định của ván thật; máu bé giữ đầy. Cột % so với cùng nghề không Lối. Thứ tự bấm: A = SPACE>K>L, B = K>L>SPACE, C = L>K>SPACE.

**Thời gian hạ boss (thước của PD-689)**
| Lối, tầng | Thành Cơ Quan cấp 40: A / B / C | Lâu Đài cấp 50: A / B / C | Ngưỡng 16,7 % |
|---|---|---|---|
| Phép Kích Phép T3 | −24,4 / −26,5 / −38,5 % | −17,5 / −27,6 / −32,6 % | **Vượt 6 / 6 ô** |
| Phép Kích Phép T4 + chiêu lớn ở ô K | +15,3 / −22,5 / −18,3 % | −4,5 / −28,6 / −20,1 % | **Vượt 4 / 6 ô** |
| Hạ Một Nổ Nhiều T3 | 0 / 0 / 0 % | 0 / 0 / 0 % | Đạt (`medium` một mình không có quái phụ để hạ) |
| Hạ Một Nổ Nhiều T4 + chiêu lớn | +14,0 / +2,3 / +10,2 % | −3,1 / −0,5 / +2,6 % | Đạt |
| *So: Dấu Chồng T3 (bị trần)* | −39,0 % (A) | −41,3 % (A) | Vượt |
| *So: Dấu Chồng T4 (bị trần)* | −60,5 % (A) | −62,1 % (A) | Vượt |

Bốn Lối còn lại (thứ tự A): Sét Nảy, Khiên Dày Lên, Giáo Xuyên Nảy từ −5,6 % tới +11,7 %, đều trong ngưỡng. LAN không gây sát thương cỗ máy khi boss đứng một mình, vì không có mục tiêu thứ hai để nảy.

**Sát thương lên boss trong 60 s (thứ tự A, máu boss giữ đầy nên boss ở pha 1)**
| Ca | Thành Cơ Quan | Lâu Đài |
|---|---|---|
| Pháp sư không Lối | 16 997 | 57 636 |
| Phép Kích Phép T3, `t4Live` tắt hoặc bật (như nhau) | 19 686 (**+15,8 %**) | 96 556 (**+67,5 %**) |
| Phép Kích Phép T4 + chiêu lớn | 17 486 (+2,9 %) | 62 398 (+8,3 %) |
| Xạ thủ không Lối | 11 224 | 40 895 |
| Dấu Chồng T3 (bị trần) | 19 694 (+75,5 %) | 67 716 (+65,6 %) |
| Dấu Chồng T4 (bị trần) | 30 886 (+175,2 %) | 122 512 (+199,6 %) |
| Hạ Một Nổ Nhiều T3, thêm 1 quái 1 máu mỗi 3 s: `t4Live` tắt → bật | +0,3 → +21,8 % | 0 → +10,0 % |

Giới hạn: bot không giao diện, chưa phải lượt Chromium của S97-23; Thành Cơ Quan nhiễu lớn giữa các seed (55–140 s). T4 dựng qua tuỳ chọn engine vì C7 chưa mở.

## 4. G1–G6 của `REVIEW-GIAP-C0C2`
| # | Đã sửa | Đột biến hoàn tác |
|---|---|---|
| G1 vị từ chặn dùng chung | ✅ `World.blockHit`, `armor.ts:54` | 4 ca đỏ |
| G2 sàn trần 1 (PD-685) | ✅ | 2 ca đỏ |
| G3 `.strict()` | ✅ | khoá ngoài: 1 ca đỏ; `diff`: xanh (H6) |
| G4 test bắt Giáp rò khi cờ tắt | ✅ thêm 12 ca bầy tinh anh + B5 | 1 ca đỏ; còn thiếu đường đạn / strike / chiêu (H4) |
| G5 `TICKS_PER_SECOND` chung | ✅ | 2 ca đỏ |
| G6 dọn trạng thái | ✅ `prune` | 1 ca đỏ |

Tổng 29 đột biến: 21 đỏ, 8 xanh khi chạy 4 tệp test của Giáp. Trong 8 ca xanh, 4 ca là H6, 3 ca là H4, 1 ca (`lastDamagedAt`) phép so ở mục 1 bắt được.

## 5. Lệnh kiểm
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` · `node tools/check-boundaries.mjs` | 0 lỗi · OK |
| `src/sim` đủ 119 tệp (bỏ `bench*`), `--pool=forks --testTimeout=400000` | **117 / 119 tệp đạt hết**, 2 tệp chưa chạy hết ca (dưới bảng); 0 ca đỏ vì khẳng định sai |
| `bitparity.test.ts` | Lượt đầu 2 ca đỏ vì hạn giờ ghi cứng 60 s (tải máy 90–130); chạy riêng với hạn giờ nới, không đổi khẳng định nào: **3 / 3 đạt** |

**Cách chạy và phần chưa xong.** Tải máy chung 75–135 nên lô chung bị quá 25 phút; tôi chuyển sang chạy từng tệp. Ba tệp từng đỏ (`bitparity`, `sunmoon`, `layers`) đều do hạn giờ ghi cứng 60 / 300 s; nới hạn giờ ở bản chép, không đổi khẳng định, thì đạt. `sunmoon` cũng đạt 3 / 3 trên `v0.9.6`; `layers` cũng quá hạn 300 s trên `v0.9.6`. `mechStages` đạt đủ 23 / 23 khi tách theo vùng.

**Chưa có kết quả, cần chạy khi máy rảnh (19 ca, đều là bot đi mê cung không bật cỗ máy nên ít khả năng bị Giáp ảnh hưởng):**
- `src/sim/contracts.test.ts` (41 / 49 đạt), còn 8 ca. Thành Cổ: `cipher` very_hard, `stabilize` hard, `thief` medium, `trap_corridor` hard. Lâu Đài: `energy_gem` medium, `escort` hard, `stabilize` very_hard, `trap_corridor` very_hard.
- `src/sim/story.test.ts` (64 / 75 đạt), còn 11 ca: MQ08-01, MQ08-02, MQ08-03, MQ09-01, MQ09-02, MQ09-03, MQ09-04, SQ-BANDO-05, SQ-BUON-05, SQ-PET-05, SQ-REN-05.

## Tư duy phía sau
Nguồn: diff, tag `v0.9.6`, PD-689 / 690 (18df42b6). So trực tiếp với mã cũ và thử độ nhạy bằng đột biến, vì ảnh băm có sẵn có thể xanh mà không phủ (đúng như H4). Các số CHUỖI đo lần đầu bị bỏ: tôi cũng quên gán vũ khí nên pháp sư cầm kiếm, cho ra −4…−8 % (sai kết luận); bảng mục 3 là lượt đo lại. Giả định: bộ chiêu mặc định và đồ tham chiếu đại diện cho bé cấp 40 / 50. Độ tin cậy: cao cho "cờ tắt giống 0.9.6" và trần; trung bình–cao cho H1 (6 / 6 ô cùng chiều, nhưng là bot không giao diện); cao cho H2. Mindset: DV3, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát C3–C5 + G1–G6, so 0.9.6 từng tick, đo CHUỖI theo PD-689; 8 phát hiện (Cao 2 · Trung 3 · Thấp 3) | (Tech Lead) Ben |
