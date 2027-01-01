# ROOT-K544 · Ba chỗ "không áp lại chỉ số" Brian tìm ở K-542: tái hiện, mức độ, cách sửa
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-544 · sprint 0.9.6
Nguồn: code `origin/release/0.9.5` `cfa6a4be` (đã có K-542 `2b72b7fe`: `applyWeapon` gọi lại `applyKit`); `Docs/design-art/RENDER3D.md` (2026-11-16). Chỉ đọc code và lần đường sự kiện, không sửa code / data, không tạo lại golden.

## Kết luận
| # | Chỗ | Tái hiện được? | Ảnh hưởng người chơi | Mức | Đề xuất |
|---|---|---|---|---|---|
| 1 | `render3d/run.ts` không nghe `characterChanged` | Có, nhưng chỉ ở bản thử 3D (`?r3d=…`) | Không có: người chơi không vào được chế độ 3D | **Low** | Không sửa ở 0.9.6; ghi chú nợ của bản thử |
| 2 | `MazeScene.onLevelUp` không gọi `applyGear` / `syncAura` | **Không**: luôn có `characterChanged` chạy ngay sau | Không thấy sai gì trên màn | **Low** | Không cần sửa; nếu dọn thì cho `onLevelUp` gọi `refreshStats` |
| 3 | Co-op: đổi đồ giữa ván | **Có**, ở máy khách (không phải chủ phòng) | Đồ mới không có tác dụng tới hết ván; ô chiêu trên máy khách có thể lệch với chiêu chủ phòng bắn thật | **Medium** | Thẻ riêng: chọn A (gửi lại chỉ số ghế) hoặc B (khoá đổi đồ khi chơi chung), cần PO chọn |

Không mục nào là Blocker cho 0.9.6. Golden không đổi ở cả ba hướng sửa (mục 4).

## 1. `render3d/run.ts` không nghe `characterChanged`
- **Có mở cho người chơi không: không.** `main.ts:58-60` chỉ tải renderer 3D khi URL có `?r3d=cel|voxel|painted`; không nút / trang nào trong `src/ui` đặt cờ này. `RENDER3D.md` ghi rõ "bản thử, không phải renderer thay thế".
- **Tái hiện:** mở `?r3d=cel`, vào màn, bấm 🎒 (`run.ts:156`, `:160` vẫn gọi `app.openBag()`), đổi vũ khí rồi đóng balo. `run.ts:166-177` chỉ nghe `pause` / `resume` / `saveNow`, nên `World` giữ chỉ số, đồ, kit, chiêu, vũ khí lúc vào màn (`run.ts:96-115`). Lên cấp giữa màn 3D cũng không áp lại (không nghe `levelUp`).
- **Ảnh hưởng thật:** không có với người chơi. Chỉ người thử nội bộ dùng cờ URL mới gặp.
- **Cách sửa nếu cần:** nghe `characterChanged` và `levelUp`, áp lại như `MazeScene.refreshStats` (chỉ số + `applyGear` + `applyKit` + chiêu). Khoảng 25 dòng ở `run.ts`, nhưng phải chép logic của `MazeScene` vì hai bên chưa dùng chung hàm. **Đề xuất không làm** cho tới khi chủ dự án chọn phương án B (3D thay Phaser). Lúc đó nên tách một hàm dùng chung thay vì chép.

## 2. `MazeScene.onLevelUp` không gọi `applyGear` / `syncAura`
- **Không tái hiện được sai trên màn**, vì lần nào lên cấp cũng có `characterChanged` chạy ngay sau đó:
  1. Kinh nghiệm giữa màn chỉ vào qua `App.claim()` (quái, rương, nhiệm vụ `questComplete:1535`, cốt truyện `storyComplete:1336` đều gọi `claim`).
  2. `LocalGameService.dispatch` phát sự kiện miền ngay trong lệnh (`LocalGameService.ts:114`). `App` bắt `character.levelUp` rồi phát `levelUp` (`App.ts:335`), tức `MazeScene.onLevelUp` chạy trước.
  3. `claim()` luôn gọi `emitCharacter()` ở cuối (`App.ts:1465`), dẫn tới `MazeScene.refreshStats` (`:1787`), `applyWeapon` (`:1675`). Hàm này gọi `applyGear`, `applyKit`, `feel.applyTrial` (giữ Pin thử chiêu) và `syncAura`. Tỉ lệ máu lúc đó là 1 (vừa hồi đầy), nên máu vẫn đầy.
  4. Lên cấp mà tự mặc đồ (`autoSweep`, `App.ts:376`) thì `bump()` (`:837`) phát `characterChanged` thêm một lần nữa.
- **Lên cấp thì có gì cần áp lại?** `characterGear` / `equipmentBonuses` không đọc cấp (`TalentWho` chỉ có `classId` + `flags`, `equipment.ts:164`). Các trường `Object.assign` trong `onLevelUp` (máu, mana, công, thủ, tốc) không chạm các trường đồ của `Hero` (`rangedMul`, `costMul`, `cdMul`, khiên, xuyên…, `hero.ts:61-80`). `applyKit` gọi lại `applyGear(gearCur)` (`hero.ts:183`). Vậy ngay cả khi không có bước 3, đồ và vòng sáng (aura) cũng không sai sau khi lên cấp.
- **Rủi ro còn lại:** nếu sau này có đường lên cấp không đi qua `claim` (ví dụ lệnh dev mới), Pin thử chiêu sẽ mất khi lên cấp, vì `onLevelUp` dựng lại `h.skills` mà không gọi `feel.applyTrial`.
- **Cách sửa nếu dọn:** cho `onLevelUp` gọi `refreshStats()` sau khi hồi đầy máu/mana, bỏ phần chép lại `kitCombat`. Khoảng −5 dòng, không có test mới bắt buộc. Mức **Low**, gộp vào lần sửa kế tiếp chạm `MazeScene`, không cần thẻ riêng.

