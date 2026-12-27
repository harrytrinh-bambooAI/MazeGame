# DES-UI-REVIEW-01 · Soát toàn bộ màn hình theo luật giao diện cho trẻ
Phiên bản: v1.02 · 2026-12-27 · (Designer) Dom · thẻ K-251226-26, K-251226-34, K-251227-164 · nguồn: Harry 26/12 "review lại một loạt tất cả màn hình" (DECISIONS UI-01); CLAUDE.md dự án (luật cứng giao diện); MEMORY "anh hùng ngầu, không dễ thương"

Bản soát: nhánh `fix/0.4.1`, HEAD `fea1ae5` (= bản trên me-cung-anh-sang.vercel.app) **cộng phần Mason đang sửa dở ở góc phụ huynh** (giọng offline, `parentCorner.tsx` + `parentVoice.css` chưa commit, chụp 26/12 ~03:20). Chụp bằng Playwright headless, cảm ứng, `deviceScaleFactor 1`, vùng an toàn thử `__mcaSafeArea(0, 47, 21, 47)` (tai thỏ + thanh home iPhone ngang), dev :5295 + relay cục bộ :5296, font thật (Baloo 2 + Be Vietnam Pro). Ảnh: `Docs/design-art/ui-review-01/<số>-<màn>-<667x375|932x430>.png`. Máy đo kèm (script `/tmp/domk26/shoot.mjs`, không vào repo): nút < 44 px, nút ra ngoài vùng an toàn, phần tử cuộn dọc, chữ trong nút > 18 ký tự.

Luật soát (L): **L1** icon trước chữ · **L2** chữ ngắn (bé chưa biết đọc) · **L3** nút ≥ 44 px · **L4** không cuộn dọc ở 667×375 / 932×430 · **L5** tôn trọng `--sa-*` · **L6** giảm chuyển động · **L7** phong cách "anh hùng ngầu", không dễ thương · **L8** nhất quán icon / màu. Mức: **Cao** (bé kẹt / không hiểu / vi phạm luật cứng) · **Vừa** (khó, có đường vòng) · **Thấp** (thẩm mỹ, nhất quán).

Máy đo tổng: 0 nút < 44 px ở mọi màn đã chụp (kết quả tốt); 1 màn cuộn dọc (góc phụ huynh 473 > 375 px ở 667); nút DEBUG ở đáy nằm trong dải an toàn đáy ở hầu hết màn (chỉ bản dev, bỏ qua).

## 1. Danh sách màn
| # | Màn | Thành phần (src/ui) | Ảnh | Ghi chú chụp |
|---|---|---|---|---|
| 01 | Đăng ký người chơi | `screens.tsx` CreateCharacter | `01-dang-ky` | |
| 02 | Chọn người chơi (tiêu đề) | `screens.tsx` Title / CharacterPicker | `02-chon-nguoi-choi` | |
| 03 | Mê cung + HUD | `game/scenes/HudScene`, touch overlay | `03-me-cung-hud` (có coach), `03b-me-cung-hud-sach` | |
| 04 | Thẻ hướng dẫn | `screens.tsx` TutorialCard, `tutorialArt.tsx` | `04-the-huong-dan` | |
| 05 | Tạm dừng | `screens.tsx` Pause | `05-tam-dung` | |
| 06 | Balo trong mê cung | `base.tsx` BaseScreen inMaze, `paperDoll.tsx` | `06-balo-me-cung` | đã soát sâu ở DES-BAG-01 |
| 07 | Cẩm nang | `screens.tsx` HelpScreen | `07-tro-giup` | |
| 08 | Cài đặt | `settings.tsx` | `08-cai-dat` | |
| 09–10 | Góc phụ huynh (cổng + nội dung) | `parentCorner.tsx`, `parentVoice.css` | `09-phu-huynh-cong`, `10-goc-phu-huynh`, `10b-…-cuoi` | **Mason đang sửa** (giọng offline) |
| 11 | Chọn quà boss | `bossPick.tsx` | `11-chon-qua-boss` | |
| 12 | Kết thúc ván | `victory.tsx`, `fireflyCard.tsx` | `12-ket-thuc-van` | |
| 13 | Làng | Phaser VillageScene + HUD | `13-lang` | |
| 14–18 | Căn cứ: Cửa hàng, Xưởng, Đồng hành, Sưu tập, Balo | `base.tsx`, `collection.tsx`, `album.tsx` | `14-cua-hang` … `18-balo-lang` | |
| 19 | Hành trình | `screens.tsx` Journeys | `19-hanh-trinh` | |
| 20 | Hội thoại NPC | `screens.tsx` StoryDialog | `20-hoi-thoai` | |
| 21 | Trạm nhiệm vụ vùng | `station.tsx` | `21-tram-vung` | |
| 22 | Kết truyện | `ending.tsx` | `22-ket-truyen` | **không mở được** bằng `replayEnding()` khi chưa xong cốt truyện: ảnh là làng — TBD · Dom · cần save đã xong M4 |
| 23 | Nhắc nghỉ | `restNudge.tsx` | `23-nhac-nghi` | đặt `restNudge` qua store không hiện bảng; lượt chụp 1 thấy bong bóng icon nhỏ trên đèn trụ — TBD · Dom |
| 24 | Gục ngã (một mình) | HUD + sim | `24-guc-nga`, `24b-guc-nga-sau-3s` | |
| 30–39 | Sảnh Chơi cùng (Ở nhà / Internet / bàn phím mã / trong phòng / mất mạng / hướng dẫn) | `lobby.tsx`, `partyGuide.tsx` | `30-…` → `39-…`, `19b-hanh-trinh-sanh` | soát sâu ở **DES-NET-01** |
| 37 | Đổi đồ, sảnh 2 bé | `trade.tsx`, `lobby.tsx` | — (dùng `des-bag-01/trade-*.png`) | chụp 2 trình duyệt vào cùng phòng hỏng (hết giờ chờ ô tên lúc máy dev tải nặng) — TBD · Dom; đã soát ở DES-BAG-01 §7 |
| — | Bảng đua, Lò rèn mini game, Album, Thẻ Đội, Cheat/Debug | `race.tsx`, `forgeGame.tsx`, `album.tsx`, `teamCard.tsx`, `cheats.tsx` | — | **chưa chụp** (cần dữ liệu riêng: vùng có đua, xưởng mở); Cheat/Debug chỉ bản thử, ngoài phạm vi |

