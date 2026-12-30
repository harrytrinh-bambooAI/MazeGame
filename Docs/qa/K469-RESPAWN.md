# K469 · Bé thật có bị kẹt chết lặp ở camp đầu forest_01 không?
Phiên bản: v1.00 · 2026-12-30 · Helen (Tester, QT-1) · thẻ K-251230-469
Nguồn: báo cáo Hank K457-DONE (DECISIONS.md, 30/12); `Docs/qa/K420-DO-SAN-093.md` (E3); code `origin/release/0.9.3` tip `3e9d5233`.

## Kết luận: FAIL (kèm bug K469-01)
Bé cấp 1 điều khiển như người chơi (không bot đường tắt) **không thoát được camp đầu trong 13/13 lượt**: bị hạ **6–8 lần** trong 83–167 giây giờ game (chạm trần 8 lần thì dừng), 0 lần dọn được camp, 0 lần tới trạm an toàn thứ hai (20,11). Ngưỡng Pass (≤ 2 lần hạ) không đạt ở cả 3 nghề × 3 seed. Không đề xuất số cân bằng (việc Mia).

## Cách đo (kịch bản)
- `forest_01` cấp 1, hạt giống đặt bằng `app.nextRunSeed` (`__mca.load`): `s1`, `s2` (đỏ theo Hank) và `r7` (seed khác). 3 nghề: Hộ vệ, Xạ thủ, Pháp sư. Trình duyệt Chromium, tốc độ game ×3, đo bằng giờ game.
- Điều khiển qua `m.input2.override` mỗi bước sim, dùng đúng `HeroInput` như người chơi. Đường đi nền dùng Bot; lớp "bé" đè lên:
  - **kid** (bé biết chơi): đánh quái ≤ 3 ô; máu < 50 % thì uống bình máu (có 3 bình, hồi 35 %, hồi chiêu 25 s); máu < 40 % thì lùi 1,5 s ra xa quái gần nhất; chiêu K lúc có mana.
  - **runner** (bé chỉ chạy): quái đang đuổi trong 7 ô thì chạy ra xa, không đánh.
  - **bot** (đối chứng, không lớp bé): tái hiện số của Hank.
- Mỗi lần hạ ghi: giờ, ô chết, dấu hồi sinh, quái gần nhất cách bao xa, số quái đang đuổi, bất tử, quái về chỗ chưa.
- Dừng khi 8 lần hạ, hoặc hết 150–180 s, hoặc tới trạm (20,11), hoặc dọn camp.

## Bảng seed × nghề × số lần hạ × thoát được?
| Seed | Nghề | Kiểu | Lần hạ | Thời gian đo | Hạ cách nhau TB | Bình dùng | Thoát? |
|---|---|---|---|---|---|---|---|
| s1 | Hộ vệ | bot (đối chứng) | 10 | 120 s | 12 s | 0 | Không |
| s1 | Hộ vệ | kid | 8 | 141 s | 15 s | 3 | Không |
| s1 | Hộ vệ | runner | 8 | 167 s | 22 s | 0 | Không |
| s1 | Xạ thủ | kid | 8 | 107 s | 13 s | 3 | Không |
| s1 | Xạ thủ | runner | 8 | 112 s | 14 s | 0 | Không |
| s1 | Pháp sư | kid | 8 | 104 s | 12 s | 3 | Không |
| s1 | Pháp sư | runner | 8 | 119 s | 15 s | 0 | Không |
| s2 | Hộ vệ | kid | 6 | 150 s (hết giờ) | 28 s | 3 | Không |
| s2 | Xạ thủ | kid | 8 | 83 s | 10 s | 3 | Không |
| s2 | Pháp sư | kid | 8 | 150 s | 20 s | 3 | Không |
| r7 | Hộ vệ | kid | 6 | 150 s (hết giờ) | 23 s | 3 | Không |
| r7 | Xạ thủ | kid | 8 | 88 s | 10 s | 3 | Không |
| r7 | Pháp sư | kid | 8 | 113 s | 13 s | 3 | Không |

Dữ liệu thô từng lần hạ: `/Users/harry/.claude/jobs/51cfd598/tmp/h469shots/<seed>-<nghề>-<kiểu>.json`.

