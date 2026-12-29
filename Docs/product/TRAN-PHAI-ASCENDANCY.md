# Trấn Phái kiểu Ascendancy: cây riêng cho từng nghề, từng bé (TRAN-PHAI-ASCENDANCY)
Phiên bản: v1.03 · 2026-12-30 · (PO) Mia (PO-1) · thẻ K-251229-390 + K-251230-426 + K-251230-437 · nhánh docs/us-093
Nguồn: lời Harry 29/12 "làm theo giống Ascendancy của PoE, cho từng class và nhân vật"; `src/content/data/talents.json`, `engines.json`, `src/domain/character/talents.ts` trên `origin/release/0.9.2` (đọc 29/12); GAMEPLAY-NEXT-PLAN §5.2–5.3 (TRAN-PHAI-01); US-093-HARRY-1229 mục 3–4 (4a, 4b); PD-504, PD-516, PD-551..554, PD-559.
Loại: yêu cầu sản phẩm (PO), thay phần "cây" của US-093-4b. Chỉ tài liệu, game không đổi.
Xếp bản: **0.9.3** (Jarvis dời từ 0.9.4 lên, 29/12). Cỡ: **L** (≈ 12 agent-ngày, Ben xác nhận, mục 8).

## 1. Tóm tắt (đọc 30 giây)
- Mỗi nghề (Hộ vệ / Pháp sư / Xạ thủ) có **1 cây riêng, 20 nút, 4 hướng**. **Mọi hướng đều có nút lớn (●), nút nhỏ (·) và ngã rẽ**, kể cả 2 Lối đang LIVE.
- **2 Lối** (giữ id, cổng, cỗ máy LAN / TÍCH / CHUỖI và ⭐ của 5 nút lớn T0–T4): thêm **ngã rẽ ở T2**: 2 nút nhỏ **chọn 1** (khoá nhau). Giá nút lớn **không đổi**; nút nhỏ mới giá 1. Lối trọn = 6 + 1 = **7 ≤ 8**.
- **2 tuyệt kỹ phụ** mỗi nghề (1 nút lớn + 2 nút nhỏ rẽ ra); hai tuyệt kỹ phụ khoá nhau (chọn 1).
- Tổng cây 24 điểm, bé có **8** ⇒ không mở hết. Điểm kiếm bằng hạ boss tinh anh 4 mốc 10 / 20 / 30 / 40, **+2 mỗi mốc** (PD-559); T4 khoá tới 0.9.7.
- **Save bé đã mua: giữ nguyên, không hoàn điểm** (không đổi giá nút cũ; nút nhỏ là nút mới, chưa ai mua).
- Từng nhân vật: **điểm và cây theo (bé, nghề)**; tẩy chỉ ở Làng. Giao diện: 4 tab icon theo hướng (mục 7).
- Chỉ học **cấu trúc** Ascendancy; không dùng tên / hình / cơ chế riêng của PoE.

## 2. Luật chung (cụ thể hoá TRAN-PHAI-01, PD-554)
| # | Luật | Ghi chú |
|---|---|---|
| L1 | Cây mỗi nghề = **20 nút** (12 lớn + 8 nhỏ), **4 hướng**, điểm bắt đầu **Tâm** (không phải nút, không mua) | AC-093-4b-1 cũ nói 14–18; v1.01 chốt 20 vì Lối phải có nút nhỏ + rẽ (Harry); rút xuống 16 nếu bỏ nút nhỏ thứ 2 của tuyệt kỹ phụ (−4) |
| L2 | Nút LỚN (`major`): giá **1 hoặc 3**; nút NHỎ (`minor`): giá **1**. T0 của Lối giá 0 (Lối đang chọn, có sẵn) | giữ giá 30 nút cũ, không đổi giá đã LIVE |
| L3 | Hướng **trọn**: tuyệt kỹ phụ 3 hoặc 5 điểm; **Lối trọn = 7** (T0 0 + T1–T3 mỗi 1 + T4 3 + 1 nút nhỏ) **≤ 8** (PD-560 sửa) | AC-4b-2 sửa thành [3,7]; giá 30 nút lớn cũ giữ nguyên |
| L4 | Tổng giá cả cây **24** > 8 ⇒ không mở hết. Điểm có **8** (4 mốc × 2), `spent ≤ earned ≤ 8` | |
| L5 | Mỗi nút mở theo **cấp + Thử Luyện** của mốc (như hiện tại: `gate.level`, `gate.story = TL-<nghề>-<mốc>`) | không thêm điều kiện mới |
| L6 | **Khoá nhau (`excludes`)**: (a) 2 nút nhỏ rẽ ở T2 của mỗi Lối, chọn 1; (b) tuyệt kỹ phụ A khoá B; tẩy là gỡ khoá | mới: 3 cặp mỗi nghề (2 Lối + 1 phụ) |
| L7 | **Hai Lối**: chỉ 1 Lối "đang chọn" (T0, đổi bằng `talent.pick` ở Làng); T1+ của cả hai Lối mua được (như AC-092-4-5) | giữ nguyên |
| L8 | Nút nhỏ giá 1, rẽ ra từ nút lớn, **chỉ cộng một chỉ số / tham số có sẵn**, có **trần**; không nút nhỏ nào đổi cơ chế | khớp US-093-4b |
| L9 | Nút lớn của tuyệt kỹ phụ **chỉ dùng hành vi sim có sẵn** (`dash`, `shield`, `slow_zone`, `ice_wall`, `rain`, `root_zone`, `power_shot`, …), qua đường "chiêu lớn Trấn Phái vào kho" đã có ở T4 | ⚑ Ben xác nhận từng hành vi |
| L10 | **Tẩy và đổi điểm: chỉ ở Làng**, miễn phí, không mất đồ / vàng, `earned` không đổi (như hiện tại) | |
| L11 | Tên ≤ 2 từ, 100 % tiếng Việt, đánh dấu "tạm" **ở tài liệu**, không `T.B.D` / `[tạm]` trong dữ liệu (PD-503, PD-549) | |

