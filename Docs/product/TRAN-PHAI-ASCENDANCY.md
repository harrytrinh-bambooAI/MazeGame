# Trấn Phái kiểu Ascendancy: cây riêng cho từng nghề, từng bé (TRAN-PHAI-ASCENDANCY)
Phiên bản: v1.00 · 2026-12-29 · (PO) Mia (PO-1) · thẻ K-251229-390 · nhánh docs/us-092
Nguồn: lời Harry 29/12 "làm theo giống Ascendancy của PoE, cho từng class và nhân vật"; `src/content/data/talents.json`, `engines.json`, `src/domain/character/talents.ts` trên `origin/release/0.9.2` (đọc 29/12); GAMEPLAY-NEXT-PLAN §5.2–5.3 (TRAN-PHAI-01); US-093-HARRY-1229 mục 3–4 (4a, 4b); PD-504, PD-516, PD-551..554, PD-559.
Loại: yêu cầu sản phẩm (PO), thay phần "cây" của US-093-4b. Chỉ tài liệu, game không đổi.
Xếp bản: **0.9.3** (Jarvis dời từ 0.9.4 lên, 29/12). Cỡ: **L** (≈ 11 agent-ngày, Ben xác nhận, mục 8).

## 1. Tóm tắt (đọc 30 giây)
- Mỗi nghề (Hộ vệ / Pháp sư / Xạ thủ) có **1 cây riêng, 16 nút, 4 hướng**: 2 hướng là **2 Lối hiện có** (giữ nguyên cỗ máy LAN / TÍCH / CHUỖI và ⭐), 2 hướng mới là **tuyệt kỹ phụ** (1 nút lớn + 2 nút nhỏ rẽ ra).
- Tổng cây = 20 điểm, bé chỉ có **8 điểm** ⇒ không mở hết, buộc chọn. Hai tuyệt kỹ phụ của một nghề **khoá nhau** (chọn 1 trong 2).
- Điểm kiếm bằng hạ boss tinh anh ở cấp 10 / 20 / 30 / 40, **+2 điểm mỗi mốc** (PD-559). Mốc 40 gắn T4, T4 vẫn khoá tới 0.9.7.
- "Từng nhân vật": Bơ / Sữa / Kem không gắn nghề ⇒ **mỗi bé có điểm riêng, cây theo nghề bé đang chọn**; đổi nghề rồi đổi lại thì giữ điểm của (bé, nghề) đó.
- Chỉ học **cấu trúc** Ascendancy (nút lớn / nhỏ, nhánh rẽ, điểm giới hạn, nút khoá nhau). Không dùng tên, hình, cơ chế riêng của PoE.
- Giao diện: **4 tab icon theo hướng**, mỗi tab một hàng ≤ 5 nút, không cuộn, không kéo / phóng (mục 7).