## Chỗ hồi sinh (đo được, trả lời câu hỏi của Jarvis)
- Hồi sinh ở **dấu an toàn đã lưu**: đầu ván là ô (1,1); dấu kế (20,11) và (2,19) chưa tới được. Cả 13 lượt hồi sinh ở (1,1), **cách quái gần nhất 8,0–8,1 ô** (hai lượt Hộ vệ 9–12 ô).
- **Bất tử khi hồi sinh: có, 2000 ms** (`iframesUntil − time` = 2000 ở mọi lần hạ). Không đủ để qua camp (bé tới camp sau ~3 s).
- **Quái không rời đi mà bị đặt lại**: mỗi lần hồi sinh, mọi quái về chỗ, đầy máu, hết đuổi (`enemiesHome` 10/10 hoặc 9/9, 0 quái đang đuổi). Camp đầy máu trở lại, tiến độ đánh bị xóa.
- Điều Hank thấy "hồi sinh tại chỗ cạnh camp" **không tái hiện**: bé hồi ở xa 8 ô, không bị đè ngay. Chuỗi chết lặp là vòng: hồi sinh → đi ~8 ô → chạm camp ở giây ~3 → hạ sau ~10–25 s → hồi sinh (1,4 s chờ).
- Thoát camp: **không thoát được trong mọi lượt**; thời gian thoát = không có (0 lần).

## Vì sao khó (số đo, không phải đề xuất)
- Quái trong màn có cấp 2 (data `forest_01`), máu Sói Rêu 185, Bọ Lá 135, Tê tê 235; đòn Sói 57, Bọ 52, Tê tê 65.
- Bé cấp 1: Hộ vệ máu 156 / công 16; Xạ thủ máu 100 / công 17; Pháp sư máu 101 / công 16. Một đòn quái = 33–65 % máu bé (Xạ thủ/Pháp sư chết sau 2 đòn).
- Chiêu K/L/Space bị khóa ở "Cấp 3" (thấy trên ảnh): bé cấp 1 chỉ có đánh thường. Một con Sói cần ~12 phát đánh thường.
- Camp có 2 Sói Rêu + 1 Bọ Lá (+ Tê tê gần đó): Sói lao 520 px/s, Bọ bắn từ xa.
- Seed không phân biệt: `r7` đỏ như `s1`/`s2`, nên "E3 đỏ do seed" của Hank là do bot mà không phải do seed riêng; với bé thật **mọi seed đều đỏ**.
- Lưu ý toạ độ: Hank ghi ô (10–11, 20–23); bản đo này thấy chết ở (5,10), (6,16), (7,21), (9,21), (19,23)… (camp trải theo đường đi, không một cụm duy nhất).

## Bug
**K469-01 · High · Cấp 1 không qua được camp đầu `forest_01` (kẹt chết lặp, kể cả bé biết lùi/uống máu).**
- Tái hiện: `?res=1` → đăng ký tên → `__mca.app.nextRunSeed='s1'` → vào `forest_01` bằng nghề bất kỳ cấp 1 → đi về phía đông nam từ (1,1), gặp 2 Sói Rêu + Bọ Lá (giây ~3), đánh/lùi/uống bình như bé.
- Thực tế: hạ 6–8 lần trong 83–167 s; hồi sinh (1,1) quái về đầy máu. Mong đợi (tiêu chí thẻ): bé thật thoát được ≤ 2 lần hạ.
- Ảnh: `/Users/harry/.claude/jobs/51cfd598/tmp/h469shots/s1-{guardian,ranger,mage}-kid-down1.png`, `s1-guardian-kid-down3.png` (bản sao `Docs/qa/k469/`). Ảnh chụp ngay sau hồi sinh ở (1,1): "Bạn được đưa về điểm an toàn", còn 2 bình, chiêu K/L khóa Cấp 3. Chưa vẽ khung chú thích.
- Việc cân bằng (cấp quái, hồi sinh, số bình, mở chiêu): **Mia**.

## Giới hạn và độ tin cậy (trung bình)
- "Bé" là chính sách máy (2 kiểu), không phải bé thật; người chơi giỏi có thể kéo từng con. Chưa thử kéo-dụ, dùng thú cưng hoặc đồ nhặt. Kết luận "Fail" theo đúng ngưỡng thẻ; cần Mia/Harry cho một bé chơi thử để xác nhận.
- Chạy ở tải máy 37–65, đo bằng giờ game nên không ảnh hưởng số lần hạ; 2 dòng Playwright song song.
- Spec thăm dò `zz_h469_*.spec.ts` chỉ ở worktree tạm, không commit; src/bot/golden không đụng.

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu: 13 lượt, Fail, bug K469-01.
