# Nhật ký phiên bản

Theo [SemVer](https://semver.org/lang/vi/): `MINOR` khi thêm tính năng/đợt mới, `PATCH` khi chỉ sửa lỗi. Chi tiết kỹ thuật ở `Docs/PROGRESS.md`.

## [Chưa phát hành]
- Quyết định: cho phép cập nhật có kiểm soát dấu vân tay mô phỏng của Vùng 2–5 để làm tiếp nội dung các vùng này; Rừng và Làng giữ nguyên tuyệt đối.
- Kiểm thử: chạy hết hàng đợi 68 test case giao diện tự động (67 đạt) cho điện thoại, giao diện, trẻ em, đường đua, phát hành; tỉ lệ đã test 87,9%.
- Kiểm thử: chạy lại 49 test case giao diện trên Chrome (42 đạt, 2 lỗi mới ở nhiệm vụ và nghề đánh xa); tỉ lệ đã test 78,7%.
- Sửa lỗi: rồng Lâu Đài giờ quật đuôi khi bé đứng sau lưng (trước đây đòn này không bao giờ ra); báo trước giữ 0,9 s.
- Kiểm thử: chạy 19 test case tự động của Lâu Đài và tiến trình (8 đạt, 9 lỗi đã biết); tỉ lệ đã test 76,6%.
- Kiểm thử: chạy thêm 83 test case tự động của các lô mới (47 đạt, 33 lỗi đã biết); tỉ lệ đã test đạt 73,6%, vượt mục tiêu 70%.
- Kiểm thử: thêm 24 lỗi tìm được nhờ test tự động Đầm, Thành Cổ, Lâu Đài, làng vào bảng lỗi (1 nặng: rồng không ra đòn quật đuôi).
- Tài liệu: PO chốt 6 mốc thời gian báo trước đòn quái theo game (giữ nguyên dấu vân tay mô phỏng).
- Nội bộ: danh sách vùng có trần đòn boss (Đầm, Thành Cổ, Lâu Đài) chuyển sang dữ liệu vùng; cách chơi không đổi.
- Tài liệu: 11 ca kiểm thử Lô 8 chuyển sang tự động; ghi 2 lỗi nghi ngờ: cứu Thợ mỏ Đá và Ốc Vít chưa ghi nhận "đã cứu".
- Kiểm thử: test tự động Lô 8 cho cứu NPC vùng, công cụ phát hành (kiểm trước phát hành, ghi chú phát hành, tăng phiên bản) và ranh giới lớp; thêm bài e2e tiến trình (chưa chạy).
- Tài liệu: 16 ca kiểm thử Lâu Đài Nhật–Nguyệt chuyển sang chạy tự động (9 ca ghi lỗi nghi ngờ chờ xem).
- Kiểm thử: test tự động Lâu Đài Nhật–Nguyệt (rồng 3 pha, ngày/đêm, quái, nhiệm vụ); phát hiện rồng không bao giờ quật đuôi khi bé đứng sau lưng.
- Kiểm thử: chạy 59 test case tự động còn tồn (58 đạt); tỉ lệ đã test lên 59,6%.
- Kiểm thử: thêm 16 lỗi tìm được nhờ test tự động Mỏ, Đầm, Thành Cổ vào bảng lỗi chung.
- Tài liệu: quyết định giữ nguyên việc quái báo trước đòn sớm đầu màn (lỗi nhỏ đã biết).
- Tài liệu: tiêu chí còi xe mỏ (đèn + còi ≥ 1 giây) và mưa pha lê (0,9 giây) theo phương án dự phòng của PO.
- Tài liệu: 13 test case Thành Cổ Bánh Răng chuyển sang test tự động (Lô 5).
- Kiểm thử: test tự động Thành Cổ Bánh Răng (tường đổi chỗ, băng chuyền, quái, phối quái): 10 ca đạt, 9 ca ghi lỗi nghi ngờ chờ Dev/PO.
- Kiểm thử: test tự động Lô 6 cho Thành Cổ (boss Hiệp Sĩ Máy 3 pha, thanh tẩy, nhiệm vụ giữ cổng và hành lang bẫy); 5 điểm nghi lỗi chờ PO/Dev.
- Tài liệu: 9 test case Thành Cổ (boss Hiệp Sĩ Máy, nhiệm vụ giữ cổng, hành lang bẫy) chuyển sang kiểm tự động.
- Tài liệu: PO chốt chữ mục tiêu ghi đúng tên chìa từng vùng, còi xe mỏ và mưa pha lê báo trước đủ 1 giây.
- Kiểm thử: chạy lại test qua log bằng công cụ mới: hết báo nhầm tường, giải thích đủ các ca nổ lan không trúng.
- Kiểm thử: công cụ đo tỉ lệ test theo nhóm và vùng (`node tools/qa-coverage.mjs --write`); hiện đã test 43,7%.
- Kiểm thử: thêm test tự động cho 15 test case đòn quái báo trước ở Mỏ Pha Lê và Đầm Lầy (7 ca đánh dấu nghi lỗi: gai Thạch Anh Tím, Pháo Bào Tử, lóe khiên, Ảo Sương).
- Tài liệu: 15 test case đòn quái Mỏ Pha Lê và Đầm Lầy chuyển sang "Tự động", trỏ tới tên test.
- Tài liệu: 18 test case Đầm Lầy Sương chuyển sang “Tự động”, trỏ tới ca test tương ứng.
- Kiểm thử: test tự động cho 18 test case Đầm Lầy Sương (đèn xua sương, cầu, van, boss Nấm, nhiệm vụ Hộ tống / Quái trộm / Thắp sáng); 6 ca đánh dấu lỗi nghi ngờ, 2 ca van chờ có cơ chế.
- Kiểm thử: thêm 9 lỗi tìm được nhờ test tự động Mỏ Pha Lê vào bảng lỗi chung.
- Tài liệu: 19 test case lô 1 chuyển sang "Tự động", trỏ tới tệp và tên ca test.
- Kiểm thử: thêm test tự động cho 19 test case lô 1 (mở vùng, rơi đồ, rèn, nhiệm vụ, gói kỹ năng, xe mỏ, điểm an toàn); phát hiện 2 lỗi nghi ngờ (vùng kế mở ngay khi hạ boss, điểm an toàn chưa chặn đòn).
- Tài liệu: 17 test case Mỏ Pha Lê chuyển sang “Tự động”, trỏ tới ca test tương ứng.
- Kiểm thử: test tự động cho 17 test case Mỏ Pha Lê (cửa pha lê, xe mỏ, bẫy đá rơi, boss Cua, nhiệm vụ Tìm chìa / Sửa xe); 9 ca đánh dấu lỗi nghi ngờ để chờ sửa.
- Tài liệu: test case cho luật boss đặt lại theo pha và khiên với đòn rơi xuống chân.
- Tài liệu: kế hoạch viết test tự động cho 129 test case chưa có test (9 lô).
- Tài liệu: PO chốt luật boss đặt lại khi cả đội ngã (về mốc máu đầu pha); cập nhật trạng thái user story (xe mỏ, chơi chung LAN đã xong).
- Tài liệu: sửa test case theo quyết định PO, thêm test boss đặt lại phòng; bảng lỗi có trạng thái (4 đóng, 12 đang sửa).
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
- Sửa lỗi: máy tính bảng — kéo trên bản đồ nhỏ (nằm phía bên kia cần ảo) không còn làm bé chạy vọt.
- Sửa lỗi: một ngón giữ cần ảo, ngón kia kéo trên bản đồ nhỏ rồi nhấc không còn mở bản đồ lớn giữa lúc chạy.
- Sửa lỗi: chạm phím kỹ năng còn khoá khi bé đã đủ cấp không còn nói sai "mở ở cấp N".
- Hình: xe mỏ Mỏ Pha Lê bật đèn vàng nhấp nháy trên ray chỗ xe sắp tới (sáng sẵn khi bé đứng sát xe), báo trước ít nhất 1 giây; giảm chuyển động thì đèn sáng tĩnh.
- Chỉnh chữ: Thành Cổ gọi là "chìa khóa dây cót"; mọi vùng giữ câu "còn N cửa · có N chìa".
- Sửa lỗi: ⏱ Nhanh chỉ còn một đồng hồ (3 phút), bỏ đồng hồ ngày/đêm; mục tiêu ngắn bằng hình 🔑 → 🚪 → 🏁.
- Hình: sàn Lâu Đài Nhật Nguyệt chỉ khảm kim cương mỗi 3 ô (dễ đếm ô, bớt rối mắt).
- Cân bằng: boss Đầm Lầy, Thành Cổ, Lâu Đài không còn hạ bé chưa có đồ chỉ trong một đòn (mỗi đòn tối đa nửa thanh máu); bé có đồ chuẩn không đổi.
- Sửa lỗi: khung Mục tiêu, lời nhắc cửa khóa và thông báo nhặt chìa gọi đúng chìa của từng vùng (chìa khóa pha lê, van, dây cót, mặt trời) thay vì luôn "chìa khóa hình lá".
- Sửa lỗi: Đường Đua và hành lang bẫy (không có quái) gọn nút: ẩn nút kỹ năng, bình máu; nút E chỉ hiện khi tới đích.
- Sửa lỗi: chạm nút kỹ năng ghi "Nghi thức" giờ nhắc làm nghi thức, không còn nói sai "mở ở cấp 40/50" khi bé đã đủ cấp.
- Sửa lỗi: đặt ngón lên bản đồ nhỏ rồi kéo giờ là đi như cần ảo; chỉ chạm nhanh mới mở bản đồ lớn.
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
