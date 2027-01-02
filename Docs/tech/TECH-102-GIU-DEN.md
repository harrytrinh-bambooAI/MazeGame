Phiên bản: v1.01 · 2027-01-02

# TECH-102-GIU-DEN · Kế hoạch kỹ thuật «Giữ Đèn» (#21), bản 1.0.2
Thẻ K-260101-231 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Thay mục 6, 7.2 và 8.2 của `TECH-102-GIU-CONG.md` v1.01 (viết lúc Giữ Cổng chưa có mã). Thẻ Đ1..Đ5 cũ bỏ, dùng Đ1..Đ12 dưới đây.

Nguồn: `US-102-GIU-DEN.md` v1.05 (63 AC) · `BALANCE-101-102.md` v1.06 phần 2.9 và 3 · `US-102-GIU-CONG.md` v1.13 · `PO-DECISIONS.md` tới PD-1049 · `PLAN-100-103.md` v1.09.
Mã: `origin/wk/102-int` @ `6c4c0cde`; mọi số dòng theo commit này.

Cách đọc số: **[đọc mã]** là thấy trong mã, **[tính]** là tính từ hình dạng dữ liệu, **[ước]** là phán đoán. «Ngày» là ngày công của một agent, cùng đơn vị với cột Dev của `PLAN`. Tài liệu này **không có số đo chạy thật**.

## 1. Kết luận
1. **Làm được bằng cách tách tham số, không cần lõi thứ hai.** Luật đợt, đường đi, chỗ đánh, ngã, thắng thua, đổi chủ dùng lại. Dự kiến **không sửa** `world.ts`, `netSnapshot.ts`, `MazeScene.ts`, máy chủ phòng [đọc mã].
2. **12 thẻ, Dev 6,75** (ước cũ 4, `PLAN` ghi 3). Đường găng **Đ1 → Đ2 → Đ6 → Đ12 = 3 ngày**. Độ tin 65 %.
3. **Đ1 phải xong trước mọi thẻ khác.** Sau đó tối đa 4 thẻ chạy cùng lúc mà không đụng tệp nhau (mục 5.3).
4. **US viết trước các quyết định PD-1029..1049**, nên có 11 chỗ cần Mia hoặc Kane trả lời (mục 7). Mọi câu đều có mặc định, không câu nào chặn Đ1.
5. **Hình thẻ 💡 và ba hình cách chơi đã có.** Còn thiếu hình trong ván và một mẫu HUD (mục 6).

## 2. Phần nào dùng lại
### 2.1 Dùng lại nguyên, không sửa
| Phần | Chỗ |
|---|---|
| Móc lõi World, bảng luật (trần 3 bé, nằm 8 giây, dậy 50 %, đòn theo phần nghìn máu, không rơi đồ) | `mechanisms/hold.ts:495-505`, `world.ts` |
| Máu quái theo sức đánh của đội | `holdPower.ts` cả tệp |
| Giai đoạn, nhịp nhóm, thắng trước thua, 🔁, dọn quái đã hạ | `hold.ts:187-327`, trừ hai dòng chọn cửa `:270`, `:294` |
| Rẽ sang bé, quay về, chống kẹt, sáu chỗ đánh | `hold.ts:330-477` (chỉ đổi nơi lấy bố cục) |
| Ảnh mạng, đổi chủ, vào giữa, nối lại | trường của module tự đi vào ảnh; không thêm trường nào |
| Giữ phòng 150 giây, bạn đang chờ lên chủ | máy chủ phòng xét cờ `hold` trong tin khoá (`core.mjs:546`, `:575`), `session.ts:866` gửi cờ này cho mọi màn `hold:` |
| ⏸ một mình, ▶, 🔁, kết ván | `MazeScene.ts:730-849`, xét theo `isHoldLevel` |
| Lượt không lưu dở, xoay vòng phòng 4–6 | `race.ts:15`, luật `min` / `max` của `modes.json` |
| Ván kế sau khi thắng, dải chân dung đội | `holdResult.tsx`, `nextRound.ts` |

