# Bản thử renderer 3D (three.js) · 2026-11-16

Mục đích: giúp chủ dự án quyết định **phương án B** — thay riêng lớp vẽ bằng three.js (giữ PWA, chơi chung LAN, mô phỏng `src/sim`, giao diện DOM), với 3 phong cách tham chiếu `Design/StyleExplore/03-anime-cel.png` · `05-voxel.png` · `08-stylized3d.png`. Đây là **bản thử**, không phải renderer thay thế: mã nằm riêng ở `src/render3d/`, chỉ bật khi có cờ URL, đường Phaser không đổi.

## 1. Chạy thử
- `npx vite --port 5205` rồi mở `http://localhost:5205/?r3d=cel` · `?r3d=voxel` · `?r3d=painted` (không có cờ = game như cũ, Phaser).
- Cờ phụ (chỉ bản thử): `&r3dLevel=boss:forest` (phòng Gấu Rêu), `&r3dLevel=gen:forest:abcd1234` (mê cung sinh ngẫu nhiên của Rừng Đom Đóm), `&r3dCam=top` (bắt đầu ở góc nhìn thẳng).
- Màn mặc định khi tạo nhân vật = `forest_01` (màn làm tay "Rừng Đom Đóm · Lối Vào", cũng là màn MazeScene dùng cho lượt chơi đầu và nút "Lối vào" trong Hành trình). Nút "Mê cung mới" của Hành trình dùng `gen:forest:<seed>|q=…` — bản thử cũng chạy được màn này (cùng `resolveLevel`).
- Phím: như game (WASD/mũi tên, J đánh, K/L/Space kỹ năng, E dùng, H bình, Esc dừng, Tab balo) + **C** đổi góc camera. Cảm ứng: cần ảo + cụm J/K/L/Space/E/bình + Dừng/Balo/Gợi ý — **dùng lại nguyên lớp `TouchControls`** của game (DOM, không Phaser).
- Test: `npx playwright test -c playwright.render3d.config.ts --workers=1` (cổng **5205**, ảnh ở `test-results-render3d/*.png`); đo hiệu năng GPU: `--project=perf`.

## 2. Kiến trúc
```
src/main.ts ── ?r3d ──► import('@/render3d')  (tải lười; không có cờ → createGame Phaser như cũ)
src/render3d/
  index.ts    nghe app.bus 'startLevel'/'quitToTitle' → Render3dRun; window.__mca3d (hook test)
  run.ts      dựng World THẬT (resolveLevel + characterStats/gear/skills như MazeScene), bước cố định 60 Hz,
              vẽ mỗi khung, chuyển SimEvent → App (claim thưởng, saveMaze 30 s, completeLevel, atSafePoint…)
  styles/     HỢP ĐỒNG phong cách: setup(renderer,scene) · mat(color,opts) · geom(prim) · finish(obj) · outlineInstanced
              cel.ts (MeshToon 3 tông + rim + vỏ ngược mực) · voxel.ts (Lambert phẳng, mọi primitive voxel hóa)
              · painted.ts (Standard + màu đỉnh chuyển sắc + PCFSoft + rim ấm)
  geom.ts     primitive → hình mượt (bo góc) hoặc voxel hóa (chỉ mặt lộ), màu đỉnh, vỏ viền
  models.ts   mô tả mô hình bằng bộ phận (pivot + primitive): 3 anh hùng theo nghề/vũ khí/khiên, 3 quái rừng
              (+ tinh anh), Gấu Rêu (xích GĐ1 / chân GĐ2), pet Tí Tách, đồ vật (rương, chìa, cửa, bẫy, cột, cổng, đèn, lồng…)
  level.ts    lưới sim → nền 1 geometry (màu đỉnh = sương mù/khám phá), tường + nắp rêu InstancedMesh (màu instance
              = ánh sáng), hố, cột, cỏ/hoa/nấm instanced, đom đóm Points
  actors.ts   hero/enemy/boss/pet: nội suy prev→pos, xoay theo facing, tư thế thủ tục theo state/stateSince
  props.ts    rương (nắp), chìa (mất khi nhặt), cửa (tụt xuống khi mở), bẫy gai theo pha, dấu an toàn (đỏ khi đã dùng),
              vật nhiệm vụ, bẫy chu kỳ `hazard`, rêu tối, tường kỹ năng, đồ phòng boss
  fx.ts       vùng cam đọc thẳng world.dangers (circle/ring có khe/lane/fan/aim + vòng trong lớn dần), đạn quái/đạn anh
              hùng theo id, tia lửa instanced, số sát thương DOM chiếu qua camera, xu bay về anh hùng, vệt chém, khiên, sóng
  camera.ts   3/4 cao bám mượt · nhìn thẳng (C / nút ⟂); rung theo đòn (tắt khi reduceMotion)
  input.ts    KeyInput (cùng bindings, cùng hàng chờ nút như InputMap) + makeTouch (TouchControls thật)
  hud.ts      HUD DOM: máu/mana/chìa, thanh boss, phong cách, nút camera ≥ 44 px, fps (dev)
```
- Một phong cách = một module ~80 dòng; mọi mô hình/mặt đất/VFX dùng chung. Đổi phong cách là đổi module, không rẽ nhánh.
- `tools/check-boundaries.mjs`: lớp `render3d` chỉ import core/content/domain/sim/app/game (game = riêng `game/input`, không Phaser); sim/app không import render3d. Cấm phaser/preact trong render3d.
- Không sửa `src/sim`, `src/content/data`; golden n=1 qua nguyên.

