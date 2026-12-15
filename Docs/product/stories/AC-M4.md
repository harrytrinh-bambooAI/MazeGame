# Acceptance Criteria · Mốc M4 (Vùng 2–5 + xuyên vùng)
Phiên bản: v1.12 · 2026-12-14 · Mia (PO-1) PD-461 giới hạn ngưỡng Đầm;  Mia (PO-1) chốt 14-2 Mỏ/Đầm theo PD-457 (CHỐT B); June (QT-4) đề xuất 14-2 Mỏ/Đầm; Mia (PO-1/BA); AC-M4X-35-1 Hank (FE-2) theo PD-450

Nguồn: `Docs/product/stories/US-M4.md` v1.00 (130 US, không sửa), số liệu `Docs/product/M4-REGIONS.md`. AC của US trạng thái Dở/Chưa mô tả hành vi đích theo thiết kế, không mô tả code hiện tại. Chưa có TC.

| Nhóm | Số US | Số AC |
|---|---|---|
| M4MINE | 23 | 52 |
| M4SWAMP | 24 | 47 |
| M4GEAR | 24 | 47 |
| M4CASTLE | 23 | 42 |
| M4X | 36 | 64 |
| **Tổng** | **130** | **252** |

## M4MINE

### US-M4MINE-01 · thấy hầm khoan có ray chạy dọc tuyến chính, tường đá mạch pha lê và ô gạch riêng của Mỏ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-01-1 | Vào mê cung Mỏ (id `gen:crystal_mine:*`) ở 667×375 | Màn tải xong | Tileset `tiles_crystal_mine` được dùng; mọi đoạn tuyến chính từ cổng vào tới lối thoát có ≥ 1 ô ray; 0 pageerror; không cuộn dọc | M4-REGIONS §2 ô gạch; PROGRESS "Tileset vùng 2–5" |
| AC-M4MINE-01-2 | Đúng màn trên ở 932×430 | Chụp ảnh | Ảnh khớp mẫu `region-crystal_mine` trong ngưỡng đã chốt; 0 pageerror | M4-REGIONS §2 ô gạch; PROGRESS "Tileset vùng 2–5" |

### US-M4MINE-02 · gạt công tắc

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-02-1 | Mê cung Mỏ có cặp cần gạt + cửa pha lê cùng màu (số cặp ≥ 1 trong 300 seed) | Bé giẫm công tắc của cặp | Cửa cùng màu chuyển trạng thái mở; cửa khác màu giữ nguyên; bot hết được màn | M4-REGIONS §2 cơ chế "Cửa pha lê" |
| AC-M4MINE-02-2 | Cửa liên kết với chuỗi N công tắc (N ≥ 2) | Bé giẫm đủ N công tắc | Cửa chỉ mở khi đủ N; thiếu 1 công tắc thì cửa vẫn đóng | M4-REGIONS §2 cơ chế "Cửa pha lê" |
| AC-M4MINE-02-3 | Công tắc đã gạt | Bé gạt lại | Cửa về trạng thái đóng, đường không bị khóa (màn vẫn giải được); chìa không nằm sau cửa nó mở | M4-REGIONS §2 cơ chế "Cửa pha lê" |

### US-M4MINE-03 · đẩy hoặc ngồi lên xe mỏ chạy trên ray, đổi bộ ghi

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-03-1 | Xe mỏ đặt trên ray, Bé đứng cạnh | Bé đẩy xe | Xe chỉ di chuyển trên ô ray; không rời ray | M4-REGIONS §2 "Xe mỏ", "Ray + bộ ghi" |
| AC-M4MINE-03-2 | Xe đi tới bộ ghi | Bé đổi bộ ghi rồi đẩy xe | Xe đi đúng nhánh đang chọn (đèn cam chỉ nhánh); nhánh cụt thì xe dừng | M4-REGIONS §2 "Xe mỏ", "Ray + bộ ghi" |
| AC-M4MINE-03-3 | Xe đã chạy xa điểm đầu | Bé bấm nút đặt lại | Xe về đúng ô điểm đầu; trạng thái ray/bộ ghi đặt lại; cảnh báo (đèn báo sớm ở lớp UI + còi) tổng ≥ 1 s trước khi xe tới; còi trong sim giữ 600 ms | M4-REGIONS §2 "Xe mỏ", "Ray + bộ ghi"; PD-409 dự phòng (golden n=1) |

### US-M4MINE-04 · dụ quái đứng lên ray rồi cho xe mỏ chạy qua làm nó choáng 2 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-04-1 | Quái đứng trên ray, đèn báo xe đã bật | Xe mỏ chạy qua quái | Quái ở trạng thái choáng đúng 2,0 s (±0,1 s), không di chuyển, không tấn công trong thời gian đó | M4-REGIONS §2 "Quái + ray" |
| AC-M4MINE-04-2 | Quái ngoài ray | Xe chạy qua | Quái không bị choáng, không mất máu do xe | M4-REGIONS §2 "Quái + ray" |

### US-M4MINE-05 · thấy vòng cam và bóng to dần 1 giây trước khi đá rơi

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-05-1 | Mê cung Mỏ có bẫy đá rơi | Bẫy vào pha báo trước | Vòng cam + bóng to dần hiển thị đúng 1,0 s (±0,1 s) rồi đá chạm đất | M4-REGIONS §2 "Bẫy đá rơi" |
| AC-M4MINE-05-2 | Bé đứng trong vòng khi đá chạm | Đá chạm đất | Bé mất máu; Bé đứng ngoài vòng không mất máu | M4-REGIONS §2 "Bẫy đá rơi" |
| AC-M4MINE-05-3 | Bé nằm ngoài vòng | Chu kỳ bẫy lặp | Chu kỳ cố định 4,0 s; đường vòng qua bẫy luôn tồn tại (validator đạt) | M4-REGIONS §2 "Bẫy đá rơi" |

### US-M4MINE-06 · thấy đèn hầm tắt dần từng dãy ban đêm và đèn mỏ ở trạm sáng bán kính 2,5 ô

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-06-1 | Pha đêm trong Mỏ | Bước vào đêm | Đèn hầm tắt từng dãy, chập chờn 3 lần rồi tắt dần trong 45 s; tầm nhìn co 9 → 4,5 ô | M4-REGIONS §2 "Ngày/đêm" |
| AC-M4MINE-06-2 | Bé đứng ở trạm đèn mỏ | Đêm xuống | Vùng sáng quanh trạm bán kính 2,5 ô; quái trong vùng sáng thấy được, quái ở xa bị ẩn | M4-REGIONS §2 "Ngày/đêm" |

### US-M4MINE-07 · thấy máy khoan khổng lồ làm địa danh, quay khi có điện và đứng yên khi mất điện

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-07-1 | Mê cung Mỏ có máy khoan địa danh 3×2 ô | Mỗi nhánh lớn | Có đúng 1 máy khoan/nhánh lớn, đèn mắt mỗi nhánh khác màu | M4-REGIONS §2 "Máy khoan" |
| AC-M4MINE-07-2 | Máy khoan có điện / mất điện | Trạng thái điện đổi | Clip `drill_idle` chạy khi dãy đèn chứa máy còn sáng ("có điện"), dừng khi đèn tắt/đêm (theo PD-432) | M4-REGIONS §2 "Máy khoan" |

### US-M4MINE-08 · gặp Golem Đấm Thạch giơ nắm đấm báo trước rồi nện sóng xung kích bán kính 1,5 ô, nắm đấm c

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-08-1 | Golem Đấm Thạch cấp 11–20 áp sát Bé | Quái giơ 2 nắm đấm | Báo trước (pha lê vai sáng) ≥ 0,9 s rồi sóng xung kích tròn bán kính 1,5 ô (±0,1) | M4-REGIONS §2.1 |
| AC-M4MINE-08-2 | Quái vừa nện | Nắm đấm cắm đất | Quái bất động đúng 1,0 s; sát thương Bé gây ra trong khoảng này được tính bình thường | M4-REGIONS §2.1 |

### US-M4MINE-09 · thấy Tinh Thể Phóng Mảnh chiếu 3 đường ngắm tím rồi mới phóng 3 mảnh theo quạt hẹp

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-09-1 | Tinh Thể Phóng Mảnh cách Bé 5 ô | Quái bắt đầu tấn công | Hiện 3 đường ngắm tím 1,0 s (±0,05) rồi phóng 3 mảnh theo quạt hẹp | M4-REGIONS §2.1; code là chuẩn, PD-403 (trước: 0,6 s) |
| AC-M4MINE-09-2 | Có tường/cột giữa quái và Bé | Mảnh bay tới | Mảnh không xuyên tường; Bé đứng giữa 2 đường ngắm không bị trúng | M4-REGIONS §2.1 |

### US-M4MINE-10 · thấy đạn bật lệch sang bên khi trúng mặt trước khiên Golem Khiên Lăng Kính (và đi vòng ra 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-10-1 | Golem Khiên Lăng Kính, đạn trúng mặt trước | Đạn chạm khiên | Đạn bật lệch sang bên (vuông góc mặt khiên), không quay về Bé, sát thương lên Bé = 0 | M4-REGIONS §2.1; PROGRESS 2026-10-24 |
| AC-M4MINE-10-2 | Bé đứng sau lưng/cạnh | Bé bắn | Đạn trúng quái, sát thương > 0; sau cú đập khiên nhấc lên 1,5 s | M4-REGIONS §2.1; PROGRESS 2026-10-24 |

### US-M4MINE-11 · thấy Trụ Cộng Hưởng ngân 1 giây rồi phủ khiên chặn 1 đòn lên quái, và hạ trụ thì mọi khiên

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-11-1 | Trụ Cộng Hưởng và quái trong vòng tím | Trụ ngân 1,0 s | Quái trong vòng nhận khiên chặn đúng 1 đòn | M4-REGIONS §2.1 |
| AC-M4MINE-11-2 | Quái đang có khiên trụ | Trụ bị hạ | Mọi khiên trụ vỡ ngay trong cùng tick; đòn kế tiếp gây sát thương bình thường | M4-REGIONS §2.1 |

### US-M4MINE-12 · gặp tinh anh Golem Thạch Anh Tím tách vỏ lộ lõi, nạp 1 giây rồi mọc hàng gai làm tường tạm

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-12-1 | Tinh anh Golem Thạch Anh Tím | HP chạm ngưỡng biến hình | Tách 4 mảnh vỏ, bất tử trong lúc biến hình, lộ lõi | M4-REGIONS §2.1 (hiện mới có biến hình tinh anh chung) |
| AC-M4MINE-12-2 | Sau biến hình | Nạp 1,0 s | Chuỗi ô cam rồi gai mọc dần về phía Bé; mỗi gai đứng 3,0 s, chặn quái và đạn nhắm vào Bé; Bé đi xuyên qua được (theo PD-431) | M4-REGIONS §2.1 (hiện mới có biến hình tinh anh chung) |

### US-M4MINE-13 · quái Mỏ được xếp theo độ khó (nhóm 2–3 / Trụ sau cửa pha lê / Thạch Anh kèm Tinh Thể)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-13-1 | Mê cung Mỏ độ khó Trung bình | Sinh quái | Nhóm 2–3 quái; không đặt quái đánh xa canh cửa pha lê | M4-REGIONS §2.1 "Biến thể độ khó" |
| AC-M4MINE-13-2 | Độ khó Khó / Rất khó | Sinh quái | Khó: Trụ đứng sau cửa pha lê; Rất khó: có Thạch Anh Tím + Tinh Thể; báo trước không ngắn hơn bản Trung bình | M4-REGIONS §2.1 "Biến thể độ khó" |

