Phiên bản: v1.02 · 2027-01-01

# TECH-100-DOI-NGHE · Thiết kế kỹ thuật chọn bé, đổi nghề, Tủ đồ nghề, Phòng Thử Chiêu
Thẻ K-251231-812 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game. Code lõi ở 0.9.9 sau cờ `HERO_PICK_LIVE` (tắt), mở cho bé ở 1.0.0 (PD-756).

Nguồn (31/12/2026): `Docs/product/US-100-DOI-NGHE.md` v1.01 (62 AC) · `Docs/design/CLASS-CHANGE-100.md` v1.00 · PD-755..783 · `EST-098-103.md` v1.00 · `SPRINT-098.md`.
Mã đọc ở `origin/fix/save-guard` @ `2f1b2418`. Nhánh này tách từ `aa8cc46e` và thêm phần chặn ghi đè; `integrate/097-giap` nay ở `f168c8b8`, chỉ hơn `aa8cc46e` một commit test. Số dòng dưới đây theo `2f1b2418`. Tôi đọc mã và dựng thử 152 khung ảnh; chưa chạy game, chưa chạy bộ test.

## 1. Kết luận
1. **Bản lưu:** 5 → 6 một lần ở 0.9.9, bước nâng rỗng, thêm một trường tuỳ chọn `outfits`. Ngoại hình là cờ `look:<bé>`. Đổi nghề là **một lệnh, một lần ghi**: hỏng giữa chừng thì còn nguyên như cũ.
2. **Hình:** chốt **dựng sẵn 24 cặp** như Dom đề xuất, kèm hai điều kiện bắt buộc: để ngoài gói tải chung, và sửa phần tải trước cho chơi offline. Thiếu điều kiện hai thì **mọi bé tải thêm khoảng 88 MB**, không phải 2,8–4,6 MB.
3. **Chơi chung:** không đổi `PROTOCOL_VERSION`, không đổi ảnh trạng thái. Chỉ thêm `lk` tuỳ chọn vào `HeroProfile`.
4. **Công:** lõi 0.9.9 giữ **Dev 6,5**. Phần 1.0.0 là **Dev 13,5**, không phải 8,5 như tôi ước ở EST. 1.0.0 thành khoảng Dev 24 (mục 8).
5. **Hai việc phải làm trước, không đợi đổi nghề:**
   - **Theo mã, bản chạy thử qua mạng nhà nối vào máy chủ tài khoản thật** (tôi chưa gọi máy chủ để kiểm). Trang mở bằng IP nội bộ thì `resolveAccountBase` trả `CLOUD_ACCOUNT_BASE` (`src/app/accountServer.ts:47`). Ai chơi thử bản 0.9.7 trở lên bằng ID thật sẽ đẩy bản lưu số mới lên, và máy đang chạy 0.9.6 không đọc được nữa. Bản thử phải dựng với `VITE_ACCOUNT_BASE` trỏ máy chủ thử, hoặc mở bằng `localhost`.
   - **Lỗi có sẵn ở 0.9.7:** hình Sát Thủ và Dược Sĩ nạp vào bộ nhớ của **mọi** bé, kể cả bé không chơi nghề đó (mục 5.1). Khoảng 98 MB bộ nhớ và 15 MB tải ở bản nét. Sửa 0,25 agent-ngày.

## 2. Trả lời Q-Ben-1..4
| Mã | Trả lời | Bằng chứng |
|---|---|---|
| **Q-Ben-1** `classId` nào theo "nghề lúc tạo"? | **Không chỗ nào cần lưu nghề lúc tạo.** Quà mốc, rương, rơi đồ, rèn đọc nghề lúc nhận, đúng PD-767. Thành tựu và danh hiệu không đọc nghề. Thử Luyện, điểm, ⭐ đã mang mã nghề trong cờ. Chỗ phải sửa vì ngầm hiểu "một nhân vật một nghề": bảng 2.1 | `rewardCommands.ts:286-305`, `:336`, `:345`; `craft.ts:48-52`; `talents.ts:8`, `:63-66`; `mastery.ts:8`; `collection.ts` không có `classId` |
| **Q-Ben-2** máy cũ còn thay đổi chưa đồng bộ? | **Theo luật hiện nay, không thêm.** Máy A mất mạng, B đăng nhập: A có mạng lại thì nhận 409, bị đưa về nhập ID, rồi nhận bản của máy chủ. **Thay đổi của A trong lúc mất mạng bị bỏ**, kể cả lần đổi nghề. Thu hẹp khe này bằng cách đẩy lên ngay sau khi đổi | `accounts.mjs:207`, `:220`; `accountServer.ts:269`, `:283-287`. Hiện ở Làng không tự đồng bộ: `App.ts:523` chỉ cho `title`, `base` |
| **Q-Ben-3** Bệ có đụng golden làng? | **Đặt trong level thì có, nên đặt ở lớp game.** Kịch bản `village-script` chạy thẳng `villageLevel`; thêm vật vào `spawns` là đổi đầu vào của golden. Bệ gồm hình, vùng chạm và nhãn trong `MazeScene`, không nằm trong `src/sim`. Bé đi xuyên qua được | `sim/village.ts:34-65`; `sim/golden/scenarios.ts:43`; mẫu làm sẵn ở lớp game: `game/skillTrial.ts:1-3` |
| **Q-Ben-4** balo quá 200 món? | **Vẫn trả về, không mất.** Số 200 chỉ được kiểm khi nhận đồ đổi. Nó đếm **cả món đang mặc**, nên đổi nghề không làm số đếm tăng, trừ 1–2 món khởi đầu ở lần đầu | `trade.ts:13-23` |