## 3. Điểm: có được và tiêu (liên kết 4a)
| Mốc | Điều kiện | Điểm kiếm | Tích luỹ | Nút mở theo mốc (mọi nghề) |
|---|---|---|---|---|
| 10 | hạ boss tinh anh mốc 10 | +2 | 2 | T1 hai Lối · tuyệt kỹ phụ **thứ nhất** (1 đ) |
| 20 | hạ boss tinh anh mốc 20 | +2 | 4 | T2 hai Lối + 2 nút nhỏ rẽ ở T2 (chọn 1 mỗi Lối) · 2 nút nhỏ của tuyệt kỹ thứ nhất |
| 30 | hạ boss tinh anh mốc 30 (Đầm Lầy Sương) | +2 | 6 | T3 hai Lối · tuyệt kỹ phụ **thứ hai** (3 đ) + nút nhỏ |
| 40 | hạ boss tinh anh mốc 40 | +2 | 8 | T4 hai Lối (3 đ) · **vẫn khoá tới 0.9.7** (PD-516) |

- Khi T4 còn khoá, điểm **không bị kẹt**: nút không-T4 tiêu được tối đa 4 (Lối A: T1–T3 + 1 nhỏ) + 4 (Lối B) + 5 (tuyệt kỹ phụ lớn hơn; cặp kia bị khoá) = **13 ≥ 8**. Mốc 40 vẫn có chỗ tiêu 2 điểm (T1–T3 Lối còn lại).
- Save đã tiêu nhiều hơn điểm kiếm (do 0.9.1 có sẵn 8): `earned = max(earned, spent)` (giữ quyền lợi, ghi ở AC của 4a).

## 4. Cây Hộ vệ (Sữa) · Kim / Thổ
Kí hiệu: ● nút lớn · · nút nhỏ · (số) giá · 🔒 chọn 1 trong 2 (khoá nhau). T4 khoá tới 0.9.7. Lối rẽ ở **T2**.

```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> khien_day_len0["● Khiên Nhỏ (0)"] --> khien_day_len1["● Khiên Vững (1)"] --> khien_day_len2["● Khiên Chồng (1)"] --> khien_day_len3["● Khiên Nổ (1)"] --> khien_day_len4["● Khiên Bùng (3) T4 khoá"]
  khien_day_len2 --> khien_day_lena(["· Nổ Sớm (1)"])
  khien_day_len2 --> khien_day_lenb(["· Nổ Rộng (1)"])
  khien_day_lena -. chọn 1 .- khien_day_lenb
  TAM --> giao_xuyen_nay0["● Giáo Nhỏ (0)"] --> giao_xuyen_nay1["● Giáo Nảy (1)"] --> giao_xuyen_nay2["● Giáo Dài (1)"] --> giao_xuyen_nay3["● Giáo Lan (1)"] --> giao_xuyen_nay4["● Giáo Rền (3) T4 khoá"]
  giao_xuyen_nay2 --> giao_xuyen_naya(["· Nảy Thêm (1)"])
  giao_xuyen_nay2 --> giao_xuyen_nayb(["· Nảy Xa (1)"])
  giao_xuyen_naya -. chọn 1 .- giao_xuyen_nayb
  TAM --> cuu_hoA["● Lao Cứu Bạn (1)"]
  cuu_hoA --> cuu_ho1(["· Lao Nhanh (1)"])
  cuu_hoA --> cuu_ho2(["· Lao Xa (1)"])
  TAM --> nui_tranA["● Núi Trấn (3)"]
  nui_tranA --> nui_tran1(["· Vùng Rộng (1)"])
  nui_tranA --> nui_tran2(["· Quái Chậm (1)"])
  cuu_hoA -. 🔒 khoá nhau .- nui_tranA
```