## 3. Co-op: đổi đồ giữa ván
- **Mở balo giữa ván chơi chung được:** phím B (`MazeScene.ts:391`), chạm chip cấp / sức mạnh (`HudScene.ts:480-482`), nút 🎒 cảm ứng. `openBag` (`App.ts:1015`) chỉ kiểm `screen === 'playing'`, không chặn khi đang chơi chung.
- **Chủ phòng (host): không lệch.** `refreshStats` sửa `this.world.hero` của World chuẩn, nên đồ mới có tác dụng ngay và gửi đi qua ảnh mạng.
- **Máy khách (client): lệch, tái hiện được qua code.**
  1. Ghế của khách được dựng lúc bắt đầu ván, từ `party.sums` mà khách gửi trong `hello` (`MazeScene.ts:459`, `party/summary.ts:39-47`). Giao thức không có tin nào gửi lại chỉ số ghế giữa ván: `hello` / `seat` chỉ dùng khi vào phòng hoặc vào giữa ván (`net/protocol.ts:164-198`).
  2. Khách đổi đồ thì `closeBag`, `characterChanged`, `refreshStats` chỉ sửa World **phản chiếu** trên máy khách. Ảnh mạng kế tiếp ghi đè lại máu tối đa, mana tối đa, vũ khí, khiên theo chủ phòng (`netSnapshot.ts:198-210`, `:604-615`).
  3. Ảnh mạng **không mang** bộ chiêu. Nếu đồ mới đổi loại vũ khí (ví dụ gậy sang trượng) thì `kitSkillsFor` cho bộ chiêu khác: ô chiêu và hồi chiêu trên máy khách theo bộ mới, còn chủ phòng bắn chiêu cũ theo ghế lúc bắt đầu ván.
- **Người chơi thấy gì:** bé ở máy khách mặc đồ mạnh hơn mà sát thương, máu, hồi chiêu không đổi tới hết ván. Có thể thấy icon chiêu khác với chiêu thật bắn ra, và máu tối đa trên HUD nhảy về số cũ sau vài khung hình. Đồ vẫn được lưu, ván sau đúng.
- **Phụ:** khi đổi chủ phòng giữa ván, `promoteMirror` (`netSnapshot.ts:806-817`) dựng lại ghế từ chỉ số lúc bắt đầu ván. Nếu chủ cũ đã đổi đồ giữa ván thì đồ của họ cũng bị trả về.
- **Mức: Medium.** Không mất đồ, không hỏng save, không làm hai máy lệch trạng thái trận (chủ phòng vẫn là nguồn sự thật). Nhưng thao tác của bé "không có tác dụng" mà không có báo nào. Hay gặp nhất là khi `autoSweep` tự mặc đồ lúc lên cấp giữa ván chơi chung.
- **Cách sửa (cần PO chọn, ghi PO-DECISIONS):**
  - **A. Gửi lại chỉ số ghế giữa ván:** tin mới (ví dụ `k:'sum'`, kèm cờ tính năng trong `hello.f` để máy cũ bỏ qua). Khách gửi khi có `characterChanged`, chủ phòng áp cho đúng ghế: chỉ số + `applyGear` + `applyKit` + chiêu + vũ khí, cùng mẫu `world.ts:2224-2228` / `promoteMirror`. Tệp đụng: `net/protocol.ts`, `net/session.ts`, `party/link.ts`, `party/summary.ts`, `MazeScene.ts`, một hàm áp ghế trong `src/sim/world.ts`. Ước tính 1–1,5 ngày công gồm test giao thức + test 2 máy (Playwright 2 trang). Có rủi ro chống gian lận: chủ phòng phải kẹp theo cùng trần đang kẹp `hello.sum`.
  - **B. Khoá đổi đồ khi chơi chung:** balo giữa ván chơi chung chỉ xem, tạm tắt `autoSweep` tới hết ván. Đụng `App.openBag` / màn balo và `autoEquipPaused`, khoảng 0,5 ngày, có thêm thẻ Designer cho trạng thái "chỉ xem". Rẻ và an toàn hơn, nhưng là thay đổi hành vi nên chỉ PO được quyết.
  - Ben nghiêng về **B** cho 0.9.6 (nhỏ, không đổi giao thức), còn **A** để khi làm tiếp phần chơi chung.

## 4. Golden
- Mục 1 và 2 chỉ đụng `src/render3d` / `src/game`, không đụng `src/sim`: **golden 0 tệp đổi**.
- Mục 3B chỉ đụng `src/app` / `src/ui`: **golden 0 tệp đổi**.
- Mục 3A thêm một hàm áp ghế mới trong `src/sim/world.ts`. Hàm này chỉ chạy khi có tin `sum` (golden là một người chơi, không có mạng), không gọi RNG và không đổi đường đang có, nên **golden 0 tệp đổi**. Rừng / Làng / lõi tuyệt đối không đổi. Cổng kiểm khi làm: `vitest` nhóm golden + bitparity, `node tools/check-boundaries.mjs`.

## Lịch sử
- v1.00 · 2026-12-30 · tạo mới: phân tích 3 chỗ K-542, mức Low / Low / Medium, đề xuất cách sửa và chi phí · (Tech Lead) Ben