## 2. Luật chung (cụ thể hoá TRAN-PHAI-01, PD-554)
| # | Luật | Ghi chú |
|---|---|---|
| L1 | Cây mỗi nghề = **16 nút**, **4 hướng**, điểm bắt đầu **Tâm** (không phải nút, không mua) | AC-093-4b-1 cũ nói 14–18; chốt 16 |
| L2 | Nút LỚN (`major`): giá **1 hoặc 3**; nút NHỎ (`minor`): giá **1**. T0 của Lối giá 0 (Lối đang chọn, có sẵn) | giữ giá 30 nút cũ, không đổi giá đã LIVE |
| L3 | Hướng **trọn** tốn 2–5 điểm; **hướng Lối = 6** (T0 0 + T1–T3 mỗi 1 + T4 3) là **ngoại lệ có chủ ý**: không đổi giá nút đã chạy ở 0.9.1 / 0.9.2 (PD-560) | AC-4b-2 sửa thành [2,6] |
| L4 | Tổng giá cả cây **20** > 8 ⇒ không mở hết. Điểm có **8** (4 mốc × 2), `spent ≤ earned ≤ 8` | |
| L5 | Mỗi nút mở theo **cấp + Thử Luyện** của mốc (như hiện tại: `gate.level`, `gate.story = TL-<nghề>-<mốc>`) | không thêm điều kiện mới |
| L6 | **Khoá nhau (`excludes`)**: tuyệt kỹ phụ A khoá tuyệt kỹ phụ B và ngược lại; tẩy là gỡ khoá | mới, 1 cặp mỗi nghề |
| L7 | **Hai Lối**: chỉ 1 Lối "đang chọn" (T0, đổi bằng `talent.pick` ở Làng); T1+ của cả hai Lối mua được (như AC-092-4-5) | giữ nguyên |
| L8 | Nút nhỏ **chỉ cộng một chỉ số / tham số có sẵn**, có **trần**; không nút nhỏ nào đổi cơ chế | khớp US-093-4b |
| L9 | Nút lớn của tuyệt kỹ phụ **chỉ dùng hành vi sim có sẵn** (`dash`, `shield`, `slow_zone`, `ice_wall`, `rain`, `root_zone`, `power_shot`, …), qua đường "chiêu lớn Trấn Phái vào kho" đã có ở T4 | ⚑ Ben xác nhận từng hành vi |
| L10 | **Tẩy và đổi điểm: chỉ ở Làng**, miễn phí, không mất đồ / vàng, `earned` không đổi (như hiện tại) | |
| L11 | Tên ≤ 2 từ, 100 % tiếng Việt, đánh dấu "tạm" **ở tài liệu**, không `T.B.D` / `[tạm]` trong dữ liệu (PD-503, PD-549) | |

## 3. Điểm: có được và tiêu (liên kết 4a)
| Mốc | Điều kiện | Điểm kiếm | Tích luỹ | Nút mở theo mốc (mọi nghề) |
|---|---|---|---|---|
| 10 | hạ boss tinh anh mốc 10 | +2 | 2 | T1 hai Lối · tuyệt kỹ phụ **thứ nhất** (1 đ) |
| 20 | hạ boss tinh anh mốc 20 | +2 | 4 | T2 hai Lối · 2 nút nhỏ của tuyệt kỹ thứ nhất |
| 30 | hạ boss tinh anh mốc 30 (Đầm Lầy Sương) | +2 | 6 | T3 hai Lối · tuyệt kỹ phụ **thứ hai** (3 đ) + nút nhỏ |
| 40 | hạ boss tinh anh mốc 40 | +2 | 8 | T4 hai Lối (3 đ) · **vẫn khoá tới 0.9.7** (PD-516) |

- Khi T4 còn khoá, điểm **không bị kẹt**: nút không-T4 tiêu được tối đa 3 (Lối A: T1–T3) + 3 (Lối B) + 5 (tuyệt kỹ phụ lớn hơn; cặp kia bị khoá) = **11 ≥ 8**. Mốc 40 vẫn có chỗ tiêu 2 điểm (T1–T3 Lối còn lại).
- Save đã tiêu nhiều hơn điểm kiếm (do 0.9.1 có sẵn 8): `earned = max(earned, spent)` (giữ quyền lợi, ghi ở AC của 4a).

## 4. Cây Hộ vệ (Sữa) · Kim / Thổ
Kí hiệu: ◆ nút lớn · ○ nút nhỏ · (số) = giá · 🔒 khoá nhau · T4 xám vì khoá tới 0.9.7.