| Nút | Hướng | Loại · giá | Cần · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|---|
| `khien_day_len.t0..t4` | Lối TÍCH | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `khien_day_len.m2a` Nổ Sớm | Lối TÍCH | · nhỏ · 1 | `khien_day_len.t2` · cấp 20 · `excludes khien_day_len.m2b` | khiên nổ sớm hơn 1 lớp (threshold −1, sàn 1; PD-574) | tham số Lối |
| `khien_day_len.m2b` Nổ Rộng | Lối TÍCH | · nhỏ · 1 | `khien_day_len.t2` · cấp 20 · `excludes khien_day_len.m2a` | vùng nổ rộng thêm nửa ô (radius +0,5) | tham số Lối |
| `giao_xuyen_nay.t0..t4` | Lối LAN | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `giao_xuyen_nay.m2a` Nảy Thêm | Lối LAN | · nhỏ · 1 | `giao_xuyen_nay.t2` · cấp 20 · `excludes giao_xuyen_nay.m2b` | nảy thêm 1 lần (jumps +1) | tham số Lối |
| `giao_xuyen_nay.m2b` Nảy Xa | Lối LAN | · nhỏ · 1 | `giao_xuyen_nay.t2` · cấp 20 · `excludes giao_xuyen_nay.m2a` | nảy xa thêm nửa ô (range +0,5) | tham số Lối |
| `cuu_ho.a` Lao Cứu Bạn | Cứu Hộ | ● lớn · 1 | Tâm · cấp 10 + TL-guardian-10 · `excludes nui_tran.a` | lao tới bạn ngã gần nhất ≤ 8 ô và đỡ dậy; một mình: lao + khiên nhẹ 2 s | `dash` + đỡ dậy có sẵn (⚑ Ben) |
| `cuu_ho.b1` Lao Nhanh | Cứu Hộ | · nhỏ · 1 | `cuu_ho.a` · cấp 20 | chiêu Lao Cứu hồi nhanh hơn 10 % (`cdr` riêng chiêu; PD-572) | tham số |
| `cuu_ho.b2` Lao Xa | Cứu Hộ | · nhỏ · 1 | `cuu_ho.a` · cấp 20 | lao xa thêm 2 ô | tham số |
| `nui_tran.a` Núi Trấn | Núi Trấn | ● lớn · 3 | Tâm · cấp 30 + TL-guardian-30 · `excludes cuu_ho.a` | vùng 4 ô 6 s: bạn trong vùng nhận ít sát thương hơn, quái chậm | `slow_zone` + `shield` (⚑ Ben) |
| `nui_tran.b1` Vùng Rộng | Núi Trấn | · nhỏ · 1 | `nui_tran.a` · cấp 30 | vùng +1 ô | tham số |
| `nui_tran.b2` Quái Chậm | Núi Trấn | · nhỏ · 1 | `nui_tran.a` · cấp 30 | quái trong vùng chậm thêm (`slow` −0,1; PD-577) | tham số chiêu phụ |

Phong cách (ART-SYNC-01): cuu_ho → 🏃🛡 Kim, vệt lao bạc nối tới bạn · nui_tran → ⛰️🏔️ Thổ, núi đá nâu vàng, đất rung nhẹ (tắt khi giảm chuyển động).
**Build mẫu 8 điểm** (chưa T4): **"Khiên Núi"** Khiên T1–T3 (3) + Núi trọn (5) = 8, mốc 30 · **"Hai Lối"** Khiên T1–T3 (3) + Giáo T1–T3 (3) + Nảy Thêm + Lao Cứu Bạn (2) = 8 · **"Cứu Hộ Giáo"** Giáo T1–T3 + Nảy Xa (4) + Cứu Hộ trọn (3) + Khiên T1 (1) = 8

## 5. Cây Pháp sư · Sét / Lửa / Băng-Nước
Kí hiệu: ● nút lớn · · nút nhỏ · (số) giá · 🔒 chọn 1 trong 2 (khoá nhau). T4 khoá tới 0.9.7. Lối rẽ ở **T2**.

```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> set_nhay0["● Sét Nhỏ (0)"] --> set_nhay1["● Sét Nhảy (1)"] --> set_nhay2["● Sét Lan (1)"] --> set_nhay3["● Lưới Sét (1)"] --> set_nhay4["● Sét Phủ (3) T4 khoá"]
  set_nhay2 --> set_nhaya(["· Nhảy Thêm (1)"])
  set_nhay2 --> set_nhayb(["· Sét Xa (1)"])
  set_nhaya -. chọn 1 .- set_nhayb
  TAM --> phep_kich_phep0["● Phép Nhỏ (0)"] --> phep_kich_phep1["● Phép Nối (1)"] --> phep_kich_phep2["● Phép Chuỗi (1)"] --> phep_kich_phep3["● Phép Dồn (1)"] --> phep_kich_phep4["● Phép Vòng (3) T4 khoá"]
  phep_kich_phep2 --> phep_kich_phepa(["· Hạ Nối (1)"])
  phep_kich_phep2 --> phep_kich_phepb(["· Nối Mạnh (1)"])
  phep_kich_phepa -. chọn 1 .- phep_kich_phepb
  TAM --> tuong_bangA["● Tường Băng (1)"]
  tuong_bangA --> tuong_bang1(["· Tường Dài (1)"])
  tuong_bangA --> tuong_bang2(["· Tường Lâu (1)"])
  TAM --> mua_phepA["● Mưa Phép (3)"]
  mua_phepA --> mua_phep1(["· Mưa Rộng (1)"])
  mua_phepA --> mua_phep2(["· Mưa Nhanh (1)"])
  tuong_bangA -. 🔒 khoá nhau .- mua_phepA
```

