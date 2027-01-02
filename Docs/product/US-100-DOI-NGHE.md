Phiên bản: v1.12 · 2027-01-02

# 1.0.0 · Chọn bé + nghề tự do · User Story + AC Dev-Ready

Thẻ K-251231-801 · (BA) Celine (BA-1) · PD-747 (đổi nghề vào 1.0.0), PD-730 (mở 3 nghề), PD-508, PD-560. Trạng thái: chờ Mia nghiệm thu. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

**Story:** là bé đang chơi, con muốn chọn mình là Bơ, Sữa hay Kem rồi chọn nghề con thích, đổi nghề ở Làng khi nào cũng được mà không mất gì, để thử nhiều cách chơi mà không phải làm nhân vật mới.

Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` trừ khi ghi khác):
- Harry 28/12 "cho phép lựa chọn nhân vật và chọn ngành tuỳ ý, không bị trói buộc"; mặc định Q4 duyệt 29/12 (H-39).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.09: Q4, mục 0, 0.7, 1.1 (ý 4), 4.1–4.5, 7.1.
- `Docs/product/PO-DECISIONS.md` v1.91: PD-502, 508, 560, 730, 747.
- `Docs/product/PLAN-GAP-10.md` mục 1 (dòng 11–13), 4, 5.
- `Docs/tech/GAMEPLAY-NEXT-TECH.md` 2.4; `Docs/tech/EST-098-103.md` v1.00 mục 4, 7 (Ben, K-251231-791).
- Mã `origin/integrate/097-giap` (`aa8cc46e`): `ui/screens.tsx` (màn đăng ký, `HERO_PRESET`), `character.ts`, `classKit.ts`, `talents.ts`, `characterCommands.ts`, `items/equipment.ts`, `tools/relay/accounts.mjs`.
- Mẫu format: `Docs/product/US-098-BAN-DO-LON.md`.

Chỗ nguồn không nói ghi **[TẠM]** và có câu hỏi ở mục 14. Không thêm tính năng ngoài nguồn.

## 0. Phạm vi

**Làm:** tách bé khỏi nghề; đổi nghề ở Làng (Bệ Đổi Nghề); Tủ đồ nghề; Phòng Thử Chiêu; mở 3 nghề trong danh sách theo cờ.

**Không làm:** thêm nhân vật ngoài Bơ, Sữa, Kem; thêm nghề; đổi tên bé đã có; đổi nghề trong ván; giá, đếm ngược, giới hạn số lần; đổi số cân bằng; nhiệm vụ đội (US-092-18 là thẻ khác).

**Luật trẻ em:** icon trước, chữ ngắn, nút ≥ 44 px, không cuộn ở 667×375 và 932×430, tôn trọng `--sa-*` và giảm chuyển động, không chat chữ.

**Cờ:** `HERO_PICK_LIVE` (app). Lõi có thể làm từ 0.9.9 sau cờ, mở cho bé ở 1.0.0 (EST mục 4, đề xuất của Ben).

## 1. Từ dùng và dữ liệu thử

- **Bé:** Bơ / Sữa / Kem × nam / nữ = 6 ngoại hình (đầu, tóc, bảng màu). **Nghề:** Hộ vệ, Xạ thủ, Pháp sư, Sát Thủ, Dược Sĩ, Người Gọi Thú. **Nhân vật:** bản lưu của một người chơi (tên tự đặt), gồm một bé và nghề đang chơi.
- D1: nhân vật cũ Hộ vệ nam, cấp 40, 12 345 vàng, đủ ô đồ, 2 nhiệm vụ đang làm, 3 ô chiêu đã chọn, đã xong Thử Luyện 10 / 20 / 30 (8 điểm Trấn Phái, đã tiêu), mở 1 Lối T0 khác mặc định, có ⭐ Thuần Thục.
- D2: nhân vật mới cấp 1.
- D3: D1 đã đổi Hộ vệ → Xạ thủ → Hộ vệ.

## 2. US-100-1 · Tạo mới: chọn bé rồi chọn nghề

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-1-1 | PLAN 4.2 · Q4 | Cờ bật, màn đăng ký | Mở màn | Bước 1 chọn bé: đúng **3** thẻ Bơ, Sữa, Kem (hình + tên) và 2 nút 👦 Nam / 👧 Nữ. Bước 2 chọn nghề: mỗi nghề đang mở một thẻ. Có nút quay lại bước 1, giữ lựa chọn **[TẠM cách chia 2 bước]** | e2e + ảnh |
| AC-100-1-2 | PLAN 4.2 | Đã chọn bé | Chọn nghề bất kỳ | 0 nghề bị khóa theo bé: 6 ngoại hình × số nghề đang mở đều tạo được. Không đòi cấp, không trả tiền (PD-730) | vitest quét mọi cặp |
| AC-100-1-3 | `HERO_PRESET` **[TẠM]** | Chưa chạm gì | Mở màn | Chọn sẵn Sữa, nam, Hộ vệ (như hiện nay). Khi bé **chưa tự bấm** Nam / Nữ: giới đặt sẵn theo bé (Bơ, Sữa nam; Kem nữ). Bé **đã tự bấm** thì giữ đúng lựa chọn khi đổi thẻ bé, đổi thẻ nghề, qua lại giữa hai bước, tới khi bé bấm nút kia hoặc rời màn tạo; nhân vật tạo ra đúng giới đó (PD-1096) | e2e: bấm Nữ rồi đổi đủ 3 bé × mọi nghề đang mở |
| AC-100-1-4 | PD-561 · PLAN 4.2 **[TẠM]** | Bé chưa gõ tên | Đổi thẻ bé | Tên điền sẵn đi theo **bé** (hiện nay theo nghề); đổi nghề không đổi tên. Đã gõ tên thì giữ nguyên. 🎲 và kiểm trùng tên như hiện nay | e2e |
| AC-100-1-5 | PLAN 4.2 · D1-a · PD-947 | Tạo Bơ nữ + Pháp sư | Vào Làng | Thân và vũ khí theo Pháp sư, đầu và bảng màu theo Bơ nữ; cùng hình ở chân dung HUD, trong mê cung khi cặp đã tải; màn chọn người chơi (danh sách bạn đã lưu) và lúc đang tải theo AC-100-9-4 **[TẠM]** | e2e + ảnh |
| AC-100-1-6 | `starterKit` | D2, nghề bất kỳ | Tạo xong | Đồ khởi đầu theo nghề đã chọn như hiện nay, 3 bình máu cấp **một** lần | vitest |
| AC-100-1-7 | EST 4 | Cờ `HERO_PICK_LIVE` tắt | Mở màn đăng ký, vào Làng | Y như bản trước: không bước chọn bé, không Bệ Đổi Nghề, không Phòng Thử | e2e |
| AC-100-1-8 | PD-1096 | Nhân vật đã lưu, 3 bé × Nam / Nữ × nghề đang mở | Vào Làng, mê cung, mở bản đồ, thẻ người chơi, sảnh, màn thắng | Mọi hình chân dung trong ván đúng bé + nghề + **giới đã lưu**; đổi giới ở Bệ Đổi Nghề thì đúng ngay, không cần tải lại (hình chưa tải theo AC-100-9-4, hình lùi vẫn đúng giới) | e2e + ảnh |
| AC-100-1-9 | PD-1096 | Như AC-100-1-8 | Mở Balo, chọn từng ngăn, mặc / cởi một món | Hình nhân vật trong Balo đúng giới đã lưu và trùng với hình trong ván; cùng giới sau khi đóng mở lại và tải lại trang | e2e `doll-hero` + ảnh |

## 3. US-100-2 · Nhân vật cũ sau khi nâng cấp

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-2-1 | PLAN 4.3 · EST 4.1 | D1 (bản lưu 5) | Mở ở bản mới | Giữ **100 %**, so từng trường trước / sau: tên, nghề, giới, cấp, EXP, vàng, mọi món đồ và ô đang mặc, kho, nhiệm vụ và tiến độ, 3 ô chiêu, bậc sách / Ấn, điểm và nút Trấn Phái, Lối, ⭐, pet, sưu tập, dịch chuyển, vùng đã mở. 0 trường mất, 0 hỏi lại bé, 0 bước tạo lại | vitest nâng cấp bản lưu + e2e |
| AC-100-2-2 | PLAN 4.2, 4.3 | Nhân vật cũ Hộ vệ / Xạ thủ / Pháp sư | Mở ở bản mới, chưa đổi nghề | Bé tương ứng: Hộ vệ → Sữa, Xạ thủ → Bơ, Pháp sư → Kem, giữ giới. Hình **giống hệt** bản trước (0 điểm ảnh khác ở ảnh đứng yên) | ảnh so mẫu 3 nghề × 2 giới |
| AC-100-2-3 | PLAN 4.2 (mất mặt khi đổi) | Nhân vật cũ Hộ vệ / Xạ thủ / Pháp sư chưa có cờ `look:` | Đổi nghề lần đầu | Ghi `look:<bé>` theo nghề **cũ** trước khi đổi; đầu và bảng màu sau khi đổi vẫn là bé đó. Đổi 5 lần liên tiếp, đóng mở game: bé không đổi | vitest + e2e |
| AC-100-2-4 | PD-765 | Nhân vật cũ Sát Thủ / Dược Sĩ / Gọi Thú (chơi thử qua cờ) chưa có cờ `look:` | Mở ở bản mới; rồi đổi nghề hoặc đổi bé lần đầu | Chưa bấm "Đổi" thì hình y nguyên bản trước (0 điểm ảnh khác ở ảnh đứng yên). Màn xem trước lần đầu hiện luôn 3 thẻ bé + nam / nữ, chọn sẵn bé trùng tên nhân vật (Bơ / Sữa / Kem), tên khác thì Sữa, giữ giới; hình xem trước là đúng hình sau khi đổi; ✖ thì không đổi gì, không ghi `look:`; "Đổi" thì ghi `look:` theo bé đang hiện | vitest + e2e + ảnh |

## 4. US-100-3 · Đổi nghề ở Làng

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-3-1 | PLAN 4.4 | Đứng ở Làng | Tới Bệ Đổi Nghề và tương tác (E, chạm, nút tay cầm như các vật ở Làng) | Mở danh sách nghề; nghề đang chơi có ✔; đóng bằng ✖ / Esc / ○. Đây là lối vào duy nhất **[TẠM]** | e2e 3 kiểu điều khiển |
| AC-100-3-2 | PLAN 4.4 "xem trước" **[TẠM nội dung]** | Danh sách mở | Chọn một nghề khác | Xem trước, **chưa đổi gì**: hình bé mang nghề đó, tên + icon nghề, 3 ô chiêu sẽ có, bộ đồ sẽ mặc, nút "Thử" (vào Phòng Thử), "Đổi", ✖. Thoát ra thì bản lưu y nguyên | vitest so bản lưu + e2e |
| AC-100-3-3 | brief "xác nhận" | Đang xem trước | Bấm "Đổi" một lần | Đổi ngay, không hộp hỏi thứ hai, ≤ 2 s; hình ở Làng và HUD đổi theo; bản lưu được ghi. Bấm liên tiếp 2 lần chỉ đổi 1 lần | e2e + vitest |
| AC-100-3-4 | Q4 (i) · PD-747 | Cấp 1 bất kỳ, 0 vàng | Đổi 20 lần liên tiếp | 20 / 20 thành công; vàng, EXP, đồ không giảm; không đồng hồ chờ, không câu "còn N lần" | vitest + e2e |
| AC-100-3-5 | EST D5 | Máu 500 / mana 300, nghề mới trần thấp hơn | Đổi | Máu, mana = min(đang có, trần mới); không bao giờ về 0 hay vượt trần | vitest |
| AC-100-3-6 | PLAN 4.2 (bé đổi ở Làng) · PD-766 | Đang ở Bệ Đổi Nghề | Đổi bé hoặc giới | Xem trước rồi "Đổi" như nghề, miễn phí; chỉ đổi hình, không đổi tên, không đổi bất kỳ dữ liệu nào khác | e2e |

## 5. US-100-4 · Đổi qua lại không mất gì

| Dùng chung theo **bé / nhân vật** | Riêng theo **nghề** (đổi về là thấy lại) |
|---|---|
| Tên, bé, giới | Đồ đang mặc (Tủ đồ nghề) |
| Cấp, EXP, vàng | 3 ô chiêu (`kitslot:`), dạng chiêu |
| Kho đồ (balo), nguyên liệu, bình | Bậc sách và Ấn (theo mã chiêu) |
| Nhiệm vụ cốt truyện, việc phụ, chuỗi | Điểm và nút Trấn Phái (`tal:<nghề>:`), Lối đang chọn |
| Pet, sưu tập, danh hiệu, album | Thử Luyện `TL-<nghề>-10/20/30/40` |
| Vùng đã mở, dịch chuyển, bộ map | Độ Thuần Thục ⭐ (`mastery:<nghề>:`) |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-4-1 | PLAN 4.2 · EST 4.1 · PD-785 | D1 → Xạ thủ → Hộ vệ (không làm gì ở giữa) | So bản lưu với D1 | Cột trái và cột phải giống 100 %; chỉ được khác: `updatedAt`, `look:`, bản ghi Tủ đồ, cờ `starter_kit:<nghề>`, đồ khởi đầu của AC-100-5-4, và `hp` / `mana` (bằng giá trị sau hai lần kẹp theo AC-100-3-5, không tự hồi lại) | vitest |
| AC-100-4-2 | EST D1 (`kitSlotFlagDiff` xóa mọi `kitslot:`) | D1 đổi Xạ thủ, chọn 3 chiêu khác | Đổi về Hộ vệ, rồi lại Xạ thủ | 3 ô Hộ vệ và 3 ô Xạ thủ đều còn đúng | vitest |
| AC-100-4-3 | PLAN 4.3 | Nghề chơi lần đầu | Mở bảng chiêu | Kho mở theo cấp hiện tại, sách bậc 1; 3 ô theo mặc định sẵn có của nghề ở cấp đó | vitest 6 nghề |
| AC-100-4-4 | PLAN 4.4 · PD-560 · `talentEarned` | Bé cấp 40 đổi sang nghề chơi lần đầu | Mở cây Trấn Phái | 0 điểm, chỉ Lối T0 mặc định; nhận được cả 4 Thử Luyện của nghề đó (10/20/30/40), không đường tắt; điểm theo đúng luật hiện hành (+2/+3/+3/+4) | vitest |
| AC-100-4-5 | PLAN 4.4 | Đã tiêu điểm ở nghề A | Tẩy điểm ở nghề B (ở Làng) | Điểm nghề A không đổi | vitest |
| AC-100-4-6 | PLAN 4.2 | Nhiệm vụ đang làm 3/5 | Đổi nghề | Vẫn 3/5; làm tiếp và nhận thưởng bằng nghề mới được. Đồ thưởng theo nghề đang chơi **lúc nhận**; việc đã nhận thưởng không nhận lại (PD-767) | vitest |
| AC-100-4-7 | PD-767 | D1 đã nhận đồ thưởng nhiệm vụ và quà mốc bộ nghề | Đổi qua 6 nghề rồi về nghề cũ | Mọi món đã nhận còn đủ (đang mặc, Tủ đồ hoặc balo), không bị thu hồi; dấu "đã nhận" không bị xóa, không phát lại; quà đã đạt mà chưa nhận vẫn nhận được, theo nghề lúc nhận | vitest: đếm món và dấu đã nhận |

## 6. US-100-5 · Tủ đồ nghề

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-5-1 | EST 4.1 (`outfits`) | D1 đổi Hộ vệ → Xạ thủ | Ngay lúc đổi | Bộ Hộ vệ được nhớ: từng ô → đúng id món | vitest |
| AC-100-5-2 | PLAN 4.3 | Như trên | Sau khi đổi | Món Xạ thủ không dùng được (kiếm, khiên...) tự về balo, **không mất, không bán, không đổi chỉ số / cường hóa**; món dùng chung (ví dụ nhẫn) vẫn mặc | vitest: số món trước = sau |
| AC-100-5-3 | PLAN 4.2 | Xạ thủ thay 1 nhẫn rồi đổi về Hộ vệ | Sau khi đổi | Mặc lại đúng bộ Hộ vệ đã nhớ, kể cả nhẫn cũ. Đổi về Xạ thủ: đúng bộ Xạ thủ | vitest + e2e |
| AC-100-5-4 | EST D3 · PD-760 | Nghề chưa từng chơi | Đổi sang lần đầu | Nhận vũ khí (và khiên nếu nghề có ở `STARTER_KIT`) khởi đầu, mặc sẵn; **một lần cho mỗi nghề**, không thêm bình. Đổi qua lại 10 lần: vẫn đúng 1 bộ khởi đầu mỗi nghề; đổi nghề không tự làm trống ô vũ khí (ngoại lệ duy nhất: vũ khí bé đã đổi cho bạn, AC-100-5-11, PD-1019) | vitest 6 nghề |
| AC-100-5-5 | EST D2 · Harry 02/01 · PD-1008 | Món thuộc bộ đã nhớ của nghề khác | Bán, bán nhanh, tự bán, chế / phân giải (nếu có tiêu món) | Đều bị chặn như món đang mặc; "bán nhanh tất cả" bỏ qua món đó. (Đổi đồ với bạn **không** bị chặn: AC-100-5-11) | vitest mỗi đường một ca |
| AC-100-5-6 | AC-100-5-5 **[TẠM dấu]** Q-Dom-2 | Mở balo | Nhìn món trong bộ nghề khác | Có dấu icon nghề; chạm thấy vì sao không bán được | e2e + ảnh |
| AC-100-5-7 | `canEquip` | Món dùng chung đã rời ô hoặc món nhớ không còn | Đổi về nghề đó | Ô nào còn món và mặc được thì mặc, ô còn lại để trống; không lỗi, không chặn đổi | vitest |
| AC-100-5-8 | PD-747 | Đổi nghề | Xem "Mặc đồ tốt nhất" và tự mặc | Không tự chạy lúc đổi; bé bấm thì theo nghề đang chơi như hiện nay, và không làm mất bộ nhớ của nghề khác | vitest |
| AC-100-5-9 | PD-1006 | Đang cầm một vũ khí (ví dụ Còi), Tự mặc đồ bật; nhận hoặc đang có trong balo một vũ khí **loại khác** cùng nghề (Trượng) có Chiến lực cao hơn | Nhặt giữa ván, ra khỏi ván, lên cấp, mở game, bật công tắc, bấm "Mặc đồ tốt nhất" | Loại vũ khí không đổi, khiên đang cầm không bị tháo; món vào balo (vẫn có dấu ↑ như nay). Vũ khí **cùng loại** tốt hơn vẫn tự mặc; ô vũ khí trống thì mặc loại nào của nghề cũng được; vũ khí của nghề khác không bao giờ tự mặc; ô khác (giáp, nhẫn...) như cũ | vitest: 6 nghề, cả đường giữa ván và quét |
| AC-100-5-10 | PD-1006 | Bé tự chạm một vũ khí loại khác trong balo và bấm Mặc | Sau đó chơi, nhặt đồ, lên cấp | Loại bé vừa chọn được giữ; Tự mặc đồ chỉ nâng trong loại đó, tới khi bé tự đổi | vitest + e2e |
| AC-100-5-11 | Harry 02/01 · PD-1008 | Món (vũ khí, khiên, giáp...) nằm trong bộ đã nhớ của nghề khác, không đang mặc, không khoá ⭐, không phải vật nhiệm vụ / pet; bạn có thể khác nghề, chưa dùng được món đó | Đổi đồ với bạn: đặt món, hai bên đồng ý; hoặc huỷ | Đổi được (mọi món của mọi nghề). Đổi xong: món rời khỏi bộ đã nhớ của nghề kia; đổi sang nghề đó thấy ô trống, không lỗi, **vẫn đánh được** bằng đòn thường của nghề (đánh quái thì quái mất máu; tay cầm hình vũ khí mặc định của nghề), không phát lại đồ khởi đầu; vũ khí dùng được nhận sau đó tự mặc vào ô trống (PD-1006, PD-1019). Huỷ hoặc thất bại: bộ còn nguyên. Bạn nhận món dù chưa dùng được. Đang đổi dở thì chưa đổi nghề được (AC-100-7-5) | vitest + e2e 2 máy |

## 7. US-100-6 · Phòng Thử Chiêu

Phạm vi theo PLAN: "thử mọi chiêu / nghề trên bù nhìn, không thua, không tốn gì" (1.1), "thử bất kỳ Lối nào mà không tăng ⭐ thật" (mục 0), nút "Thử 3 phút" của Gợi ý Lối (0.7).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-6-1 | PLAN 1.1 · EST 4 | Ở Làng | Vào Phòng Thử (từ Bệ Đổi Nghề, AC-100-3-2) | Phòng riêng, có bù nhìn đứng yên không đánh; nút ra về Làng luôn thấy | e2e; golden làng không đổi |
| AC-100-6-2 | PLAN 1.1 | Trong phòng | Chọn nghề, chiêu | Thử được mọi nghề đang mở và mọi chiêu của nghề, kể cả chiêu chưa mở theo cấp | vitest + e2e |
| AC-100-6-3 | PLAN mục 0 | Trong phòng | Chọn Lối | Thử được bất kỳ Lối nào của nghề, không cần điểm | vitest |
| AC-100-6-4 | PLAN 1.1 · G13 US-091 | Đánh bù nhìn 3 phút, dùng bình nếu có nút | Ra khỏi phòng | Bản lưu y nguyên: EXP, vàng, đồ, bình, nhiệm vụ, điểm, ⭐, ô chiêu, nghề đang chơi đều không đổi; mana / hồi chiêu không để lại dư âm | vitest so bản lưu |
| AC-100-6-5 | PLAN 1.1 "không thua" | Trong phòng | Đứng bất kỳ lâu | Máu không giảm, không có màn thua | e2e |
| AC-100-6-6 | PLAN 0.7 · US-092 (hoãn nút) · PD-950 | Màn Gợi ý Lối đã ra 1 gợi ý | Bấm "Thử 3 phút" | Vào Phòng Thử với Lối đó; ra thì về màn Gợi ý. Không đẩy bé ra, không đếm ngược, hết 3 phút vẫn ở trong phòng tới khi bé tự ra (PD-768). Bé đang trong tổ / làng chung / chờ bạn: nút "Thử" hiện 🔒 (AC-100-7-2), không vào phòng. Giao diện hiện không mở được màn Gợi ý khi có bạn nên vế 🔒 kiểm bằng lệnh như TC-100-8-3, không thêm đường mở màn (PD-1021) | e2e |
| AC-100-6-7 | PD-769 | Thử nghề khác nghề đang chơi | Vào phòng | Chỉ số theo cấp của bé; cầm vũ khí khởi đầu cho mượn của nghề đó, không vào balo | vitest |

## 8. US-100-7 · Khi không được đổi

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-7-1 | Q4 (i) | Đang trong mê cung, phòng trùm, màn đua | Mở mọi menu (Dừng, balo, bảng chiêu) | 0 nút đổi nghề / đổi bé; lệnh đổi nghề gọi thẳng bị từ chối, bản lưu y nguyên | e2e + vitest lệnh |
| AC-100-7-2 | PLAN 4.4, 4.5 · PD-770, 787, 950 | Một trong: đang ở ván chung (kể cả **làng chung**); đang chờ ⏳ ở làng khi phòng đã vào ván; phòng đang đếm 3-2-1; đang giữ chỗ trong sảnh phòng chưa bắt đầu (chỉ khoá «Thử», xem 7-3) | Tới Bệ | Nút "Đổi" và nút "Thử" hiện 🔒 kèm icon bạn và câu ngắn; chạm "Thử" không vào phòng và không rời tổ / phòng; xem trước vẫn dùng được. "Đổi" mở lại khi bé rời tổ / phòng, hoặc ván xong và phòng về sảnh chưa bắt đầu (AC-100-7-3); "Thử" chỉ mở lại khi bé rời tổ / phòng. Làng chung mà chủ phòng dùng bản cũ: Bệ cũng hiện 🔒 (PD-972). | e2e 2 máy |
| AC-100-7-3 | PLAN 4.5 · PD-989 | Phòng đang giữ chỗ ở sảnh chưa bắt đầu (giao diện hiện chưa có đường từ sảnh tới Bệ, không thêm) | Lệnh đổi nghề chạy (gọi thẳng) | Được; icon nghề trong sảnh của mọi máy đổi trong ≤ 2 s; chủ phòng bấm bắt đầu đúng lúc đó thì ván dùng nghề đã lưu, không nửa cũ nửa mới | vitest + lệnh trên 2 máy (không e2e bấm Bệ) |
| AC-100-7-4 | EST D4 · PD-771 | Còn mê cung một mình đang dở | Tới Bệ | Nút "Đổi" hiện 🔒 và nút ▶ "Đi tiếp" (vào lại đúng lượt dở); xem trước và "Thử" vẫn dùng được, vào Phòng Thử không làm mất lượt dở. Đi xong một lượt một mình (lượt dở, hoặc màn mới bé chọn thay như hiện nay) thì đổi được. Không thêm nút bỏ màn | e2e + vitest |
| AC-100-7-5 | `heldItemIds` **[TẠM]** | Đang có giao dịch đổi đồ dở | Đổi nghề | Bị chặn tới khi giao dịch xong hoặc hủy; không món nào mất hay nhân đôi | vitest |

## 9. US-100-8 · Chơi chung, máy cũ, một máy, máy chủ

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-8-1 | PLAN 4.5 | 3 bé cùng bé + cùng nghề | Vào sảnh và ván | Không cấm, không ép đội hình; sảnh hiện icon nghề từng bé; `partyScale` chỉ theo số người | e2e |
| AC-100-8-2 | PLAN 4.5 · TECH 2.4 | Hai máy bản mới | Chơi chung | Máy bạn thấy đúng bé + nghề (`HeroProfile.lk` là trường tùy chọn, không thêm vào `InfoCard`) | e2e 2 máy |
| AC-100-8-3 | TECH 2.4 | Máy bạn là bản cũ | Chơi chung | Vào phòng được như trước, thấy hình theo nghề; không bị từ chối vì `lk`. Nghề mới vẫn theo luật cờ `cls2` / `cls3` / `cls4` hiện hành | e2e bản cũ + bản mới |
| AC-100-8-4 | `accounts.mjs` (một phiên mỗi ID) | Máy A và B cùng ID; B đăng nhập sau | A bấm "Đổi" rồi đồng bộ | Máy chủ trả 409 `session_replaced`, **không ghi**; A báo như hiện nay; B giữ nghề và đồ của máy chủ | e2e với relay |
| AC-100-8-5 | EST 4.1 | Đổi nghề, đóng game, mở ở máy khác bằng ID | Tải bản lưu | Đúng bé, nghề, Tủ đồ, điểm từng nghề như máy đầu | e2e |
| AC-100-8-6 | EST 4.1 (`SAVE_VERSION` 6) · PD-774, 786 | Bản game cũ hơn gặp bản lưu 6: (a) máy vừa lùi bản, dữ liệu trên máy là bản 6; (b) bản lưu 6 tải từ máy chủ hoặc nhập từ tệp sao lưu | Mở app / đọc bản lưu | Không nhập, không ghi đè, không bỏ Tủ đồ, hiện 🔄. (a) số bản lưu là của cả máy nên mọi bé trên máy đó đều bị giữ lại, dữ liệu nguyên; (b) chỉ bản đó bị từ chối, bé khác trên máy chơi bình thường. Áp cho bản có S98-25, 26; máy 0.9.6 theo PD-775 | vitest |
| AC-100-8-7 | EST G10 (chờ Mia duyệt) | Bản lưu trên máy chủ mới hơn về `saveVersion` | Máy bản cũ gửi lên | Máy chủ từ chối ghi (`saved: false`); bản mới còn nguyên | vitest relay |
| AC-100-8-8 | PLAN 4.3 · mã sao lưu | Xuất rồi nhập tệp sao lưu sau khi đổi 2 nghề | So | Tủ đồ, `look:`, điểm từng nghề còn đủ | vitest |
| AC-100-8-9 | EST G13 · `accounts.mjs` 512 KB | Nhân vật nặng nhất: 200 món, 6 bộ Tủ đồ, 6 nghề có điểm | Đo cỡ bản lưu | ≤ 358 KB (70 % trần) | vitest |

## 10. US-100-9 · Nghề mới và hình bé theo nghề

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-9-1 | PD-730 | 1.0.0, ba cờ bật mặc định | Mở màn đăng ký, Bệ, Phòng Thử | 6 nghề; không đòi cấp, không trả tiền | e2e |
| AC-100-9-2 | PD-730 | Một nghề mới chưa đạt điều kiện mở (cờ tắt) | Như trên | Nghề đó không xuất hiện ở cả 3 chỗ (không thẻ "Sắp có"). Nhân vật đã là nghề đó vẫn mở và chơi được | e2e 3 cờ |
| AC-100-9-3 | PD-508 · D1-a · PD-947 | Mỗi nghề đang mở × 6 ngoại hình | Đứng, đi, đánh, dùng chiêu, ngã | Đầu / bảng màu đúng bé, thân đúng nghề ở mọi clip; 0 hình tạm, 0 ô trống (khi cặp đã tải; lúc đang tải theo AC-100-9-4) | ảnh quét 36 cặp |
| AC-100-9-4 | PD-560 · PD-947 · PD-1009 | Bé đổi nghề | Xem thẻ người chơi, sảnh, chân dung; vào Làng / mê cung khi hình chưa tải | Chân dung, tên và icon nghề đúng bé + nghề mới ngay. **Từ 1.0.3:** có mạng lại thì hình đúng thay trong ≤ 15 giây (PD-1045). Tệp hình lỗi mà máy không mất mạng: không buộc 15 giây, hình đúng có muộn nhất ở lần vào Làng / mê cung kế tiếp sau khi tệp mở lại được (PD-1048); bong bóng «Đã tải xong» không đè nút ▶ Chơi ở 667×375 và 932×430 (PD-1046). Không màn chờ, **trừ khi mất mạng đúng lúc hình nghề mới đang tải**: được hiện thanh tải tối đa 6 giây rồi vào bằng hình lùi, không kẹt (PD-1033). Lúc đang tải, danh sách bạn đã lưu hiện chân dung nghề. Không bao giờ hiện mặt hay nghề của bé khác, **trừ đúng một ngoại lệ "hình lùi Hộ Vệ"** (PD-1009, PD-1020; đầu có thể là đầu mặc định của Hộ Vệ, tên và icon nghề vẫn đúng): chỉ **thân nhân vật trong Làng / mê cung / Phòng Thử** (của mình và của bạn chơi chung) ở **ba nghề mới**, khi hình nghề đó đang tải hoặc tải lỗi và chưa có hình gốc của đúng nghề: vẽ thân Hộ Vệ cùng giới. Kéo dài tới khi hình về thì thay ngay (không phải vào lại màn); tải lỗi thì giữ tới khi tải được; đã tải xong thì không còn hình lùi. Ngoài thân trong ván, hình lùi chỉ thêm ở ô xem trước của màn tạo bé, Bệ, Balo (PD-1020); không được dùng ở chân dung, thẻ người chơi, sảnh, danh sách bạn đã lưu. Ba nghề cũ chỉ lùi về hình của đúng nghề mình, không lùi về Hộ Vệ | e2e |

## 11. US-100-10 · Màn hình cho bé chưa biết đọc

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-100-10-1 | CLAUDE.md | Màn đăng ký, Bệ, xem trước, nút của Phòng Thử ở 667×375 và 932×430, 6 nghề | Mở mọi bước | Không cuộn dọc / ngang, 0 chữ bị cắt, 0 khối đè nhau, 0 gì nằm trong `--sa-*` | e2e đo khung + ảnh |
| AC-100-10-2 | CLAUDE.md | Như trên | Đo nút | Mọi nút và thẻ chọn ≥ 44 × 44 px | e2e |
| AC-100-10-3 | CLAUDE.md | Bé chưa biết đọc | Nhìn màn | Mỗi bé và nghề có hình riêng + icon; nghề đang chọn có dấu ✔ / viền, không chỉ khác màu; "Đổi", quay lại, "Thử", 🔒 đều có icon; mỗi câu ≤ 8 từ **[TẠM số từ]** | ảnh + quét chuỗi |
| AC-100-10-4 | CLAUDE.md · `useKeyboardNav` | Chỉ bàn phím hoặc tay cầm | Đi hết luồng tạo và đổi | Tới được 100 % nút, viền chọn thấy được, quay lại bằng Esc / ○ | e2e |
| AC-100-10-5 | CLAUDE.md | Giảm chuyển động bật | Chọn, đổi | Không hiệu ứng chuyển cảnh | e2e |

## 12. AC ↔ dữ liệu (gợi ý cho Dev, Ben chốt)

| Cần | Hiện có | Thiếu |
|---|---|---|
| Bé | `name`, `gender`, `HERO_PRESET` theo nghề | cờ `look:<bé>` |
| Đổi nghề | `classId` | lệnh đổi nghề (chỉ ở Làng); rà chỗ giả định "một bé một nghề" |
| Tủ đồ | `equipment`, `equippedIds` | `outfits` (nghề → ô → id), `SAVE_VERSION` 6 |
| Vũ khí khởi đầu | cờ `starter_kit` một lần | cờ theo nghề (PD-760) |
| Ô chiêu | `kitslot:` | chỉ xóa cờ của nghề đang chơi |
| Hình qua mạng | `HeroProfile` | `lk` tùy chọn |

## 13. Nguồn ↔ AC

| Ý trong nguồn | AC / ghi chú |
|---|---|
| Harry 28/12: chọn nhân vật + nghề tuỳ ý | 1-1, 1-2, 3-4 |
| Q4 (i) miễn phí, không giới hạn, không đếm ngược, không đổi trong ván | 3-4, 7-1, 7-2 |
| Q4 (ii) · 4.2 D1-a: thân theo nghề, đầu / bảng màu theo **bé** (thẻ ghi "theo nghề"; PLAN 4.2 và PD-747 ghi vậy, US theo PLAN) | 1-5, 9-3 |
| Q4 (iii) không thêm nhân vật | 1-1, mục 0 |
| 4.2 chọn khi tạo | 1-1..1-6 |
| 4.2 "và đổi ở Làng" (cả bé) | 3-6 |
| 4.2 `look:`, save cũ không cần migrate | 2-2, 2-3. EST đổi `SAVE_VERSION` 6 vì Tủ đồ: 8-6 |
| 4.2 điểm / chiêu theo nghề; chung cấp, vàng, nhiệm vụ, kho, sưu tập | mục 5, 4-1..4-6 |
| 4.2 Tủ đồ nghề | 5-1..5-8 |
| 4.2 thoại giữ nguyên, người nói theo bé | không đổi lời thoại; PD-772 |
| 4.2 cảnh báo `classId`: quà mốc bộ nghề, nhiệm vụ, thành tựu | 4-6, 4-7; Q-Ben-1 |
| 4.3 bảng chuyển save; app cũ báo cập nhật | 2-1, 4-3, 5-2, 8-6 |
| 4.4 chỉ ở Làng / sảnh, Bệ Đổi Nghề, Phòng Thử, Thử Luyện lại, tẩy miễn phí | 3-1, 4-4, 4-5, 6-1, 7-3 |
| 4.5 khóa trong ván, icon nghề, không ép đội hình, `partyScale`, `hello`, `lk`, `cls2` | 7-2, 7-3, 8-1..8-3 |
| 4.5 classKit trong ván chung (PA-B) trước khi nghề mới vào ván | điều kiện mở nghề (PD-730), không thuộc US này |
| 1.1 ý 4, mục 0, 0.7 Phòng Thử | 6-1..6-7 |
| PD-560 điểm và cây theo (bé, nghề), tẩy ở Làng | 4-4, 4-5 |
| PD-730 mở 3 nghề | 9-1, 9-2 |
| PD-747 gồm Bệ, Tủ đồ, Phòng Thử | mục 4, 6, 7 |
| EST bẫy D1..D5; G10; G13 | 4-2, 5-5, 5-4, 7-4, 3-5; 8-7; 8-9 |
| EST 4: lõi 0.9.9 sau cờ | mục 0, 1-7 |
| `GAMEPLAY-NEXT-PLAN` §7 0.9.3: nhiệm vụ đội, US-092-18 | ngoài phạm vi (PD-750, thẻ khác) |

## 14. Câu hỏi (không chặn viết TC; làm theo mặc định)
Q-Mia đã đóng hết (PD-760, 765..772); Q-Ben, Q-Dom còn mở.

| Mã | Hỏi | Ai | Mặc định |
|---|---|---|---|
| Q-Mia-1 | Nhân vật cũ là Sát Thủ / Dược Sĩ / Gọi Thú thì là bé nào? | Mia | **Đóng (PD-765):** chưa đổi thì giữ hình; lần đổi đầu bé tự chọn bé, có xem trước (AC-100-2-4) |
| Q-Mia-2 | Có cho đổi **bé** (mặt, giới) ở Làng như PLAN 4.2, hay chỉ đổi nghề? | Mia | **Đóng (PD-766):** cho đổi bé và giới như PLAN 4.2 (AC-100-3-6) |
| Q-Mia-3 | Đồ thưởng nhiệm vụ, quà mốc bộ nghề đã nhận ở nghề cũ: nghề mới có nhận lại không? | Mia | **Đóng (PD-767):** không nhận lại; không mất quà đã nhận (AC-100-4-6, 4-7) |
| Q-Mia-4 | Đổi sang nghề lần đầu có cấp vũ khí khởi đầu không? | Mia | **Đóng (PD-760):** có, 1 lần mỗi nghề (AC-100-5-4) |
| Q-Mia-5 | "Thử 3 phút": hết 3 phút thì sao? | Mia | **Đóng (PD-768):** không đếm, bé tự ra (AC-100-6-6) |
| Q-Mia-6 | Phòng Thử dùng cấp nào, vũ khí nào (nghề có 2–4 loại)? | Mia | **Đóng (PD-769):** cấp của bé, vũ khí khởi đầu cho mượn (AC-100-6-7) |
| Q-Mia-7 | Bé đang chờ ⏳ ở làng khi phòng đã vào ván có đổi được không? | Mia | **Đóng (PD-770):** không đổi (AC-100-7-2) |
| Q-Mia-8 | Đang dở mê cung thì khóa Bệ, trái "đổi không giới hạn"? | Mia, Ben | **Đóng (PD-771):** khóa nút Đổi tới khi đi xong một lượt một mình (AC-100-7-4) |
| Q-Mia-9 | Câu thoại nào gọi theo nghề thì đổi ra sao? | Mia (người viết truyện) | **Đóng (PD-772):** giữ nguyên lời kịch bản |
| Q-Ben-1 | Những chỗ nào trong 406 dòng `classId` phải theo "nghề lúc tạo" thay vì nghề đang chơi (thành tựu, quà mốc)? | Ben | đều theo nghề đang chơi |
| Q-Ben-2 | Máy đăng nhập mới: thay đổi chưa đồng bộ của máy cũ (mất mạng) xử lý sao? | Ben | theo luật tài khoản hiện nay, không thêm |
| Q-Ben-3 | Bệ Đổi Nghề đặt trong level làng có đụng golden làng không? | Ben | đặt ở lớp app, golden không đổi |
| Q-Ben-4 | Balo quá 200 món khi đổi nghề trả đồ về? | Ben | vẫn trả về, không mất; chỉ chặn nhận thêm qua đổi đồ như hiện nay |
| Q-Dom-1 | Màn tạo 2 bước, Bệ, xem trước: bố cục 667×375 với 6 nghề? Cần mẫu ghép đầu bé lên thân nghề (EST "không ước được") | Dom / Heather | theo AC mục 2, 4, 11 |
| Q-Dom-2 | Dấu "đang thuộc bộ nghề khác" trên món trong balo? | Dom | icon nghề góc món |
| Q-Dom-3 | Hình Bệ Đổi Nghề, Phòng Thử, bù nhìn? | Heather | dùng hình sẵn có |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.12 | 2027-01-02 | K-260101-262: PD-1096 (Harry K-264): sửa AC-100-1-3 (đã bấm Nam / Nữ thì giữ), +AC-100-1-8, 1-9 (chân dung, Balo đúng giới). 67 AC | (PO) Mia |
| v1.11 | 2027-01-02 | K-260101-230: PD-1048 (AC-100-9-4, tệp hình lỗi khi còn mạng). Số AC không đổi (65). June sửa TC-100-10-8 nhánh b | (PO) Mia |
| v1.10 | 2027-01-02 | K-260101-224: PD-1045, 1046 (AC-100-9-4 thêm hai vế cho 1.0.3). Số AC không đổi (65) | (PO) Mia |
| v1.09 | 2027-01-02 | K-260101-218: PD-1033 (AC-100-9-4: mất mạng lúc đang tải được thanh tải ≤ 6 s). Số AC không đổi (65) | (PO) Mia |
| v1.08 | 2027-01-02 | K-260101-194: ba câu của June (Q-QC-100-7..9): PD-1019 (AC-100-5-4, 5-11: ô vũ khí trống sau khi đổi đi), PD-1020 (AC-100-9-4: hình lùi thêm ở ba ô xem trước), PD-1021 (AC-100-6-6 kiểm bằng lệnh). Số AC không đổi (65) | (PO) Mia |
| v1.07 | 2027-01-02 | K-260101-186: PD-1006 (thêm AC-100-5-9, 5-10), PD-1008 theo Harry (AC-100-5-5 bỏ đổi đồ, thêm 5-11), PD-1009 (AC-100-9-4 ngoại lệ hình lùi Hộ Vệ). 65 AC | (PO) Mia |
| v1.06 | 2027-01-01 | K-260101-163: PD-989: AC-100-7-3 kiểm bằng lệnh. Số AC không đổi | (PO) Mia |
| v1.05 | 2027-01-01 | K-260101-138: PD-972: AC-100-7-2 làng chung có chủ bản cũ cũng khoá. Số AC không đổi | (PO) Mia |
| v1.04 | 2027-01-01 | K-260101-124: PD-950: AC-100-7-2 khoá cả "Thử" khi có bạn (bỏ vế "Thử vẫn dùng được"), AC-100-6-6 trỏ theo. Số AC không đổi | (PO) Mia |
| v1.03 | 2027-01-01 | K-260101-95: PD-947: AC-100-9-4 ghi ngoại lệ (đang tải, danh sách bạn đã lưu), AC-100-9-3 và 1-5 trỏ theo. PD-949 không cần AC: là câu trong ghi chú phát hành 1.0.3, không thêm màn trong game (Jarvis mở thẻ). Số AC không đổi (62) | (BA) Celine |
| v1.02 | 2026-12-31 | K-251231-830: sửa AC-100-4-1, 7-2, 8-6 theo TECH-100 mục 9 (PD-785..787). TC kéo theo: 4-1, 7-2, 8-6 | (PO) Mia |
| v1.01 | 2026-12-31 | K-251231-806: đóng Q-Mia-1..9 (PD-765..772); sửa AC-100-2-3, 2-4, 3-6, 4-6, 5-4, 6-6, 6-7, 7-2, 7-4; thêm AC-100-4-7 | (PO) Mia |
| v1.00 | 2026-12-31 | K-251231-801: tạo mới | (BA) Celine |
