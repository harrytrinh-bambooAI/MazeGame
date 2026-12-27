# K200 · Chạy bù K-184 trên bản có khoá chiêu theo vũ khí (K-199) và tên chiêu mới (K-215)
Phiên bản: v1.00 · 2026-12-27
Tác giả: (Tester) Anna (QT-2) · thẻ K-251227-200 · bản kiểm: `origin/fix/k215-skill-names` @ 4209bfae (worktree detach), cổng Playwright 5277, workers=1, Chromium
Nguồn: `Docs/qa/K184-TC.md` v1.00, `Docs/qa/K184-BUGS.md` v1.00 (nhánh docs-us-ac-tc), `tests/e2e/weapon_skill_lock.spec.ts` (Charlie K-199)
Cách chạy: spec K184 gốc cắt còn phần tung chiêu (C-*, V-*) → `Docs/qa/k200/zz_k200.spec.ts.txt` (biến K200_MODES / K200_W / K200_OFF); mọi lượt ghi `Docs/qa/k200/results.jsonl`; ảnh `Docs/qa/k200/<mã TC>.png` (lần chạy sau cùng của ca đó).

**Kết quả: Pass 29/35 · Fail 2 · Chập chờn 4 · TBD 0** (2 TBD cũ đã đóng Pass). Lưu ý tải: máy dùng chung luôn ≥ 24 (load average 24–48), KHÔNG có lúc tải thấp nên ca (3) không kết luận được theo điều kiện "tải thấp".

## (1) 2 ca TBD cũ: Cảm ứng 667×375, dạng 2 Nỏ và Pháo
| Mã | Kết quả | Ghi chú | Ảnh |
|---|---|---|---|
| V-touch667-crossbow | Pass | 1 lần · K=kit_ranger_gio_10_crossbow_v1 thân=skill_crossbow, fx đúng, nút ≥44 px | k200/V-touch667-crossbow.png |
| V-touch667-beam_cannon | Pass | 1 lần · K=kit_ranger_gio_10_beam_cannon_v1 thân=skill_cannon, fx đúng | k200/V-touch667-beam_cannon.png |

## (2) Phím + tay cầm đủ 3 lần (C = chiêu gốc 3 ô, V = dạng 2 ô K; P/F theo từng lần)
Tay cầm chạy 4 lượt cho Búa/Súng/Nỏ/Pháo (lượt 4 bù cho 2 lượt hạ tầng của V); Gậy 2 tay 3 lượt. Lượt hạ tầng (trang nạp lại giữa ca: `Execution context was destroyed` / `__mca` undefined) không tính vào kết quả: V-gamepad gun/crossbow/beam_cannon mỗi ca có 1 lượt như vậy, kết quả còn 3 lượt hợp lệ.

| Mã | Lượt | Kết quả | Ghi chú |
|---|---|---|---|
| C-keyboard1920-hammer / scepter / beam_cannon | PPP | Pass | |
| C-keyboard1920-gun | FFF | Fail | L (`kit_ranger_gio_50_gun`, rain): 2 lượt thân chỉ `idle_gun,hurt` (bị quái đánh ngắt), 1 lượt thiếu clip hiệu ứng riêng |
| C-keyboard1920-crossbow | FPF | Chập chờn 1/3 | SPACE `kit_ranger_thucvat_40_crossbow`: thiếu clip hiệu ứng riêng |
| V-keyboard1920 (cả 5 vũ khí) | PPP | Pass | |
| C-gamepad1920-hammer | FPFF | Chập chờn 1/4 | K `kit_guardian_kim_50_hammer` (khiên): thiếu clip hiệu ứng riêng |
| C-gamepad1920-gun | FPPP | Chập chờn 3/4 | L: clip hiệu ứng chỉ thấy của K |
| C-gamepad1920-scepter / crossbow / beam_cannon | PPP(P) | Pass | |
| V-gamepad1920-hammer / gun / crossbow / beam_cannon | PPP(P) | Pass | |
| V-gamepad1920-scepter | PPF | Chập chờn 2/3 | K `kit_mage_lua_10_scepter_v1`: thiếu clip hiệu ứng riêng ở lượt 3 |
Ảnh: `k200/C-keyboard1920-*.png`, `C-gamepad1920-*.png`, `V-keyboard1920-*.png`, `V-gamepad1920-*.png`.