### 2.2 Phải tách tham số
| Chỗ đang viết cứng «cổng» | Sửa thế nào | Thẻ |
|---|---|---|
| `HOLD_LAYOUT` dùng thẳng trong lõi (`hold.ts:9`, `:16`, `:21`, `:58`, `:86-87`, `:270`, `:294`, `:418`) | Lấy bố cục theo mã màn lúc dựng module | Đ1 |
| 17 chỗ đọc `content.hold` trong `hold.ts`, 5 chỗ trong `holdMap.ts` | Đọc qua `holdNumbers(content, mode)` | Đ1 |
| Nhóm thứ k ra cửa `k % số cửa`, boss luôn ra cửa 0 (`hold.ts:270`, `:294`; lớp vẽ chép lại luật này ở `view/mech/hold.ts:92`, `:97`) | Một hàm `holdDoor` cho lõi, lớp vẽ và HUD | Đ1, Đ6, Đ7 |
| Mã màn `hold:gate:` (`holdMap.ts:12`, `resolveLevel.ts:62`, `:128`, `race.ts:18`) | Nhận `gate` hoặc `lamp` | Đ1 |
| `HOLD_MODE = 'gate'` (`room.ts:46`, `session.ts:852-854`) | Lấy mã trò từ màn đang chơi hoặc từ `pick.md` | Đ4 |
| `mode: 'gate'`, cờ danh hiệu (`rewardCommands.ts:41`, `:94`, `:320-328`, `App.ts:1871`, `collection.ts:78`) | Thêm `lamp` và cờ riêng | Đ5 |
| Đòn vào cổng luôn vẽ ở mặt **trái** (`view/mech/hold.ts:242`, `:268`); cổng là dải 1×4 ô (`:152-168`) | Điểm gần nhất trên mép vật; một hình Đèn cho mỗi mức | Đ6 |
| Hình cổng trên đầu quái (`ActorView.ts:506`) | Theo chế độ | Đ6 |
| Khung, nhãn đọc màn hình, đĩa báo, chấm bản đồ nhỏ, khung mờ khi trùm ra (`holdHud.ts`, `HudScene.ts:850-928`, `:1340`) | Theo chế độ và theo cửa | Đ7 |
| `gatePicture`, `HOLD_LINES`, chữ «Người Giữ Cổng», «Cổng tối» (`holdArt.ts`, `holdGate.ts`, `holdResult.tsx:68-82`) | Bảng theo chế độ | Đ8 |
| Sảnh chỉ truyền cờ `coop` (`lobby.tsx:602`, `:842`) | Truyền thêm `lamp`; cờ `gate` do C13 nối | Đ9 |
| Bot đứng ô vai, canh cổng (`bot.ts:190-201`) | Theo bố cục | Đ10 |

### 2.3 Viết mới
Map Đèn, bảng phía quái tới, vòng sáng, mũi tên báo phía, hình Đèn ba mức, năm câu đọc, bot «dính nhau». Ngoài ra chỉ là bài kiểm.

## 3. Thiết kế
### 3.1 Chế độ là dữ liệu
- `holdModeOf(levelId)` trong `domain/race.ts` trả `gate` hoặc `lamp`. `net` không được import `domain`, nên `room.ts` tự tách đoạn thứ hai của mã màn.
- `holdNumbers(content, mode)` = số của Giữ Cổng, đè bằng khoá `lamp` của `hold.json`. Khoá `lamp` chỉ ghi số khác. Giữ Cổng đọc đúng như nay, nên chỉnh Đèn không đụng Cổng.
- **Ai sửa số Giữ Cổng sau này sẽ đổi cả Đèn** ở những số Đèn không đè. Lô đo của Giữ Cổng phải chạy kèm bảng đo Đèn khi cả hai trò đã mở.
- `HOLD_LAYOUT` giữ tên và vẫn là bố cục cổng, để bài kiểm cũ không phải sửa. Tên trường `gate` trong bố cục nghĩa là «vật phải giữ»; không đổi tên, vì đổi chỉ làm diff to thêm.

### 3.2 Map Đèn
Bố cục giao cho Đ2, phải đạt các điều kiện sau:

| Điều kiện | Vì sao |
|---|---|
| Đối xứng khi quay 180° quanh Đèn | Hai đường dài bằng nhau theo cách dựng (BALANCE 3.1) |
| Mỗi đường 18–24 ô, rộng ≥ 3 ô, lối ngắn nhất trùng đường vẽ | Tốc độ đi = độ dài ÷ 20 giây; đường Giữ Cổng khoảng 21 ô [tính]. Ngắn hơn nhiều thì quái bò chậm |
| Đèn 2×2 ô đặc ở giữa sân; 6 chỗ đánh = 2 trái, 2 phải, 1 trên, 1 dưới | Cùng trần 6 cho cả hai phía (PD-925) |
| Quái bắn xa lùi 2 ô **ra xa Đèn**, viết thẳng trong bố cục | Công thức hiện nay (`hold.ts:21`) chỉ đúng với cổng ở mép phải |
| Vòng sáng = ô nền cách **mép** Đèn ≤ 2 ô | Đo từ tâm thì vòng chỉ còn một ô quanh Đèn, trùng chỗ quái đứng. Câu Q-L8 |
| Điểm vào ván và điểm dậy nằm **ngay ngoài** vòng sáng | Đặt trong vòng thì bé vừa vào ván phải bước ra rồi bước lại mới được tính (AC-102D-4-2) |
| Không bẫy, không lối ra, không trạm an toàn | AC-102D-4-8; trạm an toàn hồi đầy máu |

Đèn là ô đặc nên **chặn đạn của bé và tầm nhìn của quái**, như một cột đá. Cổng nằm ở mép map nên chưa gặp. Đ3 kiểm bé bắn từ sau Đèn, quái không kẹt khi đuổi vòng quanh.

### 3.3 Phía quái tới
Bảng BALANCE 3.2 vào `hold.json`. `holdDoor(số, số bé, đợt, nhóm)` trả cửa A hoặc B:

| Cỡ đội lúc đợt bắt đầu | Đợt 1 | Đợt 2 | Đợt 3 | Boss |
|---|---|---|---|---|
| 1 bé | A | B | A | B |
| 2–3 bé | A | B, A, B… | A, B, A… | B |