## 2. Lỗi theo màn
### 01 · Đăng ký
| # | Luật | Thấy gì | Mức | Đề xuất |
|---|---|---|---|---|
| R01-1 | L1, L2 | 3 thẻ nghề chỉ có chữ (tên + mô tả 2 dòng), không có hình nhân vật | Cao | Mỗi thẻ: sprite nghề `idle_down` 64 px + tên; bỏ dòng mô tả (đưa vào 🔊 đọc to) |
| R01-2 | L2 | Dòng "Nhập tên của bạn rồi bấm Bắt đầu — chọn nghề bên dưới nếu muốn." + tiêu đề phụ chữ hoa dài | Vừa | Bỏ; thay bằng ✏️ trong ô tên và 🔊 cạnh tiêu đề |
| R01-3 | L1 | Nam / Nữ chỉ chữ | Thấp | Chân dung `icons_portraits/<class>_<gender>` 32 px trước chữ |
| R01-4 | L8 | Nút "Bắt đầu phiêu lưu ▶" màu cam đục khi chưa có tên trông như hỏng | Thấp | Mờ rõ (alpha .4) + 🔒 nhỏ, sáng khi có tên |

### 02 · Chọn người chơi
| R02-1 | L2 | Thẻ người chơi có 3 dòng chữ nhỏ (Chính 0/40 · Phụ 0 · Đèn Trụ ○○○○○ · mới bắt đầu · Ở Làng…), dòng 2 tràn đè viền thẻ ở 667 | Vừa | Giữ chân dung + tên + cấp + 🪙; tiến độ thành 1 hàng icon (⭐ 0/40, 🏮 ○○○○○); bỏ "mới bắt đầu" |
| R02-2 | L1 | "Xóa" chữ, cạnh thẻ, dễ chạm nhầm | Vừa | 🗑 icon, dời vào trong thẻ khi nhấn giữ 1 s (như hiện có xác nhận) |
| R02-3 | L1, L2 | "+ Người chơi mới", "Cài đặt" chữ | Thấp | ➕👤 và ⚙️ trước chữ |

