# Thiết kế lại màn Chọn hành trình (chọn đường / chọn map) · IN-27
Phiên bản: v1.00 · 2026-12-26
Thẻ: K-251226-101 · (Designer) Dom · Trạng thái: ĐỀ XUẤT, chờ Harry duyệt design
Nguồn đã đọc (worktree `docs-us-ac-tc`, nhánh feat/0.4.3, HEAD cedc84a 26/12): `src/ui/screens.tsx` (Journeys, StoryPanel), `src/app/App.ts` (startStory, storyLevelId, newMazeId), `src/domain/story/progress.ts` (regionLevelHint), `src/domain/commands/mazeCommands.ts` (mở vùng), `src/content/data/{regions,story,quests}.json`. Ảnh hiện trạng chụp bằng Playwright, cổng 5281, lúc 22:40 26/12.
Phạm vi: chỉ sắp xếp lại cách TRÌNH BÀY dữ liệu và luật đang có (NO-EXTRA-01). Không thêm chế độ, không đổi luật mở vùng, không đổi độ khó, không đổi thưởng.

## 1. Luật đang có (đọc từ code, dùng nguyên)
| Khái niệm | Luật thật trong code | Người chơi hiện có thấy không |
|---|---|---|
| Vùng | 5 vùng có quái: Rừng Đom Đóm (cấp 1–10) → Mỏ Pha Lê (11–20) → Đầm Lầy Sương (21–30) → Thành Cổ Bánh Răng (31–40) → Lâu Đài Nhật Nguyệt (41–50) | Chỉ thấy vùng đã mở; vùng khoá bị ẩn hẳn |
| Mở vùng | Vùng sau chỉ mở khi đã hạ boss vùng trước (cờ `boss:<id>`, EXP-CAP-01) | Không — chỉ có 1 dòng nhỏ "Mở Mỏ Pha Lê" trong thẻ boss |
| Cốt truyện | Mỗi vùng 8 nhiệm vụ chính ★ (nối tiếp, có cấp tối thiểu) + 6 nhiệm vụ phụ ◆. Nhiệm vụ chính thứ 8 là trận boss. Tổng chiến dịch 40 nhiệm vụ chính | Số x/y nằm ở dòng eyebrow, bị ẩn trên điện thoại |
| Nhiệm vụ cốt truyện chơi ở đâu | `startStory` → hội thoại → vào một mê cung mới của vùng (hoặc phòng boss) gắn nhiệm vụ đó | Không — trẻ tưởng "Cốt truyện" và "Mê cung" là hai trò khác nhau |
| Mê cung mới (tự do) | Mê cung ngẫu nhiên của vùng + 1–2 nhiệm vụ phụ (hợp đồng) theo độ khó; KHÔNG tiến cốt truyện; chơi lại bao nhiêu cũng được để lên cấp, kiếm đồ, vàng | Không có chữ/icon nào nói khác biệt |
| Độ khó 💀 / 💀💀 / 💀💀💀 | Chỉ áp cho hợp đồng trong Mê cung mới (thưởng ×1 / ×1,25 / ×1,5) và cho trận boss. KHÔNG áp cho nhiệm vụ cốt truyện | Hàng sọ nằm trên cùng, hiện cả ở tab Cốt truyện — chọn ở đó không có tác dụng |
| Cấp vùng (Hank ghi "⭐ a–b") | Khoảng cấp GỢI Ý của vùng (`levelRange`); thấp hơn chỉ nhắc "hơi khó", không khoá | ⭐ dễ hiểu nhầm là "sao đánh giá / số màn" |
| Lối Vào | Màn làm quen làm sẵn `forest_01`, chỉ ở Rừng | Có, nhưng ngang hàng với các thẻ khác |

## 2. Hiện trạng: ảnh + từng khối gây khó hiểu
Ảnh (Docs/design-art/map-select/):
- `before-A-me-cung-667x375.png`, `before-A-cot-truyen-667x375.png` (+ bản 932x430): bé mới, cấp 1, chỉ có Rừng.
- `before-B-me-cung-667x375.png`, `before-B-cot-truyen-667x375.png` (+ bản 932x430): cấp 14, đã hạ Gấu Rêu, đang ở Mỏ Pha Lê (2/8 nhiệm vụ chính; dữ liệu đặt bằng lệnh kiểm thử, mọi vùng mở để thấy hàng chip vùng).

