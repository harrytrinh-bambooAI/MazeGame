# Bug · TC-092 R1 · Helen (QT-1)
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ K-251229-369 · bản thử `origin/release/0.9.2` ecffe3bb · báo cáo kèm `Docs/qa/R1-092-Helen.md`

Khuôn: `BUG-092-H-nn | TC | Bước tái hiện | Mong đợi | Thực tế | Bằng chứng | Mức | PIC đề xuất`. Mọi lệnh chạy từ gốc worktree bản thử; probe nằm ở `Docs/qa/tc092-r1/helen/`. Tôi chỉ báo lỗi, không sửa `src/`.

| ID | TC | Bước tái hiện | Mong đợi | Thực tế | Bằng chứng | Mức | PIC đề xuất |
|---|---|---|---|---|---|---|---|
| BUG-092-H-01 | X-21 · AC-092-16-2 (⭐1 trong 8–12 phút, ⭐4 trong 32–48 phút, PD-523) | `node node_modules/vitest/vitest.mjs run --root <worktree> --config Docs/qa/tc092-r1/helen/vitest.helen.config.ts r1_092_helen_x21` (bot 60 s, 5 quái liên tục, 3 seed, đếm `engRun`; Phép Kích Phép bấm K mỗi 1 s như `bench-engine`); phút = `starAt[0]` ÷ (kích hoạt / phút) | Cả hai Lối mới ⭐1 trong 8–12 phút ở mọi tầng T1–T3 | **Phép Kích Phép**: 12 / 11 / 12 kích hoạt mỗi phút (cấp 10 / 20 / 30) với `starAt[0]` = 1200 ⇒ ⭐1 sau **100 / 109 / 100 phút** (gấp ~10 lần kỳ vọng; ⭐4 theo luật `capPerRun` 1 = 4 × số đó = 400–436 phút). **Hạ Một Nổ Nhiều**: 45,7 / 54,7 / 57,0 kích hoạt mỗi phút với `starAt[0]` = 400 ⇒ ⭐1 sau 8,76 (đạt) / **7,32 / 7,02** (nhanh hơn 8); ⭐4 = 35,0 / **29,3 / 28,1** phút (kỳ vọng 32–48). Lối cũ tham chiếu: Khiên 17 / 10,2 / 7,3; Sét Nhảy 15,7 / 9,95 / 3,6; Dấu Chồng 10,3 / 10,0 / 9,5 | `Docs/qa/tc092-r1/helen/r1_092_helen_x21.probe.test.ts` + log `Docs/qa/tc092-r1/helen/x21-farm.json`; `starAt` ở `src/content/data/engines.json` | Medium | Ben (Tech Lead) + Mia (PO) quyết số; Justin (Dev BE) chỉnh `mastery.starAt` (chỉ dữ liệu, không đổi cơ chế chọn ô, Jarvis 29/12). Đề xuất số: Phép `starAt[0]` ≈ 12 × 10 = 120 (khung 96–144), Hạ `starAt[0]` ≈ 57 × 10 = 570 (khung 456–684) |
| BUG-092-H-02 | X-7 (quan sát ngoài TC; trần 2 ms / tick của AC-091-2-8) | `r1_092_helen_x4x7.probe.test.ts` ca X-7: 3 bé cùng Lối Dấu Chồng T3, 200 quái hp 400 đứng cụm 40 px, mỗi tick 3 đòn, quái chết thì thế con mới, 3600 tick | Cỗ máy ≤ 2 ms / tick trung bình | Với quái bất tử (đúng `bench.test`): 0,87 ms (p95 2,50) đạt. Với quái chết + thế liên tục: **Dấu Chồng trung bình 17,2 ms / tick (p95 76 ms)**, Sét Nhảy 0,76, Giáo 0,57, Hạ 0,28, Phép 0,01, Khiên 0,002. Máy tải 36–48 nên số tuyệt đối có thể cao hơn máy rảnh; tỉ lệ so với 5 Lối kia mới là điểm đáng xem (`threshold` 1, `cap` 1: mỗi đòn nổ vùng 1,8 ô trên cụm đông quái) | `Docs/qa/tc092-r1/helen/r1_092_helen_x4x7.probe.test.ts` (in `X7 {...}`); log `Docs/qa/tc092-r1/helen/x7.log` | Low (quan sát, cần Ben xác nhận có phải ca thật; không thuộc Kỳ vọng TC) | Ben (Tech Lead) |

## Ghi chú CR cho QC (không phải bug sản phẩm; chi tiết ở `Docs/qa/R1-092-Helen.md` mục 3)
- CR-1 (TC-092-2-7): TC viết "3 Lối 0.9.1 giống từng bit" nhưng Khiên Dày Lên đổi có chủ ý theo AC-092-15 / PD-522; chỉ Sét Nhảy + Dấu Chồng giữ bit. Đề nghị sửa TC thành "Sét Nhảy + Dấu Chồng giống từng bit v1.02; Khiên theo AC-092-15".
- CR-2 (TC-092-3-8): tên tầng 3 Lối mới là tên tạm PD-503 không có dấu `T.B.D` / `[tạm]` trong dữ liệu; AC viết "T.B.D hoặc [tạm]". Đề nghị BA / PO chốt cách đánh dấu.
- CR-3 (TC-092-11-11): TC viết ván 3 = {0,5,1}, thực tế {0,1,5} cùng tập (thứ tự liệt kê khác).

## Lịch sử
- v1.00 · 2026-12-29 · tạo lượt R1 · (Tester) Helen, K-251229-369
