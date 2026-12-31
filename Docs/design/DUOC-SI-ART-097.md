# DUOC-SI-ART-097 · Hình nghề Dược Sĩ + 2 bộ đồ + bảng 10 điểm gắn hình (S97-04)
Phiên bản: v1.01 · 2026-12-31 · (Designer) Dom · thẻ K-251231-651, K-251231-686

Nguồn: `SPRINT-097.md` v1.00 §4 hàng S97-04 (docs/us-093 @97f8bc9a); PD-649 (chữ tên nghề ≥ 4,5:1), PD-657 (nội dung Dược Sĩ); `GAMEPLAY-NEXT-PLAN.md` v0.06 §3.3 (Dược Sĩ chi tiết), §3.4 (2 bộ đồ), §0B.1 (3 vũ khí, cột "dùng lại"); mẫu cách làm: atlas Sát Thủ K-551 (76a76e34); chỗ gắn hình đọc trên mã `release/0.9.7` (= v0.9.6, 49a957c2), K-596 / K-628 (4 chỗ hình tạm của Sát Thủ).
Ảnh: `Docs/design/img/duoc-si-097/` (bản sao ở `tmp/d686shots/`; v1.00 ở `tmp/d651shots/`).

> **v1.01 (K-686, tông anh hùng ngầu — Jarvis soát ảnh f3573ce1: KHÔNG ĐẠT):** giáp trắng + ve đào → giáp **than chì** (`#4D4F5B` / bóng `#35363F` / lót `#17171D`); hồng `#FF4F9A` chỉ còn neon (visor, viền mũ, ống dẫn, vạch giáp, dấu nghề); **bỏ mọi tim** → dấu cộng y tế sắc trong lục giác hoá học (trán, ngực, lưng, lõi, vạc, vòm buff); kính 2 tròng → **visor chữ V** cùng ngôn ngữ Hộ vệ; miệng cười → **mặt nạ thở** (nét mặt nghiêm); mũ tròn → mũ góc cạnh, ống tai lục giác, 2 gai ăng-ten. Rig, 41 clip, 242 khung, 2 đạn, tên khung, mục manifest giữ nguyên. Bảng `bb` (Pháp Chế Bong Bóng) dùng chung hình nên cũng đổi mũ / visor / dấu cộng, màu giữ nguyên. Chân dung: nền lục giác tối hơn (`#1E1428`), quầng hồng giảm (0,4).

## 1. Đã giao
| Hạng mục | Tệp | Ghi chú |
|---|---|---|
| Atlas Dược Sĩ nam / nữ | `public/assets/atlases/alchemist_m-*`, `alchemist_f-*` + `manifest.json` | 41 clip, 242 khung mỗi atlas, khung 128, neo (64,112), cùng clip / fps / sự kiện với Sát Thủ |
| Nguồn vẽ | `art/src/alchemist_rig.mjs`, `alchemist_m.mjs`, `alchemist_f.mjs` | rig Hộ vệ (không sửa `guardian_rig.mjs`) + bộ phận ghi đè theo id, như K-551 |
| Chân dung nghề | `icons_portraits/alchemist_male`, `alchemist_female` (`art/src/portraits.mjs`) | huy hiệu lục giác hồng; 6 chân dung cũ không đổi |
| Đạn | `fx_weapons/flask_lob` (4 khung), `fx_weapons/bubble_shot` (4 khung) | 15 clip cũ của fx_weapons không đổi |
| 2 bộ đồ (ảnh mẫu) | `img/duoc-si-097/sets.png` | Thầy Thuốc Đom Đóm = hình của atlas; Pháp Chế Bong Bóng = cùng rig, bảng màu `bb` (chưa thành atlas, xem DQ-651-2) |