| Nút | Hướng | Loại · giá | Cần · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|---|
| `set_nhay.t0..t4` | Lối LAN | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `set_nhay.m2a` Nhảy Thêm | Lối LAN | · nhỏ · 1 | `set_nhay.t2` · cấp 20 · `excludes set_nhay.m2b` | nhảy thêm 1 lần (jumps +1) | tham số Lối |
| `set_nhay.m2b` Sét Xa | Lối LAN | · nhỏ · 1 | `set_nhay.t2` · cấp 20 · `excludes set_nhay.m2a` | nhảy xa thêm nửa ô (range +0,5) | tham số Lối |
| `phep_kich_phep.t0..t4` | Lối CHUỖI | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `phep_kich_phep.m2a` Hạ Nối ⛓💀 | Lối CHUỖI | · nhỏ · 1 | `phep_kich_phep.t2` · cấp 20 · `excludes phep_kich_phep.m2b` | hạ quái cũng kích chiêu: `onKill` +1, kích thêm khi hạ quái có quái khác ở gần, mọi tầng (PD-575 v2, PD-578); khác Nối Mạnh: kích NHIỀU lần hơn, không phải mạnh hơn | tham số Lối |
| `phep_kich_phep.m2b` Nối Mạnh ⛓💥 | Lối CHUỖI | · nhỏ · 1 | `phep_kich_phep.t2` · cấp 20 · `excludes phep_kich_phep.m2a` | chiêu kích mạnh thêm ~10 % (burstMul) | tham số Lối |
| `tuong_bang.a` Tường Băng | Tường Băng | ● lớn · 1 | Tâm · cấp 10 + TL-mage-10 · `excludes mua_phep.a` | dựng tường băng chặn / làm chậm quái 4 s; một mình: tường che bé | `ice_wall` (⚑ Ben) |
| `tuong_bang.b1` Tường Dài | Tường Băng | · nhỏ · 1 | `tuong_bang.a` · cấp 20 | tường dài thêm 1 ô | tham số |
| `tuong_bang.b2` Tường Lâu | Tường Băng | · nhỏ · 1 | `tuong_bang.a` · cấp 20 | tường lâu thêm 2 s (`dur` +2000 ms; PD-571) | tham số chiêu phụ |
| `mua_phep.a` Mưa Phép | Mưa Phép | ● lớn · 3 | Tâm · cấp 30 + TL-mage-30 · `excludes tuong_bang.a` | mưa phép rơi vùng 6 s | `rain` (⚑ Ben) |
| `mua_phep.b1` Mưa Rộng | Mưa Phép | · nhỏ · 1 | `mua_phep.a` · cấp 30 | vùng +1 ô | tham số |
| `mua_phep.b2` Mưa Nhanh | Mưa Phép | · nhỏ · 1 | `mua_phep.a` · cấp 30 | Mưa hồi nhanh hơn 10 % (`cdr` riêng chiêu; Mưa không có thời lượng; PD-573) | tham số chiêu phụ |

Phong cách (ART-SYNC-01): tuong_bang → 🧊 Băng-Nước xanh lơ, tinh thể + giọt nước · mua_phep → 🔥 Lửa cam, hạt lửa rơi (giảm chuyển động: bớt hạt).
**Build mẫu 8 điểm** (chưa T4): **"Mưa Phép"** Phép T1–T3 (3) + Mưa trọn (5) = 8, mốc 30 · **"Hai Lối"** Sét T1–T3 (3) + Phép T1–T3 (3) + Nhảy Thêm + Tường Băng (2) = 8 · **"Tường Sét"** Sét T1–T3 + Sét Xa (4) + Tường trọn (3) + Phép T1 (1) = 8

## 6. Cây Xạ thủ · Thực vật
Kí hiệu: ● nút lớn · · nút nhỏ · (số) giá · 🔒 chọn 1 trong 2 (khoá nhau). T4 khoá tới 0.9.7. Lối rẽ ở **T2**.

```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> dau_chong0["● Dấu Nhỏ (0)"] --> dau_chong1["● Dấu Săn (1)"] --> dau_chong2["● Dấu Dày (1)"] --> dau_chong3["● Dấu Nổ (1)"] --> dau_chong4["● Phát Bắn Hạ Gục (3) T4 khoá"]
  dau_chong2 --> dau_chonga(["· Dấu Rộng (1)"])
  dau_chong2 --> dau_chongb(["· Dấu Mạnh (1)"])
  dau_chonga -. chọn 1 .- dau_chongb
  TAM --> ha_mot_no_nhieu0["● Hạ Nhỏ (0)"] --> ha_mot_no_nhieu1["● Hạ Nối (1)"] --> ha_mot_no_nhieu2["● Hạ Dày (1)"] --> ha_mot_no_nhieu3["● Hạ Nổ (1)"] --> ha_mot_no_nhieu4["● Hạ Rền (3) T4 khoá"]
  ha_mot_no_nhieu2 --> ha_mot_no_nhieua(["· Hạ Xa (1)"])
  ha_mot_no_nhieu2 --> ha_mot_no_nhieub(["· Hạ Mạnh (1)"])
  ha_mot_no_nhieua -. chọn 1 .- ha_mot_no_nhieub
  TAM --> bay_dayA["● Bẫy Dây (1)"]
  bay_dayA --> bay_day1(["· Dây Lâu (1)"])
  bay_dayA --> bay_day2(["· Dây Rộng (1)"])
  TAM --> phat_xuyenA["● Phát Xuyên (3)"]
  phat_xuyenA --> phat_xuyen1(["· Xa Hơn (1)"])
  phat_xuyenA --> phat_xuyen2(["· Hồi Nhanh (1)"])
  bay_dayA -. 🔒 khoá nhau .- phat_xuyenA
```