```
                      ┌─ ◆T0 Khiên Nhỏ(0) ─ ◆T1 Khiên Vững(1) ─ ◆T2 Khiên Chồng(1) ─ ◆T3 Khiên Nổ(1) ─ ◆T4 Khiên Bùng(3)   [Lối TÍCH]
                      │
   TÂM ───────────────┼─ ◆T0 Giáo Nhỏ(0) ─ ◆T1 Giáo Nảy(1) ─ ◆T2 Giáo Dài(1) ─ ◆T3 Giáo Lan(1) ─ ◆T4 Giáo Rền(3)           [Lối LAN]
   (điểm bắt đầu)     │
                      ├─ ◆Lao Cứu Bạn(1, cấp 10) ─┬─ ○Đỡ Nhanh(1, cấp 20)          [tuyệt kỹ phụ 1: Cứu Hộ, trọn 3]
                      │                           └─ ○Lao Xa(1, cấp 20)
                      │            🔒 khoá nhau
                      └─ ◆Núi Trấn(3, cấp 30) ────┬─ ○Vùng Rộng(1, cấp 30)         [tuyệt kỹ phụ 2: Núi Trấn, trọn 5]
                                                  └─ ○Quái Chậm(1, cấp 30)
```
```mermaid
flowchart LR
  TAM((Tâm)) --> K0[Khiên Nhỏ 0] --> K1[Khiên Vững 1] --> K2[Khiên Chồng 1] --> K3[Khiên Nổ 1] --> K4[Khiên Bùng 3 T4 khoá]
  TAM --> G0[Giáo Nhỏ 0] --> G1[Giáo Nảy 1] --> G2[Giáo Dài 1] --> G3[Giáo Lan 1] --> G4[Giáo Rền 3 T4 khoá]
  TAM --> C1[Lao Cứu Bạn 1] --> C2(Đỡ Nhanh 1)
  C1 --> C3(Lao Xa 1)
  TAM --> N1[Núi Trấn 3] --> N2(Vùng Rộng 1)
  N1 --> N3(Quái Chậm 1)
  C1 -. khoá nhau .- N1
```
| Nút | Hướng | Loại · giá | Cần (`requires`) · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|---|
| `khien_day_len.t0..t4` | Lối TÍCH | lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** | engines.json (không đổi) |
| `giao_xuyen_nay.t0..t4` | Lối LAN | lớn · 0/1/1/1/3 | như trên | **không đổi** | engines.json |
| `cuu_ho.a` Lao Cứu Bạn | Cứu Hộ | lớn · 1 | Tâm · cấp 10 + TL-guardian-10 | lao tới bạn ngã gần nhất ≤ 8 ô và đỡ dậy; một mình: lao + khiên nhẹ 2 s | `dash` + đỡ dậy có sẵn (⚑ Ben) |
| `cuu_ho.b1` Đỡ Nhanh | Cứu Hộ | nhỏ · 1 | `cuu_ho.a` · cấp 20 | đỡ dậy nhanh hơn ~30 % | tham số |
| `cuu_ho.b2` Lao Xa | Cứu Hộ | nhỏ · 1 | `cuu_ho.a` · cấp 20 | lao xa thêm 2 ô | tham số `dash` |
| `nui_tran.a` Núi Trấn | Núi Trấn | lớn · **3** | Tâm · cấp 30 + TL-guardian-30 · `excludes cuu_ho.a` | vùng 4 ô 6 s: bạn trong vùng nhận ít sát thương hơn, quái chậm | `slow_zone` + `shield` |
| `nui_tran.b1` Vùng Rộng | Núi Trấn | nhỏ · 1 | `nui_tran.a` · cấp 30 | vùng +1 ô | tham số |
| `nui_tran.b2` Quái Chậm | Núi Trấn | nhỏ · 1 | `nui_tran.a` · cấp 30 | quái trong vùng chậm thêm | tham số |
Phong cách (ART-SYNC-01, icon = mô tả = hiệu ứng = hệ): Cứu Hộ = 🏃🛡 Kim, vệt lao bạc nối tới bạn, sao sáng bạc khi bạn dậy · Núi Trấn = ⛰️🏔️ Thổ, núi đá nâu vàng trồi giữa vùng, đất rung nhẹ (tắt rung khi giảm chuyển động).
**3 build mẫu 8 điểm** (chưa T4): **"Khiên Núi"** Khiên T1–T3 (3) + Núi trọn (5) = 8, mốc 30 · **"Hai Lối"** Khiên T1–T3 (3) + Giáo T1–T3 (3) + Lao Cứu Bạn + Đỡ Nhanh (2) = 8 · **"Cứu Hộ Giáo"** Giáo T1–T3 (3) + Cứu Hộ trọn (3) + Khiên T1–T2 (2) = 8.