| # | Khối | Vấn đề | Câu Harry tương ứng |
|---|---|---|---|
| P1 | 2 tab "Mê cung" / "Cốt truyện" ngang hàng | Không nói phần nào là đường chính. Trẻ không biết cốt truyện cũng là chơi mê cung; tab mặc định là Mê cung (lối phụ) | "không hiểu phần nào cần chơi", "Cốt truyện và Mê cung khác nhau thế nào" |
| P2 | Không có tiến độ / mục tiêu | Không thấy "vùng này 2/8", không thấy boss là chặng cuối, không thấy hạ boss thì mở vùng sau. Dòng x/y bị ẩn trên điện thoại | "phải chơi đến đâu, tiến độ thế nào, làm sao đi đến đó" |
| P3 | Hàng sọ độ khó ở trên cùng, áp cho mọi tab | Không có tác dụng với nhiệm vụ cốt truyện; không nói là độ khó của gì | "các lựa chọn khác nhau gì (trừ độ khó)" |
| P4 | Hàng chip vùng | Tên bị cắt ("Thành Cổ Bánh R…", "⭐ 11–2"), vùng khoá bị ẩn nên không thấy đường phía trước; không có tiến độ từng vùng | "làm sao đi đến đó" |
| P5 | "⭐ 1–10" trên thẻ Mê cung mới và chip vùng | ⭐ trông như sao đánh giá / số màn; thực chất là khoảng cấp gợi ý | "1–10 sao là gì" |
| P6 | Thẻ cốt truyện | Chữ dài 2 dòng bị cắt ("Nhấn J để đánh quái chặ…"), động từ "Nhận" mơ hồ, ★ và ◆ không giải thích; nhiệm vụ chính và phụ trộn chung | "trình bày rất tệ" |
| P7 | 4 thẻ cùng cỡ (Tiếp tục / Mê cung mới / Lối Vào / Boss) | Không có điểm nhấn; thẻ boss khoá vẫn có ▶ sáng; "Tiếp tục" không nói đang dở ở đâu | "có màn con không" |
| P8 | 🏁 và icon xe 2 người không chữ | Trẻ không đoán được Đua / Chơi cùng | — |

## 3. Cấu trúc mới: một màn, đường đi theo vùng
Ảnh mockup: `Docs/design-art/map-select/after-map-select-667x375.png`, `after-map-select-932x430.png` (cùng dữ liệu trạng thái B). Đo trên mockup: không cuộn dọc ở cả 2 cỡ (scrollHeight = chiều cao màn), mọi nút ≥ 44 px, không chữ nào bị tràn.

```
┌ [🛡 Bao · Cấp 14]                       [🏁 Đua][👥 Cùng bạn][🏰 Căn cứ][✖] ┐  thanh trên 44 px
│  (Rừng)━━━━━(Mỏ)─────(Đầm🔒)─────(Thành🔒)─────(Lâu đài🔒)                 │  ĐƯỜNG VÙNG
│  Cấp 1–10   Cấp 11–20  Cấp 21–30   Cấp 31–40     Cấp 41–50                  │
│  📜 8/8 ✓   📜 2/8     🔒          🔒            🔒                          │
│ ┌─ Mỏ Pha Lê ✓ vừa sức ─────────────────┐ ┌ ◆ Nhiệm vụ phụ  ◆0/6 🎁   ▶ ┐ │
│ │ 📜 CHƠI TIẾP CỐT TRUYỆN          ( ▶ ) │ ├ 🌀 Mê cung tự do 🎲 💰 📜✗ ▶ ┤ │
│ │ Ba tia sáng đi lạc                     │ ├ 👑 Cua Xe Khoan  🔒 còn 5📜 🔒┤ │
│ │ [✓][✓][■][ ][ ][ ][ ][👑] → (Đầm)🔓   │ └──────────────────────────────┘ │
└ └────────────────────────────────────────┘                                  ┘
```