- Cửa tính từ `size`, `wave`, `sent`, đều đã có trong ảnh mạng. Chủ mới tiếp đúng phía mà không cần trường mới.
- Cỡ đội chốt lúc đợt bắt đầu (`size` ở `hold.ts:259`), nên bạn vào hay rời giữa đợt không đổi phía của đợt đó.
- Mũi tên đọc cùng hàm: lúc chuẩn bị chỉ phía nhóm đầu, trong đợt chỉ phía **nhóm kế**. Nhóm kế có thể ra sau 3 giây, nên bé cần thấy trước (Q-L2).

### 3.4 Sáu chỗ đánh cho hai phía
Giữ nguyên luật: quái tới gần nhận chỗ trống gần nhất, ai tới trước giữ trước. Ba bé, đợt 3 có thể có quái ở cả hai phía. Con đến sau khi một bên đầy sẽ vòng sang bên kia. Sân quanh Đèn phải rộng ≥ 3 ô để vòng được.

## 4. Mạng, ván cũ, máy cũ
### 4.1 Cỡ tin
| Dữ liệu | Thay đổi so với Giữ Cổng | Byte [tính] |
|---|---|---:|
| Ảnh ván (`m.hold`) | không thêm trường | 0 |
| Mã màn, `pick.md` | `lamp` dài bằng `gate` | 0 |
| `hello.x` | thêm `"lamp",` khi cờ bật | 7 |
| Quái | cùng số con nếu theo Q-L1 | 0 |

Trần một tin là 16.384 byte (`connection.ts:7`), ảnh tự chia ở 15.000 (`snapSplit.ts:10`), bài Giữ Cổng chặn ở 15.100. Đ4 chạy lại đúng bài đó với Đèn, 3 bé, vùng có nhiều quái nhất. `hello.x` cho tối đa 16 mã nên còn chỗ.

### 4.2 Ván cũ không đổi
- Không tạo lại `src/sim/golden/*`. Màn cũ không có module `hold` nên không vào nhánh mới.
- **Giữ Cổng không có ván mẫu trong golden**, nên Đ1 cần chốt riêng. Trước khi sửa, chạy 54 ván trên `6c4c0cde` (hoặc đầu nhánh lúc nhận thẻ), ghi lại; sau khi sửa chạy lại và `diff` phải rỗng:

```
HOLD_PROBE=1 HOLD_SEEDS=3 HOLD_BOTS=normal,child HOLD_OUT=<tệp> npx vitest run src/sim/holdProbe.test.ts --pool=forks --maxWorkers=1 --testTimeout=1800000
```

Mỗi dòng có kết quả, giây, máu cổng, số lần ngã, máu mất. Đây là so kết quả ván, không phải so từng bit.

### 4.3 Máy cũ trong phòng
| Ca | Mã nay | Việc |
|---|---|---|
| Máy 0.9.6 (không có `hello.x`) | 🚀 mờ 🔒 nhờ danh sách chế độ | Chạy lại ở Đ12 |
| Máy có `gate` thiếu `lamp` | **`canJoinMatch` và `starter` chỉ hỏi `gate`, nên sẽ cho vào ván Đèn** rồi lỗi vì không đọc được mã màn | Đ4 sửa, có bài riêng |
| Máy đó xin vào giữa ván | cùng lỗi trên, qua `inviteBlock` | Đ4 |
| Máy thiếu trò đang chờ ⏳, rồi được đưa lên chủ | Ván của bé cũ kết thúc, không dựng lại ván (PD-944) | Đ4 thêm ca |
| `lamp` bật mà `gate` tắt, và ngược lại | Hai cờ tách riêng | Đ9 kiểm cả hai |

Không đổi `PROTOCOL_VERSION`. Tắt nhanh: đặt `open: false` cho `lamp`.

## 5. Chia thẻ
Cột «Chờ» chỉ ghi thẻ đứng ngay trước. Điều kiện chung: lô sửa phòng PD-1041, 1043, 1047 của Justin và thông báo nhường nút ▶ (PD-1049) gộp vào `wk/102-int` trước Đ4, Đ7, vì cùng đụng `session.ts` và `HudScene.ts`. C13 là thẻ bật cờ của Giữ Cổng.