### US-M4MINE-14 · vào phòng Cua Xe Khoan có 2 đường ray, 2 công tắc tường trái và 3 cột pha lê

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-14-1 | Phòng boss Mỏ `boss:crystal_mine` | Bé vào phòng | Có đúng 2 đường ray ngang, 2 công tắc tường trái, 3 cột pha lê; phòng hợp lệ (validator đạt) | M4-REGIONS §2.2 "Phòng"; §1.3 |
| AC-M4MINE-14-2 | Bé ở mê cung, cách cửa 2 ngã rẽ | Bé đi tới | Cửa phòng boss nhìn thấy được; có điểm an toàn ngay ngoài cửa | M4-REGIONS §2.2 "Phòng"; §1.3 · **Chốt (PD-457 CHỐT B, PO chốt theo ủy quyền Harry 14/12):** cửa = ô exit; thấy cổng sáng từ cách 2 ngã rẽ; trạm an toàn gần nhất cách ô exit ≤ 30 bước đường đi (3 hạt giống h1–h3). TC-M4MINE-14-2, 14-3 |

### US-M4MINE-15 · đánh Cua Xe Khoan giai đoạn 1: né Kẹp Đập và Lướt Ngang, bấm công tắc cùng hàng cho xe mỏ 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-15-1 | Cua GĐ1, HP 100% → 50% | Cua Kẹp Đập | Vùng 3×2 ô trước mặt, báo trước 0,8 s (±0,1); Bé ngoài vùng không mất máu | M4-REGIONS §2.2 GĐ1 |
| AC-M4MINE-15-2 | Cua Lướt Ngang dừng trên ray | Bé bấm công tắc cùng hàng | Xe mỏ đâm cua: cua lật ngửa 3,0 s, lõi tím lộ, sát thương lên lõi > thường | M4-REGIONS §2.2 GĐ1 |
| AC-M4MINE-15-3 | Cua lướt | Dải cam ngang | Dải cam rộng 2 ô hiển thị 1,0 s trước khi lướt | M4-REGIONS §2.2 GĐ1 |

### US-M4MINE-16 · đánh Cua Xe Khoan giai đoạn 2: nấp cột pha lê trước Tia Lăng Kính và Mưa Pha Lê, cột nứt r

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-16-1 | Cua GĐ2, HP 50% → 0% | Cua bắn Tia Lăng Kính vào cột | Cột nứt 3 mức, vỡ sau đúng 3 lần trúng | M4-REGIONS §2.2 GĐ2 |
| AC-M4MINE-16-2 | Có cột vỡ | Bé đứng công tắc 2,0 s | Cột mới dựng lại; luôn còn ≥ 1 chỗ nấp | M4-REGIONS §2.2 GĐ2 |
| AC-M4MINE-16-3 | Sau mỗi tia | Cua quá nhiệt | Quá nhiệt 3,0 s, sát thương lên lõi tăng; Mưa Pha Lê có 3 vòng, 1 vòng gần Bé, báo trước 0,9 s | M4-REGIONS §2.2 GĐ2; PD-410 dự phòng (golden n=1; trước: 1,0 s) |

### US-M4MINE-17 · cua tự lật sau 2 lần lướt dù tôi chưa bấm công tắc

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-17-1 | Bé không bấm công tắc | Cua lướt lần thứ 2 xong | Cua tự lật ngửa (3,0 s) mà không cần công tắc | M4-REGIONS §2.2 chống kẹt (DEC) |
| AC-M4MINE-17-2 | Mọi cột vỡ | Bé đứng công tắc | Cột dựng lại được; không bao giờ hết chỗ nấp | M4-REGIONS §2.2 chống kẹt (DEC) |

### US-M4MINE-18 · thấy cua được thanh tẩy (vỏ tím thành cyan, mắt đỏ thành cyan) và ở lại làm máy đào giúp t

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-18-1 | Cua HP về 0 | Thanh tẩy | Biến thể: vỏ/mắt đổi cyan, cua đứng dậy khoan mở lối hầm; trạng thái `boss:crystal_crab` đặt cờ thanh tẩy; lối thoát mở | M4-REGIONS §2.2 "Thanh tẩy" |
| AC-M4MINE-18-2 | Thanh tẩy xong | Về làng | Cua hiện ở lại làm "máy đào" (cờ cốt truyện đặt) | M4-REGIONS §2.2 "Thanh tẩy" |

### US-M4MINE-19 · nhận nhiệm vụ Tìm chìa khóa mở cổng (1 chìa / 2 chìa hai nhánh / chuỗi cửa theo thứ tự) ở 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-19-1 | Mê cung Mỏ có nhiệm vụ Tìm chìa, độ khó Trung bình | Bé nhặt chìa rồi mở cửa phụ | Nhiệm vụ hoàn thành, thưởng ×1,0 | M4-REGIONS §6.1 loại 2 |
| AC-M4MINE-19-2 | Độ khó Khó | Quest bắt đầu | Có đúng 2 chìa ở 2 nhánh khác nhau; mở được khi đủ 2 | M4-REGIONS §6.1 loại 2 |
| AC-M4MINE-19-3 | Độ khó Rất khó | Quest bắt đầu | Có chuỗi cửa theo thứ tự; đổi thứ tự sai thì không mở; thưởng ×1,5 | M4-REGIONS §6.1 loại 2 |

### US-M4MINE-20 · phá lõi đỏ của cổng sinh quái pha lê (1 nguồn / tắt 2 trụ rồi đóng / nhiều cổng theo thứ t

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-20-1 | Mê cung Mỏ có nhiệm vụ Đóng cổng sinh quái | Cổng còn mở | Sinh quái, tối đa 2 con sống cùng lúc | M4-REGIONS §6.1 loại 6 |
| AC-M4MINE-20-2 | Bé phá lõi đỏ | Cổng đóng | Không sinh quái nữa; pha lê chuyển cyan; Khó: 3 nguồn; Rất khó: tắt theo trình tự, sai trình tự không đóng | M4-REGIONS §6.1 loại 6 |

### US-M4MINE-21 · sửa xe mỏ (tìm bộ phận, lắp đúng chỗ, đổi ray, bảo vệ công trình)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-21-1 | Nhiệm vụ Sửa xe mỏ độ khó Trung bình | Bé thu 2 bộ phận | Lắp được vào xe; xe chạy trên ray sau khi lắp (ray hình ≤ 6 ô theo hướng trống dài nhất, PD-443) | M4-REGIONS §6.1 loại 10 |
| AC-M4MINE-21-2 | Độ khó Khó / Rất khó | Bé lắp | Khó: đặt đúng chỗ; Rất khó: phải đổi ray + bảo vệ công trình; lắp sai chỗ thì không nhận | M4-REGIONS §6.1 loại 10 |

### US-M4MINE-22 · làm nhiệm vụ cốt truyện chương Mỏ Pha Lê (MQ03–MQ04, Thợ mỏ Đá) từ nhận, thoại tới thanh t

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-22-1 | Chương Mỏ MQ03–MQ04 | Bé nhận từ Thợ mỏ Đá | Bước nhiệm vụ hoàn thành theo thứ tự; bot hoàn thành mọi bước tới thanh tẩy boss | PROGRESS "Main quest build"; STORY-QUESTS |
| AC-M4MINE-22-2 | Nhiệm vụ đã nhận thưởng | Nhận lại | Thưởng cố định chỉ nhận 1 lần | PROGRESS "Main quest build"; STORY-QUESTS |

### US-M4MINE-23 · nghe nhạc ngày (synth bass, kèn đồng) và đêm (pad lạnh, chuông pha lê) và nhạc boss riêng 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4MINE-23-1 | Bé ở Mỏ ban ngày | Phát nhạc | Track `crystal_mine_day` (~112 BPM); đêm: track đêm (~80 BPM); crossfade 8,0 s | M4-REGIONS §2 "Âm" |
| AC-M4MINE-23-2 | Bé vào phòng boss | Vào trận | Nhạc boss ~126 BPM; GĐ2 thêm lớp nhạc | M4-REGIONS §2 "Âm" |

## M4SWAMP

### US-M4SWAMP-01 · đi trên ván cầu thép hẹp một ô giữa tường nước sâu và cọc ống

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-01-1 | Vào mê cung Đầm `gen:mist_swamp:*` ở 667×375 | Màn tải xong | Tileset `tiles_mist_swamp` được dùng; ô ván = đi được, ô nước = tường; lối chính rộng 1–2 ô, hình ván cầu thép hẹp nhìn thấy được; co-op lối ≥ 2 ô (theo PD-430); 0 pageerror | M4-REGIONS §3 ô gạch |
| AC-M4SWAMP-01-2 | Cùng màn ở 932×430 | Chụp ảnh | Ảnh khớp mẫu `region-mist_swamp` trong ngưỡng; không cuộn dọc | M4-REGIONS §3 ô gạch |

### US-M4SWAMP-02 · bước vào bùn thì đi chậm lại nhưng luôn có đường vòng không lội

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-02-1 | Bé đi vào ô bùn | Bé di chuyển | Tốc độ = 60% tốc độ nền (±2%); viền ô bùn nét đứt | M4-REGIONS §3 "Nền bùn chậm" |
| AC-M4SWAMP-02-2 | Mọi mê cung Đầm | Validator chạy | Luôn có đường từ cổng vào tới lối thoát không đi qua ô bùn | M4-REGIONS §3 "Nền bùn chậm" |

### US-M4SWAMP-03 · sương che bớt tầm nhìn nhưng không chặn đường, ban đêm vùng sáng không co dưới 4 ô

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-03-1 | Bé đứng trong sương | Bé di chuyển | Tầm nhìn bị giảm; ô sương không chặn đường đi | M4-REGIONS §3 "Sương"; PROGRESS FOG_MIN_SIGHT |
| AC-M4SWAMP-03-2 | Đêm ở Đầm | Tầm nhìn co | Bán kính vùng sáng ≥ 4,0 ô, không bao giờ nhỏ hơn | M4-REGIONS §3 "Sương"; PROGRESS FOG_MIN_SIGHT |

### US-M4SWAMP-04 · bật đèn tín hiệu

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-04-1 | Có đèn xua sương chưa bật | Bé tương tác đèn | Sương tan bán kính 3 ô trong 1,5 s, vòng sóng cyan hiển thị | M4-REGIONS §3 "Đèn xua sương" |
| AC-M4SWAMP-04-2 | Mạng đèn nối đủ | Bé bật đủ đèn | Đường mở (cửa/cầu liên kết đổi trạng thái) | M4-REGIONS §3 "Đèn xua sương" |

### US-M4SWAMP-05 · thấy chỗ cầu gãy có tấm bóng ma viền cyan, tìm bộ phận ở nhánh khác rồi đặt vào

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-05-1 | Có cầu gãy, bộ phận cyan ở nhánh khác | Bé nhặt rồi đặt vào tấm bóng ma | Cầu nối: clip `bridge_repair` 8 khung; ô cầu đi được; mở rương sau cầu được | M4-REGIONS §3 "Cầu gãy" |
| AC-M4SWAMP-05-2 | Cầu đã nối | Bất kỳ đòn boss/quái | Cầu không bị phá lại | M4-REGIONS §3 "Cầu gãy" |

### US-M4SWAMP-06 · thấy bong bóng và vòng cam 1 giây trước khi mạch bùn phun, chu kỳ cố định 4 giây,

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-06-1 | Mê cung Đầm có mạch bùn phun | Pha báo trước | Vòng cam + bong bóng 1,0 s rồi phun; chu kỳ 4,0 s (báo 4 khung → phun 3 → tắt 3 · 12 fps) | M4-REGIONS §3 "Mạch bùn phun" |
| AC-M4SWAMP-06-2 | Bé đứng ngoài vùng phun hoặc lúc tắt | Mạch phun/tắt | Bé không mất máu lúc tắt; mất máu nếu đứng trong vùng lúc phun | M4-REGIONS §3 "Mạch bùn phun" |

