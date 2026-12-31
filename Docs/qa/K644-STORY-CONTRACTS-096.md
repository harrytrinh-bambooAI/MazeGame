# K644 · Chạy nốt story.test.ts và contracts.test.ts trên release/0.9.6
Phiên bản: v1.00 · 2026-12-31 · (Tester) June (QT-4) · thẻ K-251231-644 · bản chạy `origin/release/0.9.6` @08039cc5 (worktree detached, không sửa `src/`) · nguồn việc chưa chạy: Justin K-641, Tiara `Docs/qa/K629-RERUN-096.md`

## 1. Tổng

| Tệp | Ca đợt này | Pass | Fail | TBD |
|---|---|---|---|---|
| `src/sim/story.test.ts` | 26 (24 chưa chạy + MQ09-02, MQ09-03 chạy lại) | **26** | 0 | 0 |
| `src/sim/contracts.test.ts` | 26 (25 chưa chạy + `find_key sun_moon_castle very_hard` chạy lại) | **26** | 0 | 0 |
| Cộng | **52** | **52** | **0** | **0** |

Không có lỗi thật nên **không cần** worktree v0.9.5 (không tạo). Không có BUG-K644-xx.
Ca đã xanh từ trước (~49 story, 23 contracts) không chạy lại, theo giao việc.

**Có nâng timeout (tạm, không commit):** trong worktree chạy, đổi `300_000` thành `1_500_000` ở 2 tệp test (3 chỗ) để phân biệt chậm do tải với lỗi thật; `git diff` chỉ ở worktree `jn644`, đã bỏ cùng worktree. Máy tải 17–46 (agent khác), mỗi lúc 1 lệnh vitest, `--pool=forks --maxWorkers=1`. Tổng thời gian chạy vitest: 5 nhóm story 3081 s, 4 nhóm contracts 2147 s (~87 phút).

**Cảnh báo cho Jarvis (không phải lỗi game):** 4 ca vượt 300 s ở tải này nên sẽ đỏ vì hết giờ nếu giữ trần 300 s: MQ10-01 (355 s), MQ10-02 (685 s), MQ10-03 (376 s), `stabilize sun_moon_castle very_hard` (318 s). MQ09-02 (238 s), MQ09-04 (252 s), `supplies sun_moon_castle hard` (267 s) sát trần. Hai ca MQ09-02/03 và `find_key … very_hard` đỏ ở lượt trước là do hết giờ; chạy lại với trần cao đều Pass (238 s, 195 s, 148 s). Đề xuất: khi chạy QA đặt trần ngoài ≥ 900 s (đúng như bình luận đầu tệp test) hoặc Dev nâng trần ca Lâu Đài.

## 2. story.test.ts (26 ca, lọc `-t "vùng sau · <id>"`)

| Ca | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| SQ-BUON-02 · Đoàn xe qua cầu kính | Pass | 7 s |  |
| SQ-BANDO-02 · Ngôi sao dưới lòng đất | Pass | 5 s |  |
| SQ-BUON-03 · Phiên chợ nổi không thất lạc | Pass | 20 s |  |
| SQ-BANDO-03 · Khu vườn chỉ có trong bóng nước | Pass | 12 s |  |
| SQ-BUON-04 · Xe hàng qua phố xoay | Pass | 52 s |  |
| SQ-BANDO-04 · Căn phòng ở phút thứ mười ba | Pass | 59 s |  |
| SQ-BUON-05 · Chuyến hàng lên lâu đài | Pass | 114 s |  |
| SQ-BANDO-05 · Đường viền thứ năm | Pass | 180 s |  |
| MQ09-02 · Đêm không phải là kẻ thù | Pass | 238 s |  |
| MQ09-03 · Lời mời ở lại mãi mãi | Pass | 195 s |  |
| MQ09-04 · Con rồng sau chiếc mặt nạ | Pass | 252 s |  |
| MQ10-01 · Những bàn tay từ năm vùng | Pass | 355 s | **>300 s: đỏ nếu giữ trần 300 s ở tải này** |
| MQ10-02 · Mở đường cho ngày mai | Pass | 685 s | **>300 s: đỏ nếu giữ trần 300 s ở tải này** |
| MQ10-03 · Năm nhịp cùng một hướng | Pass | 376 s | **>300 s: đỏ nếu giữ trần 300 s ở tải này** |
| SQ-THU-02 · Lá thư xuyên pha lê | Pass | 4 s |  |
| SQ-PET-02 · Bóng mình trong pha lê | Pass | 3 s |  |
| SQ-REN-02 · Pha lê giữ được một lời hứa | Pass | 3 s |  |
| SQ-THU-03 · Người nhận ở bên kia sương | Pass | 15 s |  |
| SQ-PET-03 · Đốm sáng không cần tỏa thật to | Pass | 14 s |  |
| SQ-REN-03 · Áo cho người đi qua sương | Pass | 10 s |  |
| SQ-THU-04 · Tấm thiệp không ghi người nhận | Pass | 51 s |  |
| SQ-PET-04 · Tiếng tích tắc trong trí nhớ | Pass | 77 s |  |
| SQ-REN-04 · Sáu mảnh, một nhịp | Pass | 42 s |  |
| SQ-THU-05 · Địa chỉ của một lời cảm ơn | Pass | 98 s |  |
| SQ-PET-05 · Nhà không chỉ là nơi bắt đầu | Pass | 88 s |  |
| SQ-REN-05 · Lò rèn đón bình minh | Pass | 93 s |  |

