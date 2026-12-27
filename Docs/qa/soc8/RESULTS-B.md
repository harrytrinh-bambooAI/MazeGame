# SOC-8 đợt B · Kết quả nghiệm thu AC-SOC-4-* (giao dịch) trên 0.8.1
Phiên bản: v1.00 · 2026-12-28 · Tiara (Tester, QT-3) · thẻ K-251228-SOC-8 · bản thử origin/feat/lan-081 (2496a856), nhánh qa/soc8b

**Tổng 34 AC: Pass 30 · Fail 4 · Blocked 0** (FC-SOC-4-32 tính riêng: Pass).
Môi trường: relay cục bộ tools/relay (không Fly), vite PW_PORT=5347, relay 5348; Playwright 2–3 Chromium ngầm 932×430 / 667×375 / 1180×820; kịch bản `tests/e2e/soc8b.spec.ts`; bằng chứng ảnh JPEG (nén) có khung đỏ ở `Docs/qa/soc8/evidence-b/`.
Chốt đã áp dụng: vàng khả dụng = gold; đổi đồ thì ✔ bên kia bị bỏ; ✔ theo phiên cũ bị từ chối; chỉ sảnh + làng chung (trong ván ⚔); balo có thể tạm vượt 200.

| AC | Nội dung | Kết quả | Bằng chứng / ghi chú |
|---|---|---|---|
| AC-SOC-4-1 | A chạm B → 🔁, B ✔: cả hai mở cửa sổ ≤ 1 s, rỗng | **Pass** | [932x430] Pass: B bấm ✔ → cả hai cửa sổ hiện sau 82 ms; hai bên rỗng, ✔ xám, chưa ai khóa  |
| AC-SOC-4-2 | B ✖ hoặc 30 s: khung đóng, không giữ chỗ | **Pass** | [932x430] Pass: ✖ từ chối: cả hai đóng, bên mời thấy ✖; 30 s không trả lời: khung đóng sau 30 s; không giữ chỗ (trades rỗng, vàng/đồ nguyên)  |
| AC-SOC-4-3 | Công tắc phụ huynh tắt → 🔁 xám 🔒, không gửi tOffer | **Fail** | [932x430] Fail: nút 🔁 ở máy bạn (host tắt công tắc) phải xám 🔒; thực tế bấm được (nút bên host: ẩn hẳn, không có icon 🔒; chữ nút "/Đổi đồ với Bơ"); host từ chối lời mời (không mở cửa sổ) / expect(received).toBe(expected) // Object.is equality / Expected: true / Received: false  |
| AC-SOC-4-4 | Đã có giao dịch mở → 🔁 xám ⏳ | **Fail** | [932x430] Fail: nút 🔁 của bạn thứ ba phải xám ⏳ khi bên kia đã có giao dịch mở; thực tế bấm được, sau bấm hiện kết quả (⏳), host từ chối, không mở cửa sổ thứ hai / expect(received).toBe(expected) // Object.is equality / Expected: true / Received: false  |
| AC-SOC-4-5 | Trong ván chiến đấu → 🔁 xám ⚔; chỉ sảnh/làng | **Pass** | [932x430] Pass: trong ván: pcard-trade disabled, huy hiệu ⚔ ("🔁 Đổi ⚔"); ở làng chung: enabled, mở cửa sổ giao dịch được ở cả hai máy. Chọn của Harry: chỉ sảnh + làng chung (màn kết quả không có nút 🔁 để thử)  |
| AC-SOC-4-6 | Tối đa 20 ô mỗi bên; mỗi món một lần | **Pass** | [932x430] Pass: lưới đúng 20 ô, đặt đủ 20 món, không còn ô ＋ (ô 21 không tồn tại); mỗi món một lần (bộ chọn 0 → loại món đã đặt)  |
| AC-SOC-4-7 | Món đang mặc không đặt được (👕) | **Pass** | [932x430] Pass: món xám: 10⭐1👕1👕 / Giáp Ngực Rêu, đã khóa; Kiếm Đom Đóm, đang mặc; Khiên Lục Giác Rêu, đang mặc; chạm món xám không đặt vào ô, không gửi tin  |
| AC-SOC-4-8 | Món khóa ⭐ không đặt được | **Pass** | [932x430] Pass: món khóa ⭐ xám + huy hiệu ⭐, không đặt được (cùng bộ chọn AC-7)  |
| AC-SOC-4-9 | Món nhiệm vụ / pet / đang giao dịch không đặt được | **Pass** | [932x430] Pass: món đang giữ chỗ trong giao dịch khác hiện xám + 🔁 (badge: 4🔁1👕1👕); 📜 ở T3; 🐾: pet nằm ngoài bộ chọn (kiểm vitest)  |
| AC-SOC-4-10 | Vàng 0..999 999, kẹp về vàng khả dụng (gold), rung ⚠ | **Pass** | [932x430] Pass: A kẹp 999 999 (vàng 1,2 tr) + ⚠; B nhập 88888 → kẹp 3000 vàng = gold của bé  |
| AC-SOC-4-11 | Đặt/bớt/đổi vàng: bên kia thấy ≤ 1 s (tin tăng dần) | **Pass** | [932x430] Pass: đặt món 81 ms, bớt món 96 ms, tin vàng thấy sau 8 ms (đo từ lúc chạm/nhập xong)  |
| AC-SOC-4-12 | ItemWire sai → bỏ món, không lỗi console | **Pass** | [932x430] Pass: host nhận tPut ItemWire sai: món không hiện ở máy nhận, không lỗi console; giao dịch hủy cả hai (tStop fail), không giữ chỗ, vàng/đồ nguyên. (Lưu ý: AC ghi "bỏ món đó", thực tế hủy cả giao dịch)  |
| AC-SOC-4-13 | ✔ khóa đồ và vàng; 🔒 hiện hai máy ≤ 1 s | **Pass** | [932x430] Pass: A ✔: ô/vàng của A khóa (nút disabled), 🔒 hiện ở máy B sau 83 ms  |
| AC-SOC-4-14 | Một bên ✔: không đếm, bên kia vẫn sửa | **Pass** | [932x430] Pass: chỉ A ✔: không đếm ngược ở cả hai; B vẫn sửa được (ô vàng, ✔ bấm được)  |
| AC-SOC-4-15 | Cả hai ✔: đếm 10 s ± 0,5 s | **Pass** | [932x430] Pass: A: dãy số 10,9,8,7,6,5,4,3,2,1; thời gian hiện vòng đếm 10036 ms; B: 10017 ms (dãy 10,9,8,7,6,5,4,3,2,1)  |
| AC-SOC-4-16 | Hết 10 s: chuyển đúng một lần | **Pass** | [932x430] Pass: A: món 26→8, vàng 1200000→1199270; B: món 6→24, vàng 3000→3730: chuyển đúng một lần  |
| AC-SOC-4-17 | Trong 10 s ✖ Hủy: mở khóa cả hai, xóa ✔ | **Pass** | [932x430] Pass: A ✖ giữa lúc đếm: đếm dừng, cả hai mở khóa, ✔ xóa, toast ✖🔓; không prep, escrow 0, đồ/vàng nguyên  |
| AC-SOC-4-18 | A đã ✔, B đổi → ✔ của A bị xóa | **Pass** | [932x430] Pass: B đổi vàng 50→60 khi A đã ✔: ✔ của A bị xóa (A mở khóa), toast ✏️🔓, A thấy vàng mới của B  |
| AC-SOC-4-19 | Sau Hủy, đổi → ✔ bên kia bị xóa | **Pass** | [932x430] Pass: sau Hủy: A ✔ lại, B đổi vàng → ✔ của A bị xóa theo AC-18  |
| AC-SOC-4-20 | Hai bên ✔ cùng lúc: một bộ đếm | **Pass** | [932x430] Pass: cả hai ✔ trong ~100 ms: một vòng đếm duy nhất (10→1), giao dịch xong đúng một lần (xem AC-16/26)  |
| AC-SOC-4-21 | Rớt mạng trong đếm/khóa: hủy ≤ 3 s, nguyên vẹn | **Pass** | [932x430] Pass: pha khóa: B rớt → máy A hủy sau 23 ms (kết quả A: no); A 1000/8, B 1000/8 = đầu ‖ [932x430] Pass: xem CA-BS-1 (giữa đếm) + pha khóa ở trên: cả hai Pass  |
| AC-SOC-4-22 | Nối lại sau hủy: cửa sổ đóng, không treo | **Pass** | [932x430] Pass: B nối lại: cửa sổ đã đóng, không còn prep, escrow 0  |
| AC-SOC-4-23 | Host rớt trong 10 s: hủy, nguyên vẹn | **Pass** | [932x430] Pass: host rớt giữa đếm: B hủy sau 19 ms; A 1000/8, B 1000/8 = đầu  |
| AC-SOC-4-24 | Rớt sau 10 s (prep): nối lại ≤ 150 s cùng kết quả | **Pass** | [932x430] Pass: rớt ngay khi nhận tPrep (giữa B: escrow 45, prep); nối lại, sau 10 s: không đổi gì; tổng vàng 2000, món 16 = đầu; escrow 0  |
| AC-SOC-4-25 | Chạy lại commit/abort: không đổi hai lần | **Pass** | [932x430] Pass: chạy lại trade.commit ×2 + trade.abort ×2 sau khi xong (cả hai máy): 1199270/8 giữ nguyên · 3730/24 giữ nguyên; escrowGold 0  |
| AC-SOC-4-26 | Tổng vàng và số món bảo toàn | **Pass** | [932x430] Pass: tổng vàng (gồm escrow) 1203000=1203000; tổng số món 32=32  |
| AC-SOC-4-27 | Món đang giữ chỗ ẩn khỏi bán/mặc/… | **Pass** | [932x430] Pass: món đang giữ chỗ: bán → true/false:HELD; mặc → false:NOT_OWNED (cùng lúc prepare ok). 🔁 trong bộ chọn đã thử ở T4-held. Sắp xếp/tự bán: không có luồng UI riêng ở bản này → kiểm tới mức lệnh  |
| AC-SOC-4-28 | Balo bên nhận đầy → abort cả hai 🎒 | **Pass** | [932x430] Pass: balo B 202 món (>200 do grant) → cả hai thấy 🎒✖ (data-res full/full); không chuyển một phần  |
| AC-SOC-4-29 | Thiếu vàng / món không còn lúc giữ chỗ → abort | **Pass** | [932x430] Pass: món đã đặt bị bán giữa lúc đếm (true:undefined): hủy cả hai (A no, B no); B nguyên (202 món/2000 vàng); không escrow, không prep treo ‖ [932x430] Pass: A tiêu vàng còn 808 < 900 đã đặt: hủy cả hai (A nogold, B no); escrow 0, không prep treo; B vàng 2000 (đầu 2000)  |
| AC-SOC-4-30 | Hai bên mời cùng lúc: chỉ một mở, còn lại ⏳ | **Fail** | [932x430] Fail: đề nghị đến trước phải thắng và mở đúng 1 cửa sổ; quan sát: lần 1: lời mời A:0 B:0; kết quả A:no B:busy; bước A:result B:result // lần 2: lời mời A:0 B:0; kết quả A:no B:busy; bước A:result B:result // lần 3: lời mời A:0 B:0; kết quả A:no B:busy; bước A:result B:result / expect(received).toBe(expected) // Object.is equality / Expected: 3 / Received: 0  |
| AC-SOC-4-31 | Chuyển nơi chơi giữa lúc có cửa sổ: hủy/khôi phục | **Pass** | [932x430] Pass: B–C đang ở pha chỉnh (B đã đặt 1 món), host bấm 🚀: cả hai cửa sổ đóng, không giữ chỗ, vàng/đồ nguyên. Nhánh "đã prep" không dựng được bằng UI: xem vitest  |
| FC-SOC-4-32 | FC: gói sai dạng / id lạ / ngoài hai bên: bỏ qua | **Pass** | [932x430] Pass: C (ngoài giao dịch) giả tGold 999 / tLock / tPut / tTake tới host; peer gửi tGold "abc", -5, tin thiếu trường, id lạ (tPut/tLock/tStop): cửa sổ A–B không đổi (vàng 1/2, không món, không khóa), không lỗi console  |
| AC-SOC-4-33 | UI 667×375 và 932×430: không cuộn, nút ≥ 56, ô ≥ 44, --sa-* | **Fail** | Không cuộn dọc/ngang, trong vùng an toàn --sa-*, ô đồ ≥ 44 (667: 44×44; 932: 52×52; 1180: 72×72), nút ✔/🚪/✖ ≥ 56 (667: 69×64 / 69×56; 932: 226×69 / 226×60). NHƯNG AC ghi "mọi nút ≥ 56 px": 12 phím bàn số = 56×45 ở 667 và 60×52 ở 932; ô vàng `trade-my-gold` = 236×44 ở 667 và 284×52 ở 932 → thấp hơn 56. Bảng đo thiết kế §10 (nút 56 / ô 44) coi phím và ô vàng là ô 44 nên đạt; AC và thiết kế lệch nhau: cần PO/BA chốt, không phải lỗi hiển thị. 1180×820 đạt (≥ 72). Ảnh: evidence-b/ac33-keypad-*.jpg, ac33-full-grid-*.jpg  |
| AC-SOC-4-34 | Giảm chuyển động: vòng đếm chỉ hiện số | **Pass** | [932x430] Pass: A (giảm chuyển động): số 9, --p=0deg, animation=none; B (thường): --p=316.872deg. Vòng không quay, chỉ hiện số ‖ [667x375] Pass: A (giảm chuyển động): số 9, --p=0deg, animation=none; B (thường): --p=312.732deg. Vòng không quay, chỉ hiện số ‖ [1180x820] Pass: A (giảm chuyển động): số 9, --p=0deg, animation=none; B (thường): --p=316.764deg. Vòng không quay, chỉ hiện số  |
| AC-SOC-4-35 | Chỉ bằng icon, chữ ≤ 2 từ | **Pass** | [932x430] Pass: không có đoạn chữ > 2 từ ở các trạng thái rỗng/20 ô/bàn số/toast/đếm/kết quả (932x430) ‖ [667x375] Pass: không có đoạn chữ > 2 từ ở các trạng thái rỗng/20 ô/bàn số/toast/đếm/kết quả (667x375) ‖ [1180x820] Pass: không có đoạn chữ > 2 từ ở các trạng thái rỗng/20 ô/bàn số/toast/đếm/kết quả (1180x820)  |