### 03 · Mê cung + HUD
| R03-1 | L2 | Khung **MỤC TIÊU** 2 dòng chữ ("Tìm chìa khóa hình lá mở cổng · còn 3 cửa · có 0 chìa") | Cao | Thành hàng icon: 🔑 0 · 🚪 3 (+ 🔊 đọc); chữ chỉ khi bật "chữ đầy đủ" |
| R03-2 | L2 | Coach "Kéo cần bên trái để đi" bị ép 1 chữ / dòng ở 667 (ảnh `03-…-667`), đè lên toast "Mở khóa kỹ năng" | Cao | Bong bóng tối thiểu 200 px rộng, đặt trên cần điều khiển; hàng đợi toast khi coach mở |
| R03-3 | L2, L8 | Nhãn nút "Khiên …" bị cắt; "Cấp 40", "Cấp 50" chữ trên nút kỹ năng khoá | Vừa | Nút kỹ năng: icon kỹ năng + phím; khoá = 🔒 + số cấp nhỏ, không chữ "Cấp" |
| R03-4 | L1 | 3 nút trên "Dừng / Balo / Gợi ý" dùng ký hiệu ⏸ ▣ ? đơn sắc, chữ to hơn icon | Thấp | Icon màu lớn (⏸, 🎒, 💡) 28 px, chữ 11 px dưới |
| R03-5 | L8 | Đồng hồ "Ngày · còn 4:58" chữ | Thấp | ☀️/🌙 + vòng đếm |

### 04 · Thẻ hướng dẫn
| R04-1 | L2 | Tiêu đề + câu lặp lại nhau ("Đồ tự bay vào balo" ×2) | Thấp | Bỏ câu trùng, giữ tranh + 🔊 |
| R04-2 | L2 | Thẻ "Trạm nhiệm vụ vùng": "**Bấm E** để nhận…" trên điện thoại (không có phím E) | Vừa | Theo thiết bị: cảm ứng nói "chạm nút E Dùng", hình nút tròn E giống HUD |
| R04-3 | L4 | Thẻ hiện chồng nhiều lần liên tiếp khi lên nhiều cấp (skillK, station…) | Vừa | Gom tối đa 1 thẻ / lần dừng; còn lại vào Cẩm nang |

### 05 · Tạm dừng
| R05-1 | L1, L2 | "Cài đặt", "Đổi người chơi (đã lưu tiến độ)" chỉ chữ; nhãn dài xuống 2 dòng ở 667 | Vừa | ⚙️ Cài đặt · 👤⇄ Đổi bé (💾✓ nhỏ) |
| R05-2 | L8 | Nút 🔒 phụ huynh đứng lẻ giữa bảng, không rõ là gì | Thấp | Dời vào góc dưới phải cạnh "Phiên bản", icon 👪🔒 |
| R05-3 | L3 | "Cài đặt"/"Đổi người chơi" cao 58 ở 667 nhưng **44** ở 932 (lệch) | Thấp | Cùng 56 px cả 2 cỡ |
| R05-4 | L8 | "Phiên bản 0.4.0" trong khi nhánh là 0.4.1 | Thấp | Kiểm `npm version` lúc phát hành (Dev) |

### 06 / 18 · Balo
Đã soát và thiết kế lại ở DES-BAG-01 (búp bê giấy, đã làm). Mới thấy: thẻ hướng dẫn đè lên balo ngay khi mở sau khi lên cấp (R04-3). Không lỗi mới.

### 07 · Cẩm nang
| R07-1 | L2 | Tab "Luật" là 4 khối đoạn văn 3–4 dòng | Cao | Mặc định mở tab "Tranh"; tab chữ đổi thành "📖 Bố mẹ đọc" |
| R07-2 | L8 | Nút "Đã hiểu" cam, ở màn khác là "✅ Đã hiểu" | Thấp | Thống nhất ✅ Đã hiểu |

### 08 · Cài đặt
| R08-1 | L2, L3 | Tab bị cắt chữ ở 667: "Âm than", "Phụ huyn" | Cao | Tab chỉ icon (🔊 📱 👁 ⌨️ 👪) 48×44 + `aria-label`; chữ chỉ ở ≥ 900 px |
| R08-2 | L3 | Ô tích "Tắt tiếng", "Đọc to" là checkbox trình duyệt ~30 px | Vừa | Công tắc `role="switch"` 56×32 trong vùng chạm 56×44, như chip phụ huynh |
| R08-3 | L8 | "Xong" cam, nơi khác đóng bằng ✖ hoặc "Về ▶" | Thấp | Một kiểu đóng cho bảng phủ: ✖ góc phải trên (xem T-08) |