### 2.1 Chỗ phải sửa vì giả định một nghề
Danh sách lấy từ grep `classId` (372 dòng ngoài test, không tính `cheats.ts`). Các dòng khác đọc nghề đang chơi và đúng sẵn.

| Chỗ | Sai gì khi đổi nghề | Thẻ |
|---|---|---|
| `classKit.ts:352-356` `kitSlotFlagDiff` | Chọn một chiêu là xoá 3 ô của mọi nghề khác | DN-5 |
| `characterCommands.ts:105-123` | Đồ khởi đầu chỉ cấp một lần cho nhân vật | DN-3 |
| `equipment.ts:25` `equippedIds`; `trade.ts:102` tự xét riêng; `base.tsx:331` tự xét riêng | Bán hoặc đổi mất đồ của nghề kia | DN-4 |
| `ui/lobby.tsx:589-602` | Tóm tắt gửi phòng chỉ tính lại khi đổi nhân vật hoặc lên cấp. Đổi nghề rồi mở sảnh thì có lúc gửi **nghề mới kèm chỉ số nghề cũ** | DN-6 |
| `MazeScene.ts:239`, `:299-305`, `:733`; khoảng 20 tệp ghép chuỗi `<nghề>_<giới>` | Hình và chân dung theo nghề, mất mặt bé | DN-8 |
| `MazeScene.ts:245-246` bóng ma đua | Kỷ lục cũ hiện hình theo nghề. Giữ nghề lúc lập kỷ lục, thêm `lk` tuỳ chọn | DN-8 |

## 3. Bản lưu
### 3.1 Cấu trúc
```ts
// src/domain/records.ts
export const SAVE_VERSION = 6;               // v6: nghề beastmaster + outfits
const Outfit = z.partialRecord(SlotId, z.string());
outfits: z.partialRecord(ClassId, Outfit).optional().catch(undefined), // trong CharacterRecord
```
| Dữ liệu | Lưu ở đâu | Luật |
|---|---|---|
| Đồ đang mặc | `equipment` như nay | Nguồn duy nhất cho nghề đang chơi |
| Bộ của nghề khác | `outfits[nghề]` = ô → id món | **Không bao giờ có mục của nghề đang chơi.** Chỉ giữ id, không chép món |
| Bé | cờ `look:sua`, `look:bo`, `look:kem`, tối đa một | Vắng thì suy: Hộ vệ → Sữa, Xạ thủ → Bơ, Pháp sư → Kem. Nghề mới mà vắng thì chưa biết bé, giữ hình cũ |
| Giới | `gender` như nay | Đổi được ở Bệ |
| Đồ khởi đầu | cờ `starter_kit:<nghề>` | Cờ `starter_kit` cũ giữ nguyên |
| Ô chiêu, điểm, ⭐, Thử Luyện, sách | cờ và chồng vật phẩm như nay | Không chuyển, không xoá khi đổi nghề |

- **Không** thêm kiểm `outfits` vào `validateData` (`saveBundle.ts:129`). Hàm đó báo lỗi thì `init` khôi phục bản sao cũ (`LocalGameService.ts:57-61`), tức một id thiếu trong Tủ đồ làm bé mất tiến độ. `.catch(undefined)` cũng vì lý do này. Mỗi lần bỏ một id hỏng thì ghi một dòng nhật ký.
- Đây là số bản lưu cuối trước lần deploy 1.0.3 nếu các bản sau chỉ thêm trường tuỳ chọn, vì chưa bé nào có bản 6. Sau deploy, mỗi trường mới phải nâng số.

### 3.2 Nâng lên bản lưu 6 và kho IndexedDB 3
Có hai số khác nhau: **số bản lưu** (`SAVE_VERSION`, hình dạng dữ liệu) và **số cấu trúc kho** (độ dài `SCHEMA_STEPS`). Đối chiếu ở `v0.9.6`, `v0.9.7`, `rc/0.9.8` @ `6b46091e`, `rc/0.9.9` @ `7998cf0b` và `3f806966`; số dòng theo `3f806966`, thư mục `src/`.

| Bản game | Bản lưu | Kho IndexedDB |
|---|---|---|
| v0.9.6 | 4 | 2 |
| v0.9.7, rc/0.9.8 | 5 | 2 |
| rc/0.9.9 | **6** (`domain/records.ts:7`) | **3** (`storage/idbStorage.ts:18-37`, `:57`) |

