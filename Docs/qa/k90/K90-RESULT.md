Phiên bản: v1.00 · 2026-12-27
# K-251226-90 · lan_resilience.spec.ts US-PARTY-18 (⏸👑)
Nhánh release/0.7.9 (dd57c840), PW_PORT=5279, --workers=1.
- Spec gốc: đỏ 3/3 lần, cùng chỗ (dòng 164): Expected "⏸👑", Received undefined.
- Nguyên nhân: HudScene.netText từ ICON-01 #18 là Phaser Image (icon), không còn thuộc tính `.text`. Hành vi sản phẩm đúng: net='wait' (đã qua expect dòng 163), icon 'crown' hiện cho đội chờ chủ phòng.
- Kết luận (a) kỳ vọng cũ, không phải lỗi sản phẩm, không chập chờn. Sửa spec: kiểm visible=true, glyph='crown', net='wait'.
- Sau sửa: xanh 2/2 (2,6 phút/lần). Ảnh: 1-wait-host.png (Sữa 932×430, biểu tượng 👑 giữa màn).
## Lịch sử
- v1.00 · 2026-12-27 · tạo · June
