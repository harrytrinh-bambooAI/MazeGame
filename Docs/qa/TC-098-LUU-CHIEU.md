# TC · 0.9.8 đồng bộ bản lưu (S98-26) và chiêu nhập môn (S98-27) · AC-BL-1..5, AC-NM-1..6
Phiên bản: v1.01 · 2027-01-01 · (QC) Tiara (QT-3) · thẻ K-251231-807 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027): `SPRINT-098.md` v1.07 mục 2 (AC), `PO-DECISIONS.md` PD-774, 775, 777; `BALANCE-NEW-CLASSES.md` mục 2 (số chiêu), trên `origin/docs/us-093` @ `6884de89`. Mã và test của Dev: `origin/fix/save-guard` @ `aa60a2c8` (S98-26), `origin/feat/nhap-mon-098` @ `102287ac` (S98-27).

## 0. Quy ước

- **Cách:** `VS` = test Dev đã viết (chỉ chạy lại) · `VM` = vitest mới, cần viết · `TB` = trình duyệt (Playwright). Cỡ: **P1** 667×375, **P2** 932×430.
- **Chạy được ngay:** cả hai nhóm đã có mã trên nhánh nêu trên, không chờ H-55. **Đang có người chạy:** Anna chạy AC-BL-1, 2, 4; người khác không chạy trùng.
- **Bản mới hơn (BL):** bản lưu `saveVersion = SAVE_VERSION + 1` của app đang thử, đặt trên máy chủ tài khoản **cục bộ** (không đụng máy chủ thật, không in token).
- **Trần:** mỗi lệnh ≤ 900 s; hết trần ghi TBD + lý do.

Lệnh test có sẵn:

```sh
# BL, trên origin/fix/save-guard
npx vitest run tools/relay/save-guard.test.ts tools/relay/accounts-store.test.ts src/app/accountServer.test.ts
# NM, trên origin/feat/nhap-mon-098
npx vitest run src/sim/introNewClass.test.ts
PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/intro_new_class.spec.ts
```

## 1. S98-26 · máy chủ giữ bản lưu định dạng mới hơn app

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-098-BL-1 | AC-BL-1 | máy có nhân vật; máy chủ giữ bản mới hơn | VS: `save-guard.test.ts` "AC-BL-1 · chọn nhân vật: không lỗi, không đè hai phía, báo cần bản mới" | Xanh: `sync` trả `newer`, 0 `PUT`, 0 lần nhập bản máy chủ | VS | High |
| TC-098-BL-6 | AC-BL-1 | như trên, P1 và P2, có mạng | Màn chính: chọn nhân vật; bấm giờ tới khi vào được; nghe `pageerror` và promise bị từ chối; so bản trên máy và bản máy chủ trước / sau | Vào được ≤ 3 s; 0 lỗi không bắt; hiện 🔄, 0 đoạn chữ; có hỏi bản mới (đếm ≥ 1 lần kiểm cập nhật); bản máy chủ không đổi; bản trên máy không nhận trường nào của bản máy chủ; không cuộn | TB | High |
| TC-098-BL-2 | AC-BL-2 | như trên | VS: "AC-BL-2 · nhập ID trên bàn phím: vào được bằng bản trên máy (kể cả máy từng bị đá)", "AC-BL-2 · đọc bản tải về lỗi bất kỳ: sync không ném" | 2 / 2 xanh | VS | High |
| TC-098-BL-7 | AC-BL-2 | ID của nhân vật đó; 2 lượt: máy chưa bị đá, máy từng bị đá | Bàn phím ID (`id-login`): gõ ID, PIN nếu hỏi | 2 / 2 vào được bằng bản trên máy; bàn phím nhận phím tiếp theo trong ≤ 1 s (không đơ); 0 "❓"; 0 lỗi không bắt | TB | High |
| TC-098-BL-3 | AC-BL-3 | 2 nhân vật, cái đầu gặp bản mới hơn | VS: "AC-BL-3 · nhân vật đầu gặp bản mới hơn, nhân vật sau vẫn đồng bộ" | Xanh: kết quả `newer`, `pushed` | VS | Medium |
| TC-098-BL-4 | AC-BL-4 | máy trống; ID đang được máy A dùng | VS: "AC-BL-4 · máy chưa có nhân vật: báo cần bản mới, không tính lần sai, không tạo nhân vật, máy kia không bị đá" | Xanh: 6 lần nhập, 0 khóa, 0 nhân vật, A còn phiên | VS | High |
| TC-098-BL-8 | AC-BL-4 | hai context: A (bản mới hơn) và B (máy trống) | B nhập ID 6 lần; rồi A chơi và đồng bộ | B: 6 / 6 hiện 🔄, 0 "❓ ID chưa đúng", không hiện đếm ngược khóa (`id-wait`), 0 nhân vật mới; A không bị đá, đồng bộ được | TB | High |
| TC-098-BL-5 | AC-BL-5 | mất mạng, sai ID, bị đá phiên | Chạy lệnh BL ở mục 0 và `npx playwright test tests/e2e/account_id.spec.ts tests/e2e/accounts.spec.ts`; đối chiếu `git diff` các spec cũ | Xanh toàn bộ; 0 ca cũ bị bỏ hoặc nới kết quả mong đợi | VS | High |

