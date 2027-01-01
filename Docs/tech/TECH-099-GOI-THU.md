Phiên bản: v1.00 · 2027-01-01

# TECH-099-GOI-THU · Kế hoạch kỹ thuật Người Gọi Thú (0.9.9)
Thẻ K-251231-916 (S99-02) · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game. Nghề nằm sau cờ `?cls4`, mặc định tắt.

Nguồn (01/01/2027, `origin/docs/us-093` @ `b57c323d`): `US-099-GOI-THU.md` v1.03 (113 AC) · `GOI-THU-SKILL-NUMBERS.md` v1.00 và `goi-thu/goithu-content.json` (Kane, K-251231-917) · PD-734..754, 777, 782..784, 789, 790 · `SPRINT-098.md` v1.13 · `BALANCE-NEW-CLASSES.md` v1.03 · `TECH-100-DOI-NGHE.md` v1.00 · `EST-098-103.md` v1.00 mục 5 · `TRAN-PHAI-ASCENDANCY.md` v1.07 mục 7.
Mã đọc ở `origin/feat/coop-fix-099` @ `0e75c638` (`c1cf013d` cộng bản sửa tin 16 KB của Justin, K-251231-915). Số dòng theo commit này. Tôi chỉ đọc mã và tính cỡ tin bằng JSON; **chưa chạy game, chưa chạy bộ test**.

## 1. Kết luận
1. **Làm được đủ 113 AC trong 0.9.9, không lùi AC nào.** Phần mã là Dev **18,5** agent-ngày, chia 13 thẻ GT-1..GT-13, đường găng khoảng 8,5. Con số này chia lại từ EST-098-103, không phải ước mới.
2. **Hai thẻ giao được ngay, chạy song song:** **GT-2** (thú trong sim) và **GT-1** (nền nghề). Cả hai không cần hình, không phụ thuộc số chiêu.
3. **Chỉ viết mới hai hành vi chiêu:** `beast_rush` (thú lao ra cắn rồi tan, đi trên đạn có sẵn) và `beast_call` (thú ở lại, một danh sách nhẹ `World.beasts`). Hai chiêu cây còn lại dùng hành vi có sẵn, chỉ thêm dữ liệu.
4. **Bản lưu 5 → 6 làm ở GT-1, không phải DN-1.** Điểm này **thay** câu «chỉ DN-1 được sửa `SAVE_VERSION`» của TECH-100 mục 3.2. Lý do ở mục 4.
5. **Tin 16 KB không bị đe dọa:** 4 vật thú thêm khoảng 0,15 KB, 24 thú chớp cùng lúc khoảng 1,4 KB.
6. **Không lùi AC, nhưng ba việc không được làm lấn vào 0.9.9:** thú đi theo, có máu, bị quái nhắm (pha 2, 1.1 theo PD-754: phải đổi kiểu mục tiêu của quái, đụng golden); giữ thú khi đổi chủ phòng (PD-746 cho tan sớm); trần 6 thú cho đội 4–6 bé (ván vẫn tối đa 3).
7. **Chặn lúc đóng bản, không chặn lúc code:** hình thật (Dom, Heather) cho GT-11. Số của Kane đã có; năm chỗ phải chỉnh để khớp mã ở mục 5.1.

## 2. Thú pha 1 trong sim
### 2.1 Hai loại thú, hai đường
| | Thú chớp (sói, sói con, thú nhỏ của Còi) | Vật thú (chim, gấu, thú cây, rừng thú, hổ, cây lớn) |
|---|---|---|
| Là gì trong mã | Một `HeroShot` có đích (`home`) | Một phần tử của `World.beasts` |
| Hành vi chiêu | `beast_rush` | `beast_call` |
| Chặn bởi | Tường. Chạm quái hoặc trùm đầu tiên thì cắn rồi tan | Không chặn gì, không bị chặn |
| Lên mạng | Khoá `hs` có sẵn | Khoá mới `bt` |
| Vì sao | Đạn đã có sẵn: quét va chạm, trùm, khiên, công hạ, máy khách vẽ | PD-746: hình và tác dụng phải cùng một nguồn, nên không ghép từ `zoneOn` (sự kiện chỉ phát một lần) |

**Vì sao không dùng thẳng `power_shot` cho sói:** `aimRanged` (`world.ts:1169`) chỉ tìm trong khoảng ±50° trước mặt và ưu tiên hướng nhìn, không chọn «gần nhất, hoà thì `uid` nhỏ» như AC-099-2-1. Đạn cũng bay thẳng, quái đang chạy thì trượt.

### 2.2 Kiểu dữ liệu
```ts
// src/sim/beasts.ts (mới)
export type BeastKind = 'bird' | 'bear' | 'treant' | 'tiger' | 'lifetree' | 'grove'; // CHỈ THÊM CUỐI: chỉ số đi lên mạng
export interface Beast {
  id: number; kind: BeastKind; form: 0 | 1 | 2;   // form = dạng a / b / c theo vũ khí
  seat: number; x: number; y: number; r: number;  // chim: x, y chép từ bé mỗi tick
  from: number; until: number;                    // giờ sim, nên tạm dừng thì không trôi
  every: number; nextAt: number;                  // nhịp; 0 = không có nhịp
  dmg: number;                                    // chốt lúc gọi = atk × damageMul
  pull: number; rootMs: number; markMul: number;
  heal?: { pct: number; every: number; from: number }; // đúng kiểu của slowZones.heal
  rooted: Set<number>;                            // thú không có nhịp: mỗi quái trúng đòn và bị trói 1 lần
  element?: string; fx: string;
}
// World: readonly beasts: Beast[] = [];
// HeroShot thêm tuỳ chọn: home?: uid (-1 = trùm), cubMul?: hệ số sói con đẻ khi cắn trúng, whistle?: true
// combat.json: beasts: { perHero: 2, perGame: 4 }   // schema tuỳ chọn
```