## 5. Cây Pháp sư (Bé chọn Pháp sư) · Sét / Lửa / Băng-Nước
```
                      ┌─ ◆T0 Sét Nhỏ(0) ─ ◆T1 Sét Nhảy(1) ─ ◆T2 Sét Lan(1) ─ ◆T3 Lưới Sét(1) ─ ◆T4 Sét Phủ(3)          [Lối LAN]
   TÂM ───────────────┼─ ◆T0 Phép Nhỏ(0) ─ ◆T1 Phép Nối(1) ─ ◆T2 Phép Chuỗi(1) ─ ◆T3 Phép Dồn(1) ─ ◆T4 Phép Vòng(3)    [Lối CHUỖI]
   (điểm bắt đầu)     ├─ ◆Tường Băng(1, cấp 10) ──┬─ ○Tường Dài(1, cấp 20)         [tuyệt kỹ phụ 1, trọn 3]
                      │            🔒 khoá nhau   └─ ○Tường Lâu(1, cấp 20)
                      └─ ◆Mưa Phép(3, cấp 30) ────┬─ ○Mưa Rộng(1, cấp 30)          [tuyệt kỹ phụ 2, trọn 5]
                                                  └─ ○Mưa Lâu(1, cấp 30)
```
| Nút | Loại · giá | Cần · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|
| `set_nhay.t0..t4`, `phep_kich_phep.t0..t4` | lớn · 0/1/1/1/3 | như hiện tại | **không đổi** | engines.json |
| `tuong_bang.a` Tường Băng | lớn · 1 | Tâm · cấp 10 + TL-mage-10 | dựng tường băng chặn / làm chậm quái 4 s; một mình: tường che bé | `ice_wall` |
| `tuong_bang.b1` Tường Dài / `b2` Tường Lâu | nhỏ · 1 + 1 | `tuong_bang.a` · cấp 20 | tường dài thêm 1 ô / lâu thêm 2 s | tham số |
| `mua_phep.a` Mưa Phép | lớn · **3** | Tâm · cấp 30 + TL-mage-30 · `excludes tuong_bang.a` | mưa phép rơi vùng 6 s | `rain` |
| `mua_phep.b1` Mưa Rộng / `b2` Mưa Lâu | nhỏ · 1 + 1 | `mua_phep.a` · cấp 30 | vùng +1 ô / lâu thêm 2 s | tham số |
Phong cách: Tường Băng = 🧊 Băng-Nước xanh lơ, tinh thể + giọt nước · Mưa Phép = 🔥 Lửa cam, hạt lửa rơi (giảm chuyển động thì bớt hạt).
**Build mẫu 8 điểm:** **"Mưa Phép"** Phép T1–T3 (3) + Mưa trọn (5) · **"Hai Lối"** Sét T1–T3 (3) + Phép T1–T3 (3) + Tường Băng + Tường Dài (2) · **"Tường Sét"** Sét T1–T3 (3) + Tường trọn (3) + Phép T1–T2 (2).

## 6. Cây Xạ thủ (Bé chọn Xạ thủ) · Thực vật
```
                      ┌─ ◆T0 Dấu Nhỏ(0) ─ ◆T1 Dấu Săn(1) ─ ◆T2 Dấu Dày(1) ─ ◆T3 Dấu Nổ(1) ─ ◆T4 Phát Bắn Hạ Gục(3)    [Lối TÍCH]
   TÂM ───────────────┼─ ◆T0 Hạ Nhỏ(0) ─ ◆T1 Hạ Nối(1) ─ ◆T2 Hạ Dày(1) ─ ◆T3 Hạ Nổ(1) ─ ◆T4 Hạ Rền(3)               [Lối CHUỖI]
   (điểm bắt đầu)     ├─ ◆Bẫy Dây(1, cấp 10) ─────┬─ ○Dây Lâu(1, cấp 20)           [tuyệt kỹ phụ 1, trọn 3]
                      │            🔒 khoá nhau   └─ ○Dây Rộng(1, cấp 20)
                      └─ ◆Phát Xuyên(3, cấp 30) ──┬─ ○Xa Hơn(1, cấp 30)            [tuyệt kỹ phụ 2, trọn 5]
                                                  └─ ○Hồi Nhanh(1, cấp 30)
```
| Nút | Loại · giá | Cần · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|
| `dau_chong.t0..t4`, `ha_mot_no_nhieu.t0..t4` | lớn · 0/1/1/1/3 | như hiện tại | **không đổi** | engines.json |
| `bay_day.a` Bẫy Dây | lớn · 1 | Tâm · cấp 10 + TL-ranger-10 | bẫy dây trói quái 3 s; một mình: trói quái đang áp sát | `root_zone` |
| `bay_day.b1` Dây Lâu / `b2` Dây Rộng | nhỏ · 1 + 1 | `bay_day.a` · cấp 20 | trói lâu thêm 1 s / vùng +1 ô | tham số |
| `phat_xuyen.a` Phát Xuyên | lớn · **3** | Tâm · cấp 30 + TL-ranger-30 · `excludes bay_day.a` | một phát bắn xuyên hàng quái, mạnh | `power_shot` xuyên |
| `phat_xuyen.b1` Xa Hơn / `b2` Hồi Nhanh | nhỏ · 1 + 1 | `phat_xuyen.a` · cấp 30 | tầm +30 % / hồi chiêu −10 % | tham số / chỉ số |
Phong cách: Bẫy Dây = 🌿🔗 Thực vật lục, dây leo · Phát Xuyên = 🌿🏹 Thực vật, vệt lục dài.
**Build mẫu 8 điểm:** **"Phát Xuyên"** Hạ T1–T3 (3) + Phát Xuyên trọn (5) · **"Hai Lối"** Dấu T1–T3 (3) + Hạ T1–T3 (3) + Bẫy Dây + Dây Lâu (2) · **"Thợ Bẫy"** Dấu T1–T3 (3) + Bẫy trọn (3) + Hạ T1–T2 (2).