## 2. S98-27 · chiêu nhập môn cấp 3 (Sát Thủ, Dược Sĩ)

Số chiêu (mục 2 `BALANCE-NEW-CLASSES`, do VS kiểm): `wind_dash_intro` 12 mana · 3,5 s · `dash` 2,4 ô · ×1,6; `sleep_bubble_intro` 12 mana · 3,5 s · `power_shot` ×0,9, độc 1 lớp 4 s, chậm 0,45 trong 1,5 s. Vũ khí: `dagger`, `shuriken`, `claw`; `flask`, `bubbler`, `cauldron`.

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-098-NM-1 | AC-NM-1 | 2 nghề × 3 vũ khí, cấp 1, 2 | VS: `introNewClass.test.ts` "AC-NM-1/2/4 · %s: cấp 1–2 trống; 3–9 chỉ ô K; cấp 10 chiêu mốc thay chỗ" | Xanh 6 / 6: ô K trống | VS | High |
| TC-098-NM-2 | AC-NM-2 | 2 nghề × 3 vũ khí, cấp 3..9 | VS: cùng test trên | Xanh 6 / 6: đúng 1 ô K, đúng chiêu của nghề; L và Space trống | VS | High |
| TC-098-NM-7 | AC-NM-2 | 2 nghề × P1, P2 | VS: `intro_new_class.spec.ts` "cấp 3: ô K có chiêu, tung được, MQ01-03 bước 1 đạt" | Xanh 4 / 4; 0 `pageerror`; không cuộn | VS | High |
| TC-098-NM-8 | AC-NM-2 | cấp 9, đủ 3 vũ khí mỗi nghề (spec có sẵn chỉ chạy cấp 3, vũ khí đầu) | Đổi vũ khí, vào màn, bấm K, L, Space | 6 / 6: K tung được (trừ mana 12, hồi 3,5 s); L, Space không tung gì | TB | Medium |
| TC-098-NM-3 | AC-NM-3 | 2 nghề × 3 vũ khí × cấp 3, 6, 9 | VS: "AC-NM-3 · %s cấp %i: nhân vật cũ tung K ngay, MQ01-03 bước 1 đạt 1/1" | Xanh 18 / 18 | VS | High |
| TC-098-NM-9 | AC-NM-3 | **bản lưu thật** do 0.9.7 tạo: Sát Thủ và Dược Sĩ cấp 3, 6, 9 đang đứng ở `MQ01-03` (test có sẵn dựng nhân vật mới, không đọc bản lưu cũ) | Nhập 6 bản lưu vào bản mới, vào màn, bấm K lên bia tập | 6 / 6: có chiêu ngay, bước 1 = 1/1, nhiệm vụ sang bước kế; tên, cấp, đồ, vàng không đổi | VM | High |
| TC-098-NM-4 | AC-NM-4 | 2 nghề × 3 vũ khí, cấp 10 | VS: test "AC-NM-1/2/4 …" | Xanh: ô K là chiêu mốc 10; kho và bể chiêu 0 bản nhập môn | VS | Medium |
| TC-098-NM-5 | AC-NM-5 | 3 nghề cũ | `npx vitest run src/sim/golden`; `git diff --stat v0.9.6 -- src/sim/golden` (mốc C8); diff số chiêu 3 nghề cũ trong `skills.json`, `classKit.json` | Golden xanh; diff golden tối đa 1 dòng `scenarios.ts`; 0 số của 3 nghề cũ đổi (diff `classKit.json` của commit S98-28 chỉ thuộc Dược Sĩ) | VS | High |
| TC-098-NM-6 | AC-NM-6 | 2 nghề, `MQ01-01` → `MQ01-04` | VS: "AC-NM-6 · %s: bot chơi xong, không bước nào đứng" (trần 900 s) | Xanh 8 / 8 | VS | High |
| TC-098-NM-10 | AC-NM-6 | 2 nghề, nhân vật mới từ cấp 3, chơi liền `MQ01-01` → `MQ01-04` trên trình duyệt (AC đòi e2e; VS chỉ chạy bot từng nhiệm vụ, máu / công cấp ≥ 5) | Chơi liền 4 nhiệm vụ, giữ nguyên chỉ số thật của nhân vật | Cả 4 hoàn thành, 0 bước đứng, mở được nhiệm vụ kế sau mỗi cái | TB | High |

