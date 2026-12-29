# Bug · TC-092 R3 · Helen (QT-1)
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ K-251229-399 · nền `origin/release/0.9.2` 149832bc / 4b030c4b

| ID | Mức | Mô tả | Bước tái hiện | Bằng chứng |
|---|---|---|---|---|
| BUG-R3-03 | **High** | Tổ đội trên iPad (WebKit 1180×820 dpr 2): bộ nhớ texture 401 MB / 134 texture ở cả máy chủ lẫn khách, vượt trần 270 MB của K-396 (solo chỉ 207–251 MB). Nghi: chơi chung nạp "đủ 6 hero + mọi pet + mọi trang fx_skills" (`queueHeroAtlases(..., 'all')`). Nguy cơ hết bộ nhớ Safari. | `PW_PORT=5291 node node_modules/@playwright/test/cli.js test -c probe399/pw.config.ts` (spec `Docs/qa/tc092-r3/specs/ipad_party.spec.ts`, ca "tổ đội 2 máy WebKit"): 2 máy Bơ + Kem cấp 30 có pet titach, relay local, host bấm 🚀 → đo tổng rộng×cao×4 texture. | `ev/ipadparty2.log` (dòng `R3PARTY`), `img/party-host.png` |
| BUG-R3-02 | Medium | UR-01 (`ui_high_hotfix.spec.ts:38`) khung chi tiết đồ cuộn 185 px @932 (đòi ≤ 1); 667 cũng đỏ. Xanh ở v0.7.14, đỏ từ v0.8.0 → 0.9.2. Bisect trỏ merge `8c41eb00` (cast-refund) nhưng cha `52cae085` chập chờn: chưa chốt commit. | `PW_PORT=5291 npx playwright test --project=chromium --workers=1 tests/e2e/ui_high_hotfix.spec.ts -g UR-01` trên 0.9.2; so `git checkout v0.7.14` (xanh). | `ev/ur01.log`, `ev/bisect.log`, `ev/bisect3.log` |
| BUG-R3-01 | Low (spec) | `account_id.spec.ts:269` (ca ✖ gỡ): đọc `characters.length` ngay khi nút `continue` biến mất, còn 1 (về 0 sau < 1,5 s); đỏ 3/3. Cả luồng xanh khi chờ. Cần `expect.poll`. | `VITE_RELAY_URL=ws://localhost:5432/lan ... account_id.spec.ts -g "✖ gỡ"` | `ev/accid_x.log`, `ev/accprobe.log` |
| BUG-R3-04 | Low (spec) | `skill_vfx_lot2.spec.ts:20` và `skill_vfx_wire.spec.ts:19` đỏ: spec tung chiêu Pháp sư (`kit_mage_lua_10`...) bằng Hộ vệ nên clip `fx_skills.*.side` không có (atlas theo nghề). Cũng đỏ ở 55d6854f (trước K-396). | chạy 2 spec trên 4b030c4b | `ev/vfxwire.log` |

## Lịch sử
- v1.00 · 2026-12-29 · tạo · (Tester) Helen, K-251229-399