## Ca bổ sung bắt buộc (bị mất khi thay màn cũ)
| Ca | Khổ | Kết quả | Ghi chú |
|---|---|---|---|
| Toast ✔-bị-bỏ tự tắt | 932x430 | **Pass** | toast ✔-bị-bỏ tự tắt sau ~2312 ms (đo từ lúc thấy), khổ 932x430 |
| Toast hủy tự tắt | 932x430 | **Pass** | toast hủy tự tắt sau ~2299 ms, khổ 932x430 |
| Bảo toàn tổng vàng/món sau giao dịch 20↔20 | 932x430 | **Pass** | 20↔20 món, vàng 800↔710: A 5000→4910 B 3000→3090; tổng vàng 8000, tổng món 52 = đầu |
| Toast ✔-bị-bỏ tự tắt | 667x375 | **Pass** | toast ✔-bị-bỏ tự tắt sau ~2411 ms (đo từ lúc thấy), khổ 667x375 |
| Toast hủy tự tắt | 667x375 | **Pass** | toast hủy tự tắt sau ~1937 ms, khổ 667x375 |
| Bảo toàn tổng vàng/món sau giao dịch 20↔20 | 667x375 | **Pass** | 20↔20 món, vàng 800↔710: A 5000→4910 B 3000→3090; tổng vàng 8000, tổng món 52 = đầu |
| Rớt mạng giữa lúc đếm 10 s (đồ + vàng nguyên vẹn) | 932x430 | **Pass** | rớt mạng giữa lúc đếm (giây 3/10): A hủy sau 31 ms, chờ qua hạn 10 s không có giao dịch ngầm; A 1000/8, B 1000/8 = đầu |
| Toast ✔-bị-bỏ tự tắt | 1180x820 | **Pass** | toast ✔-bị-bỏ tự tắt sau ~1793 ms (đo từ lúc thấy), khổ 1180x820 |
| Toast hủy tự tắt | 1180x820 | **Pass** | toast hủy tự tắt sau ~1817 ms, khổ 1180x820 |
| Bảo toàn tổng vàng/món sau giao dịch 20↔20 | 1180x820 | **Pass** | 20↔20 món, vàng 800↔710: A 5000→4910 B 3000→3090; tổng vàng 8000, tổng món 52 = đầu |
| Balo đầy | 932×430 | xem AC-SOC-4-28 | |

## Lịch sử
- v1.00 · 2026-12-28 · bản đầu · Tiara