## 7. Giao diện cho bé (667×375 và 932×430, ngang)
**Đề xuất: chia tab theo hướng. Không kéo, không phóng.** Lý do: bé 5–10 tuổi khó phóng / kéo; cây chỉ 4 hướng, mỗi hướng ≤ 5 nút nên vừa màn ngang không cuộn; tab icon dễ chạm.
```
┌─ ⭐ 5/8 điểm ───────────────────────── 🏘 Tẩy (chỉ ở Làng) ─┐   dải điểm: ⭐ còn / tổng (icon + số)
│ [🛡➕] │   ◆T0 ─ ◆T1 ─ ◆T2 ─ ◆T3 ─ ◆T4🔒                     │   cột trái 4 tab icon hướng (mỗi tab ≥ 48 px)
│ [⚔️↗] │                                                      │   phải: các nút của hướng đang chọn
│ [🏃🛡] │   hướng phụ: ◆ ─┬─ ○                                │   nút lớn ≥ 56 px, nút nhỏ vùng chạm ≥ 44 px
│ [⛰️]  │               └─ ○     (🔒 khoá nhau: tab mờ + 🚫)    │
└───────────────────────────────────────────────────────────────┘
```
- Chạm nút: hiện tên (≤ 2 từ) + giá (icon ⭐ × số) + ▲ Chiến lực (US-093-5); chạm lần 2 = mua. Từ chối hiện **icon lý do** (📜 nhiệm vụ · 🔒 cấp · ⭐ hết điểm · ⛓ thiếu nút trước · 🚫 bị khoá · 🏘 phải ở Làng).
- Nút đã mua sáng, nút mở được viền nhấp nháy nhẹ (tắt khi giảm chuyển động), nút bị khoá xám.
- Tab của hướng bị khoá nhau mờ đi và có 🚫; không ẩn đi để bé thấy còn lựa chọn khác.
- Phương án không chọn (để Harry biết): một sơ đồ cả cây có kéo / phóng. Chỉ làm khi anh muốn; tốn thêm ≈ 3 agent-ngày và rủi ro chạm sai ở màn nhỏ.