| Nút | Hướng | Loại · giá | Cần · mốc | Hiệu lực [tạm] | Hành vi / chỉ số có sẵn |
|---|---|---|---|---|---|
| `dau_chong.t0..t4` | Lối TÍCH | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `dau_chong.m2a` Dấu Rộng | Lối TÍCH | · nhỏ · 1 | `dau_chong.t2` · cấp 20 · `excludes dau_chong.m2b` | vùng nổ rộng thêm nửa ô (radius +0,5) | tham số Lối |
| `dau_chong.m2b` Dấu Mạnh | Lối TÍCH | · nhỏ · 1 | `dau_chong.t2` · cấp 20 · `excludes dau_chong.m2a` | nổ mạnh thêm ~10 % (burstMul) | tham số Lối |
| `ha_mot_no_nhieu.t0..t4` | Lối CHUỖI | ● lớn · 0/1/1/1/3 | chuỗi như hiện tại · 1/10/20/30/40 | **không đổi** (id, giá, cổng, cỗ máy, ⭐) | engines.json |
| `ha_mot_no_nhieu.m2a` Hạ Xa | Lối CHUỖI | · nhỏ · 1 | `ha_mot_no_nhieu.t2` · cấp 20 · `excludes ha_mot_no_nhieu.m2b` | kích quái kề xa thêm nửa ô (range +0,5) | tham số Lối |
| `ha_mot_no_nhieu.m2b` Hạ Mạnh | Lối CHUỖI | · nhỏ · 1 | `ha_mot_no_nhieu.t2` · cấp 20 · `excludes ha_mot_no_nhieu.m2a` | đạn kích mạnh thêm ~10 % (burstMul) | tham số Lối |
| `bay_day.a` Bẫy Dây | Bẫy Dây | ● lớn · 1 | Tâm · cấp 10 + TL-ranger-10 · `excludes phat_xuyen.a` | bẫy dây trói quái 3 s; một mình: trói quái đang áp sát | `root_zone` (⚑ Ben) |
| `bay_day.b1` Dây Lâu | Bẫy Dây | · nhỏ · 1 | `bay_day.a` · cấp 20 | trói lâu thêm 1 s (`dur` +1000 ms; PD-571) | tham số chiêu phụ |
| `bay_day.b2` Dây Rộng | Bẫy Dây | · nhỏ · 1 | `bay_day.a` · cấp 20 | vùng +1 ô | tham số |
| `phat_xuyen.a` Phát Xuyên | Phát Xuyên | ● lớn · 3 | Tâm · cấp 30 + TL-ranger-30 · `excludes bay_day.a` | một phát bắn xuyên hàng quái, mạnh | `power_shot` xuyên (⚑ Ben) |
| `phat_xuyen.b1` Xa Hơn | Phát Xuyên | · nhỏ · 1 | `phat_xuyen.a` · cấp 30 | tầm +30 % | tham số |
| `phat_xuyen.b2` Hồi Nhanh | Phát Xuyên | · nhỏ · 1 | `phat_xuyen.a` · cấp 30 | hồi chiêu −10 % | tham số |

Phong cách (ART-SYNC-01): bay_day → 🌿🔗 Thực vật lục, dây leo · phat_xuyen → 🌿🏹 Thực vật, vệt lục dài.
**Build mẫu 8 điểm** (chưa T4): **"Phát Xuyên"** Hạ T1–T3 (3) + Phát Xuyên trọn (5) = 8, mốc 30 · **"Hai Lối"** Dấu T1–T3 (3) + Hạ T1–T3 (3) + Dấu Rộng + Bẫy Dây (2) = 8 · **"Thợ Bẫy"** Dấu T1–T3 + Hạ Xa (4) + Bẫy trọn (3) + Hạ T1 (1) = 8

