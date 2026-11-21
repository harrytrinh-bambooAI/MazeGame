# Chế độ kiểm thử (cheat) — cho phụ huynh / người kiểm thử

## Bật
Cài đặt → **Chế độ kiểm thử (cheat)** → nhập mã → Bật. Mã mặc định `MECUNG`, đổi ở `src/content/data/meta.json` (`cheatUnlockCode`) hoặc ghi đè `meta` trong file cấu hình (xem `Docs/engineering/CONFIG.md`).
Đã bật thì bấm **`** hoặc **F2** để mở bảng lệnh ở bất cứ đâu (trong mê cung game tạm dừng). Enter chạy lệnh, ↑/↓ gọi lại lệnh cũ, Esc đóng. Nhân vật dùng cheat có cờ `cheated`.

## Lệnh (tiếng Việt không dấu hoặc tiếng Anh)
| Lệnh | Tác dụng |
|---|---|
| `vang 1000` · `vang =500` | cộng / đặt vàng |
| `exp 5000` | cộng EXP (lên cấp, mở kỹ năng như chơi thật) |
| `cap 30` · `cap +1` · `cap 5` | đặt / tăng / hạ cấp |
| `mau` `mana` `tancong` `phongthu` `tocdo` `100` (hoặc `=100`) | chỉ số cộng thêm, lưu vào nhân vật (`cheatStats`) |
| `bochiso` | bỏ mọi chỉ số cộng thêm |
| `do <tên/id> [cấp] [độ hiếm] [số lượng]` | triệu hồi trang bị, vd `do kiem 20 huyen thoai 2` |
| `doxin` | đủ bộ đồ độ hiếm cao nhất hợp nghề, theo cấp hiện tại |
| `vatpham <tên/khóa> 5` | bình thuốc, nguyên liệu… (số âm để bớt), vd `vatpham binh 5`, `vatpham mat:crystal_shard 4` |
| `trang 10` · `sach 1/2/0 [n]` · `an stun/heal/thrift/wide [n]` · `manh 8` | trang sách, sách biến thể, Ấn, mảnh boss + huy hiệu mọi vùng |
| `xong MQ04-04 …` · `co <cờ>` · `boco <cờ>` · `movung` | đánh dấu xong nhiệm vụ, đặt/bỏ cờ, mở mọi vùng |
| `hoi` | hồi đầy máu/mana |
| **Trong mê cung:** `battu [tat]` · `giet` · `giet boss` · `boss 0` · `chia 3` · `sang` · `loira` · `thang` · `ngay` · `dem` · `nhanh 2` · `trieuhoi <id quái> [n]` | bất tử, hạ quái, hạ boss, thêm chìa, thấy cả mê cung, tới lối ra, thắng màn, đổi giờ, tua nhanh, gọi quái |

## Mã nhanh
`GIAUCO` (+10.000 vàng) · `LENCAP` (+1 cấp) · `SIEUNHAN` (+500 máu, +100 tấn công, +100 phòng thủ) · `MOTSACH` (20 trang + 2 sách biến thể) · `BATTU` · `DOXIN` · `SANGBUNG` (thấy cả mê cung).

Mã nguồn: phân tích lệnh `src/app/cheats.ts`, lệnh lưu `src/domain/commands/cheatCommands.ts` (`cheat.apply`), lệnh mê cung `MazeScene.cheat`, giao diện `src/ui/cheats.tsx`.