### 09–10 · Góc phụ huynh (Mason đang sửa — trạng thái lúc chụp)
| R10-1 | L4, L5 | Bảng cao hơn màn: `pc-veil` cuộn 473 > 375 px ở 667; đầu bảng (tiêu đề, nút ✖) bị đẩy khỏi màn, chỉ thấy biểu đồ + công tắc | Cao | Bảng 2 cột cố định chiều cao: trái biểu đồ, phải danh sách cài đặt **cuộn bên trong** (người lớn dùng, chấp nhận cuộn trong khối) và ✖ dính góc phải trên; hoặc tách tab (⏰ Giờ chơi · 🌐 Mạng · 🔊 Giọng) — **báo Mason trước khi gộp** |
| R10-2 | L8 | Biểu đồ 7 ngày phần lớn trống, không có trục giờ | Thấp | Ghi tổng tuần "⏱ 1′" to; cột có số phút |
| R10-3 | L8 | Nhãn icon trơ trọi (🌐, 🔁) trên dòng riêng rồi nút bên dưới | Thấp | Icon nằm trong nút |
| R09-1 | — | Cổng phép tính tốt: nút 52 px, ✔ cam, ✖ rõ | — | Giữ |

### 11 · Chọn quà boss
| R11-1 | L8 | Nút ✔ cam đục khi chưa chọn trông như hỏng | Thấp | Như R01-4: mờ + 👆 chỉ thẻ |
| R11-2 | — | Icon-first tốt (🎁 1/3 👇, số ×2) | — | Giữ |

### 12 · Kết thúc ván
| R12-1 | L2 | "HOÀN THÀNH · RỪNG ĐOM ĐÓM · LỐI VÀO" chữ hoa 2 dòng | Thấp | ✅ + icon vùng + tên ngắn |
| R12-2 | L8 | Nút chơi cùng dùng 👥 emoji (nơi khác đã là glyph 3 bé `CoopIcon`) | Vừa | Thay bằng `CoopIcon` (DES-NET-01 NET-6) |
| R12-3 | L1 | "🏡 ?" trên nút Về làng: ý nghĩa dấu ? không rõ | Thấp | Bỏ "?" |
| R12-4 | L8 | Ô số "0 ⚔️", "0 🧰" — số trước icon | Thấp | Icon trước số |

### 13 · Làng
| R13-1 | L2 | Nhãn NPC là chữ nhỏ trên đầu ("Kỹ sư Lan · Hướng dẫn", "Tự bán", "Bệ Đồng Hành") | Vừa | Icon dịch vụ nổi trên đầu NPC (🛒 ⚒️ 📋 ❓ 🤖 🐾) + tên ngắn khi lại gần |
| R13-2 | L5 | Nhãn "Bệ Đồng Hành" sát mép phải, lọt vào vùng tai thỏ (47 px) | Vừa | Camera chừa `--sa-r` hoặc nhãn bám trong vùng an toàn |
| R13-3 | L2 | MỤC TIÊU 3 dòng chữ | Cao | Như R03-1: mũi tên 🧭 chỉ hướng cổng + icon cổng vùng |

### 14–17 · Căn cứ (Cửa hàng, Xưởng, Đồng hành, Sưu tập)
| R14-1 | L1 | Tab "Balo / Cửa hàng / Xưởng / Đồng hành / Sưu tập" chỉ chữ; "Về ▶" chữ | Cao | Icon trước chữ (🎒 🛒 ⚒️ 🐾 🏅), ở 667 chỉ icon |
| R14-2 | L4 | Lưới Cửa hàng cuộn dọc trong khối, thẻ món chữ 2 dòng (tên dài "Giáp Ngực Bình Minh") | Vừa | Lưới ô icon 72 px (như balo búp bê) + giá; tên ở cột chi tiết; cuộn ngang theo trang |
| R15-1 | L1, L2 | Xưởng khoá: chỉ một đoạn văn 3 dòng | Cao | Tranh lò tắt + 🔒 + icon Gấu Rêu + mũi tên ➜ "🗺️ đi" (mở Hành trình) |
| R16-1 | L1, L2, L7 | Đồng hành: 4 thẻ chỉ chữ (tên + 3 dòng mô tả), không hình pet | Cao | Sprite pet 72 px + tên + ★★★; mô tả vào 🔊 |
| R17-1 | L2 | Sưu tập: tab chữ + "Cần Sổ Tem Đường Về trước" lặp ở mọi thẻ | Vừa | 🔒 + icon Sổ Tem một lần ở đầu lưới |