## 7. Giao diện cho bé (667×375 và 932×430, ngang)
**Đề xuất: chia tab theo hướng. Không kéo, không phóng.** Lý do: bé 5–10 tuổi khó phóng / kéo; cây chỉ 4 hướng, mỗi hướng ≤ 7 nút (hàng 5 nút lớn + 2 nút nhỏ rẽ dưới T2) nên vừa màn ngang không cuộn; tab icon dễ chạm.
```
┌─ ⭐ 5/8 điểm ───────────────────────── 🏘 Tẩy (chỉ ở Làng) ─┐   dải điểm: ⭐ còn / tổng
│ [🛡➕] │  ●T0 ─ ●T1 ─ ●T2 ─ ●T3 ─ ●T4🔒                      │   cột trái 4 tab icon hướng (≥ 48 px)
│ [⚔️↗] │                 ├ ·a  (chọn 1)                       │   Lối: rẽ 2 nút nhỏ dưới T2
│ [🏃🛡] │                └ ·b                                  │   nút lớn ≥ 56 px, nhỏ chạm ≥ 44 px
│ [⛰️]  │  hướng phụ: ● ─┬─ ·   (🔒 khoá nhau: tab mờ + 🚫)     │
└───────────────────────────────────────────────────────────────┘
```
- Chạm nút: hiện tên (≤ 2 từ) + giá (icon ⭐ × số) + ▲ Chiến lực (US-093-5); chạm lần 2 = mua. Từ chối hiện **icon lý do** (📜 nhiệm vụ · 🔒 cấp · ⭐ hết điểm · ⛓ thiếu nút trước · 🚫 bị khoá · 🏘 phải ở Làng).
- Nút đã mua sáng, nút mở được viền nhấp nháy nhẹ (tắt khi giảm chuyển động), nút bị khoá xám.
- Tab của hướng bị khoá nhau mờ đi và có 🚫; không ẩn đi để bé thấy còn lựa chọn khác.
- Phương án không chọn (để Harry biết): một sơ đồ cả cây có kéo / phóng. Chỉ làm khi anh muốn; tốn thêm ≈ 3 agent-ngày và rủi ro chạm sai ở màn nhỏ.

## 8. Dữ liệu cần thêm / đổi (để Ben ước) và việc Ben cần trả lời
**`talents.json`** (giữ `budget 8`, `live`, `t4Live`; **30 nút lớn Lối cũ không đổi id, giá, cổng**):
1. **30 nút mới** = 3 nghề × (4 nút nhỏ rẽ T2 của 2 Lối + 2 nhánh phụ × 3 nút); 6 lớn, 24 nhỏ. Cây mỗi nghề từ 10 lên 20 nút.
2. `branches[].laneId` tuỳ chọn (nhánh phụ không có Lối); `nodeState` chịu `laneId` rỗng (hiện tìm `engines.lanes` theo `laneId`).
3. Nút thêm: `excludes: string[]` (khoá nhau, trạng thái mới `lock` 🚫); `effect` cho nút nhỏ (`{param, delta, cap}` lên `LaneParams` của Lối hoặc chỉ số `characterStats`); `skillId` cho nút lớn phụ (vào kho như chiêu T4); `icon`.
4. Nút nhỏ rẽ ở T2: `requires [<lane>.t2]`, `tier 2`, `gate` như T2. Nút phụ: `tier` = mốc (1 hoặc 3), không dùng 0 (`nodeState` coi T0 là "Lối đang chọn") và không dùng 4.
5. Tham số nút nhỏ của Lối cộng vào `LaneParams` đã tính theo tầng, có trần: chỉ khi nút có cờ (chưa mua ⇒ giá trị như cũ).
6. Điểm theo mốc (4a): `talentPoints.earned`; `spent` vẫn tính từ cờ nút.
**Save bé đã mua (cây 0.9.1 / 0.9.2): giữ nguyên, không hoàn điểm.** Lý do: không nút lớn nào đổi giá, id hay cổng; 30 nút cũ giữ cờ `tal:*` hợp lệ; nút nhỏ là nút mới nên chưa ai mua. `spent` cũ ≤ 8 vẫn đúng; `earned = max(earned, spent)`. Test migration: mở save 0.9.2 có Lối trọn T1–T3, cây mới thấy đúng nút đã mua, `spent` không đổi.
**Lưu theo bé:** cờ hiện là `tal:<classId>:<nodeId>`. Cần `tal:<heroId>:<classId>:<nodeId>` hoặc bộ cờ riêng từng bé; điểm theo (bé, nghề). Save cũ: chuyển cờ cũ cho **bé đang chơi** (mặc định tạm), 2 bé kia bắt đầu từ 0.
**Chỗ khác:** `engines.json` không đổi · 6 chiêu lớn phụ (`skills`, hành vi có sẵn) · `characterStats` + `LaneParams` cho 24 nút nhỏ (có trần) · `talentModel.ts`, `talentTab.tsx` (4 tab) · i18n tên + mô tả ngắn.
**Cỡ việc (đề xuất, Ben xác nhận):** data + hợp đồng ≈ 2 · schema / domain (`excludes`, nhánh phụ, nút nhỏ → `LaneParams`, theo bé) ≈ 3,5 · FE tab + icon ≈ 3 · test + cân bằng ±12 % ≈ 2 · QC viết TC ≈ 1,5 ⇒ **≈ 12 agent-ngày, cỡ L**. Rẻ hơn: bỏ "theo từng bé" (−1,5), bỏ `excludes` (−1), bỏ nút nhỏ thứ 2 của tuyệt kỹ phụ (−0,5, cây còn 16 nút).

