# Nhật ký phiên bản

Theo [SemVer](https://semver.org/lang/vi/): `MINOR` khi thêm tính năng/đợt mới, `PATCH` khi chỉ sửa lỗi. Chi tiết kỹ thuật ở `Docs/PROGRESS.md`.

## [Chưa phát hành]
- Tài liệu: `Docs/qa/TRACE.md` v1.01 (trường/sự kiện mới, biến runner, cảnh báo trace bị cắt); e2e trace kiểm thêm mục tiêu, hình chìa, lớp trang trí.
- Công cụ test (soát T2 của Ben): trace tự tắt khi đổi màn/đổi World (không ghi trộn), hạt giống thử không lọt sang ván thật khi `load` lỗi, `trace-check` chạy đúng với đường dẫn có dấu cách, tệp hook test không còn bị lưu sẵn trên máy người chơi (PWA).
- Công cụ test trace: runner nhận cấp anh hùng (`TRACE_LEVEL_HERO`, `TRACE_LEVEL_MAZE`) và bất tử (`TRACE_GOD=1`), tester không cần tự viết mã thử; runner chỉ chạy khi gọi riêng (`TRACE_RUN=1` hoặc có `TRACE_LEVEL`), `npm test` không còn ghi đè `trace-out/`.
- Công cụ test trace: dump bản đồ có chữ mục tiêu như HUD (`objective`, kèm sự kiện khi đổi), hình chìa trên sàn (`keyKind`) và lớp trang trí đã vẽ (`decor`: khung nền từng ô, đồ trang trí) → đo được BUG-A-04/A-06 bằng log.
- Công cụ test trace: ghi đòn bị chặn (`blocked` + lý do: khiên, mai gương, khiên pha lê, biến hình, boss), quái đang chui đất/bổ nhào (`targetable:false`), tên đòn (`attackId`) ở báo trước và sát thương của quái/boss/bẫy (BUG-T-06).
- Công cụ test trace: chạm trần dòng thì ghi dòng `truncated` (không còn cắt âm thầm), `trace-check` cảnh báo "trace bị cắt" và thoát mã 2; trần đổi được (`TRACE_MAX_LINES`, `trace(true,{maxLines})`) (BUG-H-06).
- Công cụ test trace: cửa pha lê, đá đổ, hố cầu, cổng… đổi ô giữa màn được ghi (`tileChange`, lớp `dyn`), cầu tầng trên Lâu Đài ghi tầng của bé → `trace-check` hết báo giả "lấn tường"/"đạn trong tường" (BUG-H-04, T-05, A-07).
- Hook thử nghiệm mới (chỉ bản dev/test, tách khỏi gói phát hành): `load` vào thẳng màn theo nghề + hạt giống, `trace`/`traceDump`, `mapDump`, `bossHp`; tài liệu `Docs/qa/TRACE.md`.
- Công cụ kiểm thử: trace từng tick (vị trí + vòng va chạm của anh hùng, quái, boss, đạn, vùng) và sự kiện ra tệp JSONL, chạy không cần màn hình; `tools/trace-check.mjs` tự kiểm lấn tường, đạn xuyên tường, đòn quá tầm, báo trước quá ngắn. Bất tử (god) không còn để bé ngã.
- Tài liệu: sửa tiêu chí nghiệm thu theo quyết định PO (thời gian báo trước của quái, độ Khó, boss đặt lại khi cả đội ngã, đòn rơi xuống chân).
- Tài liệu: 20 test case cho xe mỏ tốc hành.
- Tài liệu: PO chốt 6 điểm mở sau vòng test (khiên không đỡ đòn rơi chân, boss không hạ bé quá nửa máu một đòn, sửa AC theo game…).
- Kiểm thử: test nghề Xạ thủ qua log (18 bản ghi, 143 test case: 79 đạt, 0 lỗi) + 1 lỗi nhỏ của công cụ test.
- Kiểm thử: test giao diện điều khiển cảm ứng, chơi chung LAN 3 máy và 3 loại đua (đạt, 4 lỗi nhỏ) + bảng tổng hợp mọi lỗi đã tìm.
- Kiểm thử: test nghề Pháp sư qua log (87 bản ghi, 115 test case: 62 đạt, 0 lỗi) + 3 lỗi nhỏ của công cụ test.
- Kiểm thử: test nghề Hộ vệ qua log (52 bản ghi, 190 test case: 98 đạt, 3 lỗi) + 4 lỗi mới.
- Kiểm thử: vòng test giao diện nghề Pháp sư qua 6 map (sổ quan sát + 4 lỗi nhỏ; tái hiện lỗi của nghề Xạ thủ).
- Kiểm thử: vòng test giao diện nghề Hộ vệ qua 6 map (sổ quan sát + 3 lỗi, không lỗi chặn).
- Kiểm thử: vòng test giao diện nghề Xạ thủ qua 6 map (sổ quan sát + 6 lỗi, không lỗi chặn).
- Tài liệu: test case cho Mỏ Pha Lê và Đầm Lầy Sương (103 TC theo AC).
- Tài liệu: test case cho Thành Cổ Bánh Răng, Lâu Đài Nhật Nguyệt và nội dung xuyên vùng (147 TC theo AC).
- Tài liệu: test case cho nhiệm vụ, nghề, pet, làng, giao diện, Bé học chơi, điện thoại, chơi chung, đua, phụ huynh, phát hành (146 TC, 106 user story đã xong).
- Tài liệu: test case cho phần lõi, mê cung, đồ, cửa hàng, chế tạo, boss (151 TC, 91 user story đã xong).
- Tài liệu: quy ước viết test case (mã TC, khuôn bảng, trạng thái kết quả).
- Quyết định: cho phép Máy Viên Nang Đom Đóm (gacha chỉ dùng điểm kiếm được) — ngoại lệ riêng của luật "không hộp quà may rủi".
- Tài liệu: chia lại user story cho toàn game (284 US, 40 nhóm; trạng thái Xong/Dở/Chưa kèm bằng chứng code + test; phủ đủ 31 mã kiểm tra bắt buộc).
- Tài liệu: tiêu chí nghiệm thu (AC) Given/When/Then cho 130 user story Vùng 2–5 (252 AC).
- Tài liệu: chia lại user story cho Vùng 2–5 (130 US, có trạng thái Xong/Dở/Chưa và bằng chứng) + quy ước US chung.
- Ghi lại các quyết định sửa sau soát chuyển quyền chủ phòng (LAN-DECISIONS 27–30, MULTIPLAYER §12).
- Chuyển quyền chủ phòng chắc hơn: máy chưa có ảnh mới thì nhường cho bạn kế tiếp (không tua lùi cả đội); máy bản cũ được báo 🔄 cần cập nhật (giao thức v2); cổng sinh quái không sinh lại từ đầu; nhật ký ghi rõ đoạn máy nào làm chủ phòng.
- Kiểm thử tự động mới: chủ phòng mất mạng → bạn lên dẫn đội → chủ phòng cũ quay lại làm bạn đồng đội (3 trình duyệt); tài liệu chơi chung cập nhật.
- Chơi chung: chủ phòng rớt lâu thì bạn khác tự lên dẫn đội, cả đội chơi tiếp từ chỗ đang chơi (👑); chủ phòng cũ quay lại thì vào làm bạn đồng đội (🤝). Không dựng lại được thì vẫn "đội nghỉ" như cũ.
- Máy chủ LAN: chủ phòng rớt giữa ván quá 15 s thì bạn còn nối có chỗ nhỏ nhất làm chủ phòng (tin `host`), thay vì đóng phòng; chỉnh bằng `--host-grace`.
- Nhật ký chơi chung ghi theo từng bé: số người, phiên bản bảng cân bằng đội, số lần ngã / được đỡ dậy / đỡ bạn / Giúp / rớt mạng.
- 🛤️ Xe mỏ tốc hành (Mỏ Pha Lê, 3 đường): xe tự chạy trên ray 3 làn, bé chỉ đổi làn né đá, nhặt pha lê; đụng đá chỉ chậm lại, không mất máu.
- 🛤️ Xe mỏ: hàng ô thứ 3 trong bảng chọn đường Mỏ Pha Lê, 2 nút to ▲▼ đổi làn, đếm 💎, kỷ lục + ★ + bóng ma như Đường Đua.
- Màn đua (🏁 ⚡ 🛤️): hộp mục tiêu ghi ngắn "🏁 Về đích" thay vì "Tìm lối thoát", ẩn đồng hồ ngày/đêm; xe mỏ đặt lệch trái để thấy đá xa hơn; bấm ▲▼ lúc tạm dừng không bị dồn lệnh.
- Kiểm thử: bật tự chơi lần nữa trên cùng màn không tạo lại bot (thời gian đua lặp lại đúng).

## [0.3.0] · 2026-11-22
- Số phiên bản hiện trong app (tiêu đề, Cài đặt, Tạm dừng) lấy từ `package.json`; mỗi tag `vX.Y.Z` tự tạo GitHub Release với ghi chú từ CHANGELOG (`.github/workflows/release.yml`, `npm run release:notes`).
- Đợt 1A cảm giác chiến đấu: khựng/lóe/mảnh/số nảy, zoom điện thoại 1,3× (boss 1,45×), vòng chuỗi ×N, né hoàn hảo, Pin kỹ năng 🔋 (thử L/Space 45 s), thắng boss chậm + vỡ mảnh. Tôn trọng giảm chuyển động.
- Đợt 2: ⏱ hợp đồng "Nhanh" (mê cung 4×4, thanh 3:00), 🏁 Đường Đua Ánh Sáng + bóng ma của chính bé, bóng ma anh chị em cùng máy, ⚡ hành lang bẫy nhịp; huy chương ★ chỉ trang trí. Chưa làm: xe mỏ tốc hành.
- Sửa: nhãn tab Pet đè tên ở 667 px; lượt chọn thưởng boss được hỏi lại nếu đóng app; rương nhiệm vụ chọn bằng icon; "Bé học chơi" thêm bước mặc đồ 👕.

## [0.2.0] · 2026-11-21
- Chơi chung 3 người qua LAN (giai đoạn 2): sảnh, mã phòng 4 số, giúp/cứu bạn, nối lại.
- Cân bằng tổ đội (`partyScale`) cho n=2/n=3.
- Đợt 1B: thẻ Ba Đom Đóm, chọn 1 trong 3 thưởng boss, thẻ kỷ niệm, góc phụ huynh.
- Đợt 3A: Sổ Quái, Tí Tách lớn lên, rèn theo nhịp.
- Bản thử renderer 3D (`?r3d=cel|voxel|painted`).
- Web app điện thoại (PWA, điều khiển chạm), tài liệu chia theo chủ đề, comic tập 1–2, story.
- Kiểm tra: tsc, check-boundaries sạch; vitest 1105 qua; Playwright các bộ chính qua; golden n=1 không đổi.

## [0.1.x] · 2026-10
- M1–M3 và nền M4: mê cung theo seed, 3 nghề, boss, nhiệm vụ, làng, pet, nhạc, cài đặt.
