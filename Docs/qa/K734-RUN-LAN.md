# K-251231-734 · 3 ca e2e đỏ: do nhánh Giáp, do sẵn từ 0.9.6, hay do tải?

Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1)

## Trả lời

**3 ca này không chặn gộp Giáp.** Cả 3 đều đỏ trên v0.9.6 ở cùng kiểu bước, và đều chạy đạt trên nhánh Giáp khi bản sao tạm của spec đo đúng cách / chờ đủ lâu.

| Ca | Kết luận | Bằng chứng chính |
|---|---|---|
| Cây vòng Trấn Phái, "7 data-state" | **Do tải**, spec đua giờ, có sẵn từ 0.9.6 | 0.9.6 đạt 1/9, Giáp đạt 3/9, đỏ cùng dòng 125. Bản sao ghi lại thông báo: 3/3 đạt ở cả hai bản. |
| `lan_host_transfer`, toast 👑 | **Do tải**, spec đua giờ, có sẵn từ 0.9.6 | 0.9.6 đỏ 3/3, Giáp đỏ 3/3. Toast 👑 **có hiện** đúng lúc đổi chủ. Bản sao nới giờ: đạt ở cả hai bản. |
| `lan_party`, 3 người | **Do tải**, có sẵn từ 0.9.6 | 0.9.6 đỏ 3/3, Giáp đỏ 3/3, hỏng ở nhiều bước khác nhau. Bản sao nới giờ: Giáp đạt trọn với mã nguyên (P2, 12,3 phút). 0.9.6 chỉ đạt trọn khi có sửa tạm (P3). |

Không tìm thấy lỗi nào chỉ có ở Giáp, nên không dò commit.

## Bản đã chạy

- Giáp: `origin/feat/giap-t4-097` @ `20e4462b`. Đối chứng: tag `v0.9.6` @ `49a957c2`.
- Ca cây vòng đã có ở v0.9.6, spec giống hệt, nên không cần so với `feat/duoc-si-097`. `lan_party`, `lan_host_transfer`, `helpers.ts` cũng giống hệt giữa hai bản.
- Máy chung, tải **60–140** suốt buổi (không có lúc tải thấp). Không tạo tải giả. Chạy xen kẽ 0.9.6 / Giáp, `--workers=1`, cổng 5383, relay tại máy. Cấu hình tạm chỉ đổi cổng, không dùng lại máy chủ cũ, chụp ảnh khi đỏ.
- Chưa kiểm được: 3 ca ở tải thấp; thiết bị thật.

## Lượt chính (spec nguyên bản)

| Ca | Bản | Lượt | Giờ | Tải (1/5/15 phút) | Thời gian | Kết quả |
|---|---|---|---|---|---|---|
| Cây vòng | 0.9.6 | 1 | 21:13 | 77.35 77.00 75.07 | 324 s | 0/3 đạt; đỏ 667, 932, 812 sa21 ở dòng 125 |
| Cây vòng | Giáp | 1 | 21:19 | 84.54 87.13 81.05 | 326 s | 0/3 đạt; đỏ 667, 932, 812 sa21 ở dòng 125 |
| Cây vòng | 0.9.6 | 2 | 21:24 | 65.22 73.11 76.29 | 308 s | 0/3 đạt; đỏ 667, 932, 812 sa21 ở dòng 125 |
| Cây vòng | Giáp | 2 | 21:29 | 92.87 80.63 78.30 | 262 s | 1/3 đạt; đỏ 667, 932 ở dòng 125 |
| Cây vòng | 0.9.6 | 3 | 21:34 | 61.54 82.91 80.95 | 269 s | 1/3 đạt; đỏ 932, 812 sa21 ở dòng 125 |
| Cây vòng | Giáp | 3 | 21:38 | 96.52 82.82 80.71 | 220 s | 2/3 đạt; đỏ 667 ở dòng 125 |
| Đổi chủ phòng | 0.9.6 | 1 | 21:42 | 63.31 76.85 78.96 | 149 s | đỏ dòng 99 (toast 👑) |
| Đổi chủ phòng | Giáp | 1 | 21:44 | 93.82 78.17 78.69 | 202 s | đỏ dòng 99 (toast 👑) |
| Đổi chủ phòng | 0.9.6 | 2 | 21:48 | 131.34 104.61 89.86 | 189 s | đỏ dòng 99 (toast 👑) |
| Đổi chủ phòng | Giáp | 2 | 21:51 | 104.37 102.08 91.47 | 274 s | đỏ dòng 129 (toast 🤝) |
| Đổi chủ phòng | 0.9.6 | 3 | 21:55 | 75.57 91.88 90.12 | 159 s | đỏ dòng 99 (toast 👑) |
| Đổi chủ phòng | Giáp | 3 | 21:58 | 76.12 86.40 88.21 | 213 s | đỏ dòng 99 (toast 👑) |
| 3 người | 0.9.6 | 1 | 22:02 | 79.10 88.41 89.03 | 467 s | đỏ: quá 420 s, đỡ dậy (dòng 230) |
| 3 người | Giáp | 1 | 22:09 | 75.36 82.89 86.33 | 482 s | đỏ: quá 420 s, đỡ dậy (dòng 238) |
| 3 người | 0.9.6 | 2 | 22:18 | 79.03 77.66 81.31 | 487 s | đỏ: quá 420 s, đỡ dậy (dòng 235) |
| 3 người | Giáp | 2 | 22:26 | 84.88 82.84 82.02 | 252 s | đỏ: thẻ "Đỡ bạn dậy" (chờ 15 s) (dòng 129) |
| 3 người | 0.9.6 | 3 | 22:30 | 138.38 106.11 91.91 | 477 s | đỏ: quá 420 s, đỡ dậy (dòng 223) |
| 3 người | Giáp | 3 | 22:38 | 111.40 113.45 101.31 | 426 s | đỏ: nhận EXP/vàng (10 s) (dòng 198) |