### Cho Ben (2 câu, cần trả lời trước khi ước chốt)
| # | Câu hỏi (nghĩa thường) | Cần Ben trả lời | Mặc định nếu chưa trả lời |
|---|---|---|---|
| B1 | **Sim của chiêu lớn phụ**: Cứu Hộ (`dash` + đỡ dậy), Núi Trấn (`slow_zone` + `shield`), Tường Băng (`ice_wall`), Mưa Phép (`rain`), Bẫy Dây (`root_zone`), Phát Xuyên (`power_shot` xuyên) có chạy được cho nghề đó mà không sửa sim (không đụng RNG / golden)? Hành vi nào phải thêm code? | Mỗi chiêu: dùng được / cần sửa (cỡ) | Cả 6 dùng được; chiêu nào cần sửa thì thay bằng chiêu cùng hệ dùng hành vi có sẵn, PO đổi tên |
| B2 | **Save lưu cờ Trấn Phái theo bé hay theo hồ sơ?** (cờ `tal:<classId>:<nodeId>` nằm ở đâu, 3 bé Bơ / Sữa / Kem có tách không) | Theo bé / theo hồ sơ; nếu theo hồ sơ thì cỡ tách | Theo hồ sơ; tách theo bé ở 0.9.3, cờ cũ chuyển cho bé đang chơi |

