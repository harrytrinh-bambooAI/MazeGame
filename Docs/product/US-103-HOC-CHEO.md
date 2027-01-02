Phiên bản: v1.01 · 2027-01-02

# 1.0.3 · Tám chiêu học chéo (#37) · User Story + AC Dev-Ready

Thẻ K-260101-260 · (BA) Kane (BA-2). Mia đã chốt câu mở (v1.01): đề xuất 1.1.0 (PD-1092). Chỉ tài liệu và bài đo tạm.

> **Đề xuất của BA: KHÔNG giữ #37 trước deploy; dời sang 1.1.0.** Lý do ở mục 9. Mia đã ghi đề xuất 1.1.0 (PD-1092); chủ dự án nói giữ thì giữ.

**Story:** là bé chơi nghề cũ, con muốn mang thêm một chiêu hệ mới, để nhân vật quen thuộc có trò mới.

## 0. Nguồn, phạm vi

`origin/docs/us-093` @ `fa521786`: `PLAN-100-103.md` v1.11 (#37, mục 6), `GAMEPLAY-NEXT-PLAN.md` 0B.3, `GAMEPLAY-NEXT-TECH.md` (`crossLines`), `EST-098-103.md`, PD-739, 748, 757. Mã: `origin/wk/102-int` @ `f7ecec5b`.

**Trong phạm vi:** 8 chiêu, người học là Hộ vệ, Pháp sư, Xạ thủ; tối đa 1 trong 3 ô. **Ngoài phạm vi:** ba nghề mới học chéo; bản theo vũ khí và dạng a/b/c cho 8 chiêu; sách bậc, Ấn; Lối dùng chiêu học chéo (cột «cỗ máy» của 0B.3 để sau).

**Luật cứng:** golden không đổi; không mua bằng tiền thật, không may rủi; hình trước chữ; nút ≥ 44 px; không cuộn dọc; không đổi số chiêu sẵn có.

## 1. Hiện trạng

| Cần | Đã có | Thiếu |
|---|---|---|
| Hành vi sim (`slow_zone`, `rain`, `potion`, `stealth`, `dash`, `beast_call`, `beast_rush`) | có, do ba nghề mới dùng | kiểm chạy với anh hùng nghề cũ; `beast_rush` mới gọi một sói |
| Kho «dòng ngoại» (`crossLines`) | chưa | dữ liệu + luật |
| Luật 1 trong 3 ô | chưa (3 ô không ràng buộc dòng) | `kitSlotsAfter`, `kitLoadoutIds` |
| Mở khoá, UI Kho chiêu | chưa | một hàng «dòng ngoại» |
| Hình hiệu ứng | hình chiêu nghề mới | tư thế nghề cũ khi ném bình, tàng hình |
| US, số | chưa (tệp này) | đo |

## 2. Tám chiêu và số [TẠM, chưa đo]

Mana và hồi chiêu theo 0B.3. Luật đặt số: **tổng sát thương một lần bấm thấp hơn chiêu đánh yếu nhất cùng mốc của Pháp sư và Xạ thủ** (mốc 30 Hộ vệ không có chiêu đánh, mốc 50 thấp hơn Núi Chắn); bùa bằng một nửa bùa Dược Sĩ; chiêu là món đổi lấy tiện ích, không phải để đánh đau hơn.

| Mã | Chiêu · mốc | Hành vi và số | 💧 · hồi | Bé thấy | Đối chứng |
|---|---|---|---|---|---|
| `bong_doc` | Bong Bóng Độc · 30 | vùng 2 ô, 3 s, chậm 50 %, 0,8 × công | 22 · 8 s | bong bóng lime, 💤 | Mưa Lửa 3 × 1,6; Lốc Xoáy 1,8 |
| `mua_doc` | Mưa Độc · 50 | 3 đợt, vùng 3 ô, 1,1 × công mỗi đợt | 44 · 20 s | mưa bong bóng | Núi Chắn 4,2; Rừng Gai 3,5; Thiên Lôi 8,4 |
| `phuoc_nho` | Bình Phước Nhỏ · 30 | bạn gần nhất (hoặc mình) +10 % sát thương 5 s | 20 · 9 s | bình hồng, 💪 | Bình Sức Mạnh +20 % 6 s |
| `thuoc_doi` | Thuốc Cả Đội · 50 | vùng 3 ô: +10 % sát thương, +10 % giáp 5 s | 40 · 20 s | vòng hồng đào | Mưa Thuốc Thần +15 % ba thứ |
| `buoc_bong` | Bước Bóng · 30 | lướt 2 ô, quái không thấy 1 s, không sát thương | 18 · 8 s | khói chàm, dấu ? trên quái | Hóa Bóng 3 s |
| `man_dem` | Màn Đêm Nhỏ · 50 | vùng 2 ô, 4 s, bạn trong đó khó bị thấy, quái chậm 20 % | 38 · 18 s | vòm sao nhỏ | không có |
| `chim_nho` | Gọi Chim Nhỏ · 30 | chim 6 s, soi bẫy và quái ẩn 2,5 ô, không đánh | 20 · 8 s | chim sáng | Gọi Chim Sáng 8 s, 3 ô |
| `soi_doi` | Gọi Sói Đôi · 50 | 2 sói lao, mỗi con 1,2 × công | 40 · 18 s | hai sói | Gọi Sói 2,0 (cấp 10) |

Hệ số nghề giữ nguyên (Pháp sư ×2, Hộ vệ ×1,3, Xạ thủ ×0,85) nên cùng một chiêu Pháp sư đánh mạnh nhất.

**Mở khoá (mặc định):** đạt cấp 30 / 50 **và** đã xong Thử Luyện cùng mốc của nghề mình. PLAN viết «Thử Luyện của hệ đó hoặc sách hệ»: cả hai chưa tồn tại, làm mới là thêm nội dung (chốt PD-1093).

## 3. Bé nhìn, nghe, đội, máy cũ

Kho chiêu có thêm **một hàng** viền hai màu, hình hệ đứng đầu; khoá thì 🔒 + số cấp. Gắn chiêu học chéo thứ hai: ô đang có chiêu học chéo nhấp sáng và **đổi chỗ**, không hộp chữ. Trên HUD, nút mang hình hệ (theo #15, cả ▲ / ▽). Đội 2–6 bé: bùa lấy mức lớn nhất, không cộng dồn; thú và vùng theo trần sẵn có. Máy bản cũ: phòng có bé đang gắn chiêu học chéo mà có máy thiếu cờ `xl` thì chiêu đó tạm thay bằng gợi ý mặc định cho ván ấy, bản lưu giữ nguyên.

## 4. User Story và AC

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103C-1-1 | 0B.3 | Nghề cũ đủ cấp và Thử Luyện | Mở Kho chiêu | Thấy đúng các chiêu đã mở ở hàng dòng ngoại; chưa đủ thì 🔒 + cấp | e2e 667×375, 932×430 |
| AC-103C-1-2 | 0B.3 | Đã gắn 1 chiêu học chéo | Gắn chiêu học chéo khác | Thay chiêu cũ; không bao giờ có 2 trong 3 ô | vitest 8 × 7 |
| AC-103C-1-3 | 0B.3 | Gợi ý mặc định, nút «Gợi ý» | Mở kho | Không tự đặt chiêu học chéo | vitest |
| AC-103C-1-4 | PD-739 | Sát Thủ, Dược Sĩ, Gọi Thú | Mở kho | Không có hàng dòng ngoại | vitest |
| AC-103C-1-5 | đổi nghề | Đổi nghề ở Làng rồi đổi lại | — | Lựa chọn ô của từng nghề còn nguyên | vitest |
| AC-103C-2-1 | mục 2 | Mỗi chiêu × 3 nghề cũ | Bấm | Đúng hành vi, mana, hồi, số bảng mục 2; hệ đúng (`yduoc` không khắc chế) | vitest 24 ca |
| AC-103C-2-2 | Harry | Hộ vệ dùng `buoc_bong` | — | Vẫn giảm đòn như cũ; quái đổi mục tiêu sang bạn trong 1 s | vitest |
| AC-103C-2-3 | luật cứng | Không bé nào gắn chiêu học chéo | golden, bitparity | Không đổi một bit | vitest |
| AC-103C-2-4 | an toàn | Giảm chuyển động | Mưa Độc, Màn Đêm Nhỏ | Không nhấp nháy, không rung, đường đi vẫn thấy | e2e |
| AC-103C-3-1 | mẫu `cls` | Phòng có máy thiếu `xl` | Bắt đầu ván | Như mục 3; không ai bị chặn vào phòng | vitest relay |
| AC-103C-3-2 | PD-703 | Đổi chủ phòng | — | Chiêu đang chạy giữ tới hết hạn | vitest |
| AC-103C-4-1 | Harry | Đo mục 7, chiêu học chéo thay nút chính | So `base` cùng hạt | Không ô nào (chiêu × nghề × vùng) nhanh hơn số cũ quá 5 %; trung vị không chậm hơn quá 30 % (chiêu không phải bẫy) | `sum.py` |
| AC-103C-4-2 | Harry | Chiêu bùa, thú soi, tàng hình, đội 3 bé | So `base` | Đội không nhanh hơn quá 8 %; Hộ vệ mất máu không giảm quá 20 % | `sum.py` |

## 5. Hình cần vẽ

| Hình | Số | Ai |
|---|---|---|
| Icon chiêu (8) | 8 | Dom |
| Hàng dòng ngoại (viền, khoá) | 1 | Dom |
| Hiệu ứng: dùng lại của nghề mới; bản nhỏ cho Màn Đêm, Sói Đôi | 0–2 | Dom |
| Nghề cũ tàng hình (mờ người) | dùng cách tô mờ sẵn có | — |
| **Tối đa** | **11** | |

## 6. Câu cần thu giọng

| Câu | Số |
|---|---|
| Tên 8 chiêu khi chạm | 8 |
| Mô tả ngắn 8 chiêu khi chạm | 8 |
| «Chỉ mang được một chiêu bạn mới thôi.» | 1 |
| **Tổng** | **17** |

## 7. Cách đo

```
H=<repo docs>/Docs/balance/k260 ; W=<worktree mã> ; O=<tệp>.jsonl
A=base,cross:bong_doc,cross:mua_doc,cross:phuoc_nho,cross:thuoc_doi,cross:buoc_bong,cross:man_dem,cross:chim_nho,cross:soi_doi
for c in forest:30 crystal_mine:30 mist_swamp:30 gear_citadel:50 sun_moon_castle:50; do
  K_ARMS=$A K_CELLS=$c:1 K_SEEDS=3 sh $H/run.sh $W $O
done
K_KIND=boss K_ARMS=$A K_CELLS=mist_swamp:30:1,sun_moon_castle:50:1 K_SEEDS=3 sh $H/run.sh $W $O
K_ARMS=base,cross:phuoc_nho,cross:thuoc_doi,cross:buoc_bong,cross:man_dem,cross:chim_nho K_CELLS=mist_swamp:30:3,sun_moon_castle:50:3 K_SEEDS=3 sh $H/run.sh $W $O
python3 -I $H/sum.py $O
```

≈ 650 ván, ước **≈ 65 phút** khi tải 30–39, ≈ 30 phút khi máy rảnh. Mỗi nhánh ép bấm **nút K** khi hồi xong (kể cả `base`), để so «đổi chiêu chính lấy chiêu học chéo» là ca xấu / tốt nhất.

**Giới hạn:** số chiêu nằm trong bài đo, không phải mã thật; `soi_doi` mô phỏng một sói 2,4; lướt của Bước Bóng chưa mô phỏng; bot không biết tận dụng soi bẫy. Đã chạy thử Pháp sư, trùm Mỏ cấp 20, 1 hạt: hạ trùm bằng Mưa Độc (lúc thử là 1,2 × công) và Sói Đôi lâu hơn chiêu chính 28–34 % (đúng hướng «không mạnh hơn»), không dùng làm kết quả.

Không đạt thì: nhanh quá → hạ `damageMul` bậc 0,2; chậm quá 30 % → tăng bậc 0,2 nhưng không vượt trần ở mục 2.

## 8. Ước công, cắt

| Việc | Agent-ngày (EST-098-103) |
|---|---|
| Ô «dòng ngoại» + luật | 1 |
| 8 chiêu trên nghề cũ | 2 |
| Mở khoá + UI | 1 |
| Cân bằng, sửa | 1 |
| **Tổng Dev** | **5** (EST tin 55 %) · Dom 3 · QC 2 |

Cắt nếu trễ, theo thứ tự: `man_dem`, `buoc_bong` (cần hành vi ghép và hình) → `thuoc_doi`, `soi_doi` (mốc 50) → còn 4 chiêu mốc 30. **Không cắt:** luật 1 ô, chặn máy cũ, cổng đo.

## 9. Rủi ro và vì sao đề nghị dời

| Rủi ro | Mức |
|---|---|
| 8 chiêu × 3 nghề × 3 loại vũ khí: mọi số đã cân của nghề cũ phải đo lại ngay trước deploy | Cao |
| Tàng hình và bùa cho nghề cũ làm mờ vai (Hộ vệ trâu, Dược Sĩ đỡ đội), trong khi chủ dự án **chưa chơi thử** ba nghề mới | Cao |
| Chưa từng có US, số; hành vi của nghề mới chưa chạy trên anh hùng cũ | Vừa |
| Đường mở khoá theo PLAN chưa có, làm đúng thì phải thêm nhiệm vụ hoặc sách | Vừa |
| Tốn Dev 5 + Dom 3 + ~1 giờ máy đo, cạnh tranh với cổng G của deploy (QC đang là nút thắt) | Cao |

**Đề xuất:** deploy 1.0.3 không kèm #37; chủ dự án chơi thử ba nghề mới; làm #37 ở 1.1.0 cùng lượt cân ba nghề mới. Được: Dev 5, một lượt đo, đường deploy sạch. Mất: nghề cũ chưa có chiêu hệ mới lúc deploy (bé chưa từng thấy nên không mất gì đang có). `PLAN-100-103.md` mục 6 đã liệt #37 là ứng viên để sau; mặc định H-57 vẫn là «giữ», nên cần Jarvis / Mia đổi bằng một PD.

## 10. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-0 | #37 tám chiêu học chéo giữ trước deploy? | Đề xuất dời 1.1.0; chưa làm ở 1.0.3 trừ khi Harry nói giữ. | PD-1092 |
| Q-1 | Mở khoá chiêu học chéo bằng gì? | Đủ cấp 30 / 50 + đã xong Thử Luyện cùng mốc của nghề mình. | PD-1093 |
| Q-2 | Đủ 8 chiêu hay 4 chiêu mốc 30 trước? | 8 chiêu (PD-748). | PD-1094 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Kane · bản đầu, thẻ K-260101-260.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1092..1094; đề xuất dời 1.1.0. K-260101-262.