## 3. contracts.test.ts (26 ca, lọc `-t "bot hoàn thành <mẫu> ở"`)

| Ca (mẫu ở vùng (độ khó)) | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| supplies ở gear_citadel (medium) | Pass | 182 s |  |
| supplies ở sun_moon_castle (hard) | Pass | 267 s |  |
| supplies ở forest (very_hard) | Pass | 2 s |  |
| light_maze ở sun_moon_castle (medium) | Pass | 92 s |  |
| light_maze ở forest (hard) | Pass | 1 s |  |
| light_maze ở crystal_mine (very_hard) | Pass | 6 s |  |
| repair ở mist_swamp (medium) | Pass | 14 s |  |
| repair ở gear_citadel (hard) | Pass | 49 s |  |
| repair ở crystal_mine (very_hard) | Pass | 10 s |  |
| cipher ở sun_moon_castle (medium) | Pass | 112 s |  |
| cipher ở crystal_mine (hard) | Pass | 6 s |  |
| cipher ở gear_citadel (very_hard) | Pass | 94 s |  |
| trap_corridor ở mist_swamp (medium) | Pass | 5 s |  |
| trap_corridor ở gear_citadel (hard) | Pass | 23 s |  |
| trap_corridor ở sun_moon_castle (very_hard) | Pass | 145 s |  |
| thief ở gear_citadel (medium) | Pass | 41 s |  |
| thief ở sun_moon_castle (hard) | Pass | 101 s |  |
| thief ở forest (very_hard) | Pass | 1 s |  |
| energy_gem ở sun_moon_castle (medium) | Pass | 123 s |  |
| energy_gem ở forest (hard) | Pass | 3 s |  |
| energy_gem ở crystal_mine (very_hard) | Pass | 16 s |  |
| stabilize ở mist_swamp (medium) | Pass | 13 s |  |
| stabilize ở gear_citadel (hard) | Pass | 165 s |  |
| stabilize ở sun_moon_castle (very_hard) | Pass | 318 s | **>300 s: đỏ nếu giữ trần 300 s ở tải này** |
| find_key ở sun_moon_castle (very_hard) | Pass | 148 s |  |
| escort ở sun_moon_castle (hard) | Pass | 193 s |  |

## 4. Còn lại

0 ca TBD. Chưa chạy ở đợt này (đúng giao việc): các ca đã xanh trước đó; `mobile_shell`, core, `coop`, `lan_party` e2e. Với K629 13-4, hai tệp này nay không còn là phần mở: Pass 52/52 cộng các ca đã xanh trước đó; 13-4 vẫn Fail vì BUG-K629-02 (`class_kit_run_ti_pw`), K-641 đã sửa test này, cần Tiara chạy lại để kết luận.

## 5. Tư duy phía sau

- Nguồn: `origin/release/0.9.6` @08039cc5; danh sách ca lấy từ `src/content/data/story.json`, `quests.json` và công thức sinh ca trong `contracts.test.ts` (tên ca vitest hiện `%s` khi liệt kê nên phải tính lại).
- Cách làm: một script chạy tuần tự từng nhóm ca (cùng vùng) để chỉ 1 vitest chạy mỗi lúc; trần nâng tạm vì vòng lặp sim đồng bộ và máy tải cao.
- Giả định: "23 ca contracts xanh" = 3 ca đầu + 20 ca it.each đầu theo thứ tự chạy, nên chạy ca 5 (`find_key` Rất khó) và ca 21–45 cùng ca thêm `escort` Lâu Đài Khó = 26; cả 26 đều Pass nên nếu giả định lệch ít nhất không bỏ sót ca nào trong số được liệt kê.
- Độ tin cậy: cao cho 52 ca Pass (log verbose từng ca); trung bình cho việc "ca >300 s sẽ đỏ ở trần 300 s" vì phụ thuộc tải.

## Lịch sử
- v1.00 · 2026-12-31 · tạo báo cáo · June