## 9. Tác động golden (phải 0 khác biệt khi cờ tắt)
- Cờ `TALENT_LIVE` đã bật từ 0.9.1 (PD-516). Mọi nút mới chỉ có hiệu lực **sau khi mua**: chưa mua thì sim không đổi (chiêu lớn phụ chỉ vào kho khi có cờ, nút nhỏ chỉ đổi `characterStats` khi có cờ). Ván n=1 trong golden không mua nút nào ⇒ **0 khác biệt**; **không tạo lại `src/sim/golden/*`**.
- Không thêm cỗ máy, không đụng `Math.random` / thứ tự RNG, không đụng `src/sim` ngoài việc đọc chỉ số đã tính (`node tools/check-boundaries.mjs` sạch).
- Kiểm: `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt toàn bộ; thêm ca "bật cờ, mua 0 nút mới ⇒ trùng bit".

## 10. AC kiểm được bằng máy (thay AC-093-4b-1, 2, 3, 7 và bổ sung; mã AC-TP-n)
| AC | Kiểm được bằng máy |
|---|---|
| AC-TP-1 | `talents.json`: mỗi nghề đúng **20 nút** (12 `major`, 8 `minor`), đúng **4 nhánh**, trong đó đúng 2 nhánh có `laneId` Lối cũ; 30 nút lớn Lối cũ có id, giá, cổng **trùng bản 0.9.2** (so sánh) |
| AC-TP-2 | Mọi `major` có `cost ∈ {0,1,3}` (0 chỉ T0); mọi `minor` có `cost = 1`; tổng giá cây mỗi nghề = **24 > 8**; giá trọn nhánh Lối = 7 ≤ 8, nhánh phụ ∈ {3,5} |
| AC-TP-3 | Đồ thị: không vòng; mọi nút đi tới được từ Tâm; **mỗi nhánh có ≥ 1 ngã rẽ** (nút lớn có ≥ 2 nút con) và **≥ 2 nút nhỏ**; nút nhỏ nào cũng có `requires` là nút lớn cùng nhánh |
| AC-TP-4 | Khoá nhau: đúng 3 cặp `excludes` mỗi nghề (2 cặp nút nhỏ T2 của 2 Lối, 1 cặp 2 tuyệt kỹ phụ); có `A` rồi mua `B` ⇒ từ chối, lý do `lock`, icon 🚫; đối xứng; tẩy xong mua `B` được |
| AC-TP-5 | Điểm: sau mốc 1/2/3/4 `earned` = 2/4/6/8 (4a: +2 mỗi boss tinh anh); `spent ≤ earned`; không mua khi hết điểm (`points`); khi `t4Live=false` tổng giá nút không-T4 mua được (đã trừ các cặp khoá) ≥ 8 |
| AC-TP-6 | Mua nút: từ chối khi thiếu nút trước, hết điểm, chưa đủ cấp / Thử Luyện; mỗi lý do trả đúng 1 icon ở bảng mục 7 |
| AC-TP-7 | Tẩy: sau tẩy `spent = 0`, `earned` không đổi, không mất đồ / vàng; tẩy ngoài Làng bị từ chối với 🏘; cờ `mastery:*` và T0 không bị xoá |
| AC-TP-8 | Theo bé: Bơ, Sữa, Kem cùng nghề Hộ vệ mua 3 bộ nút khác nhau ⇒ cờ và điểm không lẫn; đổi nghề rồi đổi lại ⇒ giữ nguyên; save 0.9.2 mở được: `spent`, cờ nút lớn cũ không đổi, **không hoàn điểm**, không mất điểm (test migration) |
| AC-TP-9 | Nút lớn phụ chỉ dùng hành vi trong danh sách 10 hành vi có sẵn của `skills.json`; nút nhỏ chỉ đổi khoá của Lối (`LaneParams` của đúng Lối đó) hoặc khoá của chiêu phụ (`range`, `radius`, `cdr`, `dur`, `slow`), không bao giờ đổi chỉ số cả nhân vật, và không vượt `cap` (PD-571) |
| AC-TP-10 | Giao diện 667×375 và 932×430: 4 tab (`[data-testid=talent-tab]`) rộng ≥ 48 px, nút lớn ≥ 56 px, nút nhỏ vùng chạm ≥ 44 px; tab Trấn Phái **không cuộn dọc, không cuộn ngang**; tên nút chỉ hiện khi chạm; tôn trọng `--sa-*` |
| AC-TP-11 | Tên + chữ: mọi tên nút ≤ 2 từ, 100 % tiếng Việt, không chứa `T.B.D` / `[tạm]`; không chứa danh sách từ cấm của PoE (QC lập, ví dụ tên nút / lớp gốc của game đó) |
| AC-TP-12 | Cân bằng: 3 build mẫu 8 điểm mỗi nghề (mục 4–6) cho **Chiến lực** lệch nhau ≤ 12 % (QC chạy `vitest` mô hình; số ghi vào báo cáo) |
| AC-TP-13 | Đồng bộ icon: mỗi nút lớn phụ, chụp ảnh icon + mô tả + hiệu ứng cạnh nhau cùng hệ (ART-SYNC-01), 667×375, QC đối chiếu |
| AC-TP-14 | Golden: `git diff --stat -- src/sim/golden` rỗng; `npx vitest run src/sim/golden` đạt; ca "mua 0 nút mới ⇒ trùng bit"; `node tools/check-boundaries.mjs` sạch |

## 11. Điểm mở và giả định tạm (PO ghi, không chờ trả lời)
| # | Điểm | Giả định tạm (đã ghi PD-560) | Tin cậy |
|---|---|---|---|
| Q1 | Giá Lối sau khi thêm nút nhỏ | Giữ giá nút lớn cũ (0/1/1/1/3); Lối trọn 7 ≤ 8; không hoàn điểm | 85 % |
| Q2 | Nút nhỏ rẽ ở T2 của Lối: chọn 1 hay lấy cả hai; 2 tuyệt kỹ phụ có khoá nhau | Chọn 1 (khoá nhau) cả hai; bỏ khoá = −1 agent-ngày | 65 % |
| Q3 | 4 hướng hay 5 hướng; 20 nút so với "khoảng 16" | 4 hướng × 20 nút (Lối giờ 7 nút mỗi Lối); rút còn 16 nút nếu bỏ nút nhỏ thứ 2 phụ | 65 % |
| Q4 | "Từng nhân vật" | Điểm riêng từng bé, cây theo nghề bé chọn | 75 % |
| Q5 | Tên 6 nút lớn phụ + hành vi sim | Tên tạm ở trên; Ben xác nhận hành vi dùng được cho nghề đó | 60 % |
| Q6 | Giao diện tab, không phóng | Tab theo hướng | 85 % |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-30 | Nút `phep_kich_phep.m2a` đổi từ "Nối Mạnh" (trùng m2b) thành "Hạ Nối" ⛓💀 = `onKill` +1, hạ quái cũng kích chiêu (PD-575 sửa, PD-578; theo đề xuất Ben REVIEW-E2-2a, Jarvis chốt K433-DONE); sửa sơ đồ + bảng | (PO) Mia (PO-1) |
| v1.02 | 2026-12-30 | Chốt 6 điểm PO của Ben (EST-093 §8.5): thêm 2 khoá chiêu phụ `dur` / `slow` (PD-571); đổi tên 4 nút cho đúng nghĩa: Đỡ Nhanh → Lao Nhanh, Mưa Lâu → Mưa Nhanh, Lớp Dày → Nổ Sớm, Nối Nhanh → Nối Mạnh (PD-572..575); sửa chữ mô tả 8 nút; AC-TP-9 theo khoá của Lối / chiêu phụ; `earnLive` bật cùng 4a (PD-576); `fx` Núi Trấn tạm `ice` (PD-577); thẻ K-251230-426 | (PO) Mia (PO-1) |
| v1.01 | 2026-12-29 | Theo Jarvis (Harry chê "không thấy nút to / nhỏ, không rẽ nhánh"): **2 Lối LIVE thêm nút nhỏ + ngã rẽ T2** (2 nút nhỏ chọn 1), cây 20 nút / 4 hướng, Lối trọn 7 ≤ 8, không hoàn điểm; sơ đồ mermaid ● to · nhỏ cho từng nghề; mục "Cho Ben" (B1 sim chiêu lớn phụ, B2 save theo bé); AC-TP-1..5, 8 sửa; PD-559 + PD-560 sửa | (PO) Mia (PO-1), K-251229-390 |
| v1.00 | 2026-12-29 | Bản đầu (đã thay bằng v1.01): cây 16 nút / 4 hướng cho 3 nghề (2 Lối giữ nguyên + 2 tuyệt kỹ phụ khoá nhau), điểm 2/mốc, theo từng bé, tab giao diện, dữ liệu + cỡ L, tác động golden, AC-TP-1..14; PD-560 | (PO) Mia (PO-1), K-251229-390 |