### 2.3 Vòng đời vật thú
| Bước | Luật |
|---|---|
| Gọi | Điểm đặt như `slow_zone`: trước mặt `aheadTiles`; trúng tường thì đặt tại chỗ bé |
| Trần | Trước khi thêm: bé đã có 2 thì bỏ con cũ nhất của bé; ván đã có 4 thì bỏ con cũ nhất của ván. «Cũ nhất» = đứng trước trong mảng. Gấu của nút `he1.f0` cũng tính. Rừng Thú (`grove`) nằm trong danh sách để hình và tác dụng đi cùng nhau, nhưng **không tính vào trần**: US mục 1 không gọi nó là vật thú |
| Mỗi tick | `if (this.beasts.length) updateBeasts(this)`, đặt **ngay trước** `updateStrikes()` trong `World.step`. Bỏ con hết hạn trước, rồi mới cho tác dụng |
| Tan ngay | Chủ ngã hoặc `removed` (kiểm đầu tick); `respawnHero`, `respawnParty` xoá mảng. Đổi map là World mới nên tự hết |
| Tan là sạch | Đòn của thú đẩy vào `strikes` với `at = time`, xử lý cùng tick. Không hẹn giờ trước, nên không còn đòn «mồ côi» sau khi thú tan |

### 2.4 Từng tác dụng dùng lại gì
| Tác dụng | Cách làm | Chú ý |
|---|---|---|
| Hổ, Rừng Thú đánh theo nhịp | Mỗi nhịp đẩy một `strike` tâm tại thú, bán kính của thú, kèm `stunMs` | **Không** dùng `rain`: nó xếp sẵn mọi đợt lúc gọi, thú tan sớm thì đòn vẫn rơi (sai AC-099-2-4, 2-5, 2-6). Đi qua `strikes` nên trúng cả trùm, khiên trùm vẫn chặn (AC-099-6-1). Thêm sự kiện `beastAct` để hình hổ vung tay |
| Gấu kéo | Tách đoạn `pull` trong `updateStrikes` thành hàm `pullTo`, hai nơi gọi chung | Không gọi `hitEnemy(0)`: hàm đó luôn trừ ít nhất 1 máu. Quái cầm khiên không bị kéo (luật có sẵn). Trùm không bị kéo |
| Trói | `stunEnemy`. Thú có nhịp: trói ngắn theo nhịp. Thú không nhịp (thú cây, cây lớn, chim dạng c): mỗi quái một lần khi vào vùng (`rooted`) | Bài kiểm dữ liệu: giây trói ≤ 70 % nhịp, để quái không đứng im suốt |
| Hồi của thú cây, cây lớn | Đưa `heal` vào `updateHealZones` cùng `slowZones` | Mỗi nhịp mỗi bé nhận một mức lớn nhất, không cộng đôi với Vùng Hồi của Dược Sĩ. Hàm đó lấy nhịp của vùng **đầu tiên**, nên mọi `healEveryMs` phải **bằng nhau**. Dược Sĩ đang 500, Kane ghi 1000: xem 5.1 |
| Dấu của chim | Không lưu trên quái. `markFor(quái)` hỏi «có chim nào phủ không», lấy mức lớn nhất | Tự nhiên đúng «tối đa 1 dấu», hai chim vẫn +6 %. Nhân ở `hitEnemy` và `BossBase.takeHit`, bỏ qua đòn cỗ máy và nhịp độc. Chưa mua `loi2.1` thì mức là 0 |
| Soi bẫy, quái ẩn | Chỉ lớp vẽ: bẫy pha `hidden`, quái `e.hidden` trong tầm chim | Sim và mạng không đổi |
| Hệ Sinh Vật | Vòng khắc chế đã có `sinhvat` đúng chỗ (mạnh với Ám, yếu với Độc) | `elementGearMul` (`world.ts:1876`) ghi cứng `am`, `doc`: thêm `sinhvat`, nếu không thì bộ 6 món không có tác dụng |

**Quái có nhắm thú không:** không. `pickTarget` trả về `Hero` và giữ nguyên một chữ; thú không nằm trong `targetPool`. Đây là ranh giới với pha 2.
**Công hạ, EXP, nhiệm vụ:** mọi đòn mang `seat` của bé gọi. Đòn đi qua `hitEnemy` có `kitDmgMul` và buff của bé, khác đòn pet (`noKit`).

### 2.5 Golden và bitparity: điều kiện thành bài kiểm
| # | Điều kiện | Bài kiểm |
|---|---|---|
| G1 | 5 nghề cũ giống từng bit | `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1` xanh ở GT-1, 2, 3, 5 |
| G2 | Không tạo lại golden; chỉ thêm `beastmaster: 'wand'` vào bảng `WEAPON` của `scenarios.ts:15` | `git diff --stat <mốc> -- src/sim/golden` = 1 dòng. Mốc là `v0.9.8`; **chưa có tag này**, tới lúc đó dùng `origin/rc/0.9.8` |
| G3 | Không có thú thì không chạy nhánh mới | `beastsParity.test.ts`: chạy 5 nghề bằng bot, hàm `updateBeasts` bị thay bằng hàm ném lỗi, ván vẫn xong |
| G4 | Thú không rút `rng` khi chưa trúng ai | Gọi đủ 6 loại thú trong phòng trống 10 giây: số kế tiếp của `rng` giống ván không gọi |
| G5 | `pullTo` không đổi Lốc Dao | Test có sẵn của Sát Thủ xanh, không sửa test |
| G6 | Tất định | Hai ván cùng hạt giống, cùng input, 3 bé Gọi Thú: băm trạng thái trùng |
| G7 | Ảnh mạng của phòng không có Gọi Thú y như trước | Chạy 60 giây với 3 nghề cũ: không ảnh nào có khoá `bt` |