### 1.1 Trạng thái → clip (để Dev gắn, Ben chốt ở S97-02)
| Trạng thái (S97-04) | Clip trong atlas | Vũ khí |
|---|---|---|
| Đứng | `idle_*`, `idle_hammer_*`, `idle_gun_*` | Bình Ném / Vạc Thuốc / Ống Phun |
| Chạy | `run_*`, `run_hammer_*`, `run_gun_*` | như trên |
| Đánh / **ném bình** | `attack_sword_*` (bình bay vòng cung khung 2–3, vỡ bong bóng khung 4, sự kiện `hit` khung 2) | Bình Ném (PLAN 0B.1: "mới, đạn cong"; dùng khung tay vung của kiếm) |
| Đánh vùng | `attack_hammer_*`, `skill_hammer_*` (bong bóng nở khung 4–5) | Vạc Thuốc (hitbox búa) |
| Phun | `attack_gun_*` (chùm 5 bong bóng), `skill_gun_*` (quạt 7 bong bóng) | Ống Phun Bong Bóng (clip súng ánh sáng) |
| Ngã / trúng đòn | `hurt_*` (bong bóng + tia hồng bật ra, không máu, không mặt đau) | mọi vũ khí |
| **Buff** | `block_*` (vòm lục giác neon hồng mờ + dấu cộng y tế, khung 1–3) · `levelup_down` (vòng bong bóng) | mọi vũ khí |
| Được cứu | `rescued_down` | mọi vũ khí |
Đề xuất `HERO_CLIPS` (ActorView.ts): `flask: ['idle','run','attack_sword','skill_hammer']`-kiểu như Sát Thủ dagger; `cauldron` → bộ hammer; `bubble_gun` → bộ gun. Tên loại vũ khí trong mã là việc của Ben (S97-02).

### 1.2 Màu nhận diện (PD-649)
| Dùng cho | Giá trị | Tương phản |
|---|---|---|
| Màu nghề (`classes.json` color) + chữ tên nghề (`nameColor`) | `#FF4F9A` hồng thuốc | 5,09:1 trên `#1c2045` (thẻ nghề) · 6,20:1 trên `#0b0e24` · 5,94:1 trên `#14122B` · 4,59:1 trên `#232A45` → đạt ≥ 4,5:1, dùng chung một màu cho chữ |
| Neon / bong bóng độc | `#B6F03C` lime (nhấn), `#6FA61B` lime tối | không dùng làm chữ |
| Giáp | `#4D4F5B` than chì, `#35363F` bóng, `#17171D` lót, `#62646F` / `#42434D` ve, vai (v1.01; v1.00 trắng ngọc + đào) | — |
| Mô hình 3D (`render3d/models.ts`) | main `0xE3E8F0`, dark `0x3A3346`, light `0xFFFFFF`, visor `0xFF4F9A`, hair `0x5A3422` | — |
Khác 4 nghề: lam `#2F6BFF`, lá `#2E8B57`, tím `#6A3DE8`, tím nhạt `#8676EA`; hồng chưa nghề nào dùng.