### US-M4SWAMP-07 · gạt cần van (đèn đỏ thành lime) và luôn gạt lại được

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-07-1 | Có cần gạt van đèn đỏ | Bé gạt | Đèn đổi đỏ → lime, van mở | M4-REGIONS §3 "Cần gạt van" |
| AC-M4SWAMP-07-2 | Van đã gạt | Bé gạt lại | Về trạng thái đầu; không tính là lượt thử hỏng, đường không bị khóa | M4-REGIONS §3 "Cần gạt van" |

### US-M4SWAMP-08 · thấy đèn tín hiệu cam (sáng 2,5 ô) trên cọc xuyên sương làm địa danh và điểm dẫn đường ban

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-08-1 | Có đèn tín hiệu cam trên cọc | Ban đêm | Đèn sáng bán kính 2,5 ô, thấy xuyên sương; cứ 3 ô một cọc, tối đa 6 cọc/màn, bật khi độ tối ≥ 0,25 (theo PD-433) | M4-REGIONS §3 "Ngày/đêm" |
| AC-M4SWAMP-08-2 | Nhiệm vụ mạng đèn | Đèn bật | Đèn là địa danh dẫn đường; nhấp nháy `signal_blink` 2 fps | M4-REGIONS §3 "Ngày/đêm" |

### US-M4SWAMP-09 · gặp Nấm Búa Thép giơ búa 0,8 giây báo ô cam 2×2 rồi đập, búa cắm đất 1 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-09-1 | Nấm Búa Thép cấp 21–30 áp sát | Giơ búa | Báo trước 1,2 s, vùng tròn cam bán kính 1,2 ô rồi đập | M4-REGIONS §3.1 (Nấm Búa Thép = Nấm Lao Sương trong code, đã đối chiếu); code là chuẩn, PD-403 (trước: 0,8 s, ô 2×2) |
| AC-M4SWAMP-09-2 | Sau cú đập | Búa cắm đất | Nghỉ 2,0 s sau cú đập; quái bất động đánh được | M4-REGIONS §3.1 (Nấm Búa Thép = Nấm Lao Sương trong code); code là chuẩn, PD-403 (trước: 1,0 s) |

### US-M4SWAMP-10 · thấy Nấm Pháo Bào Tử nạp 0,7 giây rồi bắn quả bào tử bay chậm có vệt hồng thấy được trong 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-10-1 | Nấm Pháo Bào Tử cách Bé ≥ 3 ô | Nạp pháo | Nòng sáng hồng 1,0 s rồi bắn bào tử bay chậm, vệt hồng thấy được trong sương | M4-REGIONS §3.1 |
| AC-M4SWAMP-10-2 | Bào tử chạm tường | Vỡ | Vỡ 6 hạt, không để vũng | M4-REGIONS §3.1 |

### US-M4SWAMP-11 · thấy Nấm Khiên Mũ chắn phía trước, lóe trắng khi húc và có điểm sáng vàng sau lưng là chỗ 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-11-1 | Nấm Khiên Mũ đối mặt Bé | Quái húc | Viền lóe trắng 0,7 s trước khi húc; đòn từ phía trước bị chặn | M4-REGIONS §3.1 |
| AC-M4SWAMP-11-2 | Bé đánh từ sau lưng | Trúng điểm sáng vàng | Sát thương > 0 (điểm yếu); sát thương phía trước = 0 | M4-REGIONS §3.1 |

### US-M4SWAMP-12 · thấy Nấm Đèn Hồi Năng sáng dần 1 giây rồi trải vòng hồi bán kính 1,5 ô

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-12-1 | Nấm Đèn Hồi Năng và quái bị thương trong vòng | Đèn sáng dần 1,0 s | Vòng hồi bán kính 1,5 ô; quái trong vòng hồi máu | M4-REGIONS §3.1 |
| AC-M4SWAMP-12-2 | Nấm Đèn bị hạ | — | Vòng hồi biến mất; nấm đèn không gây sát thương | M4-REGIONS §3.1 |

### US-M4SWAMP-13 · gặp tinh anh Nấm Ảo Sương chui vào sương rồi trồi lên đúng vòng hồng–cam báo 1 giây và đứn

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-13-1 | Tinh anh Nấm Ảo Sương trong mảng sương | Quái chui vào sương | Không trúng đòn lúc ẩn; vòng hồng–cam hiện 1,2 s trước chỗ trồi | M4-REGIONS §3.1 |
| AC-M4SWAMP-13-2 | Quái trồi lên | Đứng thở | Đứng thở 2,0 s, nhận sát thương bình thường; bật đèn xua sương thì không ẩn được | M4-REGIONS §3.1 |

### US-M4SWAMP-14 · vào bãi đầm boss có 3 đèn tín hiệu cổ và các đảo nối bằng cầu, cửa phòng nhìn thấy từ xa v

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-14-1 | Phòng boss `boss:mist_swamp` | Bé vào phòng | Có 3 đèn tín hiệu cổ, các đảo nối cầu; phòng hợp lệ | M4-REGIONS §3.2 "Phòng" |
| AC-M4SWAMP-14-2 | Bé ở mê cung gần cửa | Đi tới | Cửa nhìn thấy từ ~2 ngã rẽ; điểm an toàn ngay ngoài cửa | M4-REGIONS §3.2 "Phòng" · **Chốt (PD-457 CHỐT B, PO chốt theo ủy quyền Harry 14/12):** cửa = ô exit; thấy cổng sáng từ cách 2 ngã rẽ; trạm an toàn gần nhất cách ô exit ≤ 30 bước đường đi (3 hạt giống h1–h3); **hạt giống thêm của Đầm ≤ 40 bước (PD-461, đo max 40; giới hạn đã biết, không sửa game)**. TC-M4SWAMP-14-2, 14-3 |

### US-M4SWAMP-15 · đánh Nấm Lò Phản Ứng giai đoạn 1: né Dậm Bùn và Bắn Bào Tử, đi chậm một nửa trên bùn tím t

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-15-1 | Nấm GĐ1, HP 100% → 65% | Dậm Bùn | Sóng tròn bán kính 3 ô, báo trước 0,8–1,0 s; chân lún 2,0 s sau Dậm | M4-REGIONS §3.2 GĐ1 |
| AC-M4SWAMP-15-2 | Bào tử rơi 3 vòng | Chạm đất | Để lại vũng bùn tím; Bé đi chậm một nửa; vũng tan sau 6,0 s | M4-REGIONS §3.2 GĐ1 |

### US-M4SWAMP-16 · đánh giai đoạn 2: tránh dải Lốc Bào Tử trong sương tối, đứng cạnh đèn 1 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-16-1 | Nấm GĐ2, HP 65% → 30% | Lốc Bào Tử | 2 dải chéo nhảy 45° mỗi đòn (bản rút gọn), báo cam rõ 1 bước trước khi nhảy; dải cam thấy xuyên sương; vùng sáng quanh Bé 5 ô | M4-REGIONS §3.2 GĐ2 |
| AC-M4SWAMP-16-2 | Bé đứng cạnh đèn 1,0 s | Thắp đèn | Đèn đã thắp giữ nguyên; đủ 3 đèn thì sương tan và cánh kẹt 3,0 s | M4-REGIONS §3.2 GĐ2 |

### US-M4SWAMP-17 · đánh giai đoạn 3: né Sóng Bùn luôn chừa 1 khe, sửa 2 đoạn cầu bằng cách đứng ô lime 2 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-17-1 | Nấm GĐ3, HP 30% → 0% | Sóng Bùn | Vòng lan luôn chừa 1 khe; báo trước 1,0 s | M4-REGIONS §3.2 GĐ3 |
| AC-M4SWAMP-17-2 | Bé đứng ô lime 2,0 s | Sửa đoạn cầu | Sửa 2 đoạn thì cánh khựng 4,0 s, sát thương lên lõi tăng; cầu không bị phá lại | M4-REGIONS §3.2 GĐ3 |

### US-M4SWAMP-18 · thấy nấm được thanh tẩy (sương tím tan thành đốm sáng, cầu tiếp theo tự nối) và ở lại làm 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-18-1 | Nấm HP về 0 | Thanh tẩy | Cờ thanh tẩy `boss:giant_mushroom` đặt; lỗ thông hơi đổi lime; lối thoát mở | M4-REGIONS §3.2 "Thanh tẩy" |
| AC-M4SWAMP-18-2 | Thanh tẩy xong | Cầu tiếp theo | Cầu tiếp theo tự nối (3 ô nước giữa 2 đoạn cầu trận boss thành sàn đi được, thẳng ra lối thoát, PD-442); nấm ở lại làm trạm lọc sương | M4-REGIONS §3.2 "Thanh tẩy"; PD-442 |

### US-M4SWAMP-19 · hộ tống NPC qua đầm (đoạn ngắn / nhiều điểm dừng + phục kích / chọn tuyến, mở vật cản)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-19-1 | Nhiệm vụ Hộ tống độ khó Trung bình | NPC đi tuyến ngắn | NPC theo Bé, chờ khi Bé dừng; tới đích thì hoàn thành | M4-REGIONS §6.1 loại 4 |
| AC-M4SWAMP-19-2 | Độ khó Khó / Rất khó | NPC đi nhiều điểm dừng | Khó: nhiều điểm dừng + phục kích; Rất khó: chọn tuyến, mở vật cản; NPC mất máu thì có điểm khôi phục | M4-REGIONS §6.1 loại 4 |

### US-M4SWAMP-20 · tìm bộ phận và sửa cầu gãy trong nhiệm vụ Sửa cầu

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-20-1 | Nhiệm vụ Sửa cầu | Bé thu bộ phận và lắp | Trung bình: 2 bộ phận; Khó: lắp đúng chỗ; Rất khó: lắp cơ cấu + bảo vệ; hoàn thành khi cầu nối | M4-REGIONS §6.1 loại 10 |

### US-M4SWAMP-21 · theo dấu chân trên bùn (có dấu giả)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-21-1 | Nhiệm vụ Truy tìm quái trộm độ khó Trung bình | Bé theo dấu chân | Dấu chân dẫn tới quái trộm; hạ quái → nhặt lại vật tư | M4-REGIONS §6.1 loại 13 |
| AC-M4SWAMP-21-2 | Độ khó Khó / Rất khó | Có dấu giả | Khó: dấu thật vs giả (đi dấu giả không tiến bước); Rất khó: chặn đường thoát của quái | M4-REGIONS §6.1 loại 13 |

### US-M4SWAMP-22 · thắp sáng mê cung bản Rất khó bằng cách nối mạng đèn xua sương

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-22-1 | Nhiệm vụ Thắp sáng Rất khó ở Đầm | Bé nối mạng đèn | Hoàn thành khi toàn bộ mạng đèn nối đủ và đường mở | M4-REGIONS §6.1 loại 9; §3 Rất khó |
| AC-M4SWAMP-22-2 | Mạng chưa đủ | — | Nhiệm vụ chưa hoàn thành; hiển thị tiến độ n/N đèn | M4-REGIONS §6.1 loại 9; §3 Rất khó |

### US-M4SWAMP-23 · làm nhiệm vụ cốt truyện chương Đầm Lầy Sương (MQ05–MQ06, Bà Sậy và Miên)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-23-1 | Chương Đầm MQ05–MQ06 | Bé nhận từ Bà Sậy/Miên | Bot hoàn thành mọi bước tới thanh tẩy boss | PROGRESS "Main quest build"; STORY-QUESTS |
| AC-M4SWAMP-23-2 | Nhiệm vụ đã nhận thưởng | Nhận lại | Thưởng cố định chỉ nhận 1 lần | PROGRESS "Main quest build"; STORY-QUESTS |

### US-M4SWAMP-24 · nghe nhạc ngày (marimba) và đêm (cello) và nhạc boss riêng ở Đầm, bùn sủi tăng dần trước k

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4SWAMP-24-1 | Bé ở Đầm | Phát nhạc | Ngày ~100 BPM, đêm ~80 BPM, crossfade 8,0 s; boss ~120 BPM | M4-REGIONS §3 "Âm" |
| AC-M4SWAMP-24-2 | Mạch bùn sắp phun | Trước 1,0 s | Âm bùn sủi tăng dần | M4-REGIONS §3 "Âm" |

