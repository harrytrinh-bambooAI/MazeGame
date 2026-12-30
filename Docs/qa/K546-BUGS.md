# K546 · Kết luận 3 bug test tự động (0.9.6) · Alice (QT-7)
Phiên bản: v1.00 · 2026-12-31 · (QC) Alice · thẻ K-251231-546 · nền `origin/release/0.9.6` (8c096b1e) · nguồn: `Docs/qa/K543-REGRESSION-095.md`, `Docs/qa/K530-REGRESSION-094.md`, `Docs/design/DR-04-05-SPEC.md` (`docs/us-093`)
Cách chạy: `--project=chromium --workers=1`, cổng 5393, máy chung tải 5–23 (không tạo tải giả). Không sửa `src/`.

| Bug | Kết luận | Gốc | Sửa |
|---|---|---|---|
| BUG-K543-01 `KIT-REG-08` | Spec lỗi thời | Game đổi sang `kit_*` cho ván đội từ 0.7.10 (d2dc5c5a, IN-61); spec còn mong bộ cũ | `class_kit_run_ui_reg.spec.ts`: mong K, L, SPACE của cả 3 người đều bắt đầu `kit_` (chặt hơn trước: không còn "some", dùng "every"); thêm chờ 30 s cho màn tên/sảnh khi máy tải |
| BUG-K543-02 `talent_fx_element` | Lỗi spec, không phải game, không phải tải thuần | `FxView.number` dùng lại đối tượng Text đã tắt trong hồ; spec nhận "số mới" bằng "đối tượng chưa có trước đòn" nên khi số T1 dùng lại Text của T0 thì danh sách rỗng (`T1 có icon:` rỗng). Phụ thuộc thời gian tween nên lúc xanh lúc đỏ | `talent_fx_element.spec.ts`: nhận số mới bằng `seq` tăng dần (`getData('seq') > seq0`); assert giữ nguyên |
| BUG-K530-01 `ui_review_top10` #8 | Spec cũ, game đúng | DR-04-05-SPEC bảng trạng thái nút ▶ Chơi: mờ khi `busy` hoặc `problem`; DR-02 / PD-561 tên điền sẵn → nút sáng. Code `screens.tsx` `disabled={busy || !!problem}` khớp | `ui_review_top10.spec.ts` #8: tên điền sẵn thì nút bật, opacity > 0,41; xoá tên thì nút vô hiệu, opacity ≤ 0,41 |

Bằng chứng chạy sau sửa (mỗi spec chạy riêng, 3 lần liền, ở 667×375 và 932×430):
- `talent_fx_element` 8/8 × 3 lượt xanh; `ui_review_top10 #8` 2/2 × 3 xanh; `KIT-REG-08` 1/1 × 3 lượt xanh sau khi nâng chờ.
- Một lượt `KIT-REG-08` đỏ ở màn chờ hiện (mặc định 5 s) khi tải máy 22: đã nâng chờ lên 30 s, chạy lại 3 lượt liền xanh.

Lịch sử: v1.00 · 2026-12-31 · tạo · Alice