## 2. Bảng 10 điểm gắn hình (cổng S97-25: 0 điểm còn hình tạm)
Cột "Hình thật": ✅ = hình đã có trong atlas / manifest ở commit này · ⏳ = chờ thẻ khác vẽ (tên khung đề xuất để FE gắn một lần).
| # | Điểm | Chỗ trong mã (v0.9.6) | Hình thật cho Dược Sĩ | Ai | Hình thật | Ảnh |
|---|---|---|---|---|---|---|
| 1 | Sảnh / thẻ nghề | `src/ui/screens.tsx:570` (hình lớn sảnh), `:644–653` (đầu thẻ, icon, phụ đề) | atlas `alchemist_<m\|f>` `idle_down` (như Sát Thủ K-596); chữ tên `#FF4F9A`; phụ đề "Thầy Thuốc Bong Bóng" (PLAN 3.3); icon nhỏ = chân dung `icons_portraits/alchemist_<g>`, **không** emoji 🧪 | Dom (hình) · Charlie gắn S97-16 | ✅ | `card.png`, `states.png` |
| 2 | Chân dung HUD | `src/game/scenes/HudScene.ts:1083–1088` (`portraitSrc`) | `icons_portraits/alchemist_male\|female` — có khung riêng nên **không** cần nhánh cắt đầu như Sát Thủ | Dom | ✅ | `portraits.png` |
| 3 | Chân dung đội | `HudScene.ts:1188`; `src/ui/teamCard.tsx:10` (`CLASS_GLYPH`); `src/game/view/partyMarks.ts:16,21` | chân dung như #2; màu đội `0xFF4F9A`; glyph đội: chân dung thay emoji (emoji 🧪 là [tạm]) | Dom (hình) · Charlie | ✅ | `portraits.png` |
| 4 | Nút J | `HudScene.ts` `setSlotIcon(ATK_FRAME…)`; `src/app/skillPopupApi.ts` `ATK_FRAME` | `icons_skills/atk_potion_flask` (Bình Ném), `atk_cauldron` (Vạc Thuốc), `atk_bubble_blaster` (Ống Phun) — Heather 6d043e85 | Heather S97-05 | ✅ | `art/_preview/icons_skills.png` |
| 5 | Popup đòn thường | `src/app/skillPopupApi.ts:51` (`CLASS_COLOR`) | khung icon như #4 + màu `#FF4F9A` | Heather (icon) · Dom (màu) | ✅ | `card.png` |
| 6 | Nút chiêu | `skillProg.ts` `KIT_FX_RE`, `kitIconFrame` | `icons_skills/kit_alchemist_<doc\|y>_<10..50>` (10 chiêu) — Heather 6d043e85 | Heather S97-05 | ✅ | `art/_preview/icons_skills.png` |
| 7 | Đạn từng vũ khí | `src/game/view/FxView.ts` (đạn theo vũ khí), `ActorView.ts` `HERO_CLIPS` | Bình Ném = `fx_weapons/flask_lob` · Ống Phun = `fx_weapons/bubble_shot` · Vạc Thuốc = **không có đạn** (vùng quanh mình, PLAN 0B.1) → hình vùng = `attack_hammer` khung 4–5 của atlas | Dom | ✅ | `projectiles.png` |
| 8 | Hiệu ứng trúng | `FxView.ts` (`hit_*` theo vũ khí) | bong bóng nổ "bụp" | Heather S97-06 | ⏳ | — |
| 9 | Hạt hạ quái | `src/game/view/CombatFeel.ts:118` (`killBurst(..., element)`), `FxView.killBurst` đọc `elements[hệ].palette[1]` (hạt) và `[2]` (mảnh) | palette hệ Độc dược `['#F2FFD6', '#B6F03C', '#FF4F9A']`: đom đóm lime + mảnh hồng (PLAN 3.3 "tan thành đom đóm như mọi quái") | Dom (màu) · Justin nhập `combat.elements` | ✅ | `particles.png` |
| 10 | Màn kết quả | `src/ui/victoryParty.tsx:136` (`Icon icons_portraits`); `src/render3d/run.ts:32–33` (tên, màu) | chân dung #2; tên "Dược Sĩ", màu `#FF4F9A`; 3D theo bảng §1.2 | Dom (hình) · Charlie | ✅ | `portraits.png` |
Tổng: **9/10 ✅** (6 điểm hình của thẻ này + #4, #5, #6 dùng icon Heather S97-05 đã có trên `release/0.9.7` @6d043e85); **1 ⏳: #8 hiệu ứng trúng** chờ Heather S97-06. Cổng S97-25 đạt khi S97-06 giao và FE gắn đủ 10 điểm (S97-16).

## 3. Hai bộ đồ (PLAN 3.4, PD-657)
| Bộ | Hệ | Hình (đã vẽ trên rig) | Mẫu 3 vũ khí | Ảnh |
|---|---|---|---|---|
| **Thầy Thuốc Đom Đóm** | Y dược | mũ giáp góc cạnh, visor chữ V neon hồng, mặt nạ thở, dấu cộng y tế trong lục giác trên trán, giáp than chì kiểu áo choàng bác sĩ robot (ve tối viền neon), đai 3 lọ, bồn thuốc sau lưng có ống dẫn | Bình Ném bầu tròn lime · Vạc Thuốc trắng sọc hồng · Ống Phun trắng nòng hồng | `sets.png` hàng 1 |
| **Pháp Chế Bong Bóng** | Độc dược | cùng khuôn, giáp xám than, neon + kính lime, ống dẫn lime | cùng 3 kiểu, thân than, điểm lime | `sets.png` hàng 2 |
Màu bộ = TÍM (độ hiếm, khung / viền món); thân đồ + hiệu ứng theo màu hệ (PLAN 3.4). Icon 26 món của 2 bộ không thuộc thẻ này.

## 4. DQ mở (mặc định đề xuất, chốt TẠM)
| # | Câu | Mặc định | Người chốt |
|---|---|---|---|
| DQ-651-1 | Bình Ném dùng khung tay vung của kiếm (`attack_sword`) làm động tác ném — được không, hay cần clip ném riêng? | Dùng `attack_sword` (đã gỡ vệt chém, thêm bình bay); clip riêng chỉ khi Ben thấy hitbox / thời điểm nhả lệch | Ben (S97-02) |
| DQ-651-2 | Bộ Pháp Chế Bong Bóng có cần atlas riêng (đổi hình nhân vật khi mặc bộ)? | Không ở 0.9.7: game chưa có cơ chế đổi atlas theo bộ (Sát Thủ cũng 1 atlas); rig có sẵn bảng `bb` nếu sau này cần | Mia |
| DQ-651-3 | Mũ giáp không tai, không mũ trùm (H-50 chưa trả lời) | Mũ góc cạnh, 2 gai ăng-ten ngắn (v1.01) | Harry (H-50) |
| DQ-651-5 | Dược Sĩ đo giống khuôn cao hơn Sát Thủ (§5) | v1.01: giáp than chì hạ điểm giống (≥ 0,737: 47 % → 41 %, max 0,874 → 0,857); vẫn trên mốc Sát Thủ 25 % vì cùng rig Hộ vệ — mắt tách bằng dáng mũ / visor / màu neon; đổi thêm chỉ khi Mia thấy lẫn ở ảnh 667×375 | Mia |
| DQ-651-4 | Glyph đội / thẻ đội của Dược Sĩ: emoji hay chân dung? | Chân dung `icons_portraits` (emoji là hình tạm theo PD-659a) | Mia |

## 5. Đo
- Đo giống atlas (cách K-551: 0,6 hình pHash + 0,4 màu, khung cùng clip / hướng / chỉ số). Thư viện đo cũ K-391 đã bị dọn nên dựng lại (`tmp/d651/lib.py`, `measure*.py`); **số tuyệt đối không so được với ngưỡng 0,737 của K-551**, chỉ so tương đối trên cùng máy đo:
  | Atlas mới | so với | cặp khớp | ≥ 0,737 | max |
  |---|---|---|---|---|
  | Sát Thủ (mốc đã duyệt) | 6 atlas 3 nghề cũ | 1 512 | 382 (25 %) | 0,825 |
  | Dược Sĩ | 6 atlas 3 nghề cũ | 1 512 | 716 (47 %) | 0,874 |
  | Dược Sĩ | 2 atlas Sát Thủ | 968 | 730 (75 %) | 0,875 |
  | Dược Sĩ v1.01 than chì (K-686) | 6 atlas 3 nghề cũ | 1 512 | 614 (41 %) · ≥ 0,804: 138 | 0,857 |
  | Dược Sĩ v1.01 than chì (K-686) | 2 atlas Sát Thủ | 968 | 693 (72 %) | 0,859 |
  | (thử, bỏ) Dược Sĩ xanh đêm `#4F5A7C` | 6 atlas 3 nghề cũ | 1 512 | 740 (49 %) | 0,890 |
  Xanh đêm rơi cùng dải sắc độ lam với Hộ vệ nên giống hơn; than chì (gần không sắc độ) tách tốt nhất. Mốc Sát Thủ đo lại cùng máy K-686: 382 (25 %), max 0,825 — khớp v1.00.
  Dược Sĩ giống khuôn hơn Sát Thủ (cùng rig Hộ vệ, giáp trắng ít sắc độ nên phần màu kéo điểm lên; clip *_gun suy cùng cách với Sát Thủ). Mắt vẫn tách rõ (ảnh `states.png`, `sets.png`: trắng + hồng, mũ tròn kính 2 tròng). Đòn bẩy nếu Mia muốn tách thêm: đổi mảng giáp lớn sang hồng đào (DQ-651-5).
- Không máu, không mặt đau, không đổi màu da: trúng đòn = bong bóng + tia hồng; độc = bong bóng lime.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Vẽ lại tông anh hùng ngầu: giáp than chì, hồng chỉ neon, bỏ tim → dấu cộng y tế lục giác, visor chữ V, mặt nạ thở, mũ góc cạnh; chân dung nền tối; đo lại DQ-651-5 (41 %, max 0,857); ảnh mới (K-251231-686) | (Designer) Dom |
| v1.00 | 2026-12-31 | Bản đầu: atlas alchemist_m/f, chân dung, 2 đạn, 2 bộ đồ (ảnh), bảng 10 điểm (9 ✅, #8 chờ Heather S97-06), màu `#FF4F9A`, 5 DQ, đo giống tương đối (K-251231-651) | (Designer) Dom |