## 3. Chơi chung
### 3.1 Thú trong ảnh trạng thái
- Khoá mới `bt`: danh sách `[id, loại, dạng, ghế, x, y, hạn, bán kính]`, thay nguyên khối khi đổi, như `bd`. Chỉ ghi khi ván **đã từng** có thú; thú cuối tan thì gửi `[]` một lần.
- **Chim gửi x = y = 0**, máy nhận lấy vị trí bé chủ. Gửi vị trí thật thì danh sách đổi mỗi ảnh, 20 lần một giây.
- Máy khách chỉ vẽ khi thú còn trong `bt` **và** chưa quá hạn. Hai điều kiện này cho đúng AC-099-2-10: không có hình mà hết tác dụng.
- **Cỡ tin** (đếm byte JSON): 4 vật thú 141 byte với 7 trường, khoảng 150 với 8. 24 thú chớp cùng lúc là khoảng 1 400 byte với mã hiệu ứng của Kane (`kit_beastmaster_sinhvat_40`). Tổng khoảng 1,5 KB, dưới trần 2 KB của AC-099-9-7. Không gắn thêm hậu tố vũ khí vào `fx`.
- Ghép với bản sửa K-251231-915: `splitSnap` giữ `bt` ở phần đầu, không chia. Khi quá trần nó bỏ dần `ex`, `hs`, `pr`. Thú chớp có thể mất hình một ảnh rồi hiện lại; đòn vẫn đủ vì chủ phòng tính. **Không thêm `bt` vào danh sách được bỏ.**

### 3.2 Đổi chủ phòng
- `promoteMirror`: `w.beasts.length = 0`. Ảnh mạng thiếu sát thương, nhịp, sức kéo nên không dựng lại được; giữ lại là đúng lỗi PD-746 cấm.
- Hồi chiêu và mana đã có trong bản ghi bé (`cd`), giữ nguyên.
- Máy khách khác: ảnh đầy đủ của chủ mới không có `bt` nên thú tan.
- Mã thú ở chủ mới đếm lại từ đầu. Lớp vẽ nhận diện bằng `id` **kèm** `hạn`, tránh lặp lỗi vật bổ trợ vô hình (K-892, H1).

### 3.3 Cờ `cls4` và máy cũ
Cờ đã có sẵn ở `protocol.ts:33` và `session.ts`, gửi trong `hello.x`; `room.ts:188` gộp vào `f` của thành viên. Còn thiếu: `App.cls4` đọc `?cls4` và luật phòng. `PROTOCOL_VERSION` giữ 6, relay không đổi.

| Ai | Chuyện gì xảy ra | Kết quả |
|---|---|---|
| Chủ mới, khách 0.9.6 / 0.9.8 hoặc mới nhưng tắt cờ | Khách không có `cls4` | `cls4ForParty` sai: ghế Gọi Thú hiện 🔒, ván không bắt đầu |
| Chủ 0.9.6 / 0.9.8, khách mới là Gọi Thú | `SeatBase.weapon` của máy cũ là danh sách đóng, nên máy cũ **bỏ cả tin `hello`** có `whistle`; ghế đó trống tên, không có tóm tắt | `starter` trả rỗng vì thiếu `sum`: không bắt đầu, không treo. Khách nhận `hello` của chủ thì `cls4HostLock` khoá thẻ và tự đổi bé khác, như `cls3` |
| Gọi Thú được mời vào giữa ván, hoặc máy cũ được mời vào tổ có Gọi Thú | Máy cũ từ chối tin `seat` / `start` | `classBlocked` ở `partyInvite.tsx` chặn lời mời, icon 🔄 |
| Cả phòng có cờ | | Chơi bình thường |

**Luật này đang viết lặp ở 5 tệp** (`lobby.tsx`, `partyInvite.tsx`, `nextRound.ts`, `victory.tsx`, `summary.ts`). Thẻ GT-4 gom thành một bảng `nghề → cờ` và một hàm `classesForParty`; `cls2ForParty`, `cls3ForParty` thành vỏ gọi lại, test cũ giữ nguyên. Không gom thì rất dễ sót một chỗ, và chỗ sót là máy cũ nhận tin lạ.

### 3.4 Giới hạn trên dây phải nhớ
`SkillWire`: mã chiêu ≤ 40 ký tự (`kit_beastmaster_sinhvat_10_beaststaff` = 37, **không còn chỗ** cho hậu tố dài), tối đa 24 tham số, giá trị chữ ≤ 40. Vượt là chủ phòng bỏ cả tin `hello`. Khoá bằng bài kiểm quét 30 chiêu qua schema.

## 4. Bản lưu 5 → 6
| Việc | Ai | Vào lúc |
|---|---|---|
| `ClassId` thêm `beastmaster`, `SAVE_VERSION = 6`, bước `{ from: 5, migrate: (d) => d }` | **GT-1** | Trước |
| Trường tuỳ chọn `outfits` (`.optional().catch(undefined)`), đo cỡ bản lưu | DN-1 | Ngay sau GT-1, **không** nâng số nữa |

