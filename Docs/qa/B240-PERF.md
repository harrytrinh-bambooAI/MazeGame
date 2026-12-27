Phiên bản: v1.00 · 2026-12-28
# B-K-251227-240 · Giật khi bắn chiêu liên tục (đo trước/sau)

Cách đo: `tests/e2e/skill_spam_perf.spec.ts` · 932×430 · CDP CPU chậm 4× · GPU thật (Metal) · 60 s · 33 quái, 14 con luôn quanh bé · bé bất tử, mana đầy, chiêu không hồi (bắn K/L/Space xoay vòng). Đếm mỗi ~5 s: object con của cảnh, tween, hẹn giờ, âm, đạn.

Nguyên nhân gốc: `MazeScene` (vòng cập nhật quái) — xác quái vẫn nằm trong `world.enemies`; sau khi view xác bị xoá, khung kế tiếp lại dựng `EnemyView` mới cho xác đó (sprite + tween mờ dần), lặp mỗi khung, mỗi xác, tới hết màn. Quái càng gục nhiều càng nặng, không dọn.

| Nghề | | fps TB | p95 khung | object đầu → cuối | tween đầu → cuối |
|---|---|---|---|---|---|
| Phù thủy | TRƯỚC (v0.7.11) | 9,7 | 233 ms | 197 → 2860 | 2 → 917 |
| Xạ thủ | TRƯỚC (30 s) | 36,9 | 50 ms | 199 → 1911 | 3 → 607 |
| Xạ thủ | SAU | 60 | 16,7 ms | 197 → 183 / 199 → 216 | 2 → 11 / 3 → 17 |
| Phù thủy | SAU | 59,8 | 16,7 ms | 199 → 257 / 197 → 239 | 3 → 56 / 2 → 70 |

SAU: hai lần chạy xanh (4/4 ca). Tween/object SAU dao động (hiệu ứng chiêu đang chạy dở, không tăng đều); tiêu chí so trung bình 1/3 mẫu đầu với 1/3 cuối ≤ +20 % (+40 đệm). Sửa: 1 điều kiện ở `src/game/scenes/MazeScene.ts` (không dựng lại view cho quái đã chết). Sim không đổi; `src/sim/golden` 35/35 xanh, không tạo lại.

Lịch sử: v1.00 · 2026-12-28 · tạo · Brian (Dev FE)