### 5.1 Việc, tệp, công
| Thẻ | Việc | Tệp đụng | Chờ | Ai | Dev |
|---|---|---|---|---|---:|
| Đ1 | **Tách tham số lõi, Giữ Cổng không đổi.** Bố cục, số, phía ra của nhóm lấy theo chế độ đọc từ mã màn (mục 3.1). `hold.json` thêm khoá `lamp`, chỉ ghi số khác Giữ Cổng. Chưa có map Đèn | `src/sim/mechanisms/hold.ts`, `src/sim/holdMap.ts`, `src/sim/resolveLevel.ts`, `src/domain/race.ts`, `src/content/schemas.ts`, `src/content/data/hold.json`, `src/content/index.ts` | — | Dev BE | 0,75 |
| Đ2 | **Map Đèn, hai phía quái, vòng sáng.** Bố cục `lamp` (mục 3.2); bảng phía theo cỡ đội; vòng sáng; 6 chỗ quanh Đèn; quái bắn xa đứng lùi 2 ô ra xa Đèn | `src/sim/holdLampMap.ts` (mới), `src/sim/holdMap.ts` (một dòng đăng ký bố cục), `tests/unit/holdLampMap.test.ts` (mới), `tests/unit/holdMap.test.ts` (đổi vế `hold:lamp` phải lỗi) | Đ1 | Dev BE | 0,75 |
| Đ3 | **Bài luật trong ván của Đèn.** Viết bài theo US: đi đường, rẽ, 6 chỗ từ hai phía, chuẩn bị bằng vòng sáng, ngã, cả đội ngã, vào giữa, rời hẳn. Bài đỏ thì sửa `hold.ts` tại gốc | `src/sim/holdLamp.test.ts` (mới), `src/sim/mechanisms/hold.ts` (chỉ khi bài đỏ) | Đ2 | Dev BE | 0,5 |
| Đ4 | **Phòng và mạng nhận mã `lamp`.** `canJoinMatch`, `starter` và mã màn lấy mã trò thay cho `HOLD_MODE` viết cứng; chạy lại bộ bài phòng, đổi chủ với Đèn | `src/net/room.ts`, `src/net/session.ts`, `src/net/protocol.ts`, `tools/relay/lampRoom.test.ts` (mới), `src/party/lampRehost.test.ts` (mới) | Đ2 | Dev BE | 0,5 |
| Đ5 | **Thưởng và danh hiệu Người Giữ Đèn.** Lệnh thưởng nhận `mode: 'lamp'`, cờ `title:nguoi_giu_den`; `holdWin` lấy chế độ từ mã màn; xếp cuối `titleOf` | `src/domain/commands/rewardCommands.ts`, `src/domain/character/collection.ts`, `src/app/App.ts`, `src/services/local/lampReward.test.ts` (mới), `src/services/local/holdReward.test.ts` (bỏ vế `lamp` bị từ chối) | Đ1 | Dev BE | 0,25 |
| Đ6 | **Hình trong ván.** Đèn 3 mức, hai đường có mũi chỉ, quái chờ ở đúng cửa, vòng sáng, dấu trúng ở mép Đèn gần con quái, hình Đèn trên đầu quái phá Đèn | `src/game/view/mech/hold.ts`, `src/game/view/ActorView.ts`, `tests/unit/lampView.test.ts` (mới), `tests/e2e/lamp_view.spec.ts` + fixtures/lamp_view.html (mới) | Đ2 | Dev FE | 0,75 |
| Đ7 | **HUD trong ván.** Khung máu Đèn, mũi tên phía nhóm kế, chấm Đèn trên bản đồ nhỏ, khung mờ đi khi trùm ra ở cửa A hoặc B. Bài e2e của thẻ này chụp luôn màn thắng, thua do Đ8 làm | `src/game/scenes/HudScene.ts`, `src/game/view/holdHud.ts`, `src/game/view/holdHud.css`, `src/game/view/holdHudModel.ts`, `tests/unit/lampHudModel.test.ts` (mới), `tests/e2e/lamp_hud.spec.ts` (mới) | Đ2, Đ8 | Dev FE | 0,75 |
| Đ8 | **Lời đọc, hình DOM, màn kết quả.** Bảng lời theo chế độ (D2, D4..D7; D3 và V8 dùng chung); hàm vẽ hình theo chế độ; màn thắng, thua của Đèn; thu 5 câu mới | `src/domain/holdGate.ts`, `src/app/holdVoice.ts`, `src/assets/holdArt.ts`, `src/ui/holdResult.tsx`, `src/ui/holdResult.css`, `tools/tts-gen.mjs` + tệp giọng, `tests/unit/lampLines.test.ts` (mới) | Đ1 | Dev FE | 0,5 |
| Đ9 | **Thẻ 💡 ở sảnh, cờ riêng.** Nối cờ app `lamp` (sảnh mới chỉ truyền `coop`); thẻ, 3 hình, câu D1 đã có; `open` vẫn để `false` tới khi Harry chơi thử | `src/ui/lobby.tsx`, `src/content/data/modes.json`, `tests/e2e/lobby_lamp.spec.ts` (mới) | Đ4, C13 | Dev FE | 0,25 |
| Đ10 | **Bot giữ Đèn và bài đo.** Bot đi vào vòng sáng, chạy về phía có quái, thêm bot «dính nhau» (BALANCE 2.6); bảng đo cùng khuôn Giữ Cổng | `src/sim/bot.ts`, `src/sim/holdProbe.test.ts`, `src/sim/holdBot.test.ts` | Đ2 | Dev BE | 0,5 |
| Đ11 | **Chỉnh số một vòng với Kane.** Chỉ đổi số trong khoá `lamp`. Giữ Cổng không đổi | `src/content/data/hold.json` | Đ3, Đ10 | Kane + Dev BE | 0,5 |
| Đ12 | **Ghép trọn 1–3 máy, lẫn bản cũ.** Một ván thật từ tạo phòng tới nhận thưởng; rớt mạng, đổi chủ, tải lại, ⏸; một máy 0.9.6 và một máy có `gate` thiếu `lamp` trong phòng | `tests/e2e/lamp_party.spec.ts` (mới), `tests/e2e/lamp_old_tab.spec.ts` (mới) | Đ3, Đ5, Đ6, Đ7, Đ9 | Dev FE | 0,75 |
| | **Tổng** | | | | **6,75** |