### 19 · Hành trình
| R19-1 | L2 | Thẻ màn là đoạn chữ (tên vùng · loại · gợi ý cấp · mô tả) | Cao | Ảnh thu nhỏ vùng + icon loại (🌀 mê cung mới / 🚪 lối vào / 👑 boss) + ⭐ cấp gợi ý; chữ 1 dòng |
| R19-2 | L1 | "Khó ×1,25", "Rất khó ×1,5" — hệ số là chữ số người lớn | Vừa | 💀 / 💀💀 / 💀💀💀 |
| R19-3 | L8 | Chip chơi cùng và 🏁 đua nhỏ, cùng hàng với độ khó, không có nhãn | Vừa | Hàng dưới cùng: 2 nút to "Chơi cùng" (CoopIcon) và "Đua" (🏁) |

#### 19 · Spec bàn giao R19-1 + R19-2 (v1.01, top 10 #7, thẻ K-251226-34)
Mockup (DOM thật của game + CSS đề xuất tiêm vào, font thật, `deviceScaleFactor 2`, vùng an toàn như §đầu): `ui-review-01/mock-19-hanh-trinh-667x375.png`, `…-932x430.png`. Bảng 6 ảnh: `ui-review-01/regions-6-thumb.png`. Đo trong mockup: thẻ 270×84 (667) và 363×84 (932); khung `.journeys` 294 = 294 (không cuộn); không nút < 44 px; trang không cuộn dọc ở cả 2 cỡ.

**Ảnh vùng** (`public/ui/regions/<regionId>.webp`, **1152×768** = 3:2, WebP q70, mỗi ảnh khoảng 21–34 KB, tổng 175 KB; đổi từ 288×192 ≤ 40 KB theo FULLHD-ART v1.01 mục 7 vì thẻ chính màn Hành trình hiện 664 CSS px, ảnh cũ bị kéo giãn 2,30× ở 1920, ảnh mới 0,58×). Nguồn: chụp chính game (Playwright headless, viewport 1280×720, `deviceScaleFactor 2`, `?res=2`, ẩn sương mù + HudScene + DOM), cắt 1440×960 rồi thu nhỏ LANCZOS về 1152×768, `cwebp -q 70 -m 6 -sharp_yuv -af`. Tên tệp, tỉ lệ 3:2 và đường dẫn giữ nguyên. Không vẽ mới, không lấy hình ngoài.
| regionId | Tên | Viền ảnh `--region` (= `gateColor` trong regions.json) | Cảnh |
|---|---|---|---|
| village | Làng Đom Đóm | #7FE0C2 | Đèn Trụ + NPC |
| forest | Rừng Đom Đóm | #9BFF3C | hành lang cỏ, anh hùng + quái |
| crystal_mine | Mỏ Pha Lê | #2DE2FF | tường tinh thể, đường ray, máy khoan |
| mist_swamp | Đầm Lầy Sương | #FF6FB5 | sàn gỗ, nước đầm |
| gear_citadel | Thành Cổ Bánh Răng | #D08A4E | bàn đẩy bánh răng, tấm thép |
| sun_moon_castle | Lâu Đài Nhật Nguyệt | #FFD23F | tường trắng, nền sao, rương vàng |