## M4GEAR

### US-M4GEAR-01 · thấy sàn tấm thép, tường khối máy đai đồng và vạch dẫn màu theo khu (đỏ, cam, lime)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-01-1 | Vào mê cung Thành Cổ `gen:gear_citadel:*` ở 667×375 | Màn tải xong | Tileset `tiles_gear_citadel` dùng; có 3 biến thể sàn (trơn, lưới thoát hơi, vạch dẫn màu theo khu); 0 pageerror | M4-REGIONS §4 ô gạch |
| AC-M4GEAR-01-2 | Cùng màn ở 932×430 | Chụp ảnh | Ảnh khớp mẫu `region-gear_citadel`; vạch dẫn có ≥ 3 màu khu (đỏ, cam, lime) | M4-REGIONS §4 ô gạch |

### US-M4GEAR-02 · thấy tường đổi chỗ báo trước bằng vạch nhấp nháy rồi mới trượt, không bao giờ trượt đè lên

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-02-1 | Tường đổi chỗ sắp trượt | Đếm ngược | Vạch nhấp nháy + khung đích hiển thị 2,0 s rồi trượt 0,8 s | M4-REGIONS §4 "Tường đổi chỗ" |
| AC-M4GEAR-02-2 | Có Bé/NPC/vật phẩm nhiệm vụ ở ô đích | Tới lúc trượt | Tường không trượt vào ô đó; mọi trạng thái tường đều giải được (validator đạt) | M4-REGIONS §4 "Tường đổi chỗ" |

### US-M4GEAR-03 · bật máy ổn định (điểm neo)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-03-1 | Điểm neo (máy ổn định) đã bật | Chu kỳ tường | Tường quanh neo giữ mở, không đóng | M4-REGIONS §4; §6.1 loại 15 |
| AC-M4GEAR-03-2 | Mọi trạng thái tường | Kiểm lối trạm sạc | Lối vào trạm sạc không bao giờ bị chặn | M4-REGIONS §4; §6.1 loại 15 |

### US-M4GEAR-04 · gạt cần

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-04-1 | Phòng xoay 3×3 ô | Bé gạt cần | Đĩa xoay 90° trong 1,0 s; 4 lần gạt về trạng thái đầu | M4-REGIONS §4 "Phòng xoay" |
| AC-M4GEAR-04-2 | Bé đứng trên đĩa | Đĩa xoay | Bé xoay cùng, không nằm trong ô đặc | M4-REGIONS §4 "Phòng xoay" |
| AC-M4GEAR-04-3 | Bấm nút lime | Đặt lại | Đĩa về trạng thái đầu | M4-REGIONS §4 "Phòng xoay" |

### US-M4GEAR-05 · thấy 3 đèn báo rồi búa piston đập theo chu kỳ 3 giây và gạt cần

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-05-1 | Hành lang có búa piston | Chu kỳ | 3 đèn sáng lần lượt mỗi nhịp 0,5 s rồi đập; chu kỳ 3,0 s | M4-REGIONS §4 "Búa piston" |
| AC-M4GEAR-05-2 | Bé gạt cần tắt | Cần gạt | Búa thôi báo và thôi đập | M4-REGIONS §4 "Búa piston" |

### US-M4GEAR-06 · băng chuyền đẩy tôi theo mũi tên (đi ngược được nhưng chậm)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-06-1 | Bé đứng trên băng chuyền, đứng yên | Băng chuyền chạy | Bé bị đẩy theo mũi tên | M4-REGIONS §4 "Băng chuyền" (chưa có hộp đè công tắc) |
| AC-M4GEAR-06-2 | Bé đi ngược chiều | Bé di chuyển | Đi được nhưng chậm hơn tốc độ nền | M4-REGIONS §4 "Băng chuyền" (chưa có hộp đè công tắc) |
| AC-M4GEAR-06-3 | Hộp đặt trên băng chuyền tới công tắc | Hộp tới | Công tắc bị đè, cửa liên kết mở | M4-REGIONS §4 "Băng chuyền" (chưa có hộp đè công tắc) |

### US-M4GEAR-07 · thấy đèn xưởng bật lần lượt ban đêm và đèn đỏ cảnh báo của tường và bẫy luôn sáng trong tố

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-07-1 | Đêm ở Thành Cổ | Đêm xuống | Đèn xưởng bật lần lượt theo dãy, sáng vàng 2,5 ô | M4-REGIONS §4 "Ngày/đêm" |
| AC-M4GEAR-07-2 | Tường/bẫy sắp chuyển động | Đêm | Đèn đỏ cảnh báo quay `#FF4D2E` sáng, thấy rõ trong vùng tối | M4-REGIONS §4 "Ngày/đêm" |

### US-M4GEAR-08 · thấy đoạn tường vừa đổi chỗ chớp vàng 2 giây trên bản đồ nhỏ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-08-1 | Tường vừa đổi chỗ | Trên bản đồ nhỏ | Đoạn đó chớp vàng 2,0 s | M4-REGIONS §4 "Tường đổi chỗ" |
| AC-M4GEAR-08-2 | Hết 2,0 s | — | Về màu thường | M4-REGIONS §4 "Tường đổi chỗ" |

### US-M4GEAR-09 · gặp Lính Chốt Búa giơ búa 4 khung báo ô cam 2×2, van vai phụt hơi, rồi đánh khi búa cắm đấ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-09-1 | Lính Chốt Búa áp sát | Giơ búa | Búa giơ 4 khung, ô cam 2×2, van vai phụt hơi | M4-REGIONS §4.1 |
| AC-M4GEAR-09-2 | Sau cú đập | Búa cắm đất | Quái bất động đánh được | M4-REGIONS §4.1 |

### US-M4GEAR-10 · thấy Pháo Thủ Đinh Tán chiếu tia ngắm đỏ 0,8 giây rồi bắn 3 đinh tán bay chậm

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-10-1 | Pháo Thủ Đinh Tán cách Bé ≥ 3 ô | Ngắm | Tia ngắm đỏ 1 hàng 1,0 s rồi bắn 3 đinh tán bay chậm | M4-REGIONS §4.1 |
| AC-M4GEAR-10-2 | Có tường chắn | Đinh bay | Đinh không xuyên tường | M4-REGIONS §4.1 |

### US-M4GEAR-11 · thấy Khiên Bánh Răng chặn phía trước, quay chậm theo tôi, van hơi sau lưng sáng cam sau cú

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-11-1 | Khiên Bánh Răng đối mặt Bé | Bé di chuyển | Khiên quay theo Bé chậm; đòn phía trước bị chặn | M4-REGIONS §4.1 (code: Lính Khiên Thành Lũy) |
| AC-M4GEAR-11-2 | Sau cú đập khiên | Van hơi sau lưng sáng cam | Cửa sổ phản đòn: đánh từ sau gây sát thương > 0 | M4-REGIONS §4.1 (code: Lính Khiên Thành Lũy) |

### US-M4GEAR-12 · thấy Thợ Vặn Ốc nối tia sửa hồi giáp cho 1 đồng đội và tia đứt khi bị tường chắn

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-12-1 | Thợ Vặn Ốc và 1 đồng đội bị thương | Thợ nối tia | Đồng đội hồi giáp; chỉ nối 1 đồng đội | M4-REGIONS §4.1 |
| AC-M4GEAR-12-2 | Có tường chắn giữa thợ và đồng đội | Tia | Tia đứt, ngừng hồi | M4-REGIONS §4.1 |

### US-M4GEAR-13 · gặp tinh anh Đội Trưởng Dây Cót mở giáp ngực xoay cưa bán kính 2 ô rồi quá nhiệt phụt hơi

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-13-1 | Tinh anh Đội Trưởng Dây Cót | Chìa quay nhanh dần | Mở giáp ngực, xoay cưa vòng cam bán kính 2 ô | M4-REGIONS §4.1 (hiện mới có biến hình tinh anh chung) |
| AC-M4GEAR-13-2 | Sau xoay cưa | Quá nhiệt | Đứng phụt hơi; bị khống chế khi nạp thì ngắt đòn | M4-REGIONS §4.1 (hiện mới có biến hình tinh anh chung) |

### US-M4GEAR-14 · quái phối theo độ khó (Thợ đi kèm Khiên, quái đánh theo nhịp bẫy, Đội Trưởng chỉ huy)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-14-1 | Mê cung Thành Cổ độ khó Trung bình | Sinh quái | 2–3 quái, mỗi nhóm 1 loại báo trước; quái ngoài phòng xoay; bẫy và đòn quái không trùng nhịp | M4-REGIONS §4.1 "Độ khó" |
| AC-M4GEAR-14-2 | Khó / Rất khó | Sinh quái | Khó: Thợ kèm Khiên; Rất khó: Đội Trưởng + khiên đi trước; báo trước giữ nguyên | M4-REGIONS §4.1 "Độ khó" |

### US-M4GEAR-15 · vào phòng ngai vàng Hiệp Sĩ Máy có 4 cột bánh răng

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-15-1 | Phòng boss `boss:gear_citadel` | Bé vào | Phòng vuông có 4 cột bánh răng; không có tường đổi chỗ ngoài cơ chế trận | M4-REGIONS §4.2 "Phòng" |
| AC-M4GEAR-15-2 | Bé gần cửa | Đi tới | Cửa nhìn thấy từ ~2 ngã rẽ; điểm an toàn ngay ngoài cửa | M4-REGIONS §4.2 "Phòng" |

### US-M4GEAR-16 · đánh Hiệp Sĩ Máy giai đoạn 1: khiên chặn phía trước nên đi vòng ra sau, đánh hông và lưng 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-16-1 | Hiệp Sĩ GĐ1 HP 100% → 65% | Chém Quét / Nện Khiên | Quạt 120° báo 1,0 s; sóng tròn bán kính 3 ô báo 1,0 s | M4-REGIONS §4.2 GĐ1 |
| AC-M4GEAR-16-2 | Bé đánh từ trước | Trúng khiên | Sát thương = 0; đánh hông/lưng > 0; sau Nện khiên cắm 2,0 s | M4-REGIONS §4.2 GĐ1 |

### US-M4GEAR-17 · đánh giai đoạn 2: né Pháo Hơi Nước khi tường đổi chỗ theo chu kỳ, đánh lúc vai xả hơi 3 gi

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-17-1 | Hiệp Sĩ GĐ2 HP 65% → 30% | Pháo Hơi Nước | 2 luồng hơi nhắm Bé, báo 1,0 s; cột chặn luồng | M4-REGIONS §4.2 GĐ2 |
| AC-M4GEAR-17-2 | Tường trượt | Chu kỳ 8,0 s | Đèn đỏ 2 đầu nhấp nháy + 3 tiếng "tinh"; sau loạt, vai xả hơi 3,0 s | M4-REGIONS §4.2 GĐ2 |

### US-M4GEAR-18 · đánh giai đoạn 3: né Lốc Bánh Răng chừa 2 khe khi sàn ngoài xoay kéo tôi theo chiều kim đồ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-18-1 | Hiệp Sĩ GĐ3 HP 30% → 0% | Lốc Bánh Răng | Vòng cam + 2 khe sáng trắng, báo 1,0 s; luôn có 2 khe | M4-REGIONS §4.2 GĐ3 |
| AC-M4GEAR-18-2 | Sàn ngoài quay | Bé ở vành ngoài | Bé bị kéo theo chiều kim đồng hồ, không bị đẩy vào tường; sau 2 vòng xoay quỳ nạp lõi 4,0 s | M4-REGIONS §4.2 GĐ3 |