Thứ tự khi mở game:
1. **Nâng kho 2 → 3** (`idbStorage.ts:55-66`): bước 3 rỗng, dữ liệu không đổi. Thẻ mã cũ đang mở tự đóng kho (`onversionchange`), mở lại bị `VersionError` nên không ghi đè được. Thẻ cũ chưa chịu đóng thì bản mới chờ (`onblocked`). Bản quay lui phải giữ đủ 3 bước (PD-776, PD-855 (f)).
2. **Đọc số bản lưu** (`services/local/LocalGameService.ts:58-62`). Lớn hơn số của app thì chơi trên bản chép trong bộ nhớ, không ghi (PD-761, PD-775).
3. **Nâng dữ liệu** (`LocalGameService.ts:66-78`; `storage/saveBundle.ts:36-87`, `:89-99`): `MIGRATIONS` có 5 bước 1→6. Bước 5 → 6 là `{ from: 5, migrate: (d) => d }` (`saveBundle.ts:82-86`), dùng chung cho Gọi Thú và Tủ đồ. Ba bước 3→4→5→6 đều rỗng nên máy 0.9.6, 0.9.7, 0.9.8 **không ghi lại dữ liệu**, chỉ ghi số mới. **Không** ghi sẵn `look:` hay `starter_kit:<nghề>` lúc nâng: ghi sẵn là gán bé ngầm, trái PD-765.
4. **Ghi `saveVersion` = 6** (`LocalGameService.ts:95`). Từ đó mỗi lần ghi đọc lại số này trong cùng giao dịch; thẻ có số thấp hơn thì huỷ, không ghi gì (`idbStorage.ts:90-108`).

- `outfits` là trường tuỳ chọn của bản lưu 6 (`records.ts:89`), không nâng số nữa.
- Tệp sao lưu số thấp được nâng khi nhập; số cao hơn bị từ chối (`saveBundle.ts:139-140`).

| Hỏng ở đâu | Kết quả | Vì sao |
|---|---|---|
| Tắt máy trong lúc nâng kho | Còn kho 2 nguyên, mở lại nâng lại | Nâng cấu trúc là một giao dịch của IndexedDB |
| Tắt máy trước khi ghi `saveVersion` (từ bản lưu 3, 4, 5) | Mở lại chạy bước rỗng lần nữa, không đổi gì | Bước rỗng không ghi dữ liệu (`LocalGameService.ts:72-73`) |
| Từ bản lưu 1, 2: tắt máy trong `replaceAll`, hoặc ghi lỗi | Dữ liệu cũ còn nguyên, số cũ giữ nguyên, lần mở sau nâng lại | Một giao dịch trên mọi kho; `upgradeUnsaved` (`LocalGameService.ts:64-65`, `:95`) |
| Tắt máy khi đang ghi lệnh đổi nghề | Còn nghề cũ, đồ cũ, chưa nhận đồ khởi đầu | Lệnh ghi một giao dịch `strict` (`idbStorage.ts` `commit`) |
| Hết chỗ, ghi lỗi khi đổi nghề | `SAVE_FAILED`, bộ nhớ không đổi, Bệ hiện câu lỗi | `processor.ts:156-162` |
| Tắt máy sau khi ghi, trước khi đổi hình | Mở lại đúng nghề mới | Hình luôn dựng từ bản lưu |

### 3.3 Lệnh đổi nghề
Một lệnh duy nhất cho nghề, bé và giới:
```ts
{ type: 'character.change', classId?, kid?, gender?, levelId }   // levelId: màn đang đứng
```
Thứ tự trong lệnh, tất cả nằm trong một `ChangeSet`:
1. **Từ chối, không ghi gì:** cờ tắt; `levelId` khác `village` (như `talentRespecPlace`); đổi nghề hoặc bé khi còn lượt dở `active`; còn món đang giữ (`heldItemIds`); nghề đang khoá; nghề mới mà chưa có `look:` và thiếu `kid` (`LOOK_REQUIRED`).
2. Không khác gì hiện tại thì trả `ok`, không ghi. Bấm hai lần không đổi hai lần.
3. Chưa có `look:` thì ghi theo nghề **cũ**, hoặc theo `kid` bé vừa chọn.
4. Cất `outfits[nghề cũ] = equipment`; ghi `starter_kit:<nghề cũ>`.
5. Dựng bộ mới. Từng chơi: lấy `outfits[nghề mới]`. Lần đầu: giữ món dùng chung đang mặc. Xếp **vũ khí trước, khiên sau**, mỗi món qua `canEquip`; món không qua thì để ô trống, không báo lỗi. Xoá `outfits[nghề mới]`.
6. Chưa có `starter_kit:<nghề mới>`: cấp vũ khí (và khiên) khởi đầu, mặc sẵn, ghi cờ. Không cấp bình.
7. `hp = max(1, min(hp, trần mới))`, `mana = min(mana, trần mới)`. Trần tính bằng `characterStats` với `classKit` và `setTier` như lệnh nghỉ (`characterCommands.ts:29`).

Bé chưa đổi nghề mà chỉ đổi mặt cũng bị khoá khi đang dở mê cung. Đây là đúng khung B3 của Dom (một nút Đổi).

### 3.4 Món thuộc bộ khác
Thêm `boundIds(character)` = món đang mặc ∪ mọi món trong `outfits`. Dùng ở mọi chỗ **làm mất món**; `equippedIds` giữ nghĩa cũ ở chỗ chỉ hỏi "đang mặc?".