## 8. Dữ liệu cần thêm / đổi (để Ben ước)
**`talents.json`** (giữ `budget 8`, `live`, `t4Live`; 30 nút Lối cũ **không đổi id, giá, cổng**):
1. Thêm **2 nhánh phụ mỗi nghề** (6 nhánh) × 3 nút = **18 nút mới** (6 lớn, 12 nhỏ); cây mỗi nghề từ 10 lên 16 nút.
2. `branches[].laneId` thành **tuỳ chọn** (nhánh phụ không có Lối); `nodeState` cần chịu `laneId` rỗng (hiện tìm `engines.lanes` theo `laneId`).
3. Nút thêm: `excludes: string[]` (khoá nhau, trạng thái mới `lock` 🚫), `effect` cho nút nhỏ (`{stat|param, value, cap}`), `skillId` cho nút lớn phụ (chiêu lớn dùng hành vi có sẵn, vào kho như chiêu T4), `icon`.
4. `tier` của nút phụ = mốc (1 hoặc 3), không dùng 0 (T0 bị `nodeState` coi là "Lối đang chọn") và không dùng 4 (khoá).
5. Điểm kiếm theo mốc (4a): `talentPoints.earned`; `spent` vẫn tính từ cờ nút.
**Lưu theo bé:** cờ hiện là `tal:<classId>:<nodeId>` (theo nghề). Cần `tal:<heroId>:<classId>:<nodeId>` hoặc bộ cờ riêng từng bé; điểm `earned` / `spent` theo (bé, nghề). Save cũ: chuyển cờ cũ cho **bé đang chơi** (mặc định tạm), 2 bé kia bắt đầu từ 0. ⚑ Ben xác nhận save hiện giữ cờ theo bé hay theo hồ sơ.
**Chỗ khác:** `engines.json` không đổi · 6 nhánh phụ cần `skills` mới (6 chiêu lớn, dùng hành vi có sẵn) · `characterStats` cho 12 nút nhỏ (có trần) · `talentModel.ts`, `talentTab.tsx` (4 tab) · i18n tên + mô tả ngắn.
**Cỡ việc (đề xuất, Ben xác nhận):** data + hợp đồng ≈ 1,5 · schema / domain (`excludes`, nhánh phụ, theo bé) ≈ 3 · FE tab hướng + icon ≈ 3 · test + cân bằng ±12 % ≈ 2 · QC viết TC ≈ 1,5 ⇒ **≈ 11 agent-ngày, cỡ L**. Rẻ hơn nếu bỏ "theo từng bé" (−1,5) hoặc bỏ `excludes` (−1).