## 3. Ma trận AC ↔ TC

| AC | TC |
|---|---|
| AC-BL-1 | TC-098-BL-1, TC-098-BL-6 |
| AC-BL-2 | TC-098-BL-2, TC-098-BL-7 |
| AC-BL-3 | TC-098-BL-3 |
| AC-BL-4 | TC-098-BL-4, TC-098-BL-8 |
| AC-BL-5 | TC-098-BL-5 |
| AC-NM-1 | TC-098-NM-1 |
| AC-NM-2 | TC-098-NM-2, TC-098-NM-7, TC-098-NM-8 |
| AC-NM-3 | TC-098-NM-3, TC-098-NM-9 |
| AC-NM-4 | TC-098-NM-4 |
| AC-NM-5 | TC-098-NM-5 |
| AC-NM-6 | TC-098-NM-6, TC-098-NM-10 |

## 4. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess
sp=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/SPRINT-098.md'],text=True)
tc=open('Docs/qa/TC-098-LUU-CHIEU.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-(?:BL|NM)-\d+) \|',sp,re.M))
rows=re.findall(r'^\| (TC-098-(?:BL|NM)-\d+) \| ([^|]+) \|',tc,re.M)
got=set(); orphan=[]
for t,c in rows:
    a=re.findall(r'AC-(?:BL|NM)-\d+',c); got.update(a)
    if not a or set(a)-ac: orphan.append(t)
print(f'AC {len(ac)} · có TC {len(ac&got)} · thiếu {sorted(ac-got)} · TC {len(rows)} · mồ côi {len(orphan)}')
PY
```

Kết quả (01/01/2027): `AC 11 · có TC 11 · thiếu [] · TC 18 · mồ côi 0`

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | K-260101-06: TC-098-NM-5 so golden với `v0.9.6` (C8) thay cho diff 2 commit | (QC) June (QT-4) |
| v1.00 | 2027-01-01 | Tạo mới: 11 AC của S98-26, S98-27; trỏ test Dev đã viết, thêm ca trình duyệt và ca bản lưu cũ. Thẻ K-251231-807 | (QC) Tiara (QT-3) |