| Đường | Sửa | Kết quả |
|---|---|---|
| Bán, bán nhanh | `itemCommands.ts:114` | Mã mới `OUTFIT` |
| Tự bán | `autosell.ts:51` | Giữ lại, lý do `outfit` |
| Đổi đồ | `trade.ts:102` | `OUTFIT` |
| Danh sách chọn bán ở balo | `base.tsx:331` | Món mờ, không chọn được |
| Rèn, đổi huy hiệu | Không sửa | Chỉ tiêu nguyên liệu, không tiêu món (`craftCommands.ts:53`, `:79`). Game không có phân giải đồ |
| Mặc đồ tốt nhất | Không sửa | Được mượn món của bộ khác. Id vẫn nằm trong bộ kia nên không mất |

### 3.5 Hai máy cùng ID
| Ca | Kết quả |
|---|---|
| B đăng nhập khi A đang mở, A bấm Đổi | Máy A đổi tại chỗ, đẩy lên thì nhận 409, không ghi; A về màn nhập ID, sau đó nhận bản của B |
| Máy B còn bản cũ hơn | Máy chủ không nhận bản lưu số thấp (`accounts.mjs:232`); app từ 0.9.8 hiện 🔄 (PD-774) |
| Hai bên cùng đổi | Cấp rồi EXP cao hơn thắng, bằng nhau thì bản mới hơn thắng (`accountServer.ts:256-259`). Đổi nghề không tăng EXP nên **có thể thua** bản kia. Một phiên mỗi ID làm ca này hiếm; giữ luật, không thêm |

Bản lưu thêm khoảng 3 KB cho `outfits` (tính tay: 5 bộ × 12 ô × ~50 byte). Kiểm bằng AC-100-8-9.

## 4. Đổi nghề trong app
`App.changeHero()` làm đúng thứ tự: gửi lệnh → cập nhật hồ sơ phòng → đẩy lên máy chủ → dựng lại cảnh Làng.

- **Dựng lại cảnh thay vì vá hình tại chỗ:** phát lại `startLevel` cho `village`, đặt bé cạnh Bệ. `preload` có sẵn sẽ nạp hình mới và trả bộ nhớ hình cũ (`MazeScene.ts:236-247`). Vá tại chỗ phải sửa vũ khí, chiêu, khung tên, pet, HUD riêng lẻ và dễ sót.
- **Khoá nút Đổi** tính bằng một hàm thuần `changeLock(state)`, giao diện và lệnh dùng chung:

| Trạng thái | Kết quả |
|---|---|
| Đang trong ván chung (`app.party`), kể cả **làng chung** | 🔒 bạn |
| Đang chờ ⏳ (`waitSession`, phòng `waiting` hoặc `started`) | 🔒 bạn |
| Phòng đang đếm 3-2-1 (`room.count`) | 🔒 bạn, để không đổi đúng lúc vào ván |
| Còn lượt dở `active` | 🔒 mê cung + ▶ |
| Có giao dịch `prep`, hoặc cửa sổ đổi đồ đang mở | 🔒 đổi đồ |
| Phòng giữ lại sau ván, chưa bắt đầu (`keptLobby`, `phase: 'lobby'`) | Mở |

Làng chung bị khoá là theo luật có sẵn K-545: trong tổ thì balo và Trấn Phái đều khoá (`App.ts:1002`, `:1030`). Bé muốn đổi thì rời tổ. **Mia xác nhận giúp** vì US không nhắc làng chung.

- **Hồ sơ phòng:** gọi `session.setHero(hồ sơ, tóm tắt)` với cả hai phần **cùng lúc**, trên phiên đang giữ. `sum` ở sảnh phải tính lại khi đổi `updatedAt`, không chỉ khi lên cấp.

## 5. Hình: chốt một cách
### 5.1 Phát hiện đổi cách tính
| Chỗ | Hiện trạng | Hệ quả |
|---|---|---|
| `src/offline.ts:62` | Tải trước **mọi** atlas ở độ nét của máy để chơi offline | Thêm 24 cặp là mỗi bé tải thêm khoảng 88 MB, gần gấp đôi 91 MB hiện nay |
| `AssetLoader.ts:80` `isHeroGroup` | Chỉ biết `guardian`, `mage`, `ranger` | 4 atlas Sát Thủ và Dược Sĩ bị coi là hình chung: nạp lúc mở game, không bao giờ trả. Đặt 24 cặp vào gói `core` kiểu này thì iPad hết bộ nhớ |
| `AssetLoader.ts:134` | Chiêu của hai nghề mới bị coi là chiêu chung | Trang hiệu ứng nạp thừa |
| `build.mjs` (dòng `rmSync(atlasDir…)`) | Luôn dựng lại toàn bộ | Mỗi lần sửa một hình phải chờ dựng cả bộ |

### 5.2 So ba cách
Tôi dựng thử ở 256 px (bản nét): Sát Thủ nam + đầu Bơ (64 khung) và Xạ thủ nam + đầu Sữa (88 khung). KB là trung bình một khung khi nén riêng, dùng để **so tỉ lệ**; trong tờ ảnh thật trung bình 15,8 KB.

