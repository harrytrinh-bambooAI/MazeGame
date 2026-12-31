# K888 · Chạy 21 ca cần hai máy hoặc cần bản 0.9.6 trên 0.9.8
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-251231-888 · mã đã chạy `9b0693ff` = `origin/rc/0.9.8` · đối chứng tag `v0.9.6`

Nguồn ca: `TC-098-CON-LAI.md` v1.00 (`origin/docs/tc-093` @ `f915b354`). 21 ca = hai máy 13 + cần bản 0.9.6 5 + e2e máy chủ `account_id.spec` 3.

**Kết luận: 1 Fail (TC-098-NU-2, lỗi mới ở 0.9.8). Không thấy ca nào mất hay ghi đè dữ liệu bé.**

| Kết quả | Số ca |
|---|---|
| Pass | 10 |
| Pass* | 6 |
| Fail | 1 |
| Ghi hiện trạng (lỗi đã hoãn K875, không tính Fail) | 4 |
| Blocked / TBD / chưa chạy | 0 |
| Tổng | 21 |

## 1. Lỗi
| Mã | Mức (đề xuất) | Mô tả và bước tái hiện | Số đo | Mới / có sẵn |
|---|---|---|---|---|
| BUG-K888-01 (TC-098-NU-2) | Trung | Nút 🔄 vàng (không được lưu) đè lên ô nhiệm vụ trong ván chung 3 bé, che chữ "Gợi ý". Bước: 932×430; một máy có kho bản lưu "mới hơn" (ghi `meta.saveVersion = 999` rồi mở lại), vào ván 3 bé, đặt `--sa-*` 0/47/21/47 | Nút 53×53 ở x 835, y 107; hai lượt chạy riêng: giao ô `objective` / `touch-objective` 43–44 × 40–53 px (theo số dòng gợi ý). Chưa đặt `--sa-*` vẫn giao 38 px theo chiều dọc. Mong đợi 0 px | Mới: kiểu nút trong ván `.upd-chip.in-run` thêm ở K-251231-838 (`aa60a2c8`), 0.9.6 không có. Ảnh `k888/bang-chung/nu2-truoc.jpg` |

Phần còn lại của NU-2 đạt: nút ≥ 44 px, viền vàng 2 px, không đè HUD đội / nút cảm ứng, bấm thì hỏi trước, chọn không thì chơi tiếp (đi được 53 px), 0 cuộn dọc.
`unsaved_chip.spec.ts` (chơi một mình) không bắt được ca này; theo đọc CSS, nút đặt cố định ở `top = 8 + max(88px, 23.5vh)` còn ô nhiệm vụ cao theo số dòng gợi ý.