## 3. Cái gì là thật, cái gì tạm
| Thật (từ sim) | Tạm / chưa có |
|---|---|
| Mê cung, tường, hố, cột, cửa, chìa, rương, bẫy gai, dấu an toàn, cổng ra, vật nhiệm vụ, boss props, rêu tối, tường kỹ năng | Trang trí (cỏ/hoa/nấm) đặt theo băm, không từ dữ liệu màn (rừng chưa có `deco`) |
| Anh hùng theo nghề + vũ khí thật (kiếm/búa/cung/gậy) + khiên; idle/chạy/đánh/niệm/đỡ/đau/ngã | Mô hình thủ tục từ khối (chưa phải nhân vật có rig/skin); mặt chỉ là tấm che phát sáng |
| 3 quái rừng (Sói Thép Rêu, Bọ Pháo Lá, Tê Tê Giáp Lá) + tinh anh, trạng thái báo/đánh/đau/chết, khiên tê tê mở/đóng | Quái vùng khác = khối tím chung |
| Gấu Rêu: 2 pha (xích/chân), húc, dậm, pháo, choáng, biến hình, thua; thanh máu | Hoạt hình thủ tục đơn giản, chưa có rig |
| Vùng cam từ `world.dangers` (mọi hình), đạn, số sát thương, xu, lóe trắng, tia lửa, vệt chém, sóng dậm, khiên sao, dây/tia pet | Chưa có bloom hậu kỳ thật (giả bằng emissive/additive); chưa có hiệu ứng riêng từng kỹ năng |
| Sương mù/khám phá theo `vision` (nền + tường + cỏ), ngày/đêm theo `clock` (đèn, trời, đom đóm) | Fog "khối" theo ô, chưa mềm theo pixel |
| Thưởng quái/rương/boss/nhiệm vụ, lưu 30 s + điểm an toàn, qua màn, tạm dừng/balo/bình (App thật) | Chưa: âm thanh, thẻ hướng dẫn, bản đồ nhỏ/lớn, gợi ý G, chơi chung LAN (chỉ một mình), làng, cơ chế vùng 2–5 (vẽ chung chung), Bé học chơi, telemetry worldLogger |

## 4. Hiệu năng (Playwright, project `perf`, GPU Metal máy Mac; 932×430, dpr 3 → renderer kẹp pixel ratio 2 = 1864×860)
| Phong cách | fps | p95 | draw call | tam giác | ghi chú |
|---|---|---|---|---|---|
| cel | 60 (chạm trần vsync) | 16.7 ms | 38 | 309 k | ×2 vì vỏ viền (tường, cỏ, nhân vật) |
| voxel | 60 | 16.8 ms | 22 | 232 k | nhiều mặt nhỏ nhưng ít draw call |
| painted | 60 | 16.8 ms | 23 | 155 k | PCFSoft 1024² |
Chunk tải lười `render3d-*.js` **580 kB (151 kB gzip)**, tách khỏi bundle chính (`index` vẫn 2.2 MB như cũ, chưa tăng). Chưa đo trên điện thoại thật: máy Mac không phản ánh Android 3 GB; ước lượng theo draw call/tam giác thì 22–38 dc và < 350 k tam giác ở pixel ratio 2 là trong ngưỡng 45 fps của GPU Mali/Adreno tầm trung, cel sát ngưỡng nhất (viền nhân đôi hình). Đã làm: instancing tường/nắp/cỏ/tia lửa, gộp nền một geometry, kẹp pixel ratio 2, bóng 1024², vật ngoài tầm nhìn tự cull.