| | A. Dựng sẵn cặp | B. Tách lớp sau / đầu / trước | C. Chỉ lưu miếng ảnh khác quanh đầu, ghép trên máy bé |
|---|---|---|---|
| KB mỗi khung (Sát Thủ · Xạ thủ) | 21,1 · 19,8 | thân sau + trước 21,2 · 20,1, chưa kể đầu | 6,8 · 6,3 |
| Đúng hình | Đúng từng điểm | **Sai:** mỗi khung lệch 760 · 615 điểm ảnh so với hình đúng, vì viền tính trên cả hình | Đúng nếu ghép vào ảnh trước khi vẽ |
| Cách vẽ nhân vật | Không đổi | Ba lớp phải đi cùng nhau; lúc tàng hình mờ 50 % thì nhìn xuyên lớp; chớp trắng, khiên, độ sâu đều phải sửa | Không đổi trong ván, nhưng phải thêm bước ghép lúc nạp cho Phaser và cho hình trong giao diện |
| Bộ nhớ khi chơi một mình | Như nay: 18–28 MB | Gần như A cho một bé | Như A, cộng ảnh tạm lúc ghép |
| Trên máy chủ, cả hai độ nét | khoảng +121 MB | khoảng +50 MB cộng đầu | khoảng +39 MB |

**Chốt A.** Lý do: hình đúng, bộ nhớ khi chơi bằng nay, không thêm đường vẽ mới phải thử trên iPad. Cái giá là dung lượng máy chủ, không phải của bé nếu làm đúng 5.3. B bị loại vì sai hình. C để dành: chuyển sang C nếu DN-7 đo ra quá **150 MB** cho cả hai độ nét, hoặc deploy bị từ chối vì dung lượng.

Dung lượng deploy: Vercel ghi giới hạn tải nguồn lên bằng CLI là 100 MB (Hobby), 1 GB (Pro). Mã 0.9.6 đã 140 MB và đang chạy thật, nên có vẻ không vướng mức 100 MB, nhưng **tôi chưa kiểm gói tài khoản**. Sau thay đổi khoảng 275 MB. Jarvis kiểm gói trước 1.0.3.

### 5.3 Làm thế nào
**Ý 3, 4, 5, số bộ nhớ ở cuối mục và thẻ DN-8 đã thay bằng `TECH-100-PAIR-LOAD.md`** (WebP không mất nét, sổ riêng cho hình cặp, thẻ HP-1..6).

1. **Tên hình ở một chỗ.** `heroAtlas(cls, g, look?)`: vắng `look`, hoặc bé đúng nghề gốc thì trả `<nghề>_<giới>` như nay; còn lại trả `<nghề>_<giới>_<bé>`. Nhờ vậy 6 cặp gốc và nhân vật cũ chưa đổi **không lệch điểm ảnh nào**. Cấm ghép chuỗi tên hình ở nơi khác (test quét mã).
2. **Dựng trong bộ nhớ.** Tệp `art/spec/<cặp>.json` ghi `{thân, bé}`; dây chuyền ghép đầu từ khung thân có sẵn. **Không** ghi 5 700 tệp SVG vào git. Góc tóc nối theo tư thế khung trước như ba nghề cũ.
3. **Gói riêng `hero_pairs`**, không nằm trong `core`. `queueHeroAtlases` nạp đúng cặp cần và trả cặp cũ.
4. **Tải trước cho offline có chọn lọc:** mọi atlas không thuộc `hero_pairs` như nay, cộng các cặp của **bé đang có trên máy**. Mỗi bé thêm khoảng 13–16 MB (5 nghề), Gọi Thú thêm khoảng 4 MB. Tạo nhân vật hoặc đổi bé thì gửi lại danh sách.
5. **Thiếu cặp khi mất mạng:** lùi về hình gốc của nghề (đã tải trước), không chặn đổi, không hiện hình tạm. Có mạng thì lần vào màn sau đúng mặt bé.
6. **Màn chọn và Bệ dùng ảnh đứng yên:** một tờ `hero_stills` đủ 36 ảnh, ước dưới 1 MB. Không nạp 6 tờ lớn chỉ để vẽ 6 thẻ.
7. `npm run assets` thêm `--only <atlas>` và không xoá atlas khác. Dựng đủ bộ sẽ lâu gần gấp đôi (6 379 khung thêm 5 700).

**Chơi chung khác cặp:** mỗi máy tải cặp của bạn khi gặp (2,6–5,2 MB). Trong lúc chờ hiện hình gốc của nghề bạn, không hiện hình của chính mình như `MazeScene.ts:301` đang làm. Ba bé khác cặp tối đa khoảng 85 MB bộ nhớ, sáu bé khoảng 170 MB; bù lại sửa 5.1 trả về 98 MB. Đo trên iPad ở cổng G7.

### 5.4 Hai câu chờ Harry (H-60)
Đang làm theo mặc định: **áo màu của nghề, mũ của bé.**