### 3.1 Bỏ tab, bỏ hàng sọ, bỏ hàng chip vùng
- Một màn duy nhất, không tab. Cốt truyện là đường chính (thẻ to bên trái), các lựa chọn khác là thẻ phụ bên phải.
- Hàng sọ độ khó chuyển vào màn con "Chọn độ khó" (3.5), chỉ hiện khi bấm Mê cung tự do hoặc Boss — đúng hai nơi nó có tác dụng.

### 3.2 Đường vùng (thay hàng chip vùng)
- Luôn hiện đủ 5 vùng theo thứ tự `regions.json › index`, nối bằng một đường; đoạn đường đã đi tô màu cổng vùng (`gateColor`).
- Mỗi nút: ảnh tròn `ui/regions/<id>.webp` (48 px, viền `gateColor`), dưới là "Cấp a–b" và tiến độ cốt truyện chính `📜 x/8`.
- Không hiện tên vùng ở nút (tránh cắt chữ); tên vùng đang chọn hiện to trong thẻ chính. `aria-label` nút đủ nghĩa: "Mỏ Pha Lê · cấp 11–20 · cốt truyện 2/8".

| Trạng thái nút | Điều kiện (dữ liệu có sẵn) | Hiển thị |
|---|---|---|
| Đã xong | cờ `boss:<bossId>` | Huy hiệu 👑, "📜 8/8 ✓" màu lime |
| Đang chọn | `journeyRegion` (mặc định: vùng mở xa nhất, như hiện nay) | To hơn 4 px, quầng sáng, chữ trắng |
| Đã mở, chưa xong | id có trong `unlockedRegions` | Huy hiệu 📜, "📜 x/8" màu cyan |
| Khoá | không có trong `unlockedRegions` | Ảnh xám tối, huy hiệu 🔒; bấm → toast "Hạ 👑 <boss vùng trước> để mở" (không chọn được) |

### 3.3 Thẻ chính "Chơi tiếp" (thẻ to, nền ảnh vùng)
Một nút ▶ tròn 76 px (88 px ở 932) — nơi duy nhất trên màn có nút to và sáng nhất. Nội dung theo thứ tự ưu tiên:

| Ưu tiên | Điều kiện | Nhãn nhỏ | Tiêu đề | Bấm |
|---|---|---|---|---|
| 1 | Có mê cung đang dở (`activeMaze`) | ⏯ CHƠI TIẾP CHỖ DỞ | tên chỗ / tên nhiệm vụ đang làm | `resumeMaze` |
| 2 | Có nhiệm vụ chính kế tiếp ở vùng đang chọn, đủ điều kiện | 📜 CHƠI TIẾP CỐT TRUYỆN | tên nhiệm vụ (1 dòng, cắt …) | `startStory` |
| 3 | Nhiệm vụ chính kế tiếp cần cấp cao hơn | 📜 CẦN CẤP n | tên nhiệm vụ, ▶ xám | gợi ý: "Chơi Mê cung tự do để lên cấp" (viền nháy thẻ 🌀) |
| 4 | Xong 8/8 vùng này | ✓ ĐÃ XONG VÙNG | "Đi tiếp: <vùng sau>" | chọn vùng sau trên đường vùng |

- Dưới tiêu đề: thanh 8 ô = 8 nhiệm vụ chính của vùng (✓ lime = xong, ô sáng cyan = đang tới, ô trống = chưa), ô cuối là 👑 boss; sau đó "→ (ảnh vùng sau) 🔓" để nói rõ: xong boss thì mở vùng sau. Vùng cuối thay bằng 💡 (Đèn Trụ cuối).
- Bỏ đoạn hướng dẫn dài (guide) khỏi thẻ — nó đã có trong hội thoại mở đầu của `startStory`.
- Dòng trên cùng: tên vùng + nhắc cấp so với nhân vật: "✓ vừa sức" (lime) khi cấp ≥ a; "⚠ hơi khó" (cam `--orange`) khi thấp hơn (dùng `regionLevelHint().below`).