## 2. Bảng 21 ca
| # | Ca | Kết quả | Quan sát | Cách chạy |
|---|---|---|---|---|
| 1 | TC-098-NU-2 | **Fail** | Xem BUG-K888-01 | 3 trình duyệt + relay cục bộ (`hl888_nu.spec`) |
| 2 | TC-098-DD-2 | Pass* | Mất gói im lặng 2 s khi vòng ở 767/1500 ms: vòng đứng ở 1167 (cộng thêm đúng 400 ms giữ phím), nối lại thì dậy sau 367 ms. Đường nối bị **đóng hẳn** thì khác, xem ghi chú 1 | 2 phiên thật trên mạng giả trong vitest (`hl888_dd.test`), **không phải trình duyệt** (ghi chú 2) |
| 3 | TC-098-DD-3 | Pass* | Ngắt 5 s: sau 3 s tiến độ về 0, bạn không tự dậy, nối lại phải đỡ đủ 1517 ms. Thả nút lúc ngắt: gói tới thì tiến độ về 0, không dậy | như DD-2 |
| 4 | TC-098-ST-5 | Pass | Chỉ máy bé khách thấy "🎯 Lại gần quái hơn", máy chủ phòng không thấy; mana 55 và hồi chiêu không đổi. Lần bấm 2, 3 không thấy toast mới (mẫu lấy cách ~1 s, máy rất chậm) | 2 trình duyệt (`hl888_more.spec`) |
| 5 | TC-098-ST-7 | Pass | Giảm chuyển động bật ở máy khách: 2 bóng, độ mờ giữ 0,5 (không nhấp nháy), mất khi nổ. Bản chuyển động thường cũng 2 bóng. Ảnh `st7-giam-khach-3.jpg` | 2 trình duyệt |
| 6 | TC-098-GH-2 | Pass | Cả hai lượt (bấm rời; mất mạng quá hạn 175 s): không có nút ➕ cho bé mới, nhân vật cũ nằm yên, tên vẫn "Cu" ở máy chủ phòng | 3 trình duyệt (`hl888_gh.spec`) |
| 7 | TC-098-GH-3 | Pass | Bé mới ngắt 5 s vẫn ở hàng chờ; kết thúc ván, bấm "Đi tiếp": bé vào ván sau và đi được (27 px). "Mời tổ được" không áp dụng vì bé đã nằm trong tổ | 3 trình duyệt; ván kết thúc bằng lệnh test |
| 8 | TC-098-GH-4 | Pass | Bé thứ ba được mời vào ván (ghế 2); bé mới chớp mạng vẫn chờ | 4 trình duyệt |
| 9 | TC-098-GH-5 | Pass | (a) trong hạn: đúng nhân vật, vũ khí, đi được. (b) quá hạn: về làng, vào lại thì chờ (không màn đen), ván sau đi được. Vàng, cấp, đồ không đổi | 2 trình duyệt |
| 10 | TC-098-GH-6 | Pass | Khách 0.9.6: GH-2, GH-3 (ngắt 5 s), GH-4 như bản mới. Chủ rời (bé chờ đã rời trước): máy 0.9.6 lên làm chủ, nhân vật cũ vẫn nằm yên. Lượt đầu để bé chờ còn trong phòng thì ván của bé thứ ba kết thúc (đúng S5). Playwright đánh đỏ lượt cuối vì lỗi chép tệp trace lúc đóng trình duyệt, sau khi số đã ghi xong | Chủ 0.9.8 + khách `v0.9.6` (`hl888_gh.spec`, `hl888_chu.spec`) |
| 11 | TC-098-GH-7 | Pass | Như đã biết: chủ 0.9.6, bé mới chớp mạng thì bị kéo vào thành nhân vật cũ; bé thứ ba vẫn vào được; chủ rời, máy 0.9.8 lên làm chủ, ván chạy tiếp, chỗ của chủ cũ nằm yên. Không treo | Chủ `v0.9.6` + khách 0.9.8 |
| 12 | TC-098-GH-8 | Hiện trạng | Nút ➕ không hiện cho bé trùng ghế (đúng S4). Ở máy bé chờ cũ, bé mới hiện "👤 …" (không tên, không hình) và 🟢 "Đang trong ván" (S9, thêm thiếu tên). Ảnh `gh8-cho-cu.jpg` | 4 trình duyệt |
| 13 | TC-098-GH-9 | Hiện trạng | Chủ rời khi bé mới đang chờ: ván của bé ghế 2 kết thúc, về làng (đúng S5). Không màn treo, bản lưu của hai bé không đổi | 4 trình duyệt |
| 14 | TC-098-GH-10 | Hiện trạng | S6 tái hiện (máy lỡ tin rời rồi làm chủ, bé mới chớp mạng: nhân vật cũ đứng dậy); S8 tái hiện (`left` còn ghế 2 sang ván sau). 0 lỗi không bắt, 12/12 kịch bản chạy hết | Chạy lại kịch bản tạm của Ben trên `9b0693ff` |
| 15 | TC-098-GH-11 | Hiện trạng | Trên máy bé thứ ba, nhân vật nằm yên và Thẻ Đội ghi tên bé đang chờ ("Moi") thay "Cu" (S7). Máy chủ phòng vẫn "Cu" | như GH-4 |
| 16 | TC-098-SB-6 | Pass | Tạo bằng 0.9.6: 2 bé, mỗi bé 2 sách + 3 trang + 1 dạng. Mở 0.9.8, đóng ngay, mở lại 2 lần: 15 trang, 0 sách, dạng còn, không tăng; 0 lỗi | Bản build, cùng origin (`hl888_sb6.mjs`); sách và dạng cấp bằng `dev.grant` |
| 17 | TC-098-MC-8 | Pass* | Ngắt mạng ngay sau lần mở đầu: bản mới lên, màn chào chỉ có tên + nút "Bắt đầu" (ảnh chưa kịp lưu), vào làng chơi được, không trắng màn. Chờ 45 s rồi ngắt: đủ hình, 0 lỗi console. Ảnh `mc8a-…`, `mc8b-…` | Bản build + service worker, dpr 2 (`hl888_mc.mjs`); giả lập, chưa thử trên máy thật |
| 18 | TC-098-MC-9 | Pass | Trung vị từ bấm "Bắt đầu" tới trong màn (không tính gõ tên): 0.9.6 = 8,76 s, 0.9.8 = 5,39 s. Không chậm hơn. Bé mới vào `forest_01`, không phải làng | Bản build, cache trống, 100 ms + 1,5 MB/s, 3 lần mỗi bản, tải máy 80–87 |
| 19 | account_id · đăng ký máy A, nhập ID máy B | Pass* | 3/3 đạt trong một lượt 5,9 phút (ghi chú 3) | relay cục bộ `ws://localhost:5396` |
| 20 | account_id · một phiên mỗi ID | Pass* | đạt | như trên |
| 21 | account_id · gỡ khỏi máy này | Pass* | đạt | như trên |