| Harry chọn khác | Phải sửa | Không đổi |
|---|---|---|
| Áo màu của bé | Mỗi thân thêm bảng màu theo bé rồi dựng lại. Vẫn 24 cặp. Khoảng Dev +1, Designer +1. Bệ phải dựa vào icon để phân biệt nghề | Bản lưu, mạng, tên hình, giao diện |
| Mũ của nghề | Vẽ mặt ba bé dưới mũ của từng nghề ở 3 hướng. Designer +2 trở lên, chưa có mẫu nên số yếu; Dev +0,5 | Như trên |

DN-7 dựng **một cặp thật** trước rồi dừng. Chỉ dựng đủ 24 cặp sau khi H-60 có trả lời.

## 6. Chơi chung
| Câu | Trả lời |
|---|---|
| `PROTOCOL_VERSION` | Giữ 6 (`net/protocol.ts:15`); phòng 6 bé vẫn 7 |
| Ảnh trạng thái (`snap`) | Không đổi. Không ai đổi nghề khi World chung đang chạy |
| `HeroProfile` | Thêm `lk: z.string().max(8).optional()`. Dùng chuỗi, không dùng `enum`: giá trị lạ trong `enum` làm máy bỏ cả tin `hello`. Lạ thì coi như vắng |
| Máy 0.9.6 | Bỏ qua `lk` vì schema không `.strict()`, vẽ theo nghề |
| `InfoCard` | **Không** thêm: schema `.strict()` (`protocol.ts:176`), máy cũ sẽ bỏ cả thẻ. Chân dung trong thẻ lấy `lk` từ thành viên phòng |
| Thẻ phòng ở danh sách tìm phòng | Relay chỉ chép `cls`, `g`, `n`, `lv` (`core.mjs:483`), nên hiện hình theo nghề. Chấp nhận, không sửa relay |
| Cờ `hello.f` | Không thêm cờ nào |
| Bấm bắt đầu đúng lúc đổi | Khoá từ lúc đếm 3-2-1. Tin tới muộn hơn: máy bé gửi lại hồ sơ khi vào ván nếu nghề lệch; chủ phòng áp cả bộ qua `applySum` (`link.ts:275-298`) và hình dựng lại khi tên hình đổi |

## 7. Phòng Thử Chiêu
- **Level riêng `practice`** ở `src/sim/practice.ts`, không đụng `village`. Bù nhìn khai báo trong tệp này, không thêm vào danh sách quái: thêm vào đó thì Sổ Quái và bộ sinh màn sẽ thấy nó.
- **Bản lưu y nguyên nhờ một cửa.** `LocalGameService` có chế độ thử: `view()` trả nhân vật tạm, `dispatch()` từ chối **mọi** lệnh. Không chặn lẻ từng chỗ thưởng, lưu, đếm giờ. Xuất bản lưu và đồng bộ đọc từ kho nên không thấy nhân vật tạm (`LocalGameService.ts:158`).
- **Nhân vật tạm:** cấp và chỉ số của bé, nghề đang thử, vũ khí khởi đầu cho mượn, cờ Lối đủ tầng đang mở. Kho chiêu lấy ở cấp cao nhất, còn chỉ số vẫn ở cấp của bé.
- Không thua: đặt bất tử ở lớp game. Không đồng hồ, không nút bình.
- Lượt mê cung dở không bị đụng: `App.play` xoá lượt dở khi vào màn khác Làng (`App.ts:640`), nên phòng thử phải đi đường riêng, **không** gọi `play()`.

## 8. Thẻ dev
Công là agent-ngày, gồm test của chính thẻ. Cột đỏ là test viết đầu tiên và phải đỏ trước khi code.

