# K-251231-841 · chạy TC-098-LUU-CHIEU v1.00 (đồng bộ bản lưu S98-26, chiêu nhập môn S98-27) trên bản gộp 0.9.8
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · người viết ca: Tiara

**Bản chạy:** `origin/rc/0.9.8` @ `f66b9072`. Bản lưu cũ (NM-9): `origin/release/0.9.7` @ `89bec1c0` (package.json ghi 0.9.6).
Máy chủ tài khoản chỉ chạy cục bộ; không đặt `VITE_RELAY_URL`; không gọi máy chủ thật. Không sửa mã game. Máy tải 80–107.

**Cảnh báo mức Cao (mất / ghi đè dữ liệu bé): không có.**

## 1. Kết quả 18 ca

Tổng: **18 ca · 16 Pass · 2 Pass\* · 0 Fail · 0 Blocked · 0 TBD**.

| TC | Kết quả | Bằng chứng (số đo) |
|---|---|---|
| BL-1 | Pass | vitest `save-guard` AC-BL-1 xanh |
| BL-2 | Pass | vitest AC-BL-2, 2/2 xanh |
| BL-3 | Pass | vitest AC-BL-3 xanh |
| BL-4 | Pass | vitest AC-BL-4 xanh |
| BL-5 | **Pass\*** | vitest BL 134/134 (4 tệp), thêm `accounts` + `vercel-accounts` 42/42; e2e `account_id` + `accounts`: xanh, **3 ca bỏ qua** (xem mục 3.1). Spec e2e cũ không đổi so với v0.9.6; `accounts-store.test.ts` chỉ thêm (3 dòng sửa là import / giá trị trả về) |
| BL-6 | Pass | P1 994 / 1749 ms, P2 977 / 1625 ms (hai lượt); toast `🔄`; 1 lần kiểm cập nhật; 0 PUT; bản máy chủ giống hệt; vàng / cấp máy không đổi; 0 pageerror; không cuộn |
| BL-7 | Pass | chưa bị đá 331 ms, bị đá 360 ms; 0 "❓"; 0 PUT; bản máy chủ giống hệt (mục 3.2) |
| BL-8 | Pass | 6/6 `🔄`, 0 đếm ngược khoá, 0 nhân vật mới ở B; token A vẫn GET 200 và PUT được (mục 3.2) |
| NM-1 | Pass | vitest 6/6 |
| NM-2 | Pass | vitest 6/6 |
| NM-3 | Pass | vitest 18/18 |
| NM-4 | Pass | vitest 6/6 (cùng test NM-1/2/4) |
| NM-5 | Pass | golden 35 đạt, 3 bỏ qua sẵn; diff golden của 2 commit Dev rỗng; 0 số chiêu 3 nghề cũ đổi (`skills.json`, `classKit.json` so `102287ac~2` và `v0.9.6`) |
| NM-6 | Pass | vitest 8/8 |
| NM-7 | Pass | e2e `intro_new_class` 4/4 |
| NM-8 | Pass | 6/6 vũ khí cấp 9: K tung đúng 1 chiêu nhập môn (12 mana, hồi 3500 ms theo dữ liệu chiêu; mana trên HUD giảm, có hồi xen); L, Space trống và bấm không tung gì |
| NM-9 | Pass | 6/6 bản lưu do 0.9.7 tạo (cấp 3, 6, 9 × 2 nghề, đang ở MQ01-03, chưa có chiêu K): mở bản mới có chiêu ngay, bước 1 = 1/1, bước "gạt công tắc" mở; tên, cấp, EXP, vàng 123, đồ giữ nguyên; 0 pageerror |
| NM-10 | **Pass\*** | bot chơi liền MQ01-01 → 04, cả 2 nghề xong 4/4, cấp 3 → 7, mở được nhiệm vụ kế sau mỗi cái; Dược Sĩ lượt 1 có 1 `pageerror` (mục 2) |

## 2. Lỗi thấy được