## Lượt chẩn đoán (bản sao tạm `zz734_*`, không commit)

- P1 cây vòng: ghi thông báo từ chối bằng MutationObserver thay cho `innerText()`; giới hạn ca 360 s.
- P1 đổi chủ: ghi toast 👑; giữ nguyên cửa sổ mất mạng 12 s.
- P2 đổi chủ: cửa sổ mất mạng 12 s → 90 s, chờ x6, ghi toast ở cả hai máy.
- P1 3 người: mọi thời gian chờ x6, giới hạn ca 1500 s. P2: thêm ghi `removeSeat` / `rejoinSeat` của máy chủ phòng.
- P3 3 người: như P2, **thêm sửa tạm** `HELD_STALE_MS` 400 → 5000 trong `src/party/link.ts` của worktree đo (đã trả lại), chỉ để tìm nguyên nhân đỡ dậy. Không dùng làm kết quả đạt của bản.

| Ca | Bản | Lượt | Giờ | Tải (1/5/15 phút) | Thời gian | Kết quả |
|---|---|---|---|---|---|---|
| Cây vòng (P1) | 0.9.6 | - | 22:50 | 85.74 108.10 107.15 | 331 s | 3/3 đạt |
| Cây vòng (P1) | Giáp | - | 22:55 | 87.32 91.02 99.49 | 295 s | 3/3 đạt |
| Đổi chủ (P1) | 0.9.6 | - | 23:00 | 104.14 100.86 101.70 | 160 s | đỏ: Bơ đã nối lại trước khi test kiểm bóng 📡 (dòng 115 bản sao) |
| Đổi chủ (P1) | Giáp | - | 23:03 | 88.41 96.35 99.78 | 221 s | đỏ: toast 🤝 đã tắt (dòng 144 bản sao) |
| 3 người (P1) | 0.9.6 | - | 23:06 | 114.96 100.28 100.31 | 660 s | đỏ: cờ __lost không thấy sau 90 s (dòng 306 bản sao) |
| 3 người (P1) | Giáp | - | 23:17 | 123.84 101.91 100.80 | 465 s | đỏ: đỡ dậy chưa xong sau 48 s (dòng 246 bản sao) |
| Đổi chủ (P2) | 0.9.6 | - | 23:25 | 83.25 91.47 95.52 | 284 s | đạt |
| Đổi chủ (P2) | Giáp | - | 23:30 | 88.07 80.86 88.61 | 266 s | đạt |
| 3 người (P2) | 0.9.6 | - | 23:41 | 86.71 85.00 85.03 | 448 s | đỏ: đỡ dậy chưa xong sau 48 s (dòng 246 bản sao) |
| 3 người (P2) | Giáp | - | 23:49 | 73.11 73.25 78.68 | 741 s | đạt |
| 3 người (P3) | 0.9.6 | - | 00:01 | 98.95 85.37 82.32 | 666 s | đạt |
| 3 người (P3) | Giáp | - | 00:13 | 94.89 86.23 85.64 | 698 s | đạt |