## 3. Ghi chú
1. **Đóng hẳn đường nối khi đang đỡ (ngoài chữ của DD-2, để PO / QC quyết).** 3 bé: vòng về 0 ngay, nối lại đỡ lại từ đầu. 2 bé: máy chủ coi cả đội ngã và đặt lại, bạn đang ngã đứng dậy đầy máu sau ~0,1 s. `v0.9.6` ra y hệt, nên là có sẵn.
2. **DD không đo được trên trình duyệt:** tải máy 115–160, mô phỏng chỉ chạy khoảng 0,25 s mỗi 5 s thật. Số của lượt trình duyệt không dùng.
3. **account_id:** spec gốc bỏ qua 3 ca này và ghim cổng 5432, là cổng Postgres của máy. Chạy trên bản sao tạm, đổi cổng, nới chờ relay (10 s → 120 s) và chờ assert (5 s → 60 s); không sửa spec trong repo. Lượt đỏ đầu do trùng cổng 5386 với relay của một phiên khác (worktree `jn889`): relay đó trả 403, ID không được cấp. 4 ca giao diện khác trong tệp không thuộc thẻ.
4. Lỗi console trong các lượt chơi chung chỉ là `ERR_CONNECTION_RESET` lúc proxy đang cắt mạng.
5. **Chưa kiểm:** iPad / máy thật, relay trên mạng, mất Wi-Fi thật. Cắt mạng là proxy TCP đóng kết nối. Một số bước dùng lệnh test (kết thúc ván, rời ván bằng `quitToTitle`, gắn chiêu), không bấm đủ bằng tay.

## 4. Lệnh
Spec và số liệu: `Docs/qa/k888/` (đuôi `.txt`; chép vào đường dẫn gốc `tests/e2e/_…`, `src/party/_…` rồi chạy). Số thô: `k888/bang-chung/res.txt`.

```
VITE_LAN=1 npx vite --port 5387                      # bản 0.9.8
(cd <mã v0.9.6> && VITE_LAN=1 npx vite --port 5385)  # bản 0.9.6
PW_PORT=5387 npx playwright test tests/e2e/_hl888_{gh,more,nu,chu}.spec.ts --project=chromium --workers=1
PW_PORT=5383 VITE_RELAY_URL=ws://localhost:5396/lan npx playwright test tests/e2e/_hl888_acc.spec.ts -c _hl888.pw.config.ts -g 'ACC-ID · (máy chủ|một phiên|✖)' --workers=1
npx vitest run src/party/_hl888_dd.test.ts src/party/_hl888_k875.test.ts src/party/_hl888_k880.test.ts --pool=forks --maxWorkers=2
OLD_DIR=<mã v0.9.6 đã build> node tests/e2e/_hl888_sb6.mjs   # và _hl888_mc.mjs
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy 21 ca trên `9b0693ff` | (Tester) Helen (QT-1) |