**L1 (đề xuất mức Thấp, không ổn định: 1/2 lượt Dược Sĩ, 0/1 lượt Sát Thủ):** `TypeError: Cannot read properties of null (reading 'drawImage')`, unhandled, lúc vẽ số sát thương: `Text.setText` ← `FxView.number` (`src/game/view/FxView.ts:151`).
- Tái hiện: nhân vật Dược Sĩ cấp 3 (`?res=1&cls3`), khung 667×375, bot `__mca.autoplay` tốc độ ×4, chơi liền MQ01-01 → 04; lỗi hiện ở khoảng MQ01-03.
- Nhiệm vụ vẫn hoàn thành. Hàm `number()` giống hệt v0.9.6 nên nhiều khả năng có sẵn; **chưa** chạy lại trên v0.9.6 để xác nhận.
- Giả thuyết chưa kiểm: số sát thương trong pool đã bị huỷ khi đổi màn.

## 3. Ghi chú Pass*

1. **BL-5:** 3 ca e2e máy chủ (`account_id.spec.ts` dòng 120, 169, 229: đăng ký máy A nhập máy B, một phiên mỗi ID, gỡ khỏi máy) tự bỏ qua khi không đặt `VITE_RELAY_URL=ws://localhost:5432/lan`; lệnh giao cấm đặt biến này nên không chạy. Ca "bị đá + bản mới hơn" đã đi qua ở BL-7.
2. **BL-6..8, lượt đỏ đã rõ nguyên nhân (lỗi spec của Tester, không phải lỗi game):** spec đọc ID khi thẻ còn hiện '…' (ID cấp bất đồng bộ) nên hỏi máy chủ sai ID (log `404 not_found, token=false` rồi `429`). Đã sửa spec chờ đúng dạng ID; BL-7, BL-8 đạt 2/2 lượt sau đó, BL-6 P2 chạy lại đạt. Một lượt khác đỏ 0 ms vì cổng 5385 do phiên khác giữ; đổi sang 5387.
3. **BL-6..8:** "máy bản mới hơn" được giả lập bằng cách ghi `saveVersion 6` vào máy chủ cục bộ bằng token của chính máy đó, không có app mới thật. "Hỏi bản mới" đếm qua `updateActions.check` (bản dev không có service worker). Ảnh chụp BL-6 sau 1,5 s không còn thấy toast; bằng chứng `🔄` là chuỗi toast trong log.
4. **NM-10:** bot chơi thay người; cấp 3 đặt bằng cheat rồi tắt, sau đó giữ chỉ số thật.
5. **NM-9:** hồ sơ Chromium persistent headless không mở được IndexedDB (app chạy chế độ không lưu, cả 0.9.7), nên kịch bản giữ một trình duyệt thường và chỉ đổi mã máy chủ rồi tải lại.

## 4. Lệnh

```sh
V=(--pool=forks --maxWorkers=2 --testTimeout=400000 --reporter=verbose)
npx vitest run tools/relay/save-guard.test.ts tools/relay/accounts-store.test.ts src/app/accountServer.test.ts tools/relay/restore-guard.test.ts $V
npx vitest run tools/relay/accounts.test.ts tools/relay/vercel-accounts.test.ts $V
npx vitest run src/sim/introNewClass.test.ts $V
npx vitest run src/sim/golden $V
export PW_PORT=5383
npx playwright test --project=chromium --workers=1 tests/e2e/account_id.spec.ts tests/e2e/accounts.spec.ts tests/e2e/intro_new_class.spec.ts
# spec của Tester: chép Docs/qa/k841/{bl,nm}.spec.ts, nm9.mjs vào tests/e2e/k841/
VITE_ACCOUNT_BASE=http://localhost:5387 npx playwright test --project=chromium --workers=1 tests/e2e/k841/bl.spec.ts
npx playwright test --project=chromium --workers=1 tests/e2e/k841/nm.spec.ts
OLD_DIR=<mã origin/release/0.9.7 + node_modules> node tests/e2e/k841/nm9.mjs
```

Bằng chứng (log, ảnh): `Docs/qa/k841/bang-chung/`.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy đủ 18 ca trên `f66b9072` | (Tester) Helen (QT-1) |