Cảm ứng 667×375 chạy 1 lần đủ 10 ca: 9 Pass; `C-touch667-hammer` Fail (K khiên `kit_guardian_kim_50_hammer` thiếu clip hiệu ứng riêng, giống lần K184).

## (3) BUG-K184-02 (hiệu ứng riêng chiêu khiên/vùng đôi khi không hiện)
Chưa hết. Tổng hợp 4 ca đã đỏ ở K184: Búa K (khiên) đỏ ở touch 667 (1/1) và tay cầm (3/4), phím 3/3 đạt; Súng L (rain) đỏ phím 3/3 và tay cầm 1/4; Nỏ SPACE đỏ phím 2/3. Không giảm khi tải hạ từ 48 xuống 24–26, nên chưa đổ được cho tải, nhưng cũng chưa chứng minh là lỗi hình thật (hook đọc tên clip mỗi khung; clip `fx_skills_ranger.kit_ranger_gio_50_gun` có trong atlas). Cần Dom/Dev xem bằng quay video ở máy rảnh. Trạng thái: Fail/chập chờn, giữ bug BUG-K184-02 (thẻ bug mới mở, xem báo cáo).

## (4) BUG-K184-01 (đổi vũ khí trong ván không đổi chiêu), đường người chơi qua Balo
| Ca | Kết quả | Ghi chú | Ảnh |
|---|---|---|---|
| `weapon_skill_lock` · Búa ↔ Kiếm 2 vòng liền qua Balo (mở Balo → chọn món → Mặc vào) | Pass | `hero.weapon` và ô K/L/␣ đổi ngay mỗi lần, ô map sang chiêu cùng hệ cùng mốc, không pageerror (51,8 s) | k200/doi-vu-khi.png |
| Probe Súng/Nỏ/Pháo qua `app.cmd('item.equip')` (đúng hàm Balo gọi) | Pass | vào ván hồ sơ=hero; Pháo→Súng→Nỏ: hero đổi đúng sau 0,37–0,44 s, 3/3 | k200/probe01.txt |
| Probe cùng bước qua `service.dispatch` trực tiếp (cách K184 dùng) | Không phải lỗi người chơi | hồ sơ đổi nhưng `hero.weapon` đứng yên 15 s (đo 15,4 s, 2/3 lần), vì lệnh bỏ qua `App.cmd` (nơi phát `characterChanged`); đường người chơi dùng `App.cmd` | k200/probe01.txt |

Kết luận ca (4): lỗi chỉ xảy ra khi gọi thẳng `service.dispatch`; người chơi đổi vũ khí qua Balo thì đổi ngay. Ghi "không phải lỗi người chơi", BUG-K184-01 đề nghị đóng. Quan sát phụ (chưa là bug): trong probe, ngay sau `equip(...,'gun')` bằng service ở làng, vào ván hồ sơ lại là nỏ (hồ sơ đã mặc nỏ do `dev.grant` rồi lệnh mặc Súng không giữ); đường test dev, không phải đường người chơi.

## (5) K-199: khoá chiêu theo vũ khí (`weapon_skill_lock.spec.ts`, 4/4 Pass)
| Ca | Kết quả | Ảnh |
|---|---|---|
| Cầm Kiếm, gắn chiêu Búa vào K, bấm phím K → `skillFail:locked`, không có `skillCast` chiêu Búa; dựng lại bộ chiêu thật thì tung chiêu Kiếm (1920×1080) | Pass | k200/phim-1920.png |
| Như trên bằng tay cầm (nút ○, 1920×1080) | Pass | k200/tay-cam-1920.png |
| Như trên bằng chạm nút K (667×375) | Pass | k200/cam-ung-667.png |
| Đổi Búa ↔ Kiếm qua Balo trong ván: ô chiêu đổi theo ở cả hai chiều, 2 vòng (xem ca 4) | Pass | k200/doi-vu-khi.png |

## Ghi chú
- Cổng phông: 'fontsource outside allow list' do symlink node_modules, không ảnh hưởng ca (phông hệ thống thay thế).
- Ca (3) cần tải thấp thật: nhờ Jarvis xếp khung giờ máy rảnh nếu muốn kết luận.

## Lịch sử
- v1.00 · 2026-12-27 · tạo · (Tester) Anna