## 9. Tác động golden (phải 0 khác biệt khi cờ tắt)
- Cờ `TALENT_LIVE` đã bật từ 0.9.1 (PD-516). Mọi nút mới chỉ có hiệu lực **sau khi mua**: chưa mua thì sim không đổi (chiêu lớn phụ chỉ vào kho khi có cờ, nút nhỏ chỉ đổi `characterStats` khi có cờ). Ván n=1 trong golden không mua nút nào ⇒ **0 khác biệt**; **không tạo lại `src/sim/golden/*`**.
- Không thêm cỗ máy, không đụng `Math.random` / thứ tự RNG, không đụng `src/sim` ngoài việc đọc chỉ số đã tính (`node tools/check-boundaries.mjs` sạch).
- Kiểm: `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt toàn bộ; thêm ca "bật cờ, mua 0 nút phụ ⇒ trùng bit".

## 10. AC kiểm được bằng máy (thay AC-093-4b-1, 2, 3, 7 và bổ sung; mã AC-TP-n)
| AC | Kiểm được bằng máy |
|---|---|
| AC-TP-1 | `talents.json`: mỗi nghề đúng **16 nút**, đúng **4 nhánh**, trong đó đúng 2 nhánh có `laneId` Lối cũ (id, giá, cổng 30 nút cũ **trùng bản 0.9.2**, kiểm bằng so sánh) |
| AC-TP-2 | Có cả `major` và `minor`; mọi `major` có `cost ∈ {0,1,3}` (0 chỉ T0); mọi `minor` có `cost = 1`; tổng giá cây mỗi nghề = **20 > 8**; giá trọn mỗi nhánh ∈ [2,6] và = 6 chỉ với nhánh Lối |
| AC-TP-3 | Đồ thị: không vòng; mọi nút đi tới được từ Tâm; ≥ 2 nút lớn có ≥ 2 nút con; `requires` chỉ trỏ nút cùng nhánh |
| AC-TP-4 | Khoá nhau: có `A` rồi mua `B` ⇒ từ chối, lý do `lock`, icon 🚫; đối xứng; tẩy xong mua `B` được; đúng 1 cặp `excludes` mỗi nghề |
| AC-TP-5 | Điểm: sau mốc 1/2/3/4 `earned` = 2/4/6/8; `spent ≤ earned`; không mua khi hết điểm (`points`); khi `t4Live=false` tổng giá nút không-T4 mua được (đã trừ cặp khoá) ≥ 8 |
| AC-TP-6 | Mua nút: từ chối khi thiếu nút trước, hết điểm, chưa đủ cấp / Thử Luyện; mỗi lý do trả đúng 1 icon ở bảng mục 7 |
| AC-TP-7 | Tẩy: sau tẩy `spent = 0`, `earned` không đổi, không mất đồ / vàng; tẩy ngoài Làng bị từ chối với 🏘; cờ `mastery:*` và T0 không bị xoá |
| AC-TP-8 | Theo bé: Bơ, Sữa, Kem cùng nghề Hộ vệ mua 3 bộ nút khác nhau ⇒ cờ và điểm không lẫn; đổi nghề rồi đổi lại ⇒ giữ nguyên; save 0.9.2 mở được, không mất điểm (test migration) |
| AC-TP-9 | Nút lớn phụ chỉ dùng hành vi trong danh sách 10 hành vi có sẵn của `skills.json`; nút nhỏ chỉ đổi khoá có trong `characterStats` / `LaneParams`, và không vượt `cap` |
| AC-TP-10 | Giao diện 667×375 và 932×430: 4 tab (`[data-testid=talent-tab]`) rộng ≥ 48 px, nút lớn ≥ 56 px, nút nhỏ vùng chạm ≥ 44 px; tab Trấn Phái **không cuộn dọc, không cuộn ngang**; tên nút chỉ hiện khi chạm; tôn trọng `--sa-*` |
| AC-TP-11 | Tên + chữ: mọi tên nút ≤ 2 từ, 100 % tiếng Việt, không chứa `T.B.D` / `[tạm]`; không chứa danh sách từ cấm của PoE (QC lập, ví dụ tên nút / lớp gốc của game đó) |
| AC-TP-12 | Cân bằng: 3 build mẫu 8 điểm mỗi nghề (mục 4–6) cho **Chiến lực** lệch nhau ≤ 12 % (QC chạy `vitest` mô hình; số ghi vào báo cáo) |
| AC-TP-13 | Đồng bộ icon: mỗi nút lớn phụ, chụp ảnh icon + mô tả + hiệu ứng cạnh nhau cùng hệ (ART-SYNC-01), 667×375, QC đối chiếu |
| AC-TP-14 | Golden: `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt; ca "mua 0 nút phụ ⇒ trùng bit"; `node tools/check-boundaries.mjs` sạch |

## 11. Điểm mở và giả định tạm (PO ghi, không chờ trả lời)
| # | Điểm | Giả định tạm (đã ghi PD-560) | Tin cậy |
|---|---|---|---|
| Q1 | Hướng Lối trọn 6 điểm, vượt "2–5" | Giữ 6, sửa AC thành [2,6]; đổi giá sẽ lệch nút đã LIVE | 80 % |
| Q2 | 2 hướng phụ có phải khoá nhau? | Có (chọn 1), để mỗi nghề có "bản sắc"; bỏ khoá = −1 agent-ngày | 65 % |
| Q3 | 4 hướng hay 5 hướng | 4 hướng × 16 nút (2 Lối giữ nguyên 10 nút ⇒ 5 hướng sẽ ≥ 18 nút) | 70 % |
| Q4 | "Từng nhân vật" | Điểm riêng từng bé, cây theo nghề bé chọn | 75 % |
| Q5 | Tên 6 nút lớn phụ + hành vi sim | Tên tạm ở trên; Ben xác nhận hành vi dùng được cho nghề đó | 60 % |
| Q6 | Giao diện tab, không phóng | Tab theo hướng | 85 % |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu: cây 16 nút / 4 hướng cho 3 nghề (2 Lối giữ nguyên + 2 tuyệt kỹ phụ khoá nhau), điểm 2/mốc, theo từng bé, tab giao diện, dữ liệu + cỡ L, tác động golden, AC-TP-1..14; PD-560 | (PO) Mia (PO-1), K-251229-390 |