### 3.4 Ba thẻ phụ (cột phải, mỗi thẻ ≥ 48 px)
| Thẻ | Icon chính | Dòng phụ (icon trước) | Bấm |
|---|---|---|---|
| Nhiệm vụ phụ | ◆ | "◆ x/6" + 🎁 thưởng; nhãn cam "n mới" khi có nhiệm vụ phụ đủ điều kiện chưa làm | màn con Nhiệm vụ phụ (3.5) |
| Mê cung tự do | 🌀 | 🎲 mới (bố cục mới mỗi lần) · 💰 đồ (lên cấp, kiếm đồ) · 📜✗ (không tính cốt truyện) | màn con Chọn độ khó → `play(newMazeId(region))` |
| Boss vùng | 👑 | Khoá: "🔒 còn n 📜" (n = số nhiệm vụ chính còn thiếu trước boss). Mở: "⚔ Thanh tẩy". Đã hạ: "✓ Săn đồ" | Khoá: không bấm được, ▶ đổi thành 🔒. Mở: màn con Chọn độ khó → `bossRunId` |
- Lối Vào (chỉ Rừng): khi bé chưa xong nhiệm vụ chính đầu tiên, thêm chip nhỏ "🎓 Làm quen" ở góc thẻ chính; sau đó ẩn (xem DQ-1).
- 🏁 Đua và 👥 Chơi cùng lên thanh trên, có chữ ngắn "Đua" / "Cùng bạn"; chấm xanh "có bạn chờ" giữ như hiện nay (`partyLive`).

### 3.5 Màn con (2 tấm nổi, cùng khung panel hiện có, nút ✖ / ◀ quay lại)
1. **Chọn độ khó** (mở từ 🌀 hoặc 👑): 3 nút to ngang hàng, mỗi nút: sọ (💀 / 💀💀 / 💀💀💀) + "×1" / "🎁×1,25" / "🎁×1,5" + nút ▶ "Vào". Nhớ lựa chọn cũ (`questDifficulty`). Boss: ô 💀💀💀 khoá khi `veryHardLocked` (giữ luật hiện có).
2. **Nhiệm vụ phụ**: danh sách ◆ của vùng (dữ liệu `openStory(...).side` + nhiệm vụ đã xong mờ ✓). Mỗi dòng: ◆ tên (1 dòng) · 🎁 thưởng · ▶ (hoặc 🔒 "Cần cấp n" / "Xong 📜 <tên> trước"). Thư viện cảnh (SceneLibrary) chuyển vào đây.

### 3.6 Cách hiển thị cấp vùng (thay "⭐ a–b")
- Đề xuất: chữ **"Cấp 11–20"** (số to, chữ "Cấp" nhỏ), không dùng ⭐. Lý do: ⭐ ở game trẻ em thường là sao đánh giá màn (1–3 sao) nên "1–10 sao" bị hiểu sai; "Cấp" khớp với "Cấp 14" ở thanh trên cùng nên bé so được hai con số.
- Màu so với nhân vật: trắng = vừa sức, cam = cấp bé thấp hơn (vẫn vào được). Không khoá (giữ US-M4X-05).
- Áp cùng kiểu cho: nút vùng, thẻ chính, aria-label (đã có "gợi ý cấp …").

## 4. Ma trận trạng thái × dữ liệu (để Dev và Tester đối chiếu)
| Tình huống | Đường vùng | Thẻ chính | Thẻ phụ |
|---|---|---|---|
| Bé mới cấp 1 | Rừng đang chọn 📜 0/8; 4 vùng 🔒 | 📜 "Bức tường biết đi" + 🎓 Làm quen | ◆ 0/6 (0 mới); 🌀; 👑 🔒 còn 7 |
| Có mê cung dở | không đổi | ⏯ Chơi tiếp chỗ dở (ưu tiên 1) | thêm dòng nhỏ "📜 tiếp theo: <tên>" dưới thẻ chính |
| Thiếu cấp cho nhiệm vụ chính kế | không đổi | 📜 Cần cấp n, ▶ xám | 🌀 viền nháy (gợi ý lên cấp) |
| Đủ 7/8, boss mở | ô 👑 sáng vàng | 📜 = nhiệm vụ boss | 👑 "⚔ Thanh tẩy" ▶ sáng |
| Hạ boss, chưa đi qua cổng | vùng sau vẫn 🔒 (luật cổng hiện có) | ✓ Đã xong vùng · "Đi qua cổng để mở <vùng sau>" | 👑 ✓ Săn đồ |
| Xong vùng cuối | 5 nút 👑 | 💡 Đèn Trụ cuối / phần kết (epilogue) | 👑 ✓ Săn đồ |
| Tên nhiệm vụ dài | — | 1 dòng, cắt …, đủ tên trong aria-label | — |
| Giảm chuyển động | không quầng nháy | ▶ không phát sáng động | không viền nháy |