Chưa gồm QC, Tester, Designer, phần của Kane. Dễ vượt nhất: Đ2 và Đ3 (quái vòng quanh Đèn), Đ7 (khung HUD đã chật), mỗi thẻ có thể thêm 0,25–0,5 [ước].

**Vì sao 4 thành 6,75:** ước cũ giả định vẽ và HUD chỉ thay dữ liệu. Mã thật viết cứng cổng ở 12 nhóm chỗ (mục 2.2), và có thêm quái phá cổng, khung báo, đĩa báo, màn kết quả mà lúc ước chưa có mẫu.

### 5.2 AC và lệnh kiểm
Vitest chạy thêm `--pool=forks --maxWorkers=2 --testTimeout=400000`. Mọi thẻ trước khi gộp: `npx tsc --noEmit`, `node tools/check-boundaries.mjs` sạch. Thẻ đụng `src/sim` thêm `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1`.

| Thẻ | AC phủ (bỏ «AC-102D-») | Lệnh kiểm và điều phải thấy |
|---|---|---|
| Đ1 | 1-5, 2-5, 2-6, 3-4, 4-5, 5-3, 6-4 | `npx vitest run src/sim/hold*.test.ts src/party/holdRehost.test.ts tests/unit/hold*.test.ts` xanh mà không sửa bài; bảng đo 54 ván Giữ Cổng trước và sau giống từng dòng (mục 4.2); golden + bitparity 0 khác biệt |
| Đ2 | 2-4, 3-2, 4-2, 4-3, 4-6, 4-7, 4-8 | `npx vitest run tests/unit/holdLampMap.test.ts tests/unit/holdMap.test.ts`: hai đường dài bằng nhau; lối ngắn nhất trùng đường vẽ ở mọi ô của cả hai cửa; 6 chỗ kề Đèn, đi tới được từ cả hai cửa; phía của từng nhóm đúng bảng ở 1, 2, 3 bé, cả boss; 5 vùng dựng được |
| Đ3 | 2-5, 2-6, 3-2, 3-4, 3-5, 4-2, 4-4, 4-5, 4-9, 5-3, 5-6, 5-7, 5-8, 7-10 | `npx vitest run src/sim/holdLamp.test.ts`: 30 hạt giống × 1, 2, 3 bé có 0 con đứng yên quá 5 giây, 0 lần phải cứu; 3 + 4 con từ hai phía thì ≤ 6 con trừ máu; ngã một lần lúc tệ nhất Đèn > 0 |
| Đ4 | 1-4, 2-1, 2-2, 2-8, 7-1, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 7-10, 8-1, 8-4, 8-5 | `npx vitest run tools/relay/lampRoom.test.ts tools/relay/holdRoom.test.ts tools/relay/soloHold.test.ts src/party/lampRehost.test.ts src/party/holdRehost.test.ts`: máy có `gate` thiếu `lamp` bị chặn ở cả 🚀 và mời giữa ván; đổi chủ ở 6 thời điểm giữ máu, đợt, phía, boss; mọi tin ≤ 15.100 byte |
| Đ5 | 2-7, 5-5, 6-1, 6-2, 6-3, 6-4, 6-5, 7-9 | `npx vitest run src/services/local/lampReward.test.ts src/services/local/holdReward.test.ts`: cấp 1, 10, 50; gọi hai lần chỉ nhận một; «lần đầu» của Đèn và Cổng tính riêng; Chiến lực không đổi |
| Đ6 | 2-3, 3-3, 3-6, 4-1, 4-3, 5-1, 5-2, 9-1, 9-3 | `npx vitest run tests/unit/lampView.test.ts tests/unit/holdView.test.ts` và `npx playwright test lamp_view hold_view --workers=1`: ảnh 3 mức đọc được ở ảnh xám; giảm chuyển động không rung, không chớp; ảnh Giữ Cổng không đổi |
| Đ7 | 2-3, 3-1, 3-3, 3-6, 4-1, 4-2, 4-5, 5-1, 5-2, 5-4, 8-1, 9-1, 9-3, 9-4 | `npx vitest run tests/unit/lampHudModel.test.ts tests/unit/holdHudModel.test.ts` và `npx playwright test lamp_hud hold_hud_102 --workers=1`: ảnh 667×375, 932×430; nút ≥ 44 px, không cuộn; màn thắng, thua đúng hình Đèn; mũi tên đúng phía ở 1, 2, 3 bé |
| Đ8 | 5-1, 5-2, 5-4, 6-1, 9-2, 9-3, 9-4 | `npx vitest run tests/unit/lampLines.test.ts`: đủ câu, đúng nguyên văn mục 5 của US, mỗi câu có tệp giọng; kiểu `mode` mặc định là `gate` nên nơi gọi cũ không phải sửa |
| Đ9 | 1-1, 1-2, 1-3, 1-4, 1-5, 2-8 | `npx playwright test lobby_lamp lobby_modes_102 --workers=1`: bật cờ thử thì đủ 5 thẻ một trang ở hai cỡ màn; tắt cờ thì 0 dấu vết và tin `hello` không đổi |
| Đ10 | 2-4, 2-9, 4-9, 6-2 | `npx vitest run src/sim/holdBot.test.ts src/sim/holdProbe.test.ts`; bảng 1, 2, 3 bé × cấp 5, 20, 40 × 9 hạt giống cho Kane, có giây, máu Đèn, số lần ngã, vàng mỗi phút |
| Đ11 | 2-4, 2-5, 2-9, 6-2 | chạy lại bảng đo Đ10: đạt ngưỡng ở mục 7 câu Q-L3, hoặc ghi TBD kèm số thật; 54 ván Giữ Cổng vẫn giống từng dòng |
| Đ12 | 1-4, 2-1, 2-2, 2-8, 4-8, 5-4, 6-5, 7-1, 7-2, 7-3, 7-4, 7-5, 7-6, 7-7, 7-8, 8-1, 8-2, 8-3, 8-4, 8-5, 8-6, 9-5 | `npx playwright test lamp_party lamp_old_tab --workers=1` với máy chủ phòng cục bộ; 0 lỗi console; 63 AC có bài hoặc ghi TBD kèm người làm |