### US-M4GEAR-19 · thấy hiệp sĩ được thanh tẩy (quỳ cắm kiếm, mắt đỏ thành cyan), mở cổng thành và ở lại làm 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-19-1 | Hiệp Sĩ HP về 0 | Thanh tẩy | Cờ thanh tẩy `boss:mech_knight` đặt; mắt/lõi đổi cyan; lối thoát mở | M4-REGIONS §4.2 "Thanh tẩy" |
| AC-M4GEAR-19-2 | Thanh tẩy xong | Cổng thành | Cổng mở; hiệp sĩ ở lại làm NPC hộ vệ | M4-REGIONS §4.2 "Thanh tẩy" |

### US-M4GEAR-20 · giữ cổng làng khỏi quái (2 đợt một hướng / 2 lối vào / luân phiên nhiều lối + sửa cổng) tr

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-20-1 | Nhiệm vụ Bảo vệ cổng làng độ khó Trung bình | Bé giữ cổng | 2 đợt quái từ 1 hướng; hoàn thành khi hạ hết quái; cổng không có máu và không thể bị phá, không có điều kiện thua (PD-448) | M4-REGIONS §6.1 loại 5 |
| AC-M4GEAR-20-2 | Khó / Rất khó | Quái tới | Khó: 2 lối vào; Rất khó: luân phiên nhiều lối + sửa cổng | M4-REGIONS §6.1 loại 5 |

### US-M4GEAR-21 · vượt hành lang bẫy bằng cách tắt cơ cấu bẫy (1 / 2 / chọn đường và vô hiệu một phần) trong

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-21-1 | Nhiệm vụ Vượt hành lang bẫy | Bé tắt cơ cấu bẫy | Trung bình: tắt 1; Khó: tắt 2 loại; Rất khó: chọn đường + vô hiệu một phần; hoàn thành khi tới cuối hành lang | M4-REGIONS §6.1 loại 12 |

### US-M4GEAR-22 · bật máy ổn định (1 máy / 2 máy khi hành lang đổi chỗ / mạng máy theo trình tự + bảo vệ) tr

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-22-1 | Nhiệm vụ Ổn định mê cung sống | Bé bật máy | Trung bình: 1 máy; Khó: 2 máy khi hành lang đổi chỗ; Rất khó: mạng máy theo trình tự + bảo vệ; hoàn thành khi đủ máy bật | M4-REGIONS §6.1 loại 15 |

### US-M4GEAR-23 · làm nhiệm vụ cốt truyện chương Thành Cổ Bánh Răng (MQ07–MQ08, Ốc Vít)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-23-1 | Chương Thành Cổ MQ07–MQ08 | Bé nhận từ Ốc Vít | Bot hoàn thành mọi bước tới thanh tẩy boss | PROGRESS "Main quest build"; STORY-QUESTS |
| AC-M4GEAR-23-2 | Nhiệm vụ đã nhận thưởng | Nhận lại | Thưởng cố định chỉ nhận 1 lần | PROGRESS "Main quest build"; STORY-QUESTS |

### US-M4GEAR-24 · nghe nhạc ngày (trống công nghiệp) và đêm (synth arp, tích tắc) và nhạc boss riêng ở Thành

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4GEAR-24-1 | Bé ở Thành Cổ | Phát nhạc | Ngày ~120 BPM, đêm ~90 BPM, crossfade 8,0 s; boss ~132 BPM, GĐ2 thêm guitar, GĐ3 thêm dây + hợp xướng | M4-REGIONS §4 "Âm" |

## M4CASTLE

### US-M4CASTLE-01 · thấy sàn đá chàm khảm kim cương vàng cứ mỗi 3 ô (để đếm ô), tường đá trắng viền vàng và cờ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-01-1 | Vào mê cung Lâu Đài `gen:sun_moon_castle:*` ở 667×375 | Màn tải xong | Tileset `tiles_sun_moon_castle` dùng; sàn có hoa văn kim cương vàng mỗi 3 ô; 0 pageerror | M4-REGIONS §5 ô gạch |
| AC-M4CASTLE-01-2 | Cùng màn ở 932×430 | Chụp ảnh | Ảnh khớp mẫu `region-sun_moon_castle`; không cuộn dọc | M4-REGIONS §5 ô gạch |

### US-M4CASTLE-02 · xoay gương 90°

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-02-1 | Thấu kính → gương → bộ thu → cửa nắng | Bé xoay gương 90° (clip `mirror_turn` 6 khung) | Tia đi theo hướng mới; khi tới bộ thu thì cửa/cầu liên kết mở, `receptor_charge` phát | M4-REGIONS §5 "Chuỗi ánh sáng", "Gương xoay" |
| AC-M4CASTLE-02-2 | Chưa tới bộ thu | — | Cửa giữ đóng | M4-REGIONS §5 "Chuỗi ánh sáng", "Gương xoay" |

### US-M4CASTLE-03 · có nút đặt lại gương về hướng đầu

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-03-1 | Gương đã xoay lệch | Bé bấm nút đặt lại | Mọi gương về hướng đầu; cửa liên kết đóng lại; đường không bị khóa | M4-REGIONS §5 "Gương xoay" |

### US-M4CASTLE-04 · xoay đĩa nhật/nguyệt

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-04-1 | Mê cung có đĩa nhật/nguyệt | Bé xoay đĩa | Pha đổi ngày ↔ đêm ngay, không chờ; cửa nguyệt đóng/mở đúng loại | M4-REGIONS §5 "Đĩa nhật/nguyệt" (DEC) |
| AC-M4CASTLE-04-2 | Có Bé đứng trong ô cửa | Đổi pha | Cửa không đóng đè lên Bé; mỗi cửa có ≥ 2 đĩa ở hai phía | M4-REGIONS §5 "Đĩa nhật/nguyệt" (DEC) |

### US-M4CASTLE-05 · thấy khe sàn sáng cam 1 giây trước khi bẫy tia nắng phóng tia dài 3 ô, chu kỳ 4 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-05-1 | Mê cung có bẫy tia nắng | Pha báo trước | Khe sàn sáng cam + vạch nét đứt đúng 1,0 s rồi phóng tia dài 3 ô; chu kỳ 4,0 s | M4-REGIONS §5 "Bẫy tia nắng" |
| AC-M4CASTLE-05-2 | Bé đứng trong dải tia | Tia phóng | Bé mất máu; ngoài dải không mất máu | M4-REGIONS §5 "Bẫy tia nắng" |

### US-M4CASTLE-06 · đi trên cầu tầng trên vắt qua tường và xuống tầng dưới bằng cầu thang (điểm nối duy nhất)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-06-1 | Mê cung có cầu tầng trên | Bé lên cầu thang | Bé ở tầng 1, đi qua tường; xuống cầu thang bên kia về tầng 0 | M4-REGIONS §5 "Đường nhiều lớp" |
| AC-M4CASTLE-06-2 | Hai tầng | Kiểm đường | Cầu thang là điểm nối duy nhất giữa hai tầng; màn giải được | M4-REGIONS §5 "Đường nhiều lớp" |

### US-M4CASTLE-07 · camera không che nhân vật khi tôi đi dưới cầu tầng trên

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-07-1 | Bé đi dưới cầu tầng trên | Camera | Nhân vật vẫn hiển thị, không bị cầu che (alpha cầu giảm hoặc cầu vẽ phía sau) | M4-REGIONS §5 (*) camera |

### US-M4CASTLE-08 · ban đêm quái ngoài vùng sáng chỉ còn chấm mắt mờ khi ở gần, đèn trăng cyan soi 2 ô

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-08-1 | Đêm ở Lâu Đài, quái ngoài vùng sáng | Bé tới gần | Quái ẩn, chỉ hiện chấm mắt mờ khi ở gần | M4-REGIONS §5 "Ngày/đêm" |
| AC-M4CASTLE-08-2 | Bé trong vùng đèn trăng | Đêm | Đèn trăng cyan soi 2 ô (quầng vẽ 2 ô; nguồn sáng sim giữ 2,5 ô như vùng khác, PD-444); Lõi 4,5 ô | M4-REGIONS §5 "Ngày/đêm" |

### US-M4CASTLE-09 · gặp Long Vuốt Thép nhún 4 khung, dải cam 3 ô thẳng rồi lao vồ và trượt thêm nửa ô

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-09-1 | Long Vuốt Thép đuổi Bé | Nhún | Nhún 4 khung, dải cam 3 ô thẳng, rồi lao vồ | M4-REGIONS §5.1 |
| AC-M4CASTLE-09-2 | Sau vồ | Trượt | Trượt thêm 0,5 ô rồi dừng, quay đầu; đánh được lúc đó | M4-REGIONS §5.1 |

### US-M4CASTLE-10 · thấy Long Phun Nguyệt ngẩng cổ 0,8 giây rồi phun cầu bay chậm có vệt (đêm sáng hơn)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-10-1 | Long Phun Nguyệt cách Bé ≥ 3 ô | Ngẩng cổ | Miệng sáng 0,8 s rồi phun cầu bay chậm có vệt | M4-REGIONS §5.1 (code: Long Phun Tia Nguyệt dạng tia) |
| AC-M4CASTLE-10-2 | Đêm | Cầu bay | Cầu sáng hơn ban ngày; vỡ khi chạm tường | M4-REGIONS §5.1 (code: Long Phun Tia Nguyệt dạng tia) |

### US-M4CASTLE-11 · thấy mai gương Rùa Long dội đạn ở mặt trước (có vạch báo) và lóe vàng khi thò đầu cắn

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-11-1 | Rùa Long Vảy Gương, đạn trúng mặt trước | Đạn chạm mai | Đạn dội ngược, chậm, có vạch báo cam; sát thương lên Bé ≈ 0,4×tấn công quái | M4-REGIONS §5.1; PROGRESS 2026-10-24 |
| AC-M4CASTLE-11-2 | Rùa thò đầu cắn / Bé đánh cạnh-lưng | — | Mai lóe vàng 1,0 s khi cắn; đòn cạnh/lưng trúng bình thường | M4-REGIONS §5.1; PROGRESS 2026-10-24 |

### US-M4CASTLE-12 · thấy Xà Long Nhật Quang xoay vòng mặt trời 1 giây rồi trải vòng hồi xanh dưới quái gần

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-12-1 | Xà Long Nhật Quang và quái gần | Vòng mặt trời xoay 1,0 s | Vòng hồi xanh trải dưới quái gần; quái trong vòng hồi máu | M4-REGIONS §5.1 |
| AC-M4CASTLE-12-2 | Xà Long bị hạ | — | Vòng hồi biến mất | M4-REGIONS §5.1 |

### US-M4CASTLE-13 · gặp tinh anh Phi Long Nhật Thực bay lên rồi đáp đúng vòng cam báo trước, tạo sóng nhẫn, đứ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-13-1 | Phi Long tinh anh | Bay lên | Bóng + vòng cam hiện đúng chỗ đáp; không trúng đòn lúc bay | M4-REGIONS §5.1 |
| AC-M4CASTLE-13-2 | Phi Long đáp | Sóng nhẫn | Sóng nhẫn gây sát thương trong vùng; sau đó đứng thở 2,0 s | M4-REGIONS §5.1 |

### US-M4CASTLE-14 · thấy vảy rồng đổi màu theo ngày (vàng, nhanh hơn) và đêm (tím, mai gương dội cả đạn phép) 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-14-1 | Độ khó Khó ở Lâu Đài | Pha ngày | Vảy vàng, quái nhanh hơn, vồ xa hơn; biểu tượng mặt trời trên đầu | M4-REGIONS §5.1 "Độ khó"; PROGRESS "Chưa làm: biến thể Khó của Rùa Long" |
| AC-M4CASTLE-14-2 | Pha đêm | Vảy đổi | Clip `swap` 6 khung; vảy tím; mai gương dội cả đạn phép; biểu tượng trăng | M4-REGIONS §5.1 "Độ khó"; PROGRESS "Chưa làm: biến thể Khó của Rùa Long" |