**Vì sao đổi thứ tự so với TECH-100:** nếu GT-1 vào trước mà số vẫn là 5 thì có một quãng game ghi bản lưu «số 5» chứa nghề lạ. Máy 0.9.8 đọc bản đó không thấy «mới hơn», mà thấy **hỏng** (`validateData` báo lỗi), rồi khôi phục bản sao cũ. Nâng số cùng commit với nghề thì 0.9.8 báo đúng «hãy cập nhật game».
**Điều kiện:** không dựng bản thử cho Harry hay Tester giữa GT-1 và DN-1. Một bản 6 chưa biết `outfits` sẽ lặng lẽ bỏ trường đó khi ghi. Lúc này `HERO_PICK_LIVE` tắt nên chưa bé nào có `outfits`; rủi ro thấp.
Trường mới của riêng Gọi Thú: **không có**. Ô chiêu, điểm cây, Thử Luyện, ⭐ đều là cờ mang mã nghề như hai nghề trước.

## 5. Chiêu, vũ khí, đồ, cây
### 5.1 Chiêu: khớp bảng của Kane
Chép số từ `goithu-content.json`. Số không đổi; **tên hành vi đổi như cột giữa**, sửa trong `goithu.py` rồi sinh lại JSON.

| Chiêu | Kane ghi | Dùng trong mã | Ghi chú |
|---|---|---|---|
| Gọi Sói · Nhập môn (`wolf_call_intro`), 🐺 Gọi Sói | `power_shot` | **`beast_rush`** | `power_shot` chỉ ngắm trước mặt và bay thẳng (2.1) |
| 🐺🐺 Bầy Sói | `power_shot`, `count` 3, `cubMul` | **`beast_rush`** | Sói thứ k nhắm quái gần thứ k, thiếu quái thì quay vòng; `spreadDeg` không dùng |
| 🐦 Gọi Chim Sáng | `summon_bird` | **`beast_call`** | `summon: bird`, đi theo bé |
| 🐻 Gọi Gấu | `rain`, `damageMul` 0 | **`beast_call`** | `rain` với sát thương 0 vẫn trừ ít nhất 1 máu. Kéo bằng `pullTo` |
| 🐯 Gọi Thú Lớn, 🌿🐾 Rừng Thú | `rain` | **`beast_call`** | Nhịp = `intervalMs`, tổng đòn như `waves`. Rừng Thú thêm `summon: grove` |
| 🌿🐾 Thú Cây Nở, 🌳 Cây Sinh Mệnh | `slow_zone` | **`beast_call`** | Cần `World.beasts` để tan đúng lúc và hiện ở cả 3 máy |
| 🌿🪢 Roi Dây | `slow_zone` | giữ | `slowMul` 1 hợp lệ (Vùng Hồi đang dùng). Không dùng `root_zone`: nó chỉ bắt **một** quái |
| 🌿↗ Dây Trói Lan | `bounce_shot` | giữ | Nảy không trúng lại quái cũ |

**Năm chỗ Kane chỉnh trong bảng số** (GT-5 cần; GT-1, GT-2 không chờ):
1. Đổi tên hành vi như trên, thêm `summon: grove`.
2. **Nhịp hồi:** `healEveryMs` 1000, `healTeamPct` 0,02 → **500 và 0,01**. Tổng hồi không đổi. Để 1000 thì khi đứng cùng Dược Sĩ, mức hồi của một bên bị gấp đôi hoặc giảm nửa.
3. Trượng: thêm `projectileSpeed`, viết theo khuôn `ranged.flask` (`rangeTiles` 5, `aoeRadius` 64, `aoeMul` 1).
4. Roi: để ở `combat.vinewhip` (đòn cận chiến), không nằm trong `ranged`.
5. Nút Roi Trói cộng 0,5 s thành trói 1000 ms trên nhịp 850 ms: quái thường đứng im mãi. Kane đã nêu; **Mia chốt trước GT-7**.

- **Sói con** (nút `loi1.1`, Bầy Sói): khi cắn trúng, bắn một thú chớp mới từ chỗ cắn vào quái gần nhất, **kể cả chính quái đó**. Dùng `bounces` thì một quái đơn độc chỉ nhận 1 đòn, sai AC-099-5-2.
- **Ô K ở cấp 10:** `defaultOrder` xếp theo thứ tự dòng. Khai `lines: [sinhvat, thucvat]` thì K = Gọi Sói, L = Roi Dây, không cần mã. Dưới cấp 10 `kitBasePool` tự lấy chiêu có `unlock: skill_k_intro`.

### 5.2 Vũ khí
| Vũ khí | Khuôn | Phần mới |
|---|---|---|
| Còi Thú `whistle` | Vũ khí bắn như `wand`, 5 ô | Đạn mang `whistle`; trúng quái hoặc trùm thì `hero.whistleHits++`, đủ 3 thì về 0 và gọi 1 thú chớp nhỏ. Đổi vũ khí hoặc ngã thì về 0, như `clawStreak` |
| Trượng Bạn Thú `beaststaff` | `flask`: đạn nổ vùng `aoeRadius` 64 | Chỉ dữ liệu và `hero.shotRadius` cho nút Chỉ Rộng |
| Roi Dây Leo `vinewhip` | `swordHit` như `cauldron`, `range` 192, cung 100° | `rootMs` tuỳ chọn trong `meleeSwing`, gọi `stunEnemy` sau đòn. Trùm đi nhánh riêng nên không bị trói |

Danh sách vũ khí cận chiến đang ghi cứng ở ba nơi (`world.ts:995`, `world.ts:1490`, `link.ts:763`). GT-3 gom thành một hằng `MELEE_WEAPONS`; quên `link.ts` thì khách cầm Roi bị giật khi đi.

### 5.3 Đồ
- zod 4 bắt `z.record(ClassId, …)` đủ mọi khoá: thêm nghề mà thiếu `itemization.classStats`, `defaultVariant` hoặc một trong 14 công thức `byClass` là **game không nạp được dữ liệu**. Vì vậy mẫu đồ phải vào cùng GT-1, không tách được.
- 22 mẫu: 6 Còi theo vùng, 3 `guide_`, 13 mẫu bộ `beast_friend`. Chép số Dược Sĩ, gắn [TẠM]. Tất cả có `cls4Only`, lọc ở `pickTemplate` (`items.ts:185`).
- Bộ 13 mẫu dùng mốc 2/4/6 và bậc màu có sẵn; thưởng 6 món là `elementDamage` 0,08.
- Sách biến thể: đã giải quyết theo dữ liệu ở 0.9.8 (S99-14, PD-790), chỉ cần kiểm lại.