| Thẻ | Bản | Việc | Công | Sau | Test đỏ đầu tiên |
|---|---|---|---|---|---|
| **DN-0** | 0.9.8 (đề xuất) | `isHeroGroup` và lọc trang hiệu ứng theo danh sách nghề | 0,25 | — | Bé Hộ vệ: danh sách nạp lúc mở không có `assassin_*`, `alchemist_*` |
| **DN-1** | 0.9.9 | `SAVE_VERSION` 6, `outfits`, bước nâng, đo cỡ | 1 | nền Gọi Thú, S98-25, 26 | Bản lưu 4 và 5 mẫu nâng lên 6: mọi trường giống hệt; `outfits` có id hỏng không làm khôi phục bản sao |
| **DN-2** | 0.9.9 | `look.ts`: bé của nhân vật, `heroAtlas`, tạo mới kèm bé | 0,75 | — | Quét nghề × giới × bé: 6 cặp gốc và nhân vật thiếu `look:` trả đúng tên hình cũ |
| **DN-3** | 0.9.9 | Lệnh `character.change` (3.3) | 2 | DN-1, 2 | D1 Hộ vệ → Xạ thủ → Hộ vệ: bộ đồ cũ đủ từng ô, số món chỉ thêm đồ khởi đầu |
| **DN-4** | 0.9.9 | `boundIds` ở bán, tự bán, đổi đồ, balo | 1 | DN-1 | Bán nhẫn thuộc bộ Hộ vệ khi đang là Xạ thủ: bị từ chối `OUTFIT` |
| **DN-5** | 0.9.9 | Ô chiêu theo nghề; test khoá các luật theo nghề đang đúng | 0,5 | — | Hộ vệ chọn 3 ô, sang Xạ thủ chọn 1 ô: 3 cờ của Hộ vệ còn đủ |
| **DN-6** | 0.9.9 | `App.changeHero`, `changeLock`, cờ `HERO_PICK_LIVE`, hồ sơ phòng, đẩy lên máy chủ | 1,25 | DN-3 | Đổi nghề khi giữ phòng: tin `hello` đầu tiên có nghề và tóm tắt **cùng** nghề mới |
| | | **Cộng 0.9.9** | **6,5** | | |
| **DN-7** | 1.0.0 | Dựng cặp: spec ghép, `--only`, gói `hero_pairs`, `hero_stills`, chân dung 36 cặp | 3 | DN-2; đủ bộ chờ H-60 | Spec một cặp: đủ clip và số khung như thân gốc; băm 6 cặp gốc không đổi |
| **DN-8** | 1.0.0 | **Thay bằng HP-2..5, Dev 3,25.** Nạp / trả / tải trước theo bé, `lk`, thay mọi chỗ ghép tên hình | 1,5 | DN-0, 2, 7 | Máy có một bé Sữa: danh sách tải trước không có cặp của Bơ, Kem |
| **DN-9** | 1.0.0 | Màn tạo hai bước (A1, A2) | 1,5 | DN-2, 7 | e2e 667×375: chọn Bơ nữ + Pháp sư, vào Làng đúng bé và nghề |
| **DN-10** | 1.0.0 | Bệ ở Làng, B1–B5, dấu bộ khác C1, C2 | 2,5 | DN-4, 6, 7 | e2e: mở Bệ, xem 6 nghề, đóng: bản lưu y nguyên |
| **DN-11** | 1.0.0 | Phòng thử: level, bù nhìn, chế độ thử của dịch vụ | 2,5 | DN-3 | Trong chế độ thử gửi thưởng, lưu, dùng đồ: kho dữ liệu trước = sau |
| **DN-12** | 1.0.0 | Màn chọn chiêu D1, D2; nối nút "Thử" ở Gợi ý Lối | 1,5 | DN-11 | e2e: từ Gợi ý Lối vào phòng, ra thì về đúng màn đó |
| **DN-13** | 1.0.0 | Bật cờ, 6 nghề theo ba cờ, chạy bản cũ + mới, quét 36 cặp | 1 | tất cả, cổng PD-730 | Tắt một cờ nghề: nghề đó mất ở cả ba nơi, nhân vật cũ của nghề đó vẫn mở được |
| | | **Cộng 1.0.0** | **13,5** | | |

**Vì sao 8,5 thành 13,5:** EST chưa có US và mẫu của Dom. Nay thêm: dựng cặp và tải trước có chọn lọc (+1,5), 13 khung giao diện ở hai cỡ màn (+2), cách ly bản lưu và màn chọn chiêu của Phòng Thử (+1), quét 36 cặp và chạy bản cũ (+0,5).

**Tải:**
| Bản | Dev trước | Dev nay | Nói thẳng |
|---|---|---|---|
| 0.9.9 | 25 (và S99-14 mới thêm, chưa ước) | 25 | **Đầy, chưa quá tải:** dưới mức 28,5 đã làm ở 0.9.7, nhưng không còn chỗ. Đừng nhận thêm giao diện hay hình đổi nghề vào đây. Chỗ nghẽn là `records.ts`, `schemas.ts`: Gọi Thú xong nền rồi DN-1 mới vào |
| 1.0.0 | 19 | 24 | Vừa mức 0.9.7, nhưng QC đã 19,5. Có rủi ro trễ |

Đề xuất cho Jarvis và Mia, không tự đổi lộ trình: nếu H-56 còn chặn hình Gọi Thú khi 0.9.9 chạy thì kéo DN-7 (phần dây chuyền và một cặp thật) sang lúc Dev rảnh đó. Nếu 1.0.0 vẫn trễ, phần tách ra được mà không hỏng đổi nghề là Phòng Thử (DN-11, 12: Dev 4); việc này trái PD-747 nên cần PD mới.

**Thứ tự 0.9.9:** DN-5 và DN-2 làm được ngay. DN-1 sau nền Gọi Thú, rồi DN-3 và DN-4 song song, cuối cùng DN-6. Ben soát DN-1 và DN-3 trước khi gộp.

## 9. AC ↔ thẻ
Đủ 62 AC. Thẻ in đậm chịu trách nhiệm chính.