### US-M4CASTLE-15 · vào ngai Đèn Trụ có 4 cột nấp, 4 đèn nhật–nguyệt ở góc và 3 Gương Hội Tụ quanh mép, cửa ph

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-15-1 | Phòng boss `boss:sun_moon_castle` | Bé vào | Có 4 cột nấp, 4 đèn nhật–nguyệt ở góc, 3 Gương Hội Tụ quanh mép; phòng hợp lệ | M4-REGIONS §5.2 "Phòng" |
| AC-M4CASTLE-15-2 | Bé gần cửa | Đi tới | Cửa nhìn thấy từ ~2 ngã rẽ; điểm an toàn ngay ngoài cửa | M4-REGIONS §5.2 "Phòng" |

### US-M4CASTLE-16 · đánh Rồng Vành Nhật Thực giai đoạn 1: né Hơi Thở Nhật Quang (nấp cột) và Quật Đuôi, đánh k

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-16-1 | Rồng GĐ1 HP 100% → 70% | Hơi Thở Nhật Quang | Nón cam trước mặt giữ 0,8 s, báo 1,0 s; cột chặn hơi thở | M4-REGIONS §5.2 GĐ1 (test hiện chỉ phủ GĐ2–GĐ3) |
| AC-M4CASTLE-16-2 | Bé đứng sau rồng | Quật Đuôi | Vòng cung sau lưng, báo 0,9 s; sau hơi thở rồng cúi đầu xả nhiệt 2,0 s | M4-REGIONS §5.2 GĐ1 (test hiện chỉ phủ GĐ2–GĐ3) |

### US-M4CASTLE-17 · đánh giai đoạn 2 bay: ngày né Bổ Nhào 3 điểm, đêm né 2 Cầu Trăng, ngày–đêm đổi mỗi 20 giây

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-17-1 | Rồng GĐ2 HP 70% → 35% | Pha ngày | Bổ Nhào 3 điểm, bóng tròn to dần; sau lần thứ 3 vuốt cắm sàn 3,0 s | M4-REGIONS §5.2 GĐ2 (DEC) |
| AC-M4CASTLE-17-2 | Pha đêm | Cầu Trăng | 2 cầu bay chậm có vệt; ngày–đêm đổi mỗi 20,0 s, báo trước 3,0 s; đêm tầm nhìn 5 ô + 4 đèn góc sáng | M4-REGIONS §5.2 GĐ2 (DEC) |

### US-M4CASTLE-18 · đánh giai đoạn 3: đánh gương sáng bằng nút đánh thường

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-18-1 | Rồng GĐ3 HP 35% → 0% | Tia Nhật Thực | 1 tia quay 1 vòng/10 s; gương đang sáng nhấp nháy cyan | M4-REGIONS §5.2 GĐ3 (DEC) |
| AC-M4CASTLE-18-2 | Bé đánh gương 1 lần bằng nút đánh thường | Gương xoay | Tia phản xạ trúng lõi: rồng rơi xuống 4,0 s, sát thương lên lõi tăng; Bé đứng sau gương không bị tia | M4-REGIONS §5.2 GĐ3 (DEC) |
| AC-M4CASTLE-18-3 | Sau 2 vòng tia không gương nào xoay | — | Gương gần Bé nhấp nháy mạnh + gợi ý | M4-REGIONS §5.2 GĐ3 (DEC) |

### US-M4CASTLE-19 · thấy rồng được thanh tẩy (mặt trời bừng, mắt thành cyan), cúi chào và thắp lại Đèn Trụ cuố

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-19-1 | Rồng HP về 0 | Thanh tẩy | Cờ thanh tẩy `boss:eclipse_dragon` đặt; mắt cyan; Đèn Trụ cuối thắp | M4-REGIONS §5.2 "Thanh tẩy" |
| AC-M4CASTLE-19-2 | Đèn Trụ thắp | Chuông | Chuông ngân 5 tiếng | M4-REGIONS §5.2 "Thanh tẩy" |

### US-M4CASTLE-20 · giải mật mã cổ (ghép 3 biểu tượng / manh mối nhiều phòng / suy thứ tự từ bản đồ)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-20-1 | Nhiệm vụ Giải mật mã cổ | Bé thu biểu tượng | Trung bình: ghép 3 biểu tượng; Khó: manh mối nhiều phòng; Rất khó: suy thứ tự từ bản đồ; đúng thứ tự mở phòng phụ, sai thì không mở | M4-REGIONS §6.1 loại 11 |

### US-M4CASTLE-21 · mang ngọc năng lượng tới trụ (mở đường trước, chuyển qua các trạm duy trì cầu + cửa) trong

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-21-1 | Nhiệm vụ Vận chuyển ngọc năng lượng | Bé mang ngọc | Trung bình: tới 1 trụ; Khó: mở đường trước; Rất khó: qua các trạm duy trì cầu + cửa; ngọc không bán/bỏ được. Giới hạn (PD-453): Rất khó hiện kiểm thứ tự nạp các trạm, chưa nối cầu/cửa thật | M4-REGIONS §6.1 loại 14 |

### US-M4CASTLE-22 · làm nhiệm vụ cốt truyện chương Lâu Đài Nhật Nguyệt (MQ09–MQ10, Người Giữ Lối)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-22-1 | Chương Lâu Đài MQ09–MQ10 | Bé nhận từ Người Giữ Lối | Bot hoàn thành mọi bước tới thanh tẩy Rồng | PROGRESS "Main quest build"; STORY-QUESTS |
| AC-M4CASTLE-22-2 | Nhiệm vụ đã nhận thưởng | Nhận lại | Thưởng cố định chỉ nhận 1 lần | PROGRESS "Main quest build"; STORY-QUESTS |

### US-M4CASTLE-23 · nghe nhạc ngày (dàn dây, kèn đồng) và đêm (choir pad, timpani), nhạc boss cuối 140 BPM ở L

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4CASTLE-23-1 | Bé ở Lâu Đài | Phát nhạc | Ngày ~120 BPM, đêm ~96 BPM, crossfade 8,0 s; boss cuối 140 BPM, GĐ2 hai lớp theo pha, GĐ3 chủ đề game | M4-REGIONS §5 "Âm", §5.2 |

## M4X

### US-M4X-01 · cổng vùng 2–5 ở làng mở theo cờ vùng đã hoàn thành

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-01-1 | Nhân vật mới ở làng | Chưa đánh boss vùng nào | Chỉ cổng Rừng mở; cổng Mỏ/Đầm/Thành Cổ/Lâu Đài khóa | M4-REGIONS §1.2; PROGRESS M3 "cổng vùng 2–5 khóa" |
| AC-M4X-01-2 | Bé thanh tẩy boss vùng N | Về làng | Cổng vùng N+1 mở (`unlockedRegions` thêm vùng kế); thứ tự Rừng → Mỏ → Đầm → Thành Cổ → Lâu Đài | M4-REGIONS §1.2; PROGRESS M3 "cổng vùng 2–5 khóa" |

### US-M4X-02 · vùng kế tiếp chỉ mở vĩnh viễn khi đã đánh boss, đi tới lối thoát và xác nhận rời mê cung (

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-02-1 | Bé hạ boss nhưng chưa ra lối thoát | Về làng | Vùng kế vẫn khóa | M4-REGIONS §1.2 (code mở theo thưởng boss, chưa kiểm điều kiện lối thoát) |
| AC-M4X-02-2 | Bé đã hạ boss | Tới lối thoát và xác nhận rời | Vùng kế mở vĩnh viễn (lưu trong nhân vật) | M4-REGIONS §1.2 (code mở theo thưởng boss, chưa kiểm điều kiện lối thoát) |

### US-M4X-03 · lối thoát khóa cho tới khi boss được thanh tẩy và thoát mê cung phụ không thay lối thoát t

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-03-1 | Boss chưa thanh tẩy | Bé tương tác lối thoát | Sự kiện `exitLocked`; lối thoát tối | M4-REGIONS §1.2 |
| AC-M4X-03-2 | Đang ở mê cung phụ | Bé thoát maze phụ | Không mở vùng kế (chỉ lối thoát tuyến chính mới mở) | M4-REGIONS §1.2 |

### US-M4X-04 · thấy Tháp Đèn Trụ ở làng thắp thêm một đoạn (màu cổng vùng) sau mỗi vùng hoàn thành, tổng 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-04-1 | Tháp Đèn Trụ có 5 đoạn | Bé hoàn thành vùng N | Đúng 1 đoạn thắp thêm, màu bằng màu cổng vùng N; tổng đoạn thắp = số vùng hoàn thành | M4-REGIONS §1.2 (có La Bàn Năm Nhịp, chưa kiểm tháp 5 đoạn) |

### US-M4X-05 · cấp vùng chỉ là khuyến nghị (không khóa cấp cứng) và thấy cấp gợi ý của từng vùng trước kh

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-05-1 | Vùng 2–5 trong danh sách | Mở màn hình chọn vùng | Hiển thị cấp gợi ý (11–20, 21–30, 31–40, 41–50) | M4-REGIONS §1.2; Input §7.2 |
| AC-M4X-05-2 | Bé cấp thấp hơn gợi ý | Chọn vùng đã mở | Vào được, không bị khóa cấp cứng | M4-REGIONS §1.2; Input §7.2 |

### US-M4X-06 · trong mọi mê cung vùng 2–5 có điểm an toàn chặn quái, hồi HP/mana và lưu, chìa không nằm s

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-06-1 | Mọi mê cung vùng 2–5 | Validator chạy | Có điểm an toàn; chìa không nằm sau cửa nó mở; công tắc gạt lại được | M4-REGIONS §1.3 |
| AC-M4X-06-2 | Bé vào vòng điểm an toàn | Quái tới | Quái và đòn bị chặn; HP/mana hồi; lưu được | M4-REGIONS §1.3 |
| AC-M4X-06-3 | Rương đã mở | Bé quay lại | Nắp mở, rương không biến mất | M4-REGIONS §1.3 |

### US-M4X-07 · ngày–đêm chu kỳ 10 phút, trời sắp tối có báo trước, tầm nhìn co từ 9 xuống 4,5 ô trong 45 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-07-1 | Ngày–đêm chu kỳ 10 phút | Chạy 10 phút sim | 5 phút ngày, 5 phút đêm; tầm nhìn co 9 → 4,5 ô trong 45,0 s | M4-REGIONS §1.3; Input §9.1 |
| AC-M4X-07-2 | Sắp tối | Báo trước | Icon trăng + chữ "Trời sắp tối" hiển thị 20,0 s trước (giữ giá trị code, TẠM) | M4-REGIONS §1.3; Input §9.1 |

### US-M4X-08 · quái thường rơi 20% trang bị và tinh anh 60%, còn Mảnh/Lõi vùng chỉ rơi từ boss

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-08-1 | Quái thường vùng 2–5 bị hạ | Rơi đồ | Xác suất rơi 1 trang bị 20% (±3% trên 1000 lần); tinh anh 60% | M4-REGIONS §1.3 |
| AC-M4X-08-2 | Quái thường bị hạ | Rơi nguyên liệu | Không bao giờ rơi Mảnh/Lõi vùng; chỉ boss rơi | M4-REGIONS §1.3 |

### US-M4X-09 · khi thắng boss vùng 2–5 nhận trang bị bảo đảm đúng nghề cấp vùng (ưu tiên Găng/Giáp, Mũ/Áo

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-09-1 | Thắng boss vùng N hợp lệ | Nhận thưởng | Đúng 1 trang bị đúng nghề cấp vùng N, ưu tiên slot theo bảng (V2 Găng/Giáp, V3 Mũ/Áo, V4 Khiên/Giáp, V5 Vũ khí); Mảnh ×2; Huy hiệu ×1 | M4-REGIONS §2.2, §3.2, §4.2, §5.2 "Thưởng" |
| AC-M4X-09-2 | Cùng lần thắng | Lõi | Lõi +1 với xác suất 20% (±3% trên 1000 lần); thưởng chỉ 1 lần/chiến thắng | M4-REGIONS §2.2, §3.2, §4.2, §5.2 "Thưởng" |