### 5.4 Cây 16 nút
Chỉ đổi tham số, không có động cơ Lối. **Bẫy:** `talentEffectsOf` cộng mọi nút nhánh Dòng vào một bảng chung.

| Nút | Khoá | Phải làm |
|---|---|---|
| `loi1.1` Sói Con | `jumps` | `lineFx`: chỉ Gọi Sói mốc 10 (không áp nhập môn, Bầy Sói), `cubMul` = 0,5 × `damageMul` |
| `loi1.2` Sói Nhanh | `cdr` | Đổi sang khoá riêng `lineCdr`. Để `cdr` thì **mọi** chiêu hồi nhanh 3 %, sai AC-099-8-4 |
| `loi1.3` Sói Đàn | `count` | Đổi sang `lineCount`. Để `count` thì `kitCombat` bật `shotAdd` cho đòn thường |
| `loi2.1` Chim Sáng | `mark` (khoá mới) | `lineFx` đưa vào `markMul` của chim |
| `he1.f0`, `he1.f1` | chiêu phụ | `beast_call` gấu 4 s; `slow_zone` trói 3 s |
| `vk1.1` Còi Vang | `range` 0,1 | 5 → 5,5 ô. `range` hiện không chạm đòn thường: thêm vào `shotRange` cho Còi |
| `vk1.2` Còi Gấp | `projSpeed` 0,06 | `hero.projSpeed` có sẵn; sóng còi cũng nhanh theo |
| `vk2.1` Chỉ Thú | `rangedDamage` 0,08 | `basicMul` không tác dụng với vũ khí bắn. Khoá này cộng cả sói chớp khi cầm Trượng; câu mô tả phải nói vậy |
| `vk2.2` Chỉ Rộng | `radius` 0,5 | Thêm `shotRadius` ở `KitCombat`, `KitWire`, `Hero` |
| `vk3.1`, `vk3.f0`, `vk3.f1` | `range`, `dur`, `heal` | Ba tham số của Roi: tầm, `rootMs`, hồi bạn gần khi trúng |
| `ht1.*` | `def`, `baseSpeed`, `hpRegenPct` | Có sẵn |

Mọi trường mới trong `KitWire` phải tuỳ chọn và có trần, vì chủ phòng nhận chúng từ máy khác.

### 5.5 Bảng đang ghi cứng nghề
TypeScript chỉ báo lỗi ở hàng đầu. Các hàng sau **sót thì game vẫn chạy nhưng sai**, nên GT-1 viết một bài kiểm quét: mọi bảng dưới đây có đủ khoá của `ClassId.options`; thẻ nào sửa bảng nào thì bỏ bảng đó khỏi danh sách chờ.

| Nhóm | Chỗ | Thẻ |
|---|---|---|
| `tsc` hoặc lúc nạp tự báo | `CLASS_INFO` (`screens.tsx:37`), `packReveal.ts:20`, `testing/heroes.ts:8`, `golden/scenarios.ts:15`, `itemization.json`, `recipes.json` | GT-1 |
| Đồ, quà | `STARTER_KIT` (`characterCommands.ts:96`), `VARIANT` (`milestone.ts:11`), `pickTemplate` (`items.ts:185`) | GT-1 |
| Vũ khí | `hero.ts:11`, `:12`; `world.ts:995`, `:1490`; `link.ts:763`; `MazeScene.ts:1778` | GT-3 |
| Dây | `protocol.ts:66`; `WEAPONS` (`netSnapshot.ts:69`, chỉ thêm cuối); `summary.ts:18`, `:19` | GT-4 |
| Chiêu theo nghề | `classKit.ts:278`, `:282`, `:298` | GT-5, GT-7 |
| Cây | `RING_LAYOUT`, `RING_ART`, `talentRing.css`, `AUX_PARAM_OF` | GT-7 |
| Màu, icon nghề | `screens.tsx:574`, `:628`, `:648`, `icons.tsx:18`, `teamCard.tsx:10`, `race.tsx:13`, `partyMarks.ts:16`, `:21`, `skillPopupApi.ts:51`, `:69`, `:73`, `:160`, `HudScene.ts:673`, `:692`, `:1074`, `render3d/run.ts:34`, `:35`, `:112`, `:113`, `render3d/models.ts:105` | GT-8 |
| **K-869 nạp hình** | `AssetLoader.ts:81`, `:135`: biểu thức ghi cứng 5 nghề. Sinh từ `ClassId.options`. Thêm nhóm hình thú `beasts`, chỉ nạp khi có bé Gọi Thú. Thiếu thì mọi bé phải nạp hình nghề mới | GT-8 |
| Hiệu ứng | `KIT_FX_RE` (`skillProg.ts:6`: thiếu nghề, hệ `sinhvat`, ba vũ khí), `KILL_ELEMENT` (`CombatFeel.ts:32`), `FxView.ts:314`, clip vũ khí (`ActorView.ts:105-117`) | GT-9 |
| Không sửa | `coopKit.ts:10`, `scenarios.ts:130` (3 nghề gốc là chủ đích); `splashArt.ts:40` dùng tên `summoner_f`, riêng của màn chào | — |

**Dặn Dom:** atlas nhân vật phải tên `beastmaster_m`, `beastmaster_f`, không phải `summoner_*`.