### 5.3 Thứ tự
| Lượt | Chạy cùng lúc, không đụng tệp nhau | Ghi chú |
|---|---|---|
| 1 | Đ1 | Một mình: đụng mọi tệp dùng chung của lõi |
| 2 | Đ2, Đ5, Đ8 | Designer vẽ hình và mẫu HUD từ lượt 1 |
| 3 | Đ3, Đ4, Đ6, Đ10 | Đ3 chỉ sửa `hold.ts` khi bài đỏ. Đ7 vào ngay khi có chỗ |
| 4 | Đ7, Đ9, Đ11 | Đ11 một mình giữ `hold.json` |
| 5 | Đ12 | |

Đường găng: **Đ1 → Đ2 → Đ6 → Đ12 = 3 ngày**, nếu đủ người và hình tới đúng lúc. `CHANGELOG.md` là tệp chung duy nhất; đụng thì giữ cả hai dòng. Script đã soát: không có hai thẻ nào chạy song song được mà lại cùng đụng một tệp mã.

Làm được trước khi có hình: Đ1..Đ5, Đ8 (trừ ảnh), Đ10. Đ6, Đ7 dựng bằng nét vẽ tạm rồi thay hình.

## 6. Hình và giọng còn thiếu
| Thứ | Cỡ, số lượng | Ai | Chặn thẻ |
|---|---|---|---|
| **Mẫu HUD Giữ Đèn:** khung máu Đèn, mũi tên phía nhóm kế, khi cả hai phía | 1 mẫu, 667×375 và 932×430 | Heather | Đ7. Khung 224×60 đã chật khi có bốn icon quái |
| Đèn Trụ sáng, mờ, tối | 3 hình, vật 2×2 ô, phân biệt được ở ảnh xám | Dom | Đ6 |
| Icon Đèn nhỏ sáng, mờ, tối (khung HUD, đĩa báo, trên đầu quái phá Đèn) | 3 icon | Dom | Đ6, Đ7, Đ8 |
| Vòng sáng chưa đủ / đã được tính | 1 bộ, ghép theo ô | Dom | Đ6 |
| Mũi tên báo phía | 1 hình, xoay theo phía | Dom | Đ7 |
| Huy hiệu «Người Giữ Đèn» | 1 icon 28 px | Dom | Đ8; chưa có thì dùng icon sẵn có (PD-909) |
| Soát thẻ 💡 và ba hình cách chơi đã vẽ (`public/ui/modes/lamp_*.webp`) so với map hai phía | 4 hình, chỉ soát | Dom | Đ9 |
| Cửa quái, mũi chỉ đường, ô chờ, dấu trúng, nền đường | dùng lại của `props_hold` | — | — |
| Giọng đọc D2, D4, D5, D6, D7 | 5 câu | Đ8 | D1 đã thu; D3, V8 dùng chung |

Hình mới vào atlas `props_hold` để không thêm lượt tải.

## 7. Chỗ US lệch với quyết định mới
**Đã chốt (Mia, K-260101-234, TẠM): Q-L1..Q-L11 = PD-1050..1060, đều theo cột «Mặc định»; US-102-GIU-DEN v1.06 đã sửa. Bảng dưới giữ làm lịch sử.**

Nếu Mia hoặc Kane không trả lời, Dev làm theo cột «Mặc định».