### US-M4X-10 · chơi boss ở độ khó cao (thêm đòn, nghỉ ngắn hơn nhưng báo trước không rút ngắn, vẫn trong 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-10-1 | Id màn `boss:<vùng>|d=hard` | Bé vào | Tên thanh máu có độ khó; Khó: thêm đòn (+1 lần lướt/vòng mưa/bào tử), nghỉ ngắn hơn, báo trước không ngắn hơn bản thường, HP = bản thường; Rất khó: HP +10% | M4-REGIONS §2.2–§5.2 "Độ khó cao"; PD-406 (trước: "HP/đòn tăng") |
| AC-M4X-10-2 | Boss độ khó cao | Cấp | Vẫn trong khoảng cấp vùng, không vượt trần cấp 50 | M4-REGIONS §2.2–§5.2 "Độ khó cao" |

### US-M4X-11 · nếu bị hạ ở giai đoạn sau của boss thì boss giữ mốc HP của giai đoạn đó

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-11-1 | Cả đội ngã trong phòng boss lúc boss đang ở GĐ2 hoặc GĐ3 | Bé thử lại (phòng đặt lại) | Boss về mốc HP đầu pha đang đánh (ví dụ GĐ2 Cua 50%, GĐ2 Hiệp Sĩ 65%, GĐ3 Rồng 35%), không về 100%; bé về điểm vào. Bé ngã mà đồng đội còn đứng thì là hồi sinh, boss giữ nguyên máu | M4-REGIONS §3.2, §4.2, §5.2 chống kẹt; PD-407 |
| AC-M4X-11-2 | Cả đội ngã trong phòng boss lúc boss còn ở GĐ1 (cả 5 boss) | Bé thử lại | Phòng đặt lại: boss hồi đầy máu (mốc đầu GĐ1 = 100%), bé về điểm vào; ở mọi giai đoạn bé không mất đồ và không mất vàng | PD-404, PD-407 (thiết kế, đóng BUG-A-02, BUG-T-03) |
| AC-M4X-11-3 | Công cụ dev `god` bật | Bé ngã trong phòng boss | Ghi nhận: đặt lại phòng vẫn chạy; đây là hộp công cụ test, không phải hành vi game | PD-404 |

### US-M4X-12 · mỗi vùng 2–5 có nhạc ngày/đêm crossfade 8 giây và đổi nhạc đúng khi vào boss

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-12-1 | Bé vào vùng 2–5 | Phát nhạc | Ngày/đêm crossfade 8,0 s | M4-REGIONS §1.3 "Nhạc" |
| AC-M4X-12-2 | Bé vào phòng boss | Vào trận | Đổi sang nhạc boss; thoát phòng về nhạc vùng | M4-REGIONS §1.3 "Nhạc" |

### US-M4X-13 · thấy 5 loại nhiệm vụ đã có ở Rừng (kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp s

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-13-1 | Quest vùng 2–5 | Sinh nhiệm vụ | Loại kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp sáng đều xuất hiện được; có đủ 3 độ khó | M4-REGIONS §6.1 loại 1, 3, 7, 8, 9 |
| AC-M4X-13-2 | 300 seed mọi mẫu | Validator | Mọi mê cung giải được, đủ vật thể nhiệm vụ | M4-REGIONS §6.1 loại 1, 3, 7, 8, 9 |

### US-M4X-14 · mỗi mê cung có 1 nhiệm vụ chính và 1–3 phụ, không lặp ngay loại vừa xong, thưởng ×1,0/1,25

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-14-1 | Mê cung có nhiệm vụ | Sinh nhiệm vụ | Có đúng 1 mục tiêu chính + 1–3 phụ | M4-REGIONS §6.1 (Input §11.1–11.3) |
| AC-M4X-14-2 | Vừa hoàn thành loại X | Sinh tiếp | Không ra loại X ngay lần kế | M4-REGIONS §6.1 (Input §11.1–11.3) |
| AC-M4X-14-3 | Hoàn thành độ khó Trung bình / Khó / Rất khó | Nhận thưởng | Hệ số 1,0 / 1,25 / 1,5 | M4-REGIONS §6.1 (Input §11.1–11.3) |

### US-M4X-15 · vật phẩm nhiệm vụ không thể bán, vứt hay tiêu nhầm

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-15-1 | Bé đang giữ vật phẩm nhiệm vụ | Thử bán / vứt / dùng | Bị chặn, hiển thị lý do; vật phẩm vẫn còn | M4-REGIONS §6.1 (Input §11.3) |

### US-M4X-16 · nhận nhiệm vụ thợ rèn vùng 2 từ Bác Thiết, hạ Cua Xe Khoan rồi mở công thức Giáp/Giày/vũ k

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-16-1 | Bé hạ Cua Xe Khoan | Về xưởng Bác Thiết | Cờ `recipe:crystal_*` mở; công thức Giáp/Giày/vũ khí Pha Lê (Tím, cấp 20) cần 6 Mảnh Pha Lê + 1 Lõi Pha Lê | M4-REGIONS §6.2; SQ-REN |
| AC-M4X-16-2 | Chưa làm nhiệm vụ | Mở xưởng | Công thức chưa hiển thị khả dụng | M4-REGIONS §6.2; SQ-REN |

### US-M4X-17 · mở công thức Khiên Sương Mù (Vàng, cấp 30) và bộ Đầm Lầy sau nhiệm vụ thợ rèn vùng 3

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-17-1 | Bé hạ Nấm Lò Phản Ứng | Về xưởng | Cờ `recipe:mist_shield` mở; Khiên Sương Mù (Vàng, cấp 30) cần 12 Mảnh Sương + 2 Lõi Đầm Lầy | M4-REGIONS §6.2; SQ-REN |

### US-M4X-18 · mở công thức đồ bộ Thành Cổ (Giáp Bánh Răng, Pháo Bánh Răng, đồ bộ 3 nghề) sau nhiệm vụ bộ

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-18-1 | Bé hoàn thành nhiệm vụ bộ trang bị vùng 4 | Về xưởng | Mở Giáp Bánh Răng, Pháo Bánh Răng, đồ bộ 3 nghề; Vàng, cấp 40, 16 Mảnh Cơ Khí + 3 Lõi Bánh Răng | M4-REGIONS §6.2; mâu thuẫn §7.6 |

### US-M4X-19 · mở công thức Giáp Nhật Nguyệt (Bạch kim, cấp 50) sau nhiệm vụ chinh phục vùng 5

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-19-1 | Bé hoàn thành nhiệm vụ chinh phục vùng 5 | Về xưởng | Mở Giáp Nhật Nguyệt (Bạch kim, cấp 50) cần 20 Mảnh Nhật Nguyệt + 4 Lõi Nhật Nguyệt | M4-REGIONS §6.2; SQ-REN |

### US-M4X-20 · đổi 4 Huy hiệu cùng vùng lấy 1 Lõi ngay tại xưởng

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-20-1 | Bé có ≥ 4 Huy hiệu vùng X | Đổi tại xưởng (lệnh `craft.exchangeBadges`) | Trừ 4×n Huy hiệu, cộng n Lõi cùng vùng | M4-REGIONS §6.2; Input §16 |
| AC-M4X-20-2 | Bé có < 4 Huy hiệu | Đổi | Lỗi `NOT_ENOUGH`, không đổi số dư | M4-REGIONS §6.2; Input §16 |

### US-M4X-21 · rèn thành công 100% với phí 25% giá tham chiếu, vũ khí có bản riêng từng nghề, giáp/khiên 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-21-1 | Bé đủ nguyên liệu và công thức đã mở | Rèn | Thành công 100%; phí 25% giá mua tham chiếu; công thức giữ mở vĩnh viễn | M4-REGIONS §6.2; Input §16.3–16.6 |
| AC-M4X-21-2 | Vũ khí / giáp | Rèn | Vũ khí ra bản đúng nghề; giáp/khiên là công thức chung tô màu nghề | M4-REGIONS §6.2; Input §16.3–16.6 |

### US-M4X-22 · chọn biến thể Tấn công / Chống chịu / Năng lượng khi rèn đồ vùng 2–5 (mặc định theo nghề)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-22-1 | Món rèn vùng 2–5 | Mở bước chọn | Có 3 biến thể Tấn công / Chống chịu / Năng lượng | M4-REGIONS §6.2 "biến thể" |
| AC-M4X-22-2 | Bé không chọn | Rèn | Mặc định Hộ vệ Chống chịu, Xạ thủ Tấn công, Pháp sư Năng lượng | M4-REGIONS §6.2 "biến thể" |

### US-M4X-23 · cứu Thợ mỏ Đá ở Mỏ (lõi ngực tắt khi mắc kẹt, bật khi được cứu) rồi thấy bác về làng và gi

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-23-1 | Thợ mỏ Đá mắc kẹt, lõi ngực tắt | Bé hoàn thành nhiệm vụ giải cứu | Lõi ngực bật; cờ `npc:*_rescued` đặt | M4-REGIONS §6.3 |
| AC-M4X-23-2 | Đã cứu | Bé về làng | Bác ở làng giao nhiệm vụ mới | M4-REGIONS §6.3 |

### US-M4X-24 · cứu người máy Thành Cổ (Robot Bin / Ốc Vít) rồi thấy nó về làng giao nhiệm vụ mới

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-24-1 | Người máy Thành Cổ Ốc Vít mắc kẹt | Bé giải cứu | Lõi bật; cờ cứu đặt; về làng giao nhiệm vụ mới (tên chốt Ốc Vít, PD-441) | M4-REGIONS §6.3; PD-441 |

### US-M4X-25 · đủ 2 / 4 / 6 món cùng một bộ thì từng mốc hiệu lực kích hoạt cộng dồn (2 món + 4 món + 6 m

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-25-1 | Bé mặc 2 / 4 / 6 món cùng bộ | Tính chỉ số | Mốc 2, 4, 6 lần lượt kích hoạt, cộng dồn | M4-REGIONS §6.4; Input §12.4 |
| AC-M4X-25-2 | Bé mặc 2 bộ | Tính | Mỗi món góp 1 bộ; hệ số theo độ hiếm trung bình ×1,0 → ×1,4 | M4-REGIONS §6.4; Input §12.4 |

### US-M4X-26 · 6 món bộ có hiệu ứng thật khi chiến đấu (Vệ Binh khiên định kỳ, Lữ Khách Gió đạn xuyên, Ti

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-26-1 | Bé mặc đủ 6 món Vệ Binh | Chịu đòn | Khiên 10–14% HP tối đa giữ 5 s, hồi 8 s | M4-REGIONS §6.4; PROGRESS 2026-10-24 |
| AC-M4X-26-2 | Đủ 6 món Lữ Khách Gió | Bắn đánh thường | Đạn xuyên thêm 1 quái, sát thương sau xuyên ×0,5–0,7 | M4-REGIONS §6.4; PROGRESS 2026-10-24 |
| AC-M4X-26-3 | Đủ 6 món Tinh Tú | Dùng kỹ năng | 1 sao rơi xuống quái gần nhất trong 7 ô, hồi 6 s | M4-REGIONS §6.4; PROGRESS 2026-10-24 |

### US-M4X-27 · thấy dải cảnh báo đỏ khi số món bộ rơi qua mốc (6→5, 4→3, 2→1), kể cả khi đổi vũ khí 2 tay

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-27-1 | Bé đang 6 món bộ | Tháo 1 món (hoặc đổi vũ khí 2 tay tự cất Khiên) | Dải cảnh báo đỏ hiển thị khi 6→5; tương tự 4→3, 2→1 | M4-REGIONS §6.4 |
| AC-M4X-27-2 | Mốc 2 / 4 / 6 | Kích hoạt | VFX chồng lớp: 2 viền sáng, 4 thêm vòng chân, 6 thêm hào quang | M4-REGIONS §6.4 |