| AC | Thẻ |
|---|---|
| 1-1, 1-3, 1-4 | **DN-9** |
| 1-2 | **DN-2**, DN-9 |
| 1-5 | **DN-9**, DN-7, DN-8 |
| 1-6 | **DN-2** |
| 1-7 | **DN-6**, DN-9 |
| 2-1 | **DN-1** |
| 2-2 | **DN-8**, DN-2, DN-7 |
| 2-3 | **DN-3** |
| 2-4 | **DN-3**, DN-10 |
| 3-1, 3-2 | **DN-10** |
| 3-3 | **DN-6**, DN-10 |
| 3-4, 3-5 | **DN-3** |
| 3-6 | **DN-3**, DN-10 |
| 4-1, 4-7 | **DN-3** |
| 4-2, 4-3, 4-4, 4-5, 4-6 | **DN-5** |
| 5-1, 5-2, 5-3, 5-4, 5-7 | **DN-3** |
| 5-5, 5-8 | **DN-4** |
| 5-6 | **DN-10**, DN-4 |
| 6-1, 6-4, 6-5, 6-7 | **DN-11** |
| 6-2, 6-3 | **DN-11**, DN-12 |
| 6-6 | **DN-12** |
| 7-1 | **DN-3** (lệnh), DN-6 |
| 7-2, 7-4 | **DN-6**, DN-10 |
| 7-3 | **DN-6**, DN-8 |
| 7-5 | **DN-3**, DN-6 |
| 8-1, 8-2, 8-3 | **DN-8** |
| 8-4, 8-5 | **DN-6** |
| 8-6, 8-7, 8-8, 8-9 | **DN-1** (8-7 đã có mã ở S98-25, chỉ thêm ca bản 5 đè bản 6) |
| 9-1, 9-2 | **DN-13** |
| 9-3 | **DN-7**, DN-13 |
| 9-4 | **DN-8** |
| 10-1, 10-2, 10-3, 10-4, 10-5 | **DN-10**, DN-9, DN-12 (mỗi thẻ tự đo màn của mình) |

**AC cần Celine và Mia sửa chữ:**
- **AC-100-4-1 mâu thuẫn AC-100-3-5.** Đổi qua nghề có trần thấp hơn rồi về thì máu, mana đã bị kẹp nên không giống 100 %. Thêm `hp`, `mana` và cờ `starter_kit:<nghề>` vào danh sách được khác.
- **AC-100-7-2:** ghi rõ làng chung có khoá không. Tôi đang khoá.
- **AC-100-8-6:** trên cùng một máy, số bản lưu là của cả máy. Máy lùi bản thì mọi bé trên máy đó đều hiện lỗi, không riêng bé có Tủ đồ. Dữ liệu vẫn nguyên. Câu "bé khác không bị ảnh hưởng" chỉ đúng với bản tải về từ máy chủ hoặc tệp sao lưu.

## 10. Rủi ro
| Mức | Rủi ro | Cách chặn |
|---|---|---|
| Cao | Bản thử ghi bản lưu số mới lên máy chủ thật (mục 1) | Dựng bản thử với `VITE_ACCOUNT_BASE` riêng, kiểm địa chỉ trước lần thử đầu; Jarvis |
| Cao | Thêm chỗ bán hoặc đổi món mới mà quên bộ khác | Test quét: mọi lệnh đưa món `OWNED` ra khỏi balo phải từ chối `boundIds` |
| Trung bình | iPad thiếu bộ nhớ khi 6 bé khác cặp | DN-0 trước; đo ở G7; quá mức thì bạn dùng hình @1x |
| Trung bình | Hình Gọi Thú chưa đủ thân (18 / 484 khung) | Dây chuyền không phụ thuộc nghề; có thân thì thêm 6 spec. Nghề chưa đủ hình thì không mở (PD-730) |
| Trung bình | Học chéo ở 1.0.1 đưa chiêu nghề khác vào ô | `kitSlotFlagDiff` nhận danh sách chiêu hợp lệ của nghề làm tham số, sau này thêm dòng ngoại |
| Thấp | Bản 3D vẽ theo nghề (`render3d/run.ts:140`) | Ngoài US; giữ nguyên, ghi vào ghi chú phát hành |
| Thấp | Golden đổi | Không thẻ nào sửa `src/sim` trừ tệp mới `practice.ts`. Golden đổi thì dừng và báo |

## Tư duy phía sau
Nguồn: tài liệu và mã ở đầu tệp, 152 khung dựng thử. Lựa chọn: một lệnh ghi một lần thay vì chuỗi lệnh tháo / mặc; giữ hình dựng sẵn nhưng sửa cách tải. Vì sao: mất đồ của bé là lỗi nặng nhất, và chi phí thật của hình nằm ở phần tải trước chứ không ở máy chủ. Giả định: H-60 giữ mặc định, Gọi Thú dùng khung xương Hộ vệ. Độ tin cậy: bản lưu 85 %, chơi chung 80 %, hình 75 % (mới thử 2 cặp nam, chưa đo tờ ảnh thật), công 1.0.0 60 %. Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2027-01-01 | K-260101-50: trỏ phần tải hình cặp và DN-8 sang `TECH-100-PAIR-LOAD.md` | (Tech Lead) Ben |
| v1.01 | 2027-01-01 | K-251231-926: viết lại mục 3.2 theo mã đang dùng (bản lưu 4 → 5 → 6, kho IndexedDB 3 với `SCHEMA_STEPS`, bước rỗng không ghi lại dữ liệu), dẫn tệp:dòng ở `3f806966`. Chỉ tài liệu | (BA) Celine |
| v1.00 | 2026-12-31 | K-251231-812: bản đầu; trả lời Q-Ben-1..4, bản lưu 6, chốt cách ghép đầu, 14 thẻ, 62 AC | (Tech Lead) Ben |