| Mã | Chỗ trong US | Lệch với | Câu hỏi bằng lời thường | Mặc định | Cho |
|---|---|---|---|---|---|
| Q-L1 | US không có quái phá Đèn; BALANCE 2.9 ghi «Giữ Đèn giữ bảng 3.3 tới khi đo» | PD-1029, 1034, 1035, 1037 | Giữ Đèn có quái chỉ đi phá Đèn, không đánh bé, như Giữ Cổng không? Số quái theo bảng cũ hay bảng đã đo? | Có, cùng luật, trên đầu có hình Đèn nhỏ. Bắt đầu từ bảng đã đo của Giữ Cổng (2.9), rồi Đ11 chỉnh. Bảng 3.3, 3.4 là số trước khi chỉnh: đòn nặng hơn, ván ngắn hơn | Mia, Kane |
| Q-L2 | AC-102D-4-3; BALANCE 3.2 «mỗi 8 giây một phía» | PD-1031 | Sân sạch thì nhóm kế ra sau 3 giây, mà lại ở phía kia. Bé có kịp chạy sang không? | Theo PD-1031 (3 giây, muộn nhất 15 giây). Mũi tên phía nhóm kế hiện cả trong lúc đánh, không chỉ lúc chuẩn bị | Mia |
| Q-L3 | AC-102D-2-9 «3–5 phút» | PD-1030, 1036, 1039, 1040 | Ngưỡng nào thì coi là đạt? | Như Giữ Cổng: 2,3–5 phút; «thường» thắng ≥ 7 / 9, «bé nhỏ» ≥ 5 / 9 mỗi ô; đứng yên thì Đèn tắt ở mọi ván; «quên Đèn» ≥ 5 / 81 ván Đèn < 100 | Mia, Kane |
| Q-L4 | AC-102D-4-9 | PD-1038 | Quái bị đánh bật, bị bé chắn, bị làm chậm có tính là kẹt không? | Không tính, như Giữ Cổng | Mia |
| Q-L5 | AC-102D-7-6 «Phòng từ 2 ghế giữ như hôm nay» | PD-1041, 1042, 1047 (ghi «Chỉ Giữ Cổng») | Chủ mất mạng mà không còn bạn nào đang nối: phòng Giữ Đèn cũng giữ đủ 150 giây? | Có. Máy chủ xét cờ `hold` chung nên hai trò tự giống nhau; tách ra mới tốn công | Mia |
| Q-L6 | AC-102D-8-1 | PD-1043 | Bạn chỉ vắng thì ⏸ có dừng được ván không? | Có; bạn nối lại thì ván chạy lại | Mia |
| Q-L7 | AC-102D-9-2 «theo công tắc âm thanh» | PD-1044 | Câu trong ván có cần bật «Đọc to» không? | Không cần; tắt tiếng hoặc hạ giọng về 0 thì im | Mia |
| Q-L8 | AC-102D-4-2; BALANCE 3.1 «bán kính 2 ô quanh Đèn» | — (thiếu) | Hai ô tính từ mép hay từ tâm Đèn? Bé dậy ở trong hay ngoài vòng? | Từ mép Đèn. Vào ván và dậy ngay ngoài vòng, vẫn là «cạnh Đèn» | Kane |
| Q-L9 | AC-102D-6-1, 7-9 «đang vắng thì không nhận» | PD-1022 | Bé rớt mạng đúng lúc đội thắng, nối lại trong 150 giây: có thưởng không? (Giữ Cổng cùng lệch) | Có, đúng một lần, theo PD-1022 | Mia |
| Q-L10 | AC-102D-7-7 «🔁 là ván mới nên chọn lại loại quái» | mã `hold.ts:187` | Mã không làm vậy: 🔁 chạy lại ngay trong màn cũ, loại quái giữ nguyên. Giữ theo mã? (Giữ Cổng cùng lệch) | Giữ theo mã. Chọn lại vùng phải dựng màn mới và tải hình giữa ván | Mia |
| Q-L11 | AC-102D-5-6, 5-7, 6-1, 6-2 chép số 8 giây, 150 + 45 × cấp, 50 + 15 × cấp | PD-1032 | Số ghi trong AC hay chỉ trỏ sang BALANCE? | Trỏ sang BALANCE và `hold.json` | Mia |

Việc còn treo từ trước: AC-102D-2-1 ghi [CHỜ H-63] (chơi không cần mạng). Các thẻ trên làm theo «không có mạng thì không có thẻ 💡». Mục 7 và 10 của US còn ghi «Giữ Cổng chưa có mã», cần cập nhật khi sửa.

## 8. Rủi ro
1. **Hai phía khó hơn một phía ở cùng số quái (cao nhất).** Chưa ai đo. Một bé được che bằng luật một phía mỗi đợt; đội 2 bé là chỗ đáng lo. Đ10 đo sớm, song song với phần hình.
2. **Quái vòng quanh Đèn.** Cổng ở mép map nên quái chưa từng phải đi vòng qua vật giữ. Nếu Đ2, Đ3 thấy kẹt thì nới sân trước, sửa luật sau.
3. **Tách tham số làm lệch Giữ Cổng đang chờ chơi thử.** Chặn bằng bảng 54 ván và không cho sửa bài cũ ở Đ1. Nên bắt đầu Đ1 **sau khi** lô sửa cuối của Giữ Cổng đã gộp.
4. **Chơi thử Giữ Cổng làm đổi luật.** Harry chưa chơi thử. Đổi số thì Đèn theo miễn phí; đổi luật trong `hold.ts` thì Đ3 chạy lại.
5. **Hình về trễ.** Mẫu HUD chặn Đ7. Cỡ tin và máy cũ: mục 4, rủi ro thấp khi Đ4 có bài.

## 9. Ma trận AC ↔ thẻ
Sinh bằng script từ cột AC của mục 5.2, đối chiếu với mọi dòng `AC-102D-` trong US: **63 / 63 AC có thẻ, 0 AC thiếu, 0 mã lạ.**