**Thẻ màn** (`.journey-go .card-btn`, giữ cả thẻ là một nút; thứ tự trái → phải):
| Phần | Spec | Nguồn / lý do |
|---|---|---|
| Ảnh `span.jcard-thumb` (`aria-hidden`) | 96×64, `border-radius 10px`, viền 2 px `var(--region)`, bóng mờ cùng màu 8 px, `background: center/cover url(/ui/regions/${region.id}.webp)`; ảnh nền CSS → không chặn tải, thiếu ảnh vẫn còn nền `#0b0d22` | L1 icon/hình trước chữ; màu vùng đã dùng cho chip vùng |
| Huy hiệu loại `i.jcard-type` | tròn 30 px, góc dưới-trái ảnh lệch −4 px, nền `--bg`, viền 2 px `--cyan` (boss: `--gold`), emoji 17 px: **⏯** Tiếp tục (`journey-resume`) · **🌀** Mê cung mới (`journey-maze`) · **🚪** Lối Vào (`journey-tutorial`) · **👑** Boss (`journey-boss`). Nếu sau này Đua/Nhanh dùng cùng thẻ: **🏁** Đua · **⏱** Nhanh | R19-1; emoji sẵn có, không tốn ảnh |
| Tiêu đề `b` | 1 dòng, 17 px, `nowrap + ellipsis`: "Tiếp tục" · "Mê cung mới" · "Lối Vào" · tên boss ("Gấu Rêu", bỏ chữ "Boss" vì đã có 👑) | L2 chữ ngắn; ở 667 "Boss Gấu Rêu" bị cắt |
| Dòng phụ `small` | 1 dòng `ellipsis`: Tiếp tục "💾 Chỗ an toàn" · Mê cung mới "⭐ 1–10" (màu `--gold`, giữ `data-testid="journey-level-hint"`; khi `hint.below` thêm "· hơi khó") · Lối Vào "🎓 Làm quen" · Boss: khoá "🔒 <tên nhiệm vụ thiếu>", đủ cấp "Mở <vùng kế>", đã hạ "✓ Săn đồ", chưa đủ cấp "⭐ <bossLevel>+". Bỏ "Bố cục ngẫu nhiên · 1–2 nhiệm vụ phụ · blurb" (đưa vào `title`/🔊) | L2; câu dài chuyển sang đọc to |
| Nút đi `.go` | chỉ "▶" 22 px, `flex: 0 0 auto`; `.grow { min-width: 0 }` (thiếu dòng này chữ đẩy ▶ ra ngoài thẻ) | L1; lỗi tràn thấy khi dựng mockup |
| Thẻ khoá (boss `disabled`) | ảnh `grayscale(1) brightness(.6)` + 🔒 24 px giữa ảnh; huy hiệu xám | thấy ngay "chưa vào được" không cần đọc |
| Padding | `6px 12px 6px 6px`, `gap 10px`; cao thẻ 84 px (cả 2 cỡ) | vừa 2 hàng × 2 cột không cuộn |

**Accessible name (selector cho Dev/Tester, giữ testid cũ):** `journey-resume` "Tiếp tục mê cung đang dở" · `journey-maze` "Mê cung mới · <vùng> · gợi ý cấp <a–b>" · `journey-tutorial` "Lối Vào · màn làm quen" · `journey-boss` "Boss <tên> · <trạng thái>" (đặt `aria-label` trên nút vì chữ hiển thị đã rút gọn).

**Độ khó (R19-2, DQ-UI-03 mặc định Có):** chip hiện `💀` / `💀💀` / `💀💀💀` trong `span.sk aria-hidden`, cỡ 18 px, `letter-spacing −2px`, `min-width 56px`; kiểu "sọ robot" bằng lọc màu: `filter: grayscale(1) brightness(1.15) drop-shadow(0 0 3px var(--cyan))`, chip chọn thêm một lớp phát sáng cyan (không đỏ, không máu). Chữ + hệ số thưởng chuyển vào `aria-label`/`title`: "Trung bình" · "Khó · thưởng ×1,25" · "Rất khó · thưởng ×1,5". Testid mới: `journey-diff-normal|hard|very_hard`. Nhãn "🔒 Rất khó: hạ Rồng trước" ở thẻ boss đổi thành "🔒 💀💀💀" + `title` giữ câu dài.

**Trạng thái:** có ảnh (6 vùng) · thiếu tệp ảnh → nền tối + viền màu vùng (vẫn có huy hiệu) · vùng mới thêm sau → cần ảnh mới cùng quy cách (DQ nếu chưa có) · không có mê cung dở → ẩn thẻ Tiếp tục (như hiện nay) · thẻ khoá như trên · giảm chuyển động: không có chuyển động mới.
Ngoài phạm vi thẻ này: R19-3 (hàng nút Chơi cùng / Đua), sọ robot vẽ riêng (SVG) nếu owner muốn thay emoji.

### 20–21 · Hội thoại, Trạm vùng
| R20-1 | L2 | Hội thoại là chữ (bình thường cho cốt truyện) nhưng không tự đọc | Vừa | Tự đọc khi bật đọc to (đã có 🔊), thêm chân dung NPC bên trái |
| R21-1 | L2 | Trạm vùng: danh sách nhiệm vụ toàn chữ ("Mái nấm cho người đi đường") | Vừa | Icon nhiệm vụ + phần thưởng icon; tên chữ 1 dòng |
| R21-2 | L8 | Viền trên màu lá + "✖ Làng" — kiểu đóng thứ 4 | Thấp | Như T-08 |

### 24 · Gục ngã (một mình)
| R24-1 | L1 | Máu về 0: chỉ thấy khiên lục giác quanh nhân vật, không có tín hiệu "gục / đang hồi" rõ cho bé | Vừa | Vòng đếm hồi sinh + icon 💫 trên đầu + rung nhẹ (tắt khi giảm chuyển động); tin cậy thấp — Tester xác nhận luồng thật |