### US-M4X-28 · nhận Gói kỹ năng cấp 20 (Khiên Sao / Tên Xuyên Lá / Cầu Lửa) thay kỹ năng nhập môn trên ph

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-28-1 | Bé đạt cấp 20 | Mở gói I | Gói I thay kỹ năng nhập môn trên K: Khiên Sao / Tên Xuyên Lá / Cầu Lửa; kèm 1 nội tại | M4-REGIONS §6.6 |
| AC-M4X-28-2 | Bé cấp < 20 | — | Chưa có gói I | M4-REGIONS §6.6 |

### US-M4X-29 · nhận Gói kỹ năng cấp 40 (Bước Chân Sấm / Bẫy Dây Leo / Vòng Băng) trên phím L, dừng trước 

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-29-1 | Bé đạt cấp 40 | Mở gói II | Phím L: Bước Chân Sấm / Bẫy Dây Leo / Vòng Băng | M4-REGIONS §6.6 |
| AC-M4X-29-2 | Bước Chân Sấm gần tường | Dùng | Dừng trước tường, không xuyên | M4-REGIONS §6.6 |

### US-M4X-30 · nhận Gói kỹ năng cấp 50 (Hộ Thần Ánh Sáng / Mưa Sao 3 đợt / Bão Ánh Sáng) trên phím Space

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-30-1 | Bé đạt cấp 50 | Mở gói III | Phím Space: Hộ Thần Ánh Sáng / Mưa Sao 3 đợt / Bão Ánh Sáng 3 đợt; không có gói thứ tư | M4-REGIONS §6.6 |
| AC-M4X-30-2 | Tối đa 3 phím ngoài J | — | Không có kỹ năng thứ 4 | M4-REGIONS §6.6 |

### US-M4X-31 · mở gói kỹ năng cấp 20/40/50 qua nhiệm vụ nghề (kỹ năng cốt lõi không phụ thuộc sách)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-31-1 | Bé đạt cấp 20/40/50 | Hoàn thành nhiệm vụ nghề của mốc | Gói mở theo nhiệm vụ nghề; kỹ năng cốt lõi không cần sách | M4-REGIONS §6.6; PROGRESS (hiện mở theo cấp) |
| AC-M4X-31-2 | Chưa làm nhiệm vụ nghề | Đạt cấp | Gói chưa mở, hiển thị hướng dẫn nhiệm vụ | M4-REGIONS §6.6; PROGRESS (hiện mở theo cấp) |

### US-M4X-32 · thấy clip biến hình mini 0,8 giây và icon kỹ năng kiểu Lõi Lục Giác khi mở gói mới

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-32-1 | Bé vừa mở gói kỹ năng | Mở gói | Clip biến hình mini 0,8 s phát; icon kiểu Lõi Lục Giác hiển thị trên ô kỹ năng ở 667×375, nút ≥ 44 px | M4-REGIONS §6.6 |

### US-M4X-33 · sau khi thanh tẩy Rồng Vành Nhật Thực xem cảnh kết thúc tuyến chính rồi mở nội dung sau ga

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-33-1 | Rồng được thanh tẩy | Sau Đèn Trụ cuối | Phát cảnh kết thúc tuyến chính; sau cảnh mở nội dung sau game; cờ lưu | M4-REGIONS §5.2 "Sau boss 5", §6.5 |

### US-M4X-34 · chơi lại mê cung phụ của mọi vùng ở cấp 50 sau game (không vượt cấp 50)

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-34-1 | Bé đã mở nội dung sau game | Chọn mê cung phụ vùng bất kỳ | Chơi lại được mọi vùng; cấp không vượt 50 | M4-REGIONS §6.5 (đề xuất tối thiểu) |

### US-M4X-35 · thử boss Rồng Nhật Thực bản Rất khó cấp 50 và các boss khác tăng cơ chế không tăng cấp

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-35-1 | Nội dung sau game | Chọn Rồng Nhật Thực Rất khó cấp 50 | Boss có độ khó Rất khó cấp 50 (HP +10% so với thường); 4 boss còn lại tăng cơ chế (thêm đòn, nghỉ ngắn hơn, báo trước không rút ngắn, HP không đổi), cấp giữ trong khoảng vùng. Chỉ Rồng Rất khó khóa tới khi đã thanh tẩy Rồng (`boss:eclipse_dragon`): trước đó chọn Rất khó thì trận Rồng chạy bản Khó, nút có dòng 🔒; boss vùng 1–4 Rất khó chọn được mọi lúc như cũ | M4-REGIONS §6.5; PD-406; PD-450 |

### US-M4X-36 · mỗi vùng tải tài nguyên riêng theo vùng (lazy load) và gói vùng mới chỉ thêm module + dữ l

| Mã AC | Given | When | Then | Nguồn |
|---|---|---|---|---|
| AC-M4X-36-1 | Bé vào vùng N | Tải màn | Chỉ tải tài nguyên vùng N (lazy load) | PLAN §3 E15 |
| AC-M4X-36-2 | Thêm gói vùng mới | Build | Chỉ thêm module mechanism + dữ liệu, 0 thay đổi `src/sim` lõi; `node tools/check-boundaries.mjs` sạch | PLAN §3 E15 |

## Giả định
- Mọi điểm mở §7 của M4-REGIONS theo đề xuất §7 (đã ghi ở US-M4.md `## Giả định`); mâu thuẫn nguồn thiết kế và code dưới đây: TẠM, nguồn thiết kế thắng code, độ tin cậy trung bình.
- Tên quái: AC dùng tên theo bảng thiết kế (Nấm Búa Thép, Nấm Pháo Bào Tử, Nấm Khiên Mũ, Khiên Bánh Răng, Long Phun Nguyệt); `enemies.json` đang dùng tên khác, Dev đổi tên hiển thị theo bảng. TẠM.
- Robot Bin: người máy được cứu ở Thành Cổ theo thiết kế; code dùng NPC Ốc Vít cho vai này và Robot Bin là dịch vụ Tự bán ở làng. AC-M4X-24-1 dùng Ốc Vít (PD-441 chốt tên, bỏ TẠM).
- `defend_gate`: chỉ xuất hiện ở Thành Cổ (§6.1); `quests.json` còn cho Đầm và Rừng, Dev bỏ hai vùng này khỏi danh sách `regions`. TẠM. (Cập nhật PD-449: mẫu `defend_gate`/`trap_corridor` đã sửa dùng chung 5 vùng kể cả Rừng, Rừng không gắn bẫy, golden frozen không đổi.)
- Bùn Đầm: tốc độ 60% (bảng thiết kế), không phải ×0,55 của code. TẠM.
- Chương cốt truyện: Mỏ MQ03–04, Đầm MQ05–06, Thành Cổ MQ07–08, Lâu Đài MQ09–10 (suy từ boss ở MQ02/04/06/08/10). TẠM, chờ xác nhận.
- Quy tắc chung "báo trước đòn boss ≥ 1,0 s" có 1 ngoại lệ: Cua Mưa Pha Lê 0,9 s (= sàn an toàn 0,9 s `MIN_TELEGRAPH_MS`), theo PD-410 dự phòng vì golden n=1. Còi xe mỏ giữ 600 ms trong sim, bù bằng đèn báo sớm ở UI để tổng cảnh báo ≥ 1 s (PD-409 dự phòng).
- Báo trước đêm: giữ 20 s như code (M4-REGIONS §7.8 đề xuất giữ). Các số tốc độ, sát thương, hồi chiêu vẫn [chờ cân bằng]; AC chỉ khóa số thời gian báo trước và bán kính đã có trong bảng.
- AC kiểm "xác suất" (20%, 60%) dùng dung sai ±3% trên 1000 lần, theo thông lệ test sim có seed; QC có thể chỉnh.
- AC chưa chọn độ phân giải riêng ở US không liên quan UI; US có UI kiểm ở 667×375 và 932×430.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.12 | 2026-12-14 | AC-M4SWAMP-14-2: thêm giới hạn hạt giống thêm Đầm ≤ 40 bước (PD-461) | Mia (PO-1) |
| v1.11 | 2026-12-14 | AC-M4MINE-14-2, AC-M4SWAMP-14-2: đề xuất → CHỐT (PD-457 phương án B, không sửa game, golden nguyên bit); PO chốt theo ủy quyền Harry 14/12 | Mia (PO-1) |
| v1.10 | 2026-12-14 | Ghi ĐỀ XUẤT đo được cho AC-M4MINE-14-2, AC-M4SWAMP-14-2 (cửa = ô exit, trạm an toàn ≤ 30 bước) theo PD-457 TẠM; chưa đổi ý nghĩa AC, chờ PO/BA chốt | June (QT-4) |
| v1.09 | 2026-12-13 | Sửa AC-M4X-35-1 theo PD-450: chỉ Rồng Rất khó khóa tới khi thanh tẩy Rồng, boss vùng 1–4 Rất khó như cũ | Hank (FE-2) theo Mia; gộp B10 Ben (TL-1), đổi số v1.08 → v1.09 |
| v1.08 | 2026-12-13 | AC-M4GEAR-16-1 Chém Quét báo 1,0 s theo PD-454; AC-M4CASTLE-21-1 ghi giới hạn trạm duy trì theo PD-453; PD-452 giữ chung mật mã 3 biểu tượng (không sửa AC) | Mia (PO-1/BA) |
| v1.07 | 2026-12-13 | Làm rõ AC-M4GEAR-20-1 (cổng không máu, không thua) theo PD-448; ghi chú mẫu defend_gate/trap_corridor dùng chung 5 vùng theo PD-449 | Mia (PO-1/BA) |
| v1.06 | 2026-12-13 | Sửa AC-M4GEAR-10-1 (1,0 s) theo PD-440; AC-M4X-24-1 chốt tên Ốc Vít theo PD-441; làm rõ AC-M4SWAMP-18-2, AC-M4MINE-21-1, AC-M4CASTLE-08-2 theo PD-442..444 | Mia (PO-1/BA) |
| v1.05 | 2026-12-13 | Sửa AC-M4SWAMP-01-1, AC-M4MINE-12-2, AC-M4MINE-07-2, AC-M4SWAMP-08-1 theo PD-430..433 | Mia (PO-1/BA) |
| v1.04 | 2026-12-13 | Sửa 6 AC theo game: AC-M4SWAMP-10-1 (1,0 s), 11-1 (0,7 s), 13-1 (1,2 s), 16-1 (Lốc nhảy 45°), AC-M4GEAR-16-1 (Chém Quét 0,9 s), AC-M4CASTLE-16-2 (0,9 s), theo PD-412..417 | Mia (PO-1/BA) |
| v1.03 | 2026-12-13 | Sửa AC-M4MINE-03-3 (cảnh báo đèn UI + còi ≥ 1 s) và AC-M4MINE-16-3 (Mưa Pha Lê 0,9 s) theo PD-409/410 dự phòng — golden; thêm ngoại lệ vào Giả định | Celine (BA-1) |
| v1.02 | 2026-12-13 | Sửa AC-M4X-11-1/11-2: một luật "cả đội ngã → boss về mốc đầu pha đang đánh" (GĐ1 = 100%), theo PD-407 | Mia (PO-1/BA) |
| v1.01 | 2026-12-13 | Sửa AC-M4MINE-09-1, AC-M4SWAMP-09-1/09-2 (số báo trước/nghỉ theo code, theo PD-403); AC-M4X-10-1, AC-M4X-35-1 (độ Khó = thêm đòn, HP thường; Rất khó +10%, theo PD-406); thêm AC-M4X-11-2/11-3 (phòng boss đặt lại khi ngã, theo PD-404) | Celine (BA-1) |
| v1.00 | 2026-12-13 | Tạo AC cho 130 US của US-M4 v1.00 | Celine (BA-1) |