## 6. Thẻ Dev
Công là agent-ngày, gồm test của chính thẻ. Cột đỏ là bài kiểm viết đầu tiên và phải đỏ trước khi code.

| Thẻ | Đợt | Việc | Công | Sau | Bài kiểm đỏ đầu tiên |
|---|---|---|---|---|---|
| **GT-1** | 1 | Nền nghề: `ClassId`, `WeaponType`, bảng dữ liệu, 22 mẫu đồ, `cls4Only`, bản lưu 6, `App.cls4` | 2 | — | Nạp dữ liệu có `beastmaster`: 3 vũ khí, 2 dòng, 14 / 14 công thức; bản lưu 5 nâng lên 6 giống hệt |
| **GT-2** | 1 | Thú trong sim: `beasts.ts`, `beast_rush`, `beast_call`, trần, kéo, trói, dấu, hồi | 2,5 | — | Bé gọi vật thú thứ ba: còn đúng 2, con cũ nhất mất và **lực kéo của nó dừng cùng tick** |
| **GT-3** | 2 | 3 vũ khí trong sim; **đẩy commit kiểu vũ khí trước** (khoảng 0,25) cho GT-5 | 1,5 | GT-1, GT-2 | Còi: 2 đòn trúng và 1 đòn trượt chưa gọi thú; đòn trúng thứ ba gọi đúng 1 con |
| **GT-4** | 3 | Mạng: `bt`, đổi chủ, `classesForParty`, khoá phòng, `KitWire` | 1,5 | GT-3 | Khách lên làm chủ khi gấu đang đứng: 0 thú, quái không bị kéo, hồi chiêu giữ nguyên |
| **GT-5** | 2 | 30 chiêu mốc và chiêu nhập môn | 1,5 | GT-1, GT-2, commit đầu của GT-3, 5 chỗ Kane chỉnh | Cấp 3 bấm K: trừ 12 mana, đúng 1 đòn cắn; cấp 10 ô K là Gọi Sói. 3 vũ khí |
| **GT-6** | 2 | Bộ đồ, rơi, quà, rèn | 0,75 | GT-1 | 5 nghề cũ × mọi nguồn × 10 000 lần: 0 mẫu `cls4Only` |
| **GT-7** | 3 | Cây 16 nút, 4 Thử Luyện, vòng cây | 1,5 | GT-3, GT-5 | Mua Sói Nhanh: Gọi Sói và Bầy Sói hồi nhanh 3 %, **Gọi Gấu không đổi** |
| **GT-8** | 2 | Chọn nghề, HUD, icon, K-869 | 1,5 | GT-1 | Bé Hộ vệ vào màn: danh sách nạp không có `beastmaster_*`, `beasts` |
| **GT-9** | 3 | Hình thú trên map, đạn vũ khí, dấu soi bẫy, mờ, giảm chuyển động | 1,75 | GT-2, GT-3, GT-8 | Gấu có trong danh sách thì có hình; rời danh sách thì mất hình ở khung kế tiếp |
| **GT-10** | 4 | Bot, đo hiệu năng và cỡ tin | 0,5 | GT-4, GT-5 | Bot một mình và 3 bé: gọi thú ≥ 1 lần mỗi ván, 0 lượt kẹt |
| **GT-11** | 4 | Gắn hình thật, bỏ hình mượn | 0,75 | GT-9, hình Dom và Heather | Quét 10 điểm gắn hình: 0 hình mượn, 0 emoji |
| **GT-12** | 4 | e2e chơi chung 3 máy, trễ 220 ms, đổi chủ, máy thiếu cờ | 0,75 | GT-4, GT-7, GT-9 | 3 máy cùng thấy gấu đúng chỗ rồi tan |
| **GT-13** | 5 | Sửa sau đo và sau TC | 2 | GT-10, 11, 12; S99-07, 09 | Theo từng lỗi |
| | | **Cộng** | **18,5** | | |

### 6.1 Tệp đụng
Trong cùng đợt, không hai thẻ nào sửa chung một tệp (kiểm bằng script, mục 8). Tệp test mới không liệt kê.

| Thẻ | Tệp |
|---|---|
| GT-1 | `src/content/schemas.ts` · `src/content/data/classes.json` · `src/content/data/classKit.json` · `src/content/data/combat.json` · `src/content/data/itemization.json` · `src/content/data/weaponTypes.json` · `src/content/data/items.json` · `src/content/data/sets.json` · `src/content/data/recipes.json` · `src/domain/records.ts` · `src/storage/saveBundle.ts` · `src/domain/items/items.ts` · `src/domain/commands/characterCommands.ts` · `src/domain/story/milestone.ts` · `src/domain/testing/heroes.ts` · `src/domain/character/packReveal.ts` · `src/sim/golden/scenarios.ts` · `src/app/App.ts` · `src/ui/screens.tsx` |
| GT-2 | `src/sim/beasts.ts` · `src/sim/skills.ts` · `src/sim/world.ts` · `src/sim/types.ts` · `src/sim/boss/base.ts` |
| DN-2 | `src/domain/character/look.ts` |
| DN-5 | `src/domain/character/classKit.ts` |
| GT-3 | `src/sim/hero.ts` · `src/sim/world.ts` · `src/content/schemas.ts` · `src/content/data/combat.json` · `src/party/link.ts` · `src/game/scenes/MazeScene.ts` · `src/sim/engines/lanesT4.test.ts` |
| GT-5 | `src/content/data/classKit.json` · `src/content/data/skills.json` · `src/domain/character/classKit.ts` |
| GT-6 | `src/content/data/items.json` · `src/content/data/sets.json` |
| GT-8 | `src/ui/screens.tsx` · `src/ui/icons.tsx` · `src/ui/teamCard.tsx` · `src/ui/race.tsx` · `src/ui/registerLobby.css` · `src/app/skillPopupApi.ts` · `src/game/scenes/HudScene.ts` · `src/game/view/partyMarks.ts` · `src/game/assets/AssetLoader.ts` · `src/render3d/run.ts` · `src/render3d/models.ts` |
| DN-1 | `src/domain/records.ts` |
| GT-4 | `src/sim/netSnapshot.ts` · `src/net/protocol.ts` · `src/party/summary.ts` · `src/party/nextRound.ts` · `src/ui/lobby.tsx` · `src/ui/partyInvite.tsx` · `src/ui/victory.tsx` |
| GT-7 | `src/content/data/talents.json` · `src/content/data/talentQuests.json` · `src/content/talentSchemas.ts` · `src/domain/character/talents.ts` · `src/domain/character/classKit.ts` · `src/ui/talentModel.ts` · `src/ui/talentRingLayout.ts` · `src/ui/talentRing.css` |
| GT-9 | `src/game/view/beastView.ts` · `src/game/view/FxView.ts` · `src/game/view/ActorView.ts` · `src/game/view/CombatFeel.ts` · `src/game/view/skillProg.ts` · `src/game/scenes/MazeScene.ts` |
| DN-3 | `src/domain/commands/characterCommands.ts` |
| GT-10 | `src/sim/bot.ts` |
| GT-11 | `src/content/data/skillFx.json` · `src/game/assets/AssetLoader.ts` · `src/game/view/beastView.ts` · `src/game/view/FxView.ts` |
| GT-12 | `tests/e2e/beastmaster.spec.ts` |