### 30–39 · Sảnh Chơi cùng, đổi đồ
Chi tiết và thiết kế lại ở **DES-NET-01** (vấn đề N1–N6). Tóm tắt: chế độ Ở nhà / Internet chỉ là emoji 22 px (Cao); có 2 đường mà LAN hỏng thì kẹt ⏳ không đổi được (Cao, ảnh `34-…`); đường không dùng được bị ẩn thay vì mờ kèm lý do (Cao); hướng dẫn sảnh + Thẻ kết thúc vẫn 👥 (Vừa). Đổi đồ: đạt (DES-BAG-01 §7 đã soát cỡ, ≥ 44, `--sa-*`).

## 3. Lỗi xuyên màn
| # | Luật | Thấy gì | Mức | Đề xuất |
|---|---|---|---|---|
| T-01 | L2 | Nhiều màn còn đoạn văn (Cẩm nang, Xưởng khoá, Đồng hành, Hành trình, Mục tiêu) | Cao | Quy tắc: chữ ≤ 4 từ trên nút, ≤ 1 dòng trên thẻ; mọi đoạn dài → 🔊 đọc to |
| T-02 | L6 | `trade.css`, `teamCard.css`, `configPanel.css` không có `@media (prefers-reduced-motion)`; trade có lớp `.tr-rm` theo cài đặt nhưng không theo hệ thống | Vừa | Thêm khối `prefers-reduced-motion` tắt `tr-spin`, `tr-pop` |
| T-03 | L5 | `album.css`, `paperDoll.css`, `configPanel.css` không dùng `--sa-*` (đang dựa vào khung cha) | Thấp | Kiểm bằng e2e ảnh có `?sa=0,47,21,47`; thêm padding nếu tràn |
| T-04 | L8 | 👥 emoji còn ở Thẻ kết thúc ván, hướng dẫn sảnh | Vừa | `CoopIcon` mọi nơi |
| T-05 | L7 | Nút chính màu cam nền sáng + bo tròn to + emoji ✅ (iOS) trông "dễ thương" hơn HUD neon | Thấp | Nút chính: viền neon + nền tối, icon line (giống HUD); bỏ emoji ✅ trong nút |
| T-06 | L8 | Nút bị vô hiệu là cam đục (Bắt đầu, ✔ chọn quà) | Thấp | Một kiểu "chưa bấm được": alpha .4 + 🔒 / 👆 |
| T-07 | L3 | Chiều cao nút phụ không đồng nhất giữa 2 cỡ (44 ↔ 58) | Thấp | Token `--tap: 56px` cho nút bảng |
| T-08 | L8 | 5 kiểu đóng bảng: "Xong", "Đã hiểu", "Về ▶", "Đóng", "✖ Làng" | Vừa | Bảng phủ: ✖ góc phải trên 48 px; màn căn cứ: ◀ góc trái; "✅ Đã hiểu" chỉ cho thẻ hướng dẫn |
| T-09 | L4 | Thẻ hướng dẫn / coach chồng lên màn vừa mở (balo, trạm, làng) | Vừa | Hàng đợi: một thẻ / lần, không mở khi bảng khác đang mở |

## 4. Top 10 việc nên làm trước
| Thứ tự | Việc | Mã | Mức | Ai | Ước lượng |
|---|---|---|---|---|---|
| 1 | Luồng Chơi cùng mới: màn chọn Ở nhà / Qua Internet, mờ kèm lý do, sảnh có chip chế độ, thoát lỗi | DES-NET-01, N1–N6 | Cao | Dev FE | 15 h |
| 2 | Góc phụ huynh vừa màn 667 (không đẩy tiêu đề / ✖ khỏi màn) — gộp vào việc giọng offline đang làm | R10-1 | Cao | Mason | 2 h |
| 3 | Tab Cài đặt chỉ icon ở 667 (hết cắt chữ) + công tắc thay checkbox | R08-1, R08-2 | Cao | Dev FE | 2 h |
| 4 | Mục tiêu HUD thành hàng icon (mê cung + làng) | R03-1, R13-3 | Cao | Dev FE | 3 h |
| 5 | Coach không bị ép 1 chữ / dòng, không đè toast; hàng đợi thẻ hướng dẫn | R03-2, R04-3, T-09 | Cao | Dev FE | 2 h |
| 6 | Tab căn cứ có icon; Xưởng khoá + Đồng hành có hình | R14-1, R15-1, R16-1 | Cao | Dev FE | 4 h |
| 7 | Thẻ màn ở Hành trình có ảnh vùng + icon loại; độ khó bằng 💀 | R19-1, R19-2 | Cao | Dev FE + Designer (ảnh thu nhỏ) | 4 h |
| 8 | Đăng ký: thẻ nghề có hình nhân vật, bỏ đoạn hướng dẫn | R01-1, R01-2 | Cao | Dev FE | 1,5 h |
| 9 | Một kiểu đóng bảng + một kiểu nút vô hiệu | T-08, T-06 | Vừa | Dev FE | 2 h |
| 10 | Giảm chuyển động cho trade / teamCard; `CoopIcon` thay 👥 còn lại | T-02, T-04 | Vừa | Dev FE | 1 h |

