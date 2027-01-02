Phiên bản: v1.09 · 2027-01-02

# 1.0.2 · Chọn chế độ và kiểu map khi tạo phòng · User Story + AC Dev-Ready

Thẻ K-260101-55 · (BA) Celine (BA-1) · mục #55a (`PLAN-100-103.md` v1.00), đi trước #55b «Giữ Cổng» và #21 «Giữ Đèn». Bản v1.01 (K-260101-61) theo PD-892..898. Trạng thái: chờ Mia nghiệm thu. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

## 0. Nguồn, phạm vi, luật

**Lời Harry (gốc):** «Có thêm phần chống cửa giống như Tower Defense nữa, là một custom map để chơi. Và trong tạo phòng sẽ luôn có lựa chọn các chế độ, các kiểu map để chơi cùng kèm giải thích và hình ảnh minh họa cho map để chơi như thế nào.»
H3 = «trong tạo phòng sẽ luôn có lựa chọn các chế độ, các kiểu map để chơi cùng»; H4 = «kèm giải thích và hình ảnh minh họa cho map để chơi như thế nào» (H1, H2 về Giữ Cổng: xem `US-102-GIU-CONG.md`).

Nguồn đọc 01/01 (`origin/docs/us-093` @ `23b26103`): `PO-DECISIONS.md` v1.113, `PLAN-100-103.md` v1.00, `FUN-IDEAS-POST10.md` v1.05 mục 3, `EST-POST10.md` mục 2, `Docs/tech/EST-098-103.md` (#55a Dev 3), `US-102-GIU-CONG.md` v1.02 mục 7, `US-101-DOI-4-6.md` v1.01. Mã đối chiếu (chỉ đọc): `origin/rc/0.9.9` (`ui/lobby.tsx`, `net/protocol.ts`, `net/session.ts`, `app/App.ts`).

**Trong phạm vi:** danh sách chế độ ở màn tạo phòng và trong phòng (đội trưởng, khách), hình và câu giải thích, trạng thái chưa chơi được, đổi chủ, tải lại, lệch bản.
**Ngoài phạm vi:** luật bên trong từng chế độ, thiết kế màn (Dom), ca kiểm, hiện chế độ ở danh sách phòng (PD-882: chưa), Đường đua / ⚡ Nhanh / Thử Luyện (chơi một mình, không nằm trong phòng), chế độ sau 1.0.2.

**Luật cứng:** icon trước, chữ ngắn; nút ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; tôn trọng `--sa-*` và giảm chuyển động; không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không đếm ngược thúc bé (3-2-1 vào ván đã có, giữ nguyên).

## 1. Kiểm kê chế độ và kiểu map

### 1.1 Chế độ phòng chơi chung vào được

| Thẻ | Trong `rc/0.9.9` | Kiểu map | Cờ | Số bé (min–max một ván) | Điều kiện hiện |
|---|---|---|---|---|---|
| 📜 Cốt truyện | Có: nút 📜 trong phòng | Màn chính tuyến thấp nhất của đội (không chọn) | — | 2–3; tới trần phòng sau 1.0.1 (PD-884) | luôn |
| 🌀 Tự do (mặc định) | Có: nút 🌀 trong phòng | 5 vùng: Rừng, Mỏ Pha Lê, Đầm Lầy Sương, Thành Cổ, Lâu Đài (chỉ vùng đã mở); 🏡 Làng khi cờ tổ 6 bật | — | 2–3; tới trần phòng sau 1.0.1 | luôn |
| 🔦 Hai Đèn (nhiệm vụ đội) | Có: nút 🔦, mặc định TẮT (`?coop`) | Rừng | `coop` | 2–3 (một mình chơi được từ bảng nhiệm vụ, không qua phòng) | PD-614 |
| 🏰 Giữ Cổng | **Chưa có** · 1.0.2 (#55b) | Map riêng | cờ Giữ Cổng (Ben đặt tên) | 1–3 (PD-873, 884) | khi ra mắt |
| 💡 Giữ Đèn | **Chưa có mã** · US: `US-102-GIU-DEN.md` · 1.0.2 (#21, sau #55b; PD-733) | Map riêng | cờ riêng (Ben) | 1–3, một bé chơi được (PD-892); bản 6 bé đi sau (PD-755) | khi ra mắt |

Mặc định hôm nay: 2 thẻ (📜, 🌀); 3 khi bật `coop`; đủ 1.0.2 là 5. Làng 🏡 là một chỗ trong danh sách vùng, không phải chế độ. Mức trùm ⭐ là tuỳ chọn trong chế độ, không phải thẻ.

«Giữ Đèn» là tên **chế độ**. Danh hiệu nhận từ Hai Đèn đổi tên thành «Người Thắp Đèn», mã `title:giu_den` giữ nguyên (PD-898, thay phần tên ở PD-615).

### 1.2 Đã có trong mã và phải làm mới

| Phần | Đã có | Phải làm mới |
|---|---|---|
| Màn tạo phòng (`CreateRoom`) | chỉ 🔓 / 🔒 + mật khẩu 4 số | danh sách thẻ, 3 hình, câu đọc |
| Nút chế độ trong phòng | 📜 🔦 🌀, chỉ icon, không ảnh, không giải thích | thẻ có ảnh; một nguồn dữ liệu |
| Khách theo đội trưởng | nút `lobby-follow` (📜 / 🌀 + ảnh vùng) theo `pick.m` | thẻ ảnh; ⏳ khi chưa nhận |
| Gửi lựa chọn | `pick` (`r`, `m` = `s` / `f`, `d`) | trường chế độ mới, tuỳ chọn; không thêm giá trị vào `m` |
| **Đổi chủ** | chế độ là biến cục bộ của sảnh (mặc định `f`): chủ mới bị **về 🌀** (đọc mã, chưa chạy) | giữ lựa chọn khi đổi chủ, khi tải lại (AC-102A-5-1, 5-4). Ở sảnh, máy chủ chỉ đổi chủ khi bé chủ bấm rời hoặc hết 150 giây giữ chỗ (15 giây của PD-703 là khi đang trong ván) |
| Ảnh vùng, câu tả vùng | `ui/regions/*.webp`, `regions.json` `blurb` | đọc câu vùng mới (PD-916, trường riêng); `blurb` giữ cho chỗ khác |

## 2. Kịch bản

| # | Bé làm | Bé thấy / nghe |
|---|---|---|
| 1 | «Chơi cùng» → tạo phòng | Thẻ chế độ có ảnh, 🌀 chọn sẵn |
| 2 | Chạm thẻ khác | 3 hình cách chơi, một câu đọc |
| 3 | 🔓 / 🔒 → ✓ | Vào phòng, thẻ đã chọn nằm trong phòng |
| 4 | Bạn vào | Bạn thấy cùng thẻ có 👑, chạm để nghe |
| 5 | Đội trưởng đổi ý | Đổi thẻ ngay trong phòng, mã phòng giữ nguyên |
| 6 | Đội trưởng bấm 🚀 | 3-2-1, vào đúng chế độ; hoặc 🚀 mờ 🔒 / 👤+ kèm lý do bằng icon |

## 3. User Story và AC

### US-102A-1 · Chọn cách chơi lúc tạo phòng

**Là** bé tạo phòng, **con muốn** thấy các cách chơi bằng hình ngay ở màn tạo phòng, **để** chọn đúng trò muốn chơi cùng bạn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-1-1 | H3 · PD-632 | Cờ chọn chế độ bật | Bé chạm tạo phòng ở «Chơi cùng» | Màn tạo phòng luôn hiện danh sách thẻ, một thẻ cho mỗi chế độ đã mở (mục 1.1); không phải vào phòng rồi mới chọn | e2e |
| AC-102A-1-2 | H3 · PD-632 | Danh sách đang hiện | Bé chạm một thẻ | Đúng một thẻ được chọn (viền sáng + dấu ✓, phân biệt được khi không nhìn màu); thẻ trước bỏ chọn | e2e + ảnh |
| AC-102A-1-3 | H3 · PD-632 | Vừa mở màn tạo phòng | Bé không chọn gì, đi thẳng tới nút ✓ | Thẻ 🌀 Tự do đã chọn sẵn; vào phòng tối đa 2 chạm tính từ màn này; phòng tạo ra chạy y như hôm nay (🌀, vùng đang chọn) | e2e |
| AC-102A-1-4 | H3 · PD-632 | Đã chọn một thẻ khác 🌀 | Bé chọn 🔓 hoặc 🔒 + mật khẩu 4 số rồi ✓ | Phòng tạo ra mở sẵn đúng chế độ đã chọn; luật 🔓 / 🔒 và mật khẩu giữ nguyên | e2e |
| AC-102A-1-5 | H3 · PD-632 | Màn tạo phòng | Bé chạm ✕ hoặc Esc | Về danh sách phòng, không phòng nào được tạo | e2e |
| AC-102A-1-6 | H3 · PD-632 | Bàn phím hoặc tay cầm | Đi giữa các thẻ, nút lật trang, 🔓 / 🔒, ✓, ✕ | Mọi mục tới được và bấm được; có khung focus thấy rõ | e2e |
| AC-102A-1-7 | H3 · PD-632 | Cờ chọn chế độ tắt | Tạo phòng và chơi | Màn tạo phòng và thanh chế độ trong phòng y như bản trước; golden và bitparity 0 khác biệt | e2e + golden |

### US-102A-2 · Hiểu cách chơi bằng hình và tiếng

**Là** bé chưa biết đọc, **con muốn** nhìn hình và nghe một câu ngắn, **để** biết trò đó chơi thế nào trước khi vào.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-2-1 | H4 · PD-632 | Danh sách đang hiện | Nhìn một thẻ bất kỳ | Thẻ có ảnh minh hoạ, icon đứng trước chữ ngắn (tối đa 3 từ), và icon số bé chơi được; hai thẻ không trùng ảnh hay icon | soát ảnh (Dom) + vitest dữ liệu |
| AC-102A-2-2 | H4 | Danh sách đang hiện | Chạm một thẻ | Hiện 3 hình nhỏ cách chơi theo thứ tự 1 → 3 (không chữ trong hình) và đọc câu giải thích của chế độ (mục 5, không quá 20 từ) | e2e |
| AC-102A-2-3 | H4 | Thẻ đang chọn | Chạm 🔊 (hoặc chạm lại thẻ) | Đọc lại đúng câu đó; chạm thẻ khác thì câu cũ dừng, không chồng tiếng | e2e |
| AC-102A-2-4 | H4 · Harry 02/01 · PD-1010 | Máy không đọc được (không hỗ trợ, không có giọng Việt, mất mạng mà bộ giọng chưa đủ) | Nhìn và chạm thẻ; chạm 🔇 | Chỗ của 🔊 hiện 🔇 cùng cỡ, cùng chỗ; chạm thì mở màn phóng to (3 hình + câu thành chữ cho người lớn đọc giúp); không hộp lỗi, ảnh và icon vẫn đủ để chọn. Bố mẹ tắt "Đọc to" (máy vẫn có giọng): không tự đọc, nút 🔊 vẫn hiện và chạm thì đọc | vitest + e2e |
| AC-102A-2-5 | H4 · PD-632 | Ảnh thẻ hoặc hình cách chơi chưa tải được | Mở màn | Ô đó hiện icon chế độ cỡ to; thẻ vẫn chọn được, không ô trắng, không kẹt | e2e chặn ảnh |
| AC-102A-2-6 | **Phần «vùng chưa mở thì ẩn» thay bởi US-103-PHAN-KHOA C2 (PD-1146)** · H3 · H4 · PD-894 · PD-916 · PD-1010 | Chế độ 🌀 Tự do đang chọn trong phòng | Đội trưởng chạm một ảnh vùng | Ảnh vùng được chọn (✓), đọc tên vùng + câu vùng (mục 5 M9; trường câu vùng riêng, không dùng `blurb`), **không in câu ra màn phòng**. Hình «điểm riêng của map» (không chữ) và câu thành chữ xem ở màn phóng to (bé tự mở). Làng không có hình thêm, giữ câu cũ; chỉ hiện vùng bé đã mở. Cả 5 vùng chiến đấu đều có câu và hình | vitest + e2e |
| AC-102A-2-7 | H3 · H4 · PD-894 · PD-916 · PD-1010 | Bé mới mở một vùng, 🌀 đang chọn trong phòng | Đội trưởng nhìn phòng rồi chạm ảnh vùng | Hàng vùng vẫn hiện với đúng một ảnh đã ✓ (không ẩn như `rc/0.9.9`); chạm thì đọc tên + câu vùng (M9), hình «điểm riêng» và câu chữ xem ở màn phóng to | e2e bản lưu một vùng |
| AC-102A-2-8 | Harry 02/01 · PD-1010 | Ba màn: tạo phòng, đội trưởng, khách (667×375 và 932×430) | Chạm lần lượt mọi thẻ, mọi ảnh vùng, 🔊 / 🔇 | Không màn nào in câu dài (giải thích, lưu ý, chú ý): chỉ icon + chữ ngắn ≤ 3 từ, nội dung nghe qua loa. Thẻ, hàng vùng, 🔊, ✓, ✕ không đổi chỗ, không đổi cỡ (đo hộp trước và sau) | e2e đo hộp + ảnh |

### US-102A-3 · Khách thấy đội trưởng chọn gì

**Là** bé vào phòng bạn, **con muốn** thấy ngay bạn đang chọn trò nào, **để** biết mình sắp chơi gì.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-3-1 | H3 · H4 · PD-896 | Đội trưởng đã chọn chế độ | Khách vào phòng (bằng danh sách hoặc mã) | Trong 2 giây trên máy chủ chuyển tiếp cục bộ, khách thấy thẻ đội trưởng chọn (ảnh, icon, chữ, 👑); 🌀 thì kèm ảnh vùng, 📜 thì kèm số màn như hiện nay | e2e hai máy |
| AC-102A-3-2 | H3 | Khách vừa vào, chưa nhận được lựa chọn | Nhìn phòng | Chỗ thẻ hiện ⏳; không hiện chế độ đoán | e2e trễ tin |
| AC-102A-3-3 | H4 · PD-894 · PD-916 · PD-1010 | Khách đang thấy thẻ | Chạm thẻ | Mở màn phóng to: 3 hình cách chơi của chế độ đó, đọc câu giải thích; 🌀 thì thêm hình «điểm riêng» của vùng đang chọn và đọc câu vùng (M9) sau câu chế độ, không chồng tiếng (Làng: không thêm hình, giữ câu cũ). Câu thành chữ chỉ ở màn phóng to này. Không đổi lựa chọn của phòng | e2e hai máy |
| AC-102A-3-4 | H3 | Khách đang thấy thẻ | Muốn đổi chế độ hoặc vùng | Không có nút đổi; chạm vùng / thẻ không gửi tin đổi lựa chọn; đọc «Chờ đội trưởng chọn nhé.» | e2e hai máy |
| AC-102A-3-5 | H3 · PD-1062 | Đội trưởng chọn 🏰 hoặc 💡 trong phòng | Đội trưởng và khách nhìn phòng | Hai trò giữ không chọn vùng: đội trưởng không có nút vùng (ẩn, không khoá, không 🔒); khách không thấy ảnh vùng cạnh thẻ. Đổi về 🌀 thì hàng vùng hiện lại, đúng vùng đã chọn trước. Bé chờ ⏳ khi ván đang chạy vẫn thấy ảnh bản đồ của ván đó (AC-102A-4-3) | e2e hai máy + ảnh 667, 932 |

### US-102A-4 · Đổi chế độ trong phòng và bắt đầu

**Là** đội trưởng, **con muốn** đổi trò khi bạn đã vào, và biết vì sao chưa bắt đầu được, **để** cả đội không phải tạo phòng lại.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-4-1 | H3 · PD-632 · PD-896 | Phòng ở sảnh, đã có khách | Đội trưởng đổi chế độ | Đổi được mà không tạo lại phòng, mã phòng giữ nguyên; mọi khách thấy thẻ mới trong 2 giây; bé đã ✅ sẵn sàng thì bỏ sẵn sàng như khi đổi bản đồ hiện nay | e2e hai máy |
| AC-102A-4-2 | H3 · PD-632 | Đang đếm 3-2-1, hoặc đội đang ở trong ván | Đội trưởng thử đổi | Không đổi được; thẻ khoá | e2e |
| AC-102A-4-3 | H3 · PD-613 | Phòng đang có ván, bạn mới vào chờ | Nhìn phòng | Thấy ⏳ + thẻ chế độ và bản đồ của ván đang chơi | e2e hai máy |
| AC-102A-4-4 | H3 · PD-873 | Đội trưởng một mình trong phòng | Nhìn nút 🚀 | Chế độ có số bé tối thiểu 1 (🏰): 🚀 sáng, bấm vào được ván. Chế độ tối thiểu 2 (📜, 🌀): 🚀 mờ 👤+ như hiện nay | e2e |
| AC-102A-4-5 | H3 · PD-884 · PD-895 | Phòng đông hơn số bé tối đa của chế độ (vd. 4–6 bé, thẻ 🏰) | Đội trưởng chọn thẻ đó | Thẻ vẫn chọn được, hiện icon số bé tối đa; bấm 🚀 thì không ván nào quá số đó. Chia theo luật tổ sẵn có (PD-538, PD-541: xoay vòng), vẫn áp dù trần phòng trên 3, không thêm màn (khớp AC-102-2-8). Bé ở lại chờ thấy ⏳ và nghe M10 một lần lúc ở lại; chạm ⏳ thì nghe lại M10 | e2e 4 và 6 bé + vitest đọc M10 |
| AC-102A-4-6 | H3 · PD-869 | Có ghế dùng máy không chơi được chế độ đang chọn (bản cũ hoặc cờ tắt) | Đội trưởng xem nút 🚀 | 🚀 mờ 🔒, không đếm; chạm thì rung (tắt khi giảm chuyển động) và đọc «Có bạn chưa vào được. Chọn cách chơi khác nhé.»; dòng bé đó hiện 🔒🔄; đổi sang chế độ bé đó chơi được thì 🚀 sáng lại (khớp AC-102-1-6) | e2e hai bản |
| AC-102A-4-7 | **Thay bởi US-103-PHAN-KHOA (PD-1146): hiện thẻ khoá, không ẩn** · H3 · PD-631 | Một chế độ chưa ra mắt hoặc cờ tắt trên máy đội trưởng | Mở tạo phòng, vào phòng | Không có thẻ đó, không có thẻ mờ «sắp có» (khớp AC-102-1-7) | e2e |
| AC-102A-4-8 | H3 · PD-614 · PD-897 | Cờ nhiệm vụ đội bật nhưng chưa đủ điều kiện của PD-614 (có ghế thiếu cờ `coop`, hoặc chưa mở Rừng) | Nhìn danh sách | Thẻ 🔦 Hai Đèn không hiện (màn tạo phòng: chỉ xét máy đội trưởng); đang chọn 🔦 mà bạn thiếu cờ vào phòng thì phòng về 📜 / 🌀 đã chọn trước đó (chưa chọn gì thì 🌀) và thẻ đó sáng lên | e2e hai bản |
| AC-102A-4-9 | H3 · PD-632 | Đội trưởng chọn chế độ có trùm (📜 ở màn trùm) | Nhìn phòng | Ba mức trùm ⭐ hiện và chạy như hiện nay; chế độ không có trùm chọn mức thì không hiện | e2e |
| AC-102A-4-10 | PD-1217 · K-462 · **bản 1.0.4** | Cả đội đang ở làng chung sau ván | Đội trưởng bấm «Cùng bạn» | Cả đội về sảnh của phòng hiện có (không tạo phòng mới, không ai phải nhập mã lại), đội trưởng đổi trò và bấm 🚀 như thường; khách đang mở bảng hay trạm thì bảng đóng, không mất đồ, vàng; chọn nơi 🏡 thì cả đội quay lại làng chung | e2e 2 và 3 máy |

### US-102A-5 · Đổi chủ phòng, tải lại, máy bản cũ

**Là** bé đang ở trong phòng, **con muốn** lựa chọn không tự nhảy khi bạn rời hay mất mạng, **để** vào đúng trò đã hẹn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-5-1 | H3 · PD-613 | Phòng ở sảnh, đội trưởng đã chọn thẻ, vùng và mức trùm | Đội trưởng bấm rời, hoặc rớt quá thời gian giữ chỗ (150 giây), một bé lên làm chủ | Chủ mới thấy đúng thẻ, vùng, mức đó đang chọn (không quay về 🌀) và đổi được; khách thấy không đổi | e2e đổi chủ |
| AC-102A-5-2 | H3 · PD-613 · PD-946 | Như trên nhưng máy chủ mới không chơi được chế độ đó | Đổi chủ xong | Thẻ lạ hiện icon 🔄, 🚀 mờ 🔒 cho tới khi chủ mới chọn thẻ khác; không treo, 0 lỗi console. **[TẠM]** Vế 🔄 / 🚀 mờ chỉ đòi ở app có bảng thẻ (từ 1.0.2) gặp mã trò nó không biết; app không có bảng thẻ (0.9.6) được miễn, chỉ đòi: không treo, 0 lỗi console, tạo và chơi được 🌀 và 📜. Không sửa app cũ, không chặn bản cũ | e2e hai bản |
| AC-102A-5-3 | H3 · PD-613 | Khách tải lại trang khi phòng ở sảnh | Bấm «↩ Về đội» trong 150 giây | Vào lại phòng và thấy thẻ đội trưởng đang chọn | e2e |
| AC-102A-5-4 | H3 · PD-613 | Đội trưởng tải lại trang khi phòng ở sảnh | Bấm «↩ Về đội» trong 150 giây | Vẫn làm chủ; thẻ, vùng, mức trùm như trước khi tải lại, không quay về 🌀 | e2e |
| AC-102A-5-5 | H3 · PD-881 · PD-893 | Một bé tải lại trang khi đang ở màn tạo phòng, hoặc rời phòng rồi tạo phòng mới | Mở lại màn tạo phòng | Thẻ chọn sẵn là 🌀; không nhớ lựa chọn lần trước | e2e |
| AC-102A-5-6 | H3 · PD-632 | Khách dùng bản cũ (chưa có danh sách chế độ), đội trưởng chọn chế độ mới | Khách ở trong phòng | Máy cũ không lỗi, không mất tin chọn bản đồ (chế độ mới không thêm giá trị vào `pick.m`, đi ở trường riêng); 🚀 của đội trưởng theo AC-102A-4-6 | e2e hai bản |
| AC-102A-5-7 | H3 · PD-632 | Đội trưởng dùng bản cũ | Khách bản mới vào | Khách thấy 📜 hoặc 🌀 đúng như đội trưởng cũ chọn, vào ván được như trước | e2e hai bản |
| AC-102A-5-8 | H3 · PD-632 | Máy có danh sách chế độ nhận mã chế độ nó chưa biết | Nhìn phòng | Thẻ «🔄» không chữ, đọc «Cách chơi mới, con cần cập nhật game.»; không bỏ cả tin chọn, không lỗi | vitest net |
| AC-102A-5-9 | H3 · PD-941 · PD-943 | Đội (hoặc một bé) vừa chơi xong một ván 🏰 Giữ Cổng hoặc 💡 Giữ Đèn | Về lại phòng sau màn thắng, hoặc mở lại phòng sau ván, khi phòng còn mở và bé còn ở trong phòng (bé rời hẳn thì không áp: AC-102A-5-5). Màn thua bấm 🏠 thì về Làng (AC-102-5-2, AC-102D-5-2), không tự về phòng; chơi lại ngay thì bấm 🔁 **[TẠM]** | Phòng vẫn đang chọn đúng thẻ vừa chơi, đội trưởng chỉ bấm 🚀 để chơi lại (một mình: 🚀 sáng ngay); khách bỏ ✅ sẵn sàng như sau mọi ván; đổi chủ sau ván thì chủ mới vẫn thấy thẻ đó (AC-102A-5-1). 📜, 🌀, 🔦 giữ như hôm nay. Tạo phòng mới hoặc mở lại màn tạo phòng vẫn là 🌀, không lưu gì thêm vào máy (AC-102A-5-5) | e2e: thắng rồi về phòng; thua rồi 🏠 (về Làng), mở lại phòng khi còn trong phòng; thua rồi 🔁; đổi chủ sau ván; 1 và 2 máy |

### US-102A-6 · Hai cỡ màn hình và thêm chế độ sau này

**Là** chủ dự án, **con muốn** thêm chế độ mà không làm lại màn, **để** mỗi trò mới chỉ tốn hình, câu đọc và một dòng dữ liệu.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102A-6-1 | H3 · PD-632 | 667×375 (chừa dưới 21 px) và 932×430, 1 tới 5 thẻ | Mở tạo phòng, phòng đội trưởng, phòng khách | Không cuộn dọc, không cuộn ngang bằng vuốt trang web; mọi nút và thẻ ≥ 44 × 44 px, nằm trong vùng `--sa-*`, không chồng nhau; ✓ và ✕ luôn thấy | e2e đo hộp + ảnh |
| AC-102A-6-2 | H3 · PD-632 · PD-912 | Một trang chứa tối đa 5 thẻ; có 5 thẻ, rồi 6 thẻ | Mở màn; khi có 6 thẻ thì bé chạm ◀ ▶ | 5 thẻ nằm một hàng một trang, không ◀ ▶, không chấm trang; từ thẻ thứ 6: lật trang ngang, có chấm trang; thẻ đang chọn giữ nguyên; mở lại thì đứng ở trang có thẻ đang chọn | e2e 5 thẻ và 6 thẻ giả |
| AC-102A-6-3 | H4 · PD-419 | Bật giảm chuyển động | Chạm thẻ, lật trang, đổi chế độ, chạm nút mờ | Không trượt, không phóng, không rung, không chớp; 3 hình đứng yên hiện cùng lúc | e2e |
| AC-102A-6-4 | H3 · H4 · PD-632 | Thêm một mục chế độ giả vào dữ liệu (đủ trường mục 6) | Mở ba màn | Thẻ mới hiện, chọn được, đọc được, khách thấy được mà không sửa mã màn | vitest + e2e |
| AC-102A-6-5 | H3 · H4 | Một mục thiếu ảnh, câu đọc, 3 hình, icon hoặc số bé | Chạy kiểm dữ liệu | Kiểm đỏ, chỉ đúng mục và trường thiếu | vitest schema |

## 4. Bảng dữ liệu × giao diện theo số chế độ

Một trang tối đa 5 thẻ (PD-912; chưa thử máy thật). Khách luôn chỉ thấy **một** thẻ (của đội trưởng), không phụ thuộc số chế độ.

| Số thẻ | Khi nào gặp | Màn tạo phòng | Trong phòng (đội trưởng) | Đang tải / thiếu | Giá trị biên | AC |
|---|---|---|---|---|---|---|
| 1 | Chỉ khi dữ liệu còn một mục (kiểm giả; bản thật luôn có 📜 + 🌀) | 1 thẻ to, chọn sẵn, không lật trang | thẻ đó | icon to | 🌀 không có thì chọn thẻ đầu | 6-1, 6-4 |
| 2 | Hôm nay: 📜 🌀 | 2 thẻ một hàng, không chấm trang | 2 thẻ nhỏ + vùng khi 🌀 | như trên | — | 1-1..1-4 |
| 3 | `coop` bật, hoặc thêm 🏰 | 3 thẻ một hàng | như trên | như trên | 🔦 ẩn khi thiếu điều kiện: còn 2 | 4-7, 4-8 |
| 4 | `coop` + 🏰, hoặc 🏰 + 💡 | 4 thẻ một hàng | một hàng, không cuộn dọc | như trên | thẻ 🚀 mờ 🔒 / 👤+ | 4-4..4-6, 6-1 |
| 5 (đủ 1.0.2) | 📜 🌀 🔦 🏰 💡 | một trang đầy, 5 thẻ một hàng, không ◀ ▶ | như màn tạo phòng | như trên | không có trang 2 | 6-1, 6-2 |
| 6 | Kiểm giả cho chế độ sau | 2 trang, ◀ ▶ + chấm | lật trang như trên | như trên | mã lạ từ máy mới hơn: thẻ 🔄 | 5-8, 6-2, 6-4 |

| Số bé trong phòng | 📜 / 🌀 | 🔦 | 🏰 | 💡 |
|---|---|---|---|---|
| 1 | 🚀 mờ 👤+ | 🚀 mờ 👤+ | 🚀 sáng | 🚀 sáng (PD-892) |
| 2–3 | sáng | sáng | sáng | sáng |
| 4–6 (sau 1.0.1) | sáng, cả tổ vào | theo luật tổ, tối đa 3 | tối đa 3 (AC-102A-4-5) | tối đa 3 (bản 6 bé đi sau, PD-755; AC-102A-4-5) |

## 5. Lời đọc và chữ ngắn [TẠM] (cần thu giọng; câu nào cũng không quá 20 từ)

| Mã | Lúc | Đọc | Chữ trên thẻ |
|---|---|---|---|
| M1 | chạm 📜 | «Cùng đi tiếp chuyện của Làng Đom Đóm.» | «Cốt truyện» |
| M2 | chạm 🌀 | «Chọn một vùng rồi cùng khám phá mê cung.» | «Tự do» |
| M3 | chạm 🔦 | «Một bạn giữ công tắc, bạn kia thắp ba ngọn đèn.» | «Hai Đèn» |
| M4 | chạm 🏰 | dùng V1 của `US-102` | «Giữ Cổng» |
| M5 | chạm 💡 | «Cùng giữ đèn sáng, đừng để quái dập đèn.» (trùng D1 của `US-102-GIU-DEN.md`) | «Giữ Đèn» |
| M6 | khách chạm chỗ không đổi được | «Chờ đội trưởng chọn nhé.» | ⏳ |
| M7 | chạm 🚀 mờ 🔒 | dùng V9 của `US-102` | 🔒 |
| M8 | thẻ lạ | «Cách chơi mới, con cần cập nhật game.» | 🔄 |
| M9 | chạm ảnh vùng | tên vùng + câu vùng: 5 câu dưới bảng này; Làng giữ câu cũ | chỉ ở màn phóng to |
| M10 | bé ở lại chờ lượt (một lần), và khi chạm ⏳ của chỗ chờ | «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.» (PD-895) | ⏳ |

**Câu vùng (M9, PD-916, TẠM):**

| Vùng | Câu đọc (chữ chỉ ở màn phóng to, PD-1010) | Tranh «điểm riêng» (không chữ) |
|---|---|---|
| Rừng Đom Đóm | «Tìm chìa khoá hình lá mở cửa, nhớ tránh bẫy gai.» | bé lấy chìa lá, vòng qua bẫy gai, tới cửa lá |
| Mỏ Pha Lê | «Giẫm công tắc mở cửa pha lê, cho xe mỏ phá đá.» | bé giẫm công tắc, cửa pha lê mở; xe mỏ phá đống đá, lộ rương |
| Đầm Lầy Sương | «Bật đèn xua sương, nhặt mảnh cầu sáng để nối cầu gãy.» | bé bật cọc đèn, sương tan; bé ôm mảnh cầu sáng tới chỗ cầu gãy |
| Thành Cổ Bánh Răng | «Chờ tường mở rồi đi qua, gạt cần xoay phòng tìm rương.» | tường mở lối cho bé qua; bé gạt cần, đĩa phòng xoay, rương phía sau |
| Lâu Đài Nhật Nguyệt | «Đổi đĩa sang trăng mở cửa, xoay gương chiếu sáng tìm rương.» | bé chạm đĩa hiện trăng, cửa trăng mở; bé xoay gương, tia sáng vào ô nhận, lộ rương |

## 6. Dữ liệu một mục chế độ và hình cần vẽ

**Trường (thêm chế độ = thêm một mục):** mã chế độ · icon · ảnh minh hoạ · chữ ngắn · câu đọc · 3 hình cách chơi · cờ app · cờ máy để biết ghế nào chơi được (mỗi chế độ mới một mã riêng) · số bé tối thiểu / tối đa · có chọn vùng không · có mức trùm không · thứ tự.

**Trường của mỗi vùng (kiểu map) chiến đấu:** hình «điểm riêng của map» (PD-894) · **câu vùng** (trường mới, Ben đặt tên; PD-916), tách khỏi `blurb`; `blurb` giữ cho chỗ khác. Làng không cần hình, giữ câu cũ.

| Cần Dom vẽ | Số lượng | Ghi chú |
|---|---|---|
| Ảnh thẻ 📜, 🌀, 🔦, 💡 | 4 | ảnh 🏰 đã nằm ở `US-102` mục 6 |
| Hình cách chơi 3 bước cho 📜, 🌀, 🔦, 💡 | 12 | không chữ; 3 hình 🏰 đã nằm ở `US-102`; 3 hình 💡 theo AC-102D-1-3 của `US-102-GIU-DEN.md` |
| Hình «điểm riêng của map», mỗi vùng chiến đấu một hình | 5 | không chữ; vẽ đúng việc trong câu vùng (bảng mục 5, PD-916) |
| Khung thẻ: thường, đang chọn, khoá | 1 bộ | phân biệt không cần màu |
| Icon: 👑 trên thẻ khách, số bé, ◀ ▶ + chấm trang, ⏳, 🔄, 🔊 | 1 bộ | icon 💡 phải khác 🔦 |
| Mẫu 3 màn ở 667×375 và 932×430 | tạo phòng, đội trưởng, khách | một bước hay hai bước (thẻ rồi 🔓/🔒): Dom chọn, giữ AC-102A-1-3 |

Ảnh vùng dùng sẵn `ui/regions/`. **Cần thu giọng:** M1, M2, M3, M5, M6, M8, M10, 5 câu vùng mới (PD-916) + câu Làng cũ (M4, M7 đã nằm trong danh sách của `US-102`).

## 7. Khớp với mục 7 của `US-102-GIU-CONG.md` v1.02

| Điểm của US-102 | Ở tài liệu này | Lệch |
|---|---|---|
| 1. Danh sách dạng dữ liệu | mục 6, AC-102A-6-4 | không |
| 2. Trường mỗi mục | mục 6 | **thêm** cờ máy riêng từng chế độ, có chọn vùng, mức trùm, thứ tự |
| 3. 🏰 min 1, max 3 | mục 1.1, AC-102A-4-4, 4-5 | không |
| 4. Không thêm giá trị vào `pick.m` | AC-102A-5-6..5-8 | không |
| 5. Nút mờ 🔒 | AC-102A-4-6 | không |
| Câu V1, V9 | M4, M7 | không |

Lệch với `EST-POST10.md` (Ben), ghi để Ben sửa khi làm:
- Mục 2.3.3 nói đội trưởng không bật được thẻ khi có ghế thiếu cờ (thẻ mờ ⏳). AC này theo `US-102` AC-102-1-6 và PD-869: **chọn được thẻ, 🚀 mờ 🔒**.
- Mục 2.3.3 dùng một cờ chung `modes`. Một cờ chung không phân biệt được máy có danh sách nhưng chưa có chế độ mới hơn (vd. có 🏰, chưa có 💡): cần cờ riêng từng chế độ (hỏi Ben; `hello.f` tối đa 8 mã, đã có `x` tối đa 16).
- `EST-POST10.md` và PD-632 ghi bản 1.0.1; PD-871 đã dời sang 1.0.2: theo PD-871.

## 8. Ma trận AC ↔ lời Harry / PD

| Gốc | Nội dung | Số AC | AC (bỏ «AC-102A-») |
|---|---|---|---|
| H3 | «trong tạo phòng sẽ luôn có lựa chọn các chế độ, các kiểu map để chơi cùng» | 34 | 1-1, 1-2, 1-3, 1-4, 1-5, 1-6, 1-7, 2-6, 2-7, 3-1, 3-2, 3-4, 4-1, 4-2, 4-3, 4-4, 4-5, 4-6, 4-7, 4-8, 4-9, 5-1, 5-2, 5-3, 5-4, 5-5, 5-6, 5-7, 5-8, 5-9, 6-1, 6-2, 6-4, 6-5 |
| H4 | «kèm giải thích và hình ảnh minh họa cho map để chơi như thế nào» | 12 | 2-1, 2-2, 2-3, 2-4, 2-5, 2-6, 2-7, 3-1, 3-3, 6-3, 6-4, 6-5 |
| PD-419 | Nhấp nháy ≤ 3 lần/s, giảm chuyển động | 1 | 6-3 |
| PD-613 | Giữ chỗ 150 s, về đội | 5 | 4-3, 5-1, 5-2, 5-3, 5-4 |
| PD-614 | Điều kiện hiện nhiệm vụ đội | 1 | 4-8 |
| PD-631 | Giữ Cổng và Giữ Đèn là hai map; chế độ chưa mở không hiện | 1 | 4-7 |
| PD-632 | Màn tạo phòng LUÔN có danh sách: ảnh + icon + chữ ngắn, ≥ 44 px, không cuộn dọc | 18 | 1-1, 1-2, 1-3, 1-4, 1-5, 1-6, 1-7, 2-1, 2-5, 4-1, 4-2, 4-9, 5-6, 5-7, 5-8, 6-1, 6-2, 6-4 |
| PD-869 | Nút «Bắt đầu» mờ 🔒 khi chưa bắt đầu được | 1 | 4-6 |
| PD-873 | Giữ Cổng một bé bấm 🚀 được | 1 | 4-4 |
| PD-881 | Một mình tải lại thì về Làng, không lưu dở | 1 | 5-5 |
| PD-884 | Trần 4–6 không gồm Giữ Cổng, Giữ Đèn | 1 | 4-5 |
| PD-893 | Không nhớ trò lần trước | 1 | 5-5 |
| PD-894 | Hình «điểm riêng» mỗi vùng; bé một vùng vẫn thấy | 3 | 2-6, 2-7, 3-3 |
| PD-895 | Chờ lượt được nghe lời đọc | 1 | 4-5 |
| PD-896 | 2 giây trên máy chủ cục bộ | 2 | 3-1, 4-1 |
| PD-897 | Giữ PD-614: ẩn thẻ Hai Đèn | 1 | 4-8 |
| PD-912 | Tối đa 5 thẻ một trang | 1 | 6-2 |
| PD-916 | Câu vùng chỉ việc, mỗi vùng một câu | 3 | 2-6, 2-7, 3-3 |
| PD-941 | Chơi xong 🏰 / 💡 thì phòng giữ thẻ vừa chơi | 1 | 5-9 |

PD-892 (Giữ Đèn 1–3 bé) nằm ở mục 1.1, 4; PD-898 (tên danh hiệu) ở mục 1.1.

42 AC / 6 US. AC-102A-2-8 theo lời Harry 02/01 (PD-1010).

## 9. Câu hỏi đã chốt TẠM (Mia, `PO-DECISIONS.md` v1.114)

| Mã | Câu hỏi (lời thường) | Quyết định | AC / mục |
|---|---|---|---|
| Q-1 | Giữ Đèn: một bé chơi một mình được không, tối đa mấy bé? | PD-892: 1–3, một bé chơi được | mục 1.1, 4 |
| Q-2 | Lần tạo phòng sau có nhớ trò lần trước không? | PD-893: không, chọn sẵn 🌀 | 5-5 |
| Q-3 | Mỗi vùng có cần hình riêng không? | PD-894: mỗi vùng chiến đấu 1 hình «điểm riêng của map» | 2-6, 2-7, 3-3, mục 6 |
| Q-4 | Phòng 4–6 bé chọn trò tối đa 3 bé thì sao? | PD-895: vẫn chọn được, xoay vòng, thêm câu đọc M10 | 4-5, mục 5 |
| Q-5 | Khách phải thấy lựa chọn trong bao lâu? | PD-896: 2 giây trên máy chủ cục bộ | 3-1, 4-1 |
| Q-6 | Đang chọn Hai Đèn mà bạn bản cũ vào? | PD-897: ẩn thẻ, phòng về thẻ trước đó | 4-8 |
| Q-7 | «Giữ Đèn» trùng tên danh hiệu của Hai Đèn? | PD-898: danh hiệu đổi thành «Người Thắp Đèn» | mục 1.1 |

**Chờ Ben:** tên cờ, cách ghi cờ từng chế độ, trường chế độ trong `pick`, cách giữ lựa chọn khi đổi chủ và tải lại.

## 10. Điều chưa kiểm
Đọc mã theo đoạn và grep, chưa chạy game, chưa mở hai máy. Lỗi «chủ mới bị về 🌀» suy từ mã. Chưa đo thẻ có vừa 667×375. Chưa hỏi Ben, Dom. Lời đọc là nháp.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.09 | 2027-01-03 | +AC-102A-4-10 (PD-1217, bản 1.0.4) | (PO) Mia |
| v1.08 | 2027-01-02 | K-260101-335: AC-102A-2-6, 4-7 bị thay một phần / toàn phần bởi US-103-PHAN-KHOA (PD-1146) | (PO) Mia |
| v1.07 | 2027-01-02 | K-260101-254: PD-1062: +AC-102A-3-5 (hai trò giữ không chọn vùng, khách không thấy ảnh vùng) | (PO) Mia |
| v1.06 | 2027-01-02 | K-260101-186: PD-1010 theo Harry 02/01 (lưu ý qua loa, không lệch bố cục): AC-102A-2-4, 2-6, 2-7, 3-3, thêm 2-8; mục 5 (M9). 42 AC | (PO) Mia |
| v1.05 | 2027-01-01 | K-260101-95: PD-943 (AC-102A-5-9: 🏠 sau thua về Làng), PD-946 (AC-102A-5-2: app không có bảng thẻ được miễn vế 🔄). Số AC không đổi (41) | (BA) Celine |
| v1.04 | 2027-01-01 | K-260101-85: PD-941, thêm AC-102A-5-9 (phòng giữ thẻ 🏰 / 💡 sau ván); mục 8. 41 AC | (BA) Celine |
| v1.03 | 2027-01-01 | K-260101-73: PD-912 (AC-102A-6-2: 5 thẻ một trang; mục 4), PD-916 (AC-102A-2-6, 2-7, 3-3 câu vùng mới, trường riêng, giữ `blurb`; mục 1.2, 5 M9, 6), mục 8. 40 AC | (BA) Celine |
| v1.02 | 2027-01-01 | K-260101-62: mục 5 (M5), 6 trỏ sang US-102-GIU-DEN; không đổi AC | (BA) Celine |
| v1.01 | 2027-01-01 | K-260101-61: PD-892..898: AC-102A-2-6, 3-1, 3-3, 4-1, 4-5, 4-8, 5-5; thêm AC-102A-2-7 (bé một vùng); mục 1.1, 4, 5 (M10), 6 (5 hình vùng), 8, 9 (đóng Q-1..Q-7). 40 AC | (BA) Celine |
| v1.00 | 2027-01-01 | K-260101-55: tạo mới (6 US, 39 AC) | (BA) Celine |