## 5. Bảng việc cho Dev FE
| # | Việc | Tệp | Dữ liệu / hàm có sẵn | Xong khi |
|---|---|---|---|---|
| FE-1 | Bỏ tab Mê cung/Cốt truyện và hàng sọ khỏi `Journeys`; dựng bố cục: thanh trên + đường vùng + thẻ chính + 3 thẻ phụ | `src/ui/screens.tsx`, `src/ui/styles.css` | `jtab` bỏ; `regions`, `region`, `active` giữ | Không cuộn ở 667×375, 932×430; nút ≥ 44 px (đo bằng e2e) |
| FE-2 | Component `RegionPath`: 5 nút, 4 trạng thái (3.2), bấm vùng khoá ra toast | `screens.tsx` | `app.content.regions`, `character.unlockedRegions`, cờ `boss:*`, `storyDone` đếm main/vùng | testid `journey-region-<id>` giữ; thêm `data-state=done|cur|open|locked` |
| FE-3 | Thẻ chính `PlayNextCard` theo bảng ưu tiên 3.3 + thanh 8 ô + "→ vùng sau" | `screens.tsx` | `app.activeMaze`, `openStory` (main đầu), `storyStatus`, `bossQuestFor`, `regionLevelHint` | testid mới `journey-next` có `data-kind=resume|story|need_level|done` |
| FE-4 | 3 thẻ phụ (◆ / 🌀 / 👑) với dòng icon 3.4; boss khoá đổi ▶ → 🔒 | `screens.tsx` | `missingPrereqs` (đếm còn n), `bossRunId`, `veryHardLocked` | testid giữ `journey-maze`, `journey-boss`; mới `journey-side` |
| FE-5 | Màn con Chọn độ khó (dùng chung cho 🌀 và 👑) | `screens.tsx` | `quests.difficulties`, `questDifficulty` | testid `journey-diff-*` giữ, chuyển vào tấm này |
| FE-6 | Màn con Nhiệm vụ phụ + chuyển SceneLibrary vào | `screens.tsx` | `openStory(...).side`, `story-start-<id>` giữ | — |
| FE-7 | Đổi "⭐ a–b" → "Cấp a–b" ở mọi chỗ trong màn này (chip cũ, thẻ Mê cung mới, thẻ boss "⭐ n+") | `screens.tsx` | `regionLevelHint` | grep `⭐ {` trong Journeys = 0 |
| FE-8 | Cập nhật e2e đang bấm `journeys-tab-*` và hàng sọ | `tests/e2e/*` | — | e2e Journeys xanh |
| FE-9 | Tôn trọng `--sa-*` và giảm chuyển động (quầng ▶, viền nháy) | `styles.css` | lớp reduce-motion có sẵn | ảnh chụp với `?sa=` không bị cắt |

Gợi ý tách: FE-1..4 + FE-7 một người (một tệp chính), FE-5..6 + FE-8 người thứ hai sau khi FE-1 vào.

## 6. Điểm mở (đề xuất mặc định, không chặn Dev)
- DQ-1. Lối Vào: ẩn sau khi xong nhiệm vụ chính đầu tiên (mặc định) hay luôn hiện? → mặc định ẩn sau MQ01-01 (màn làm quen chỉ cần cho bé mới).
- DQ-2. Bỏ hẳn chữ ★/◆ trong tên nhiệm vụ, thay bằng icon 📜 (chính) / ◆ (phụ) — mặc định: có.
- DQ-3. Vùng "Hạ boss nhưng chưa qua cổng": giữ luật cổng hiện có; chỉ đổi lời nhắc. Nếu Harry muốn mở vùng ngay khi hạ boss thì đó là đổi luật → qua PO.

## Lịch sử
- v1.00 · 2026-12-26 · Tạo bản đề xuất: hiện trạng 8 ảnh, 8 vấn đề, cấu trúc một màn + đường vùng + màn con, ma trận trạng thái, 9 việc Dev FE; 2 ảnh mockup 667×375 / 932×430 · (Designer) Dom · K-251226-101
