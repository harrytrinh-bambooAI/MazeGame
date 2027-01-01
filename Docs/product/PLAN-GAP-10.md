Phiên bản: v1.03 · 2027-01-01

# Rà kế hoạch Harry đã duyệt so với mã (PLAN-GAP-10)

Thẻ K-251231-798 · (PO) Mia. Đọc `GAMEPLAY-NEXT-PLAN.md` §7 và lời Harry trong `.claude/DECISIONS.md`, `inbox.md`; kiểm bằng grep trên `v0.9.6`, `origin/feat/duoc-si-097`, `origin/release/0.9.7` (e42c0bab) và CHANGELOG. Không chạy game, không chạy test.

**Cách đọc:** «Đã phát hành» = có trong tag đã ra (live đứng ở 0.9.6); với yêu cầu cũ, bằng chứng là tag / CHANGELOG / nhật ký, chưa chơi lại. «Có mã, tắt» = bé chơi thường chưa thấy. «Báo Harry: không thấy» = không tìm được dòng nhật ký hay thẻ nào ghi đã báo.

**Tổng 67 mục:** 22 đã phát hành · 7 có mã nhưng tắt / chưa mở · 37 chưa có mã · 1 đã bỏ theo lời Harry. (v1.01 thêm #66 Phòng Đố Vui bị rớt và #67 tách từ #20.)

## 1. Lộ trình §7 (0.9.0 tới 1.0.0 và hàng phụ)
| # | Mục | Nguồn | Trạng thái | Bằng chứng | PD đã dời | Báo Harry | Bản |
|---|---|---|---|---|---|---|---|
| 1 | 4 bộ map (Neon, Robot, Pha Lê, Nhà Cây) | §7 0.9.0 · Q5 | Đã phát hành | tag v0.9.0; `mapSkins.json` 4 id; `MAP_SKIN_LIVE` | — | — | — |
| 2 | Chuỗi Lời Nhắn L1–L5 | §7 0.9.0 · G3 | Đã phát hành | tag v0.9.0; `questChains.json` | — | — | — |
| 3 | Lối Chơi: LAN, TÍCH, 1 Lối mỗi nghề cũ, Thử Luyện, Độ Thuần Thục | §7 0.9.1 | Đã phát hành | v0.9.1; `TALENT_LIVE`; `engines.json` | — | — | — |
| 4 | CHUỖI, Lối thứ 2 mỗi nghề cũ, đổi Lối | §7 0.9.2a | Đã phát hành | v0.9.2; CHANGELOG 0.9.2 «2 Lối mỗi nghề» | PD-497 | — | — |
| 5 | Màn Gợi Ý Lối | §7 0.9.2a | Đã phát hành | v0.9.2; `src/ui/laneHint.tsx` | PD-502 | — | — |
| 6 | Tổ 6 bé ở làng / sảnh, HUD 6, mời, đổi đồ (`party6`) | §7 0.9.2b · PARTY-6-01 | Có mã, tắt / chưa mở | `App.party6` chỉ bật bằng `?party6`; CHANGELOG 0.9.2 «mặc định TẮT» | PD-517, 521, 788 | không thấy | 1.0.1 |
| 7 | Nhiệm vụ đội Rừng «Hai Đèn» (khung `together` / `role`) | §7 0.9.3 | Có mã, tắt / chưa mở | `coopQuests.json` 1 nhiệm vụ; chỉ bật bằng `?coop` | PD-536 | không thấy | 1.0.1 |
| 8 | Nhiệm vụ đội Mỏ «Xe Mỏ Hộ Tống» | §7 0.9.3 · US-092-9 | Chưa có mã | 0 tệp trong `src` khớp tên; `coopQuests.json` chỉ có «Hai Đèn» | PD-536, 568 (sang 0.9.4, không làm) | không thấy | 1.0.1 |
| 9 | Huy hiệu vai kết trận | §7 0.9.3 · US-092-10 | Chưa có mã | chỉ có danh hiệu `title:giu_den` và dấu vai trong ván; 0 mã huy hiệu | PD-536 | không thấy | 1.0.1 |
| 10 | Thử Đội co-op (US-092-18) + sảnh mất mạng (DR-17) | §7 0.9.3 | Chưa có mã | «Thử Đội» trong `talentQuests.json` là thử một bé | PD-568, 579 | không thấy | 1.0.1 |
| 11 | Bé tách khỏi nghề + đổi nghề tự do ở Làng (`HERO_PICK_LIVE`, Bệ Đổi Nghề) | §7 0.9.3 · Q4 · H-39 | Chưa có mã | 0 tệp `HERO_PICK_LIVE`, Bệ Đổi Nghề ở v0.9.6, `duoc-si-097`, `release/0.9.7` | không PD dời trước PD-742 | chưa (Jarvis ghi 31/12 22:52) | 1.0.0 (lõi code 0.9.9, sau cờ) |
| 12 | Tủ đồ nghề | §7 0.9.3 | Chưa có mã | 0 tệp khớp | như trên | chưa | 1.0.0 (lõi code 0.9.9, sau cờ) |
| 13 | Phòng Thử Chiêu | §7 0.9.3 · §1.1 #4 | Chưa có mã | 0 màn; chữ «phòng thử» chỉ là lời truyện | PD-502 (ghi vẫn ở 0.9.3) | chưa | 1.0.0 |
| 14 | Sát Thủ + bộ Bóng Đêm Sao + cây | §7 0.9.4 | Có mã, tắt / chưa mở | v0.9.6, ẩn sau `?cls2` | PD-636 | có (ROADMAP-SLIP) | 1.0.0 mở (PD-730) |
| 15 | Hệ mới + 2 vòng khắc chế (`elements`) | §7 0.9.4 · Q3 · G2 | Có mã, tắt / chưa mở | `WorldOptions.elements` chỉ test bật; 0 chỗ trong `src/app`, `src/game` | — | không thấy | 1.0.2 |
| 16 | Dược Sĩ + 2 bộ đồ + cây | §7 0.9.5 | Có mã, tắt / chưa mở | `release/0.9.7` (chưa tag), sau `?cls3` | PD-636 | có (ROADMAP-SLIP) | 1.0.0 mở (PD-730) |
| 17 | Phản Ứng Hệ | §7 0.9.5 · Q3 (H-39 duyệt mặc định) · §1.1 #3 | Chưa có mã | 0 tệp `reaction` / «Phản Ứng Hệ» | PD-656 (ghi nhầm «chưa duyệt») | không thấy | 1.0.2 |
| 18 | Người Gọi Thú pha 1 + bộ Bạn Thú Giáp + cây | §7 0.9.6 | Chưa có mã | `ClassId` 5 nghề ở `release/0.9.7` | PD-636, 721 | có (K785-DONE ghi «báo Harry») | 0.9.9, mở 1.0.0 |
| 19 | Gọi Thú pha 2 (thú đi theo, có máu) | §7 1.0.0 (nếu Ben duyệt) | Chưa có mã | chưa có nghề | PD-746 | không thấy | 1.1 (sau 1.03) |
| 20 | Ván đội 4–6 bé: phần nền (nới trần, chỗ đứng, hiệu năng, đo lượt đầu) | §7 1.0.0 · PARTY-6-01 | Chưa có mã | `MAX_PARTY = 3` | PD-521 | — | 1.0.1 |
| 21 | Giữ Đèn (và 6 bé) | §7 1.0.0 · G8 | Chưa có mã | chỉ có danh hiệu `giu_den` | PD-631, 733 | có (K785-DONE) | 1.0.2 |
| 22 | Cân bằng 6 nghề × 11 hệ × đội 1–3 | §7 1.0.0 | Chưa có mã | mới đo từng nghề (PD-661) | — | — | 1.0.0 |
| 23 | Nhiệm vụ đội Đầm, Thành Cổ, Lâu Đài | §7 1.0.0 | Chưa có mã | `coopQuests.json` chỉ có Rừng | — | — | 1.0.1 |
| 24 | Bật mặc định cờ app | §7 1.0.0 | Chưa có mã | `coop`, `party6`, `cls2`, `cls3` đều đọc từ địa chỉ web | PD-730 | — | 1.0.0 |
| 25 | Cây hệ riêng | §7 1.0.0 nếu Q1 (b) · Q1 (a) «làm cuối» | Đã bỏ | Harry 30/12 «mỗi nhân vật một cây» (H49-FEEDBACK-3): bỏ, không phải việc rớt | TP v1.07 | — | bỏ theo Harry |
| 26 | G1 Nghề = Môn Phái (Sư Phụ, huy hiệu môn) | §7 hàng G · GAME-BLEND-01 | Chưa có mã | 0 tệp «Sư Phụ» | — | không thấy | 1.1 (sau 1.03) |
| 27 | G4 Cây nhiều hướng | §7 hàng G | Đã phát hành | v0.9.4 cây vòng tròn | PD-590.. | — | — |
| 28 | G5 Đá Ghép Chiêu | §7 hàng G | Chưa có mã | 0 tệp khớp | — | không thấy | 1.2 (sau 1.03) |
| 29 | G6 Thẻ Map biến tấu (phần skin đã có) | §7 hàng G | Chưa có mã | 0 tệp `mapCard` / «Thẻ Map» | — | không thấy | 1.1 (sau 1.03) |
| 30 | G7 Vai đội bằng icon ở sảnh + gợi ý đội hình | §7 hàng G · §2.4 | Chưa có mã | không thấy gợi ý đội hình (chiêu cuối theo cấp đã có) | — | không thấy | 1.0.3 |
| 31 | Sau 1.0: N3 Cơ Thủ + H2 Cơ Khí, Boss chia vai, Căn Nhà Đom Đóm, Cùng Gia Đình | §7 hàng «Sau 1.0» | Chưa có mã | 0 tệp khớp | — | — | 1.4 (sau 1.03) |

## 2. Lời yêu cầu / quyết định của Harry ngoài §7
| # | Mục | Nguồn | Trạng thái | Bằng chứng | PD đã dời | Báo Harry | Bản |
|---|---|---|---|---|---|---|---|
| 32 | Cẩm nang map / quái | Harry 27/12 (K-191) | Chưa có mã | chỉ ở `feat/map-guide` 10257dc1, chưa gộp | — | có ghi MAP-GUIDE SÓT 31/12 | 0.9.8 |
| 33 | Màn bản đồ to 3 cột | Harry 31/12 (IN-MAP) | Chưa có mã | đang làm ở `feat/map-full-098`, chưa phát hành | PD-718 | có (H-55) | 0.9.8 |
| 34 | Màn chào 6 nhân vật + boss | Harry 31/12 (HARRY-SPLASH) | Chưa có mã | mới có mẫu | — | có (H-56) | 0.9.8 |
| 35 | Chiêu T4 + Giáp Cỗ Máy (Lối bùng nổ) | BREAK-01 · 29/12 | Có mã, tắt / chưa mở | `release/0.9.7`, `t4Live` tắt | PD-500, 698 | có (H-53) | 0.9.8 |
| 36 | Lối riêng cho Sát Thủ, Dược Sĩ, Gọi Thú (PLAN 0.4: mỗi nghề 5 Lối; mới có 2 Lối × 3 nghề cũ) | BREAK-01 | Chưa có mã | `engines.json` 6 Lối, 0 của nghề mới | PD-642, 658, 729 («thẻ sau», chưa xếp) | không thấy | 1.1 (sau 1.03) |
| 37 | 8 chiêu học chéo hệ mới | PLAN 0B.3 · WEAPON-SKILL-NEW | Chưa có mã | 0 tệp `crossClass` / «học chéo» | PD-739 | không thấy | 1.0.2 |
| 38 | 9 vũ khí mới của 3 nghề | WEAPON-SKILL-NEW | Có mã, tắt / chưa mở | 6 đã có (Sát Thủ, Dược Sĩ, sau cờ); 3 của Gọi Thú chưa | — | — | 0.9.9, mở 1.0.0 |
| 39 | Trấn Phái kiểu Ascendancy, mỗi nghề một cây, 8 → 12 điểm | Harry 29–30/12 | Đã phát hành | v0.9.4; CHANGELOG 0.9.4 «tối đa 12» | — | — | — |
| 40 | Bản sắc 3 nghề cũ | CLASS-IDENTITY 31/12 | Đã phát hành | v0.9.6 | PD-637 bị thay | — | — |
| 41 | Vật bổ trợ rơi 15 % | HARRY-BUFF-DROP 29/12 | Đã phát hành | v0.9.2; `BUFF_DROPS_LIVE` | — | — | — |
| 42 | Một nhân vật một phiên đăng nhập | HARRY-1-PHIEN 29/12 | Đã phát hành | v0.9.2 «chỉ chơi được trên MỘT máy» | — | — | — |
| 43 | iPad / web chung bố cục điện thoại | UI-PARITY, RESPONSIVE-GO 28/12 | Đã phát hành | v0.7.14 | — | — | — |
| 44 | Bán nhanh theo loại, Balo 3 nút | QUICKSELL-SELECT 28/12 | Đã phát hành | v0.8.0 | — | — | — |
| 45 | Ghim 10 món ở cửa hàng | B291 28/12 | Đã phát hành | v0.8.4; `shop.json` maxPins 10 | — | — | — |
| 46 | Đồ tinh anh / boss nhiều hơn + chắc chắn rơi đồ cam | LOOT-BOSS-ELITE, LOOT-PITY 28/12 | Đã phát hành | v0.8.1; `pity` trong `App.ts` | — | — | — |
| 47 | Chơi chung mọi nơi, chạm xem thông tin, giao dịch 2 bên, không chat | LAN-SOCIAL, TRADE-RULES, NO-CHAT 28/12 | Đã phát hành | v0.8.1; `src/domain/trade` | — | — | — |
| 48 | Ô bình đổi máu / mana | K276 28/12 | Đã phát hành | commit 5004e80b nằm trong v0.9.6; `src/app/potionPick.ts` | — | — | — |
| 49 | Quản lý tài nguyên theo phiên bản | B293-ASSETS 28/12 | Đã phát hành | v0.8.4; `asset-manifest.json` | — | — | — |
| 50 | Bấm nhiệm vụ mở bản đồ, chọn cửa đi nhanh | IN-40 27/12 | Đã phát hành | v0.8.0 «Bấm khung nhiệm vụ» | — | — | — |
| 51 | Chiêu, động tác riêng theo vũ khí; Pháo, Nỏ; Full HD | IN-53, 58–62 (27/12) | Đã phát hành | v0.8.0 (CHANGELOG «5 vũ khí», «Pháo và Nỏ», «Full HD») | — | — | — |
| 52 | Tay cầm PS đủ nút | IN-47..49 | Đã phát hành | v0.4.2 và hotfix 0.7.x | — | — | — |
| 53 | Mở màn mượt, tương thích (DR-04, DR-05 đã duyệt H-47) | HARRY-DOM-REVIEW 30/12 | Đã phát hành | v0.9.3; commit 9675df31 | — | — | — |
| 54 | 8 ý mới (Tự Xây, Thời Tiết, Kho Báu, Hoá Boss, Cưỡi Thú, Chụp Ảnh, Lễ Hội, Đom Đóm Vàng) | Harry chọn sau 29/12 · HARRY-DEPLOY-103 | Chưa có mã | 0 mã; đã xếp ở `FUN-IDEAS-POST10.md` | PD-631, 732 | có (mốc deploy do Harry đặt) | 1.1: Kho Báu, Đom Đóm Vàng · 1.2: Cưỡi Thú, Lễ Hội, Chụp Ảnh Tổ · 1.3: Bé Hoá Boss, Thời Tiết, Tự Xây |
| 55 | Chọn chế độ khi tạo phòng, Giữ Cổng, Pet đi nhặt, Truyện tranh | kế hoạch 1.0.1–1.0.3 (mốc deploy Harry) | Chưa có mã | 0 mã (`EST-POST10.md`) | PD-733 | — | #55a, #55b 1.0.2 · #55c, #55d 1.0.3 |
| 56 | Góp ý giao diện 27/12: chi tiết pet, thông tin bộ, so món ở cửa hàng, bậc bộ theo màu | IN-36, 43, 44, 45 | Đã phát hành | v0.8.x; CHANGELOG 0.8.0 «Màn thú cưng»; `src/ui/equipCompare.tsx`, `setTiers.json` trong v0.9.6 | — | — | — |
| 66 | Phòng Đố Vui | PD-626, 630 · PLAN §1.1 #7 | Chưa có mã | Ben (`EST-098-103.md` SÓT-1): rớt khỏi bản v1.00 của tệp này và §7.1 | PD-758 | — | 1.0.3 |
| 67 | Nhiệm vụ đội 4–6 vai + cân bằng 4–6 (tách từ #20) | §7 1.0.0 · PARTY-6-01 | Chưa có mã | như #20 | PD-755 | chưa | 1.0.1 |

## 3. Việc PO hoãn ở PD-563 (đề xuất của Dom, không phải lời Harry)
DR-19 đã từ chối có lý do nên không tính. DR-17 ở mục 1 (đi cùng Thử Đội).
| # | Mục | Nguồn | Trạng thái | Bằng chứng | PD đã dời | Báo Harry | Bản |
|---|---|---|---|---|---|---|---|
| 57 | DR-06 Căn cứ: ngăn kéo «Chạm một món» | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 58 | DR-07 Thẻ giới thiệu boss | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 59 | DR-09 Bản đồ: màu cổng, bóng boss, khoá | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 60 | DR-10 Làng: lối sáng, biển khu NPC | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 61 | DR-11 Balo gọn số lượng | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 62 | DR-12 Chi tiết đồ bộ thu gọn, chip Chiến lực | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 63 | DR-13 Đồ bay vào HUD, hiệu ứng lên cấp | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.0.3 |
| 64 | DR-14 Mở dần có ăn mừng (cần Harry duyệt bảng ngân sách) | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.1 (sau 1.03) |
| 65 | DR-15 Đồng bộ phong cách (cần Harry duyệt mẫu) | PD-563 | Chưa có mã | không thấy commit mang mã DR này | PD-563 (hẹn 0.9.4 / 0.9.5, đã qua) | không thấy | 1.1 (sau 1.03) |

## 4. Xếp bản cho việc chưa mở (PD-747..764)
Ước của Ben (`EST-098-103.md` v1.00; 1.0.0 theo `TECH-100-DOI-NGHE.md` mục 8) đã tính chuyển việc, PD-761, 788, 789; đơn vị agent-ngày.

| Bản | Mục | Dev | Des | QC |
|---|---|---|---|---|
| 0.9.8 | [#32] [#33] [#34] [#35] [KT-1] [KT-2] [BL] | 21,5 + phần app của BL + S99-14 | 3,5 | 11,75 |
| 0.9.9 | [#18] [#38], lõi đổi nghề làm sớm | 25 | 9 | 11,5 |
| 1.0.0 | [#11] [#12] [#13] [#14] [#16] [#22] [#24] | 23,5 | xem PLAN-100-103 | xem PLAN-100-103 |
| 1.0.1 | [#6] [#7] [#8] [#9] [#10] [#20] [#23] [#67] | 30 | xem PLAN-100-103 | xem PLAN-100-103 |
| 1.0.2 | [#15] [#17] [#21] [#35b] [#37] [#55a] [#55b] | 30,5 | xem PLAN-100-103 | xem PLAN-100-103 |
| 1.0.3 | [#30] [#55c] [#55d] [#57] [#58] [#59] [#60] [#61] [#62] [#63] [#66] | 25,25 | xem PLAN-100-103 | xem PLAN-100-103 |

**Để sau 1.03, có lý do:**
| Việc | Bản | Lý do |
|---|---|---|
| Lối riêng 3 nghề mới | 1.1 | cần T4 của nghề cũ đo Đạt trước; là 3 động cơ trở lên, chưa có ước |
| Gọi Thú pha 2 | 1.1 | thực thể thú mới, còn chờ Ben duyệt; 1.0.0 đã chật |
| G1 Môn Phái | 1.1 | chờ lời thoại của người viết truyện |
| G6 Thẻ Map, G5 Đá Ghép | 1.1, 1.2 | hệ thống mới, chưa có ước |
| DR-14, DR-15 | 1.1 | chờ Harry duyệt bảng ngân sách và mẫu phong cách |
| Hàng «Sau 1.0» | 1.4 | kế hoạch gốc đã đặt sau 1.0 |
| 8 ý mới | 1.1–1.3 | đã chốt theo mốc deploy 1.03 của Harry |

## 5. Rủi ro và điều cần Harry quyết
- 1.0.0 đến 1.0.3 nặng hơn hẳn nên lần deploy sau 1.03 sẽ muộn hơn. Đã chuyển ván đội 4–6 khỏi 1.0.0 (PD-755), **đổi nghề không trượt**; giữ đủ mọi mục. 1.0.1 nay nặng nhất (Dev 30,5): xem PD-757.
- Lối riêng cho 3 nghề mới: mặc định để 1.1 (sau 1.03). Harry muốn có trước khi deploy thì đảo.

**Chưa xác minh (giao Jarvis):** nhánh `feat/pet-preview`, `feat/k207-empty-space` (lấp màn trống) và `feat/video-regions` còn commit chưa thấy trong v0.9.6, cùng kiểu với cẩm nang map; chưa soát nội dung đã vào bản bằng đường khác hay chưa.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2027-01-01 | Cột Bản và §4 theo PD-871 (`PLAN-100-103.md`) | (PO) Mia, K-260101-23 |
| v1.02 | 2026-12-31 | #6 sang 1.0.1; cỡ 0.9.8, 1.0.0, 1.0.1 theo PD-788, 789 | (PO) Mia, K-251231-830 |
| v1.01 | 2026-12-31 | +#66, #67; bản theo ước công của Ben; §4 thêm cỡ (PD-755..764) | (PO) Mia, K-251231-803 |
| v1.00 | 2026-12-31 | Bản đầu: 65 mục, xếp bản, PD-747..754 | (PO) Mia, K-251231-798 |