## 5. DQ (câu cần owner chốt)
| Mã | Câu hỏi | Mặc định đề xuất | Người chốt |
|---|---|---|---|
| DQ-UI-01 | Cẩm nang mặc định mở tab Tranh, tab chữ đổi tên "Bố mẹ đọc"? | **Có** | PO (Mia) |
| DQ-UI-02 | Mục tiêu HUD chỉ còn icon (chữ chỉ khi bật "chữ đầy đủ" trong Cài đặt)? | **Có**, công tắc "chữ đầy đủ" mặc định TẮT | Harry |
| DQ-UI-03 | Độ khó hiển thị 💀 / 💀💀 / 💀💀💀 thay "×1,25 / ×1,5"? | **Có** (sọ kiểu robot, không máu me — hợp "anh hùng ngầu") | PO (Mia) |
| DQ-UI-04 | Đổi nút chính từ cam nền sáng sang viền neon nền tối (T-05)? | **Để sau 0.4.1** (đụng mọi màn); làm thử trên Tạm dừng trước | Harry |
| DQ-UI-05 | Góc phụ huynh: cho phép cuộn bên trong khối (người lớn dùng) thay vì tách tab? | **Cho cuộn trong khối**, tiêu đề + ✖ luôn hiện | PO (Mia) |

## Căn cứ quyết định
- Đã đọc: `src/ui/*.tsx` (danh sách màn, `Root` trong `screens.tsx`), `src/app/App.ts` (hàm mở màn), `src/game/dev/testHooks.ts` (`window.__mca`), `src/ui/*.css` (đếm `--sa-*` và `prefers-reduced-motion`), DES-BAG-01 v1.01, 72 ảnh chụp mới 26/12 (36 màn/trạng thái × 2 cỡ).
- Cách đo: máy đo trong trang (nút < 44, ngoài vùng an toàn, cuộn dọc, chữ dài) + nhìn từng ảnh 667 và các ảnh 932 khác biệt. Ảnh 932 nhìn chọn lọc (Tạm dừng, góc phụ huynh); phần còn lại dựa vào máy đo.
- Không chụp được: Kết truyện, bảng Nhắc nghỉ, Đua, Lò rèn mini game, Thẻ Đội (TBD · Dom · cần save có dữ liệu riêng). Màn Gục ngã: tin cậy thấp (chỉ thấy khiên hồi, chưa thấy toàn luồng).
- Giả định TẠM: nút DEBUG là bản dev, không tính lỗi; góc phụ huynh soát ở trạng thái Mason đang sửa (có thể đổi trước khi gộp). Độ tin cậy chung: trung bình-cao cho lỗi đo bằng máy và nhìn ảnh; mức Cao/Vừa là phán đoán thiết kế.

## Lịch sử
- v1.02 · 2026-12-27 · §19 ảnh vùng: 288×192 ≤ 40 KB → 1152×768 WebP q70 (21–34 KB), cách chụp theo FULLHD-ART v1.01 mục 7 · (Designer) Dom · K-251227-164
- v1.01 · 2026-12-26 · §19 thêm spec bàn giao R19-1/R19-2: 6 ảnh vùng `public/ui/regions/*.webp` (chụp từ game), huy hiệu loại màn, chữ 1 dòng, độ khó 💀 kiểu robot, accessible name, trạng thái; mockup 667/932 + bảng 6 ảnh · (Designer) Dom · K-251226-34
- v1.00 · 2026-12-26 · Tạo mới: danh sách 30+ màn, ảnh 2 cỡ, lỗi theo 8 luật cho từng màn + 9 lỗi xuyên màn, top 10, 5 DQ · (Designer) Dom · K-251226-26