## Vì sao đỏ

**Cây vòng** (`talent_ring.spec.ts:125`): thông báo từ chối tự tắt sau 2 s (`src/ui/talentRing.tsx`). Đo dưới tải: một cú `click()` mất 3,5–6,6 s, đọc lại mất 1,7–2,9 s, nên `innerText()` chờ một phần tử đã tắt tới hết 90 s. Chữ và icon đầu ⛓ 🔒 🚫 ◆ đúng ở mọi lần ghi được.

**Đổi chủ phòng** (`lan_host_transfer.spec.ts:99`, `:129`): toast sống 3,2 s. Máy mới thành chủ phòng hiện "👑 Bạn dẫn đội!" (sống 3,3–4,2 s), nhưng test tới dòng kiểm sau 3,3–11,7 s. Toast "🤝 Về đội rồi!" ở dòng 129 cũng vậy. Khi tải nặng, test còn trôi quá cửa sổ mất mạng 12 s: Bơ đã nối lại trước khi test kiểm bóng 📡.

**3 người** (`lan_party.spec.ts`): hỏng ở bước nào tuỳ lượt.

| Bước | Lượt đỏ | Chậm hay không xảy ra |
|---|---|---|
| Đỡ dậy | 0.9.6 lượt 1–3, Giáp lượt 1; bản sao: Giáp P1, 0.9.6 P2 | Có lượt xong, có lượt chưa xong sau 48 s ở **cả hai bản** (ảnh: vòng đỡ đầy khoảng một phần tư, độ trễ hiển thị 498–2159 ms). Giáp P2 và 0.9.6 P1 qua bước này với mã nguyên. |
| Thẻ "Đỡ bạn dậy" | Giáp lượt 2 | Chậm: nới giờ thì qua (Giáp P1, P2). |
| Nhận EXP/vàng | Giáp lượt 3 | Chậm: nới giờ thì qua (Giáp P1, P2). |
| Rớt mạng (cờ `__lost`) | 0.9.6 P1 | Test bỏ lỡ: P3 đo được máy chủ phòng `removeSeat` rồi `rejoinSeat` cách 1 ms, cùng một nhịp sim, nên `prestep` không thấy. Toast "📡 mất sóng" và "📡✓ đã nối lại" đều hiện. |

## Quan sát có sẵn từ 0.9.6 (chưa xác nhận là lỗi bé gặp)

**Vòng đỡ bạn dậy có thể không đầy khi máy hoặc mạng giật.**
- Mã giống nhau ở hai bản: `src/party/link.ts:86` `HELD_STALE_MS = 400`, `:294–301` `revive: fresh && r.revive`; `src/sim/world.ts` đặt `reviveMs` về 0 khi nhịp đó không có người đỡ. Suy từ mã: gói phím của máy khách tới trễ quá 400 ms thì tiến trình đỡ tính lại từ đầu.
- Cách tái hiện đã thấy: 3 trình duyệt trên một máy tải 60–140, một bé ngã, bạn (không phải chủ phòng) giữ E cạnh bạn: nhiều lượt không dậy sau 48 s.
- Mức tin: trung bình. P3 (nới lên 5000) đạt trọn cả hai bản (11,0 và 11,6 phút), nhưng mới một lượt mỗi bản, và mã nguyên cũng có lượt qua bước đỡ.
- Bé có gặp không: chỉ khi Wi-Fi hoặc điện thoại khựng hơn 0,4 s liên tục trong lúc đỡ. Mạng bình thường chưa thấy bằng chứng gặp. Đề xuất: thử tay trên 2 điện thoại thật, Wi-Fi yếu, trước khi coi là bug.

## Đề xuất cho spec (chưa sửa)

1. Thông báo tự tắt: ghi bằng MutationObserver rồi kiểm, đừng `toBeVisible` / `innerText` sau đó.
2. Rớt mạng: theo dõi `removeSeat` hoặc toast 📡, không dựa cờ ở `prestep`.
3. Đổi chủ: để cửa sổ mất mạng dài hơn thời gian test cần để kiểm.
4. Ca 3 người: chạy ở máy rảnh; 420 s không đủ khi tải trên 60.

## Lịch sử

- v1.00 · 2027-01-01 · bản đầu · (Tester) Helen