Bốn tệp chưa có, sẽ tạo mới: `beasts.ts`, `look.ts`, `beastView.ts`, `beastmaster.spec.ts`.

### 6.2 Thứ tự
| Đợt | Gọi Thú | Đổi nghề (TECH-100) đi kèm được |
|---|---|---|
| 1 | GT-1 ‖ GT-2 | DN-2, DN-5 |
| 2 | GT-3 ‖ GT-5 ‖ GT-6 ‖ GT-8 | DN-1 (sau GT-1) |
| 3 | GT-4 ‖ GT-7 ‖ GT-9 | DN-3 |
| 4 | GT-10 ‖ GT-11 ‖ GT-12 | DN-4, rồi DN-6 (chung `lobby.tsx` với GT-4 nên phải sau) |
| 5 | GT-13 | |

- **DN-5 phải xong trước GT-5**, vì cùng sửa `classKit.ts`.
- **GT-2 không cần đợi GT-1:** hành vi chiêu không biết nghề. Test gắn một `SkillDef` tự dựng vào bé Hộ vệ. Không chạm `HeroWeapon` ở thẻ này.
- Ben soát trước khi gộp: GT-1 (bản lưu), GT-2 (golden), GT-4 (máy cũ).
- 0.9.9 đã đầy (Dev 25, nay thêm khoảng 1 của S99-15..17). Hình về trễ thì làm GT-11 sau, các thẻ khác không phải chờ.

### 6.3 AC ↔ thẻ
Đủ 113 AC. Thẻ in đậm chịu trách nhiệm chính.

| AC-099- | Thẻ |
|---|---|
| 1-1, 1-6, 1-7 | **GT-1** |
| 1-2, 1-3, 1-4 | **GT-8** |
| 1-5, 1-8 | **GT-8**, GT-1, GT-3 |
| 2-1, 2-2, 2-3, 2-4, 2-5, 2-6, 2-7, 2-8 | **GT-2**; phần ảnh: GT-9 |
| 2-9 | **GT-9**, GT-2, GT-11 |
| 2-10 | **GT-9**, GT-4, GT-12 |
| 3-1, 3-4 | **GT-5** |
| 3-2, 3-3 | **GT-2**; viền ▲ ▽ đã có từ 0.9.6, kiểm ảnh ở GT-8 |
| 3-5 | **GT-9**, GT-11 |
| 4-1, 4-2 | **GT-1** |
| 4-3, 4-4, 4-5, 4-6, 4-7, 4-8 | **GT-3** |
| 5-1, 5-2, 5-3, 5-4, 5-6, 5-7, 5-8, 5-9, 5-10, 5-11, 5-12, 5-13, 5-14, 5-16 | **GT-5**, GT-2 |
| 5-5 | **GT-9** |
| 5-15, 5-17, 5-19, 5-21, 5-23 | **GT-5** |
| 5-18, 5-20 | **GT-5**; e2e: GT-12 |
| 5-22 | **GT-12**, GT-4 |
| 6-1 | **GT-2** |
| 6-2, 6-4 | **GT-3**, GT-5 |
| 6-3 | **GT-2**, GT-12 |
| 7-1, 7-8, 7-12, 7-13 | **GT-1** |
| 7-2, 7-3, 7-4, 7-5, 7-6, 7-9, 7-10, 7-14, 7-15, 7-16, 7-17 | **GT-6** |
| 7-7 | **GT-11** |
| 7-11 | **GT-1** (dữ liệu), GT-6 (rèn 14 ca) |
| 8-1, 8-2, 8-3, 8-4, 8-5, 8-7, 8-11, 8-12, 8-13 | **GT-7** |
| 8-6 | **GT-7**, GT-2 |
| 8-8, 8-9, 8-10 | **GT-7**, GT-3 |
| 9-1 | **GT-5** |
| 9-2, 9-3, 9-9 | **GT-12**, GT-4 |
| 9-4, 9-5, 9-6, 9-8 | **GT-4**, GT-12 |
| 9-7 | **GT-10**, GT-4 |
| 10-1, 10-2, 10-4, 10-5 | **GT-11**, GT-8, GT-9 |
| 10-3, 10-6 | **GT-9** |
| 10-7 | **GT-10** |
| 10-8 | **GT-8** |
| 10-9 | **GT-5**, GT-7 |
| 10-10 | **GT-2** |
| 11-1, 11-2, 11-3 | **Mọi thẻ**; GT-1 và GT-2 chịu chính |
| 11-4 | **GT-13** (Helen đo) |
| 11-5 | **GT-10** |
| 11-6 | **GT-13** (luật tài liệu, Celine giữ) |