| AC | Thẻ | AC | Thẻ | AC | Thẻ |
|---|---|---|---|---|---|
| 1-1 | Đ9 | 4-2 | Đ2, Đ3, Đ7 | 7-1 | Đ4, Đ12 |
| 1-2 | Đ9 | 4-3 | Đ2, Đ6 | 7-2 | Đ4, Đ12 |
| 1-3 | Đ9 | 4-4 | Đ3 | 7-3 | Đ4, Đ12 |
| 1-4 | Đ4, Đ9, Đ12 | 4-5 | Đ1, Đ3, Đ7 | 7-4 | Đ4, Đ12 |
| 1-5 | Đ1, Đ9 | 4-6 | Đ2 | 7-5 | Đ4, Đ12 |
| 2-1 | Đ4, Đ12 | 4-7 | Đ2 | 7-6 | Đ4, Đ12 |
| 2-2 | Đ4, Đ12 | 4-8 | Đ2, Đ12 | 7-7 | Đ4, Đ12 |
| 2-3 | Đ6, Đ7 | 4-9 | Đ3, Đ10 | 7-8 | Đ4, Đ12 |
| 2-4 | Đ2, Đ10, Đ11 | 5-1 | Đ6, Đ7, Đ8 | 7-9 | Đ5 |
| 2-5 | Đ1, Đ3, Đ11 | 5-2 | Đ6, Đ7, Đ8 | 7-10 | Đ3, Đ4 |
| 2-6 | Đ1, Đ3 | 5-3 | Đ1, Đ3 | 8-1 | Đ4, Đ7, Đ12 |
| 2-7 | Đ5 | 5-4 | Đ7, Đ8, Đ12 | 8-2 | Đ12 |
| 2-8 | Đ4, Đ9, Đ12 | 5-5 | Đ5 | 8-3 | Đ12 |
| 2-9 | Đ10, Đ11 | 5-6 | Đ3 | 8-4 | Đ4, Đ12 |
| 3-1 | Đ7 | 5-7 | Đ3 | 8-5 | Đ4, Đ12 |
| 3-2 | Đ2, Đ3 | 5-8 | Đ3 | 8-6 | Đ12 |
| 3-3 | Đ6, Đ7 | 6-1 | Đ5, Đ8 | 9-1 | Đ6, Đ7 |
| 3-4 | Đ1, Đ3 | 6-2 | Đ5, Đ10, Đ11 | 9-2 | Đ8 |
| 3-5 | Đ3 | 6-3 | Đ5 | 9-3 | Đ6, Đ7, Đ8 |
| 3-6 | Đ6, Đ7 | 6-4 | Đ1, Đ5 | 9-4 | Đ7, Đ8 |
| 4-1 | Đ6, Đ7 | 6-5 | Đ5, Đ12 | 9-5 | Đ12 |

Đếm lại (phải in `63 63 []`):

```
python3 -c "
import re
u=set(re.findall(r'^\| AC-102D-(\d+-\d+) \|',open('Docs/product/US-102-GIU-DEN.md').read(),re.M))
t=open('Docs/tech/TECH-102-GIU-DEN.md').read().split('### 5.2')[1].split('### 5.3')[0]
c={a for r in re.findall(r'^\| Đ\d+ \| ([^|]+)\|',t,re.M) for a in re.findall(r'\d+-\d+',r)}
print(len(u),len(u&c),sorted(u^c))"
```

AC có số chưa đo (2-4, 2-5, 2-9, 6-2) ghi TBD tới khi Đ11 có bảng.

## 10. Chưa kiểm
- Chưa chạy game, chưa chạy bài nào. «Không sửa `world.ts`, `netSnapshot.ts`, `MazeScene.ts`, máy chủ phòng» là kết luận đọc mã; Đ3, Đ4 mà thấy khác thì báo lại, không tự mở rộng.
- Chưa vẽ thử map; điều kiện ở mục 3.2 chưa chứng minh là cùng lúc đạt được.
- Chưa xem bốn hình 💡 đã vẽ. Chưa hỏi Mia, Kane, Dom, Heather.
- Lô sửa phòng của Justin chưa có trong `6c4c0cde`; số dòng ở `session.ts`, `core.mjs` sẽ xê dịch.

## Tư duy phía sau
Nguồn: US-102-GIU-DEN v1.05, BALANCE v1.06, PD-1029..1049, mã `6c4c0cde`. Lựa chọn: một lõi, chế độ là dữ liệu, Đèn kế thừa số của Giữ Cổng rồi đè số khác. Đã loại: chép lõi thành bản riêng cho Đèn (nhanh lúc đầu, nhưng mỗi lỗi phải sửa hai nơi) và đổi tên mọi chữ «gate» thành từ chung (diff lớn, không thêm gì cho bé). Giả định: luật Giữ Cổng đứng yên sau chơi thử; hình về trước lượt 4. Độ tin: cách làm 85 %, công 65 %, cân bằng hai phía 40 %. Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-02 | K-260101-234: mục 7 ghi đã chốt PD-1050..1060 | (PO) Mia |
| v1.00 | 2027-01-02 | K-260101-231: bản đầu; 12 thẻ, Dev 6,75, ma trận 63 AC, 11 câu hỏi kèm mặc định. Thay mục 6, 7.2, 8.2 của TECH-102-GIU-CONG v1.01 | (Tech Lead) Ben |