## 5. Ảnh chụp (`test-results-render3d/`)
`<style>-start/-walk/-fight/-top.png` (932×430, 3 phong cách), `cel-667x375.png`, `painted-boss*.png` (Gấu Rêu + vùng cam), `voxel-boss-touch.png` (iPad, cần ảo + nút thật), `perf-<style>-dpr3.png`.

## 6. Cần gì để đạt chất lượng ảnh tham chiếu
Họa sĩ (bắt buộc, thủ tục không thay được):
- **Nhân vật có rig**: Bơ/Sữa/Kem (nam/nữ) × 6 loại vũ khí, pet 3 nấc, 3 quái rừng (+ 12 quái vùng khác), 5 boss — glTF, 8–12 clip mỗi nhân vật (idle/run/attack×2/cast/hurt/block/down/revive), ≤ 3 k tam giác nhân vật, ≤ 12 k boss, 1 texture 512² (cel/painted) — voxel thì dựng bằng MagicaVoxel (nhanh hơn ~3×, không cần rig phức tạp, hoạt hình theo bộ phận).
- **Bộ gạch 3D theo vùng**: tường/góc/nắp/cột/đồ trang trí (10–15 mẫu mỗi vùng × 6 vùng), kết hợp instancing như hiện tại.
- Texture vẽ tay (painted) / gradient map + viền (cel); VFX sprite sheet cho kỹ năng.
Thủ tục giữ được: nền, sương mù, vùng cam, đạn, tia lửa, xu, số, camera, ngày/đêm, đom đóm.

## 7. Ước lượng để 3D thành renderer mặc định
- Kỹ thuật (1 lập trình): thay nốt HUD Phaser (bản đồ nhỏ/lớn, mục tiêu, gợi ý, Bé học chơi), âm thanh (AudioDirector độc lập Phaser → dễ), 11 module cơ chế vùng 2–5 + 4 boss còn lại, làng + NPC, chơi chung LAN (World phản chiếu — chỉ là vẽ, sim đã có), tải glTF + hoạt hình, hậu kỳ nhẹ (bloom chọn lọc, fog mềm), kiểm thử lại 30 spec e2e: **6–8 tuần**.
- Nghệ thuật: theo mục 6, với 1 họa sĩ 3D: voxel ≈ **5–6 tuần**, cel ≈ **9–11 tuần**, painted ≈ **11–14 tuần** (texture vẽ tay tốn nhất).
- Rủi ro: máy Android yếu (cần profile thật sớm), bundle +150 kB gzip (chấp nhận được), bỏ Phaser 1.2 MB nếu chuyển hẳn.

## 8. Khuyến nghị
**Voxel (05)** cho game trẻ 5–10 tuổi trên điện thoại: hình khối đọc rõ ở 667×375, tông "robot/siêu nhân" hợp với khối vuông hơn tông "dễ thương", chi phí họa sĩ thấp nhất và nhất quán nhất (mọi vật cùng ngôn ngữ, dễ thêm vùng/quái), ít draw call nhất, không cần viền/bóng mềm nên nhẹ nhất trên máy yếu; voxel hóa thủ tục trong bản thử đã cho ~70 % cái nhìn tham chiếu mà chưa cần asset. **Cel (03)** đẹp nhất với trẻ lớn nhưng cần rig + texture + gấp đôi hình cho viền; **Painted (08)** cần nhiều texture vẽ tay nhất và khó giữ nhất quán qua 6 vùng. Nếu chọn B: đi voxel, giữ kiến trúc module phong cách này (đổi sang cel sau vẫn chỉ là thay `styles/*` + asset).

## 9. Tiến độ
- [x] Nền tảng, 3 phong cách, mô hình, màn, diễn viên, VFX, đồ vật, input + cảm ứng, HUD, camera, vòng chạy, móc `main.ts`, boundaries.
- [x] Playwright cổng 5205: 6 ca chromium + 1 ca PERF (GPU) qua; golden n=1 qua; core 7/7 + touch 9/9 (bản sao đổi cổng 5205, Phaser không đổi).
- [ ] Chưa: máy thật, âm thanh, HUD đầy đủ, chơi chung.