## 7. Trả lời Ben trong US-099, và rủi ro
### 7.1 Câu hỏi
| Mã | Trả lời |
|---|---|
| **Q-Ben-1** | Nhận `beastmaster`, `whistle`, `beaststaff`, `vinewhip`. `SAVE_VERSION` 5 → 6, ở GT-1 |
| **Q-Ben-2** | Danh sách nhẹ `World.beasts`, không phải thực thể có máu hay tự đi. Thú chớp là đạn |
| **Q-Ben-3** | `basicMul` không tác dụng, dùng `rangedDamage`. Bán kính cần tham số mới `shotRadius` (5.4) |
| **Q-Ben-4** | Kéo: được, trừ quái cầm khiên. Soi bẫy: chỉ lớp vẽ. Đổi chủ: thú tan. Trần: 2 mỗi bé, 4 mỗi ván, bỏ dòng «≤ 6» |
| **Q-Ben-5** | Ô K nhận Gọi Sói. Nhận tên `cls4Only` và 6 mã Còi theo vùng |
| G1, G2, G5, G6 | Nhận. G4: tinh anh chịu kéo và trói như quái thường |

**Các chỗ [TẠM] (Ben) chốt luôn:** 2-1 đo **từ lúc nhả chiêu**, hình ra cùng tick (chiêu có `castMs` 300 nên đo từ lúc bấm thì không thể ≤ 100 ms). 9-3 lệch ≤ 1 ô: nhận, đo ở GT-12. 9-6: không đổi `PROTOCOL_VERSION`, không trường mới khi không có thú. 9-7 thêm ≤ 2 KB: nhận, ước khoảng 1,5 KB. 9-8: như 3.2.

### 7.2 AC cần Celine sửa chữ (không chặn code)
| AC | Sửa |
|---|---|
| **7-17** | **Trái PD-790:** PD-782 để yên sách đã có, PD-790 đổi cả sách đã có thành trang. GT-6 làm theo PD-790 |
| 2-1 | Ghi «tính từ lúc nhả chiêu» |
| 5-9 | Thêm «trừ quái cầm khiên» |
| 4-5 | «Quái gần nhất» là trong góc ngắm trước mặt, như mọi vũ khí bắn |
| 8-9 | Chỉ Thú cộng cả sói chớp khi cầm Trượng |

### 7.3 Rủi ro
| Mức | Rủi ro | Cách chặn |
|---|---|---|
| **Cao** | `world.ts` (3 344 dòng) là đường nóng của mọi nghề; GT-2, GT-3 đều sửa. Lệch một phép tính là 5 nghề cũ đổi | Mọi nhánh mới nằm sau `beasts.length` hoặc trường tuỳ chọn; G1–G7; GT-2 xong mới tới GT-3 |
| **Cao** | Hình chưa về: 0.9.9 không đóng được, vì AC 10-1 đòi 0 hình mượn | Mã chạy bằng hình mượn sau cờ. Jarvis hỏi Dom ngày có `beastmaster_m/f` và 7 hình thú |
| Trung bình | Kéo và trói chồng nhau làm quái đứng im, game quá dễ | Luật 70 % nhịp ở 2.4; chốt nút Roi Trói; Helen đo |
| Trung bình | Bản thử chạy giữa GT-1 và DN-1, hoặc nối máy chủ tài khoản thật | Mục 4; TECH-100 mục 1 (dựng với `VITE_ACCOUNT_BASE` riêng) |
| Trung bình | Sót một bảng nghề, lỗi im lặng | Bài kiểm quét ở 5.5 |
| Trung bình | 3 bé, 4 thú, nhiều sói trên máy yếu dưới 30 hình/giây | GT-10 đo sớm; gộp hạt khi quá 60 |
| Thấp | Hai nghề hồi khác nhịp làm sai nhịp nhau | Bài kiểm dữ liệu: mọi `healEveryMs` bằng nhau |

## 8. Kiểm
Script đọc mã AC trong US-099 và bảng 6.3, đọc thẻ và tệp trong 6, 6.1: **113 / 113 AC có thẻ, 0 mã thừa, 0 mã trùng; 13 thẻ cộng 18,5; 0 tệp bị hai thẻ cùng đợt sửa chung**.
Chưa kiểm: chưa chạy game, chưa chạy test, chưa đo ảnh mạng thật của ván có thú, chưa xem hình của Dom.

## Tư duy phía sau
Nguồn: US-099, các PD và mã ở đầu tệp. Lựa chọn: một danh sách nhẹ cho thú ở lại, đạn có sẵn cho thú chớp. Vì sao: hình và tác dụng đi cùng nhau là yêu cầu chính của PD-746, và đường đạn đã được thử qua 5 nghề, trùm, khiên, mạng. Phương án bỏ: thực thể có AI (đụng `pickTarget`, golden) và ghép nhiều `slow_zone` (đổi chủ phòng thì hình và tác dụng lệch). Giả định: ván tối đa 3 bé, hình nhân vật dùng khung tên như nghề cũ. Độ tin cậy: sim 85 %, chơi chung 80 %, bản lưu 90 %, công 65 %. Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-251231-916: bản đầu; 13 thẻ, 113 AC, trả lời Q-Ben-1..5, chuyển nâng bản lưu 6 sang GT-1 | (Tech Lead) Ben |
