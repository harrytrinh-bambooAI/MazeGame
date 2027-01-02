Phiên bản: v1.01 · 2027-01-03 · (PO) Mia · thẻ K-260101-471 · bản đầu (Dev BE) Justin, K-260101-448

# Dời khoá `mcas_` sang kho riêng

**Trạng thái:** backlog, chưa xếp bản (PD-1220): chủ dự án quyết 03/01 không tạo kho riêng, game tiếp tục chung `sos-gm2-kv`. Các bước dưới chỉ dùng khi chủ dự án mở lại. Chưa gọi Upstash hay Vercel lần nào; mọi số đo dưới đây lấy trên `redis-server` riêng của máy phát triển.

Hiện game dùng chung kho Upstash `sos-gm2-kv` với SOS GM2, tiền tố `mcas_`. Dự định: kho mới trả theo lượt dùng, thử 1.0.3 trên đó trước, đạt rồi dời game sang.

## 1. Có gì trong kho

| Khoá | Kiểu | Hạn sống | Là gì |
|---|---|---|---|
| `mcas_acc:<ID>` | chuỗi JSON | không | tên, bản lưu, `updatedAt` của một bé |
| `mcas_tok:<ID>` | danh sách | không | băm mã phiên (tối đa 1) |
| `mcas_n`, `mcas_b` | số | không | số tài khoản, tổng byte (dùng cho trần 2.000 tài khoản, 200 MB) |
| `mcas_rm:*`, `mcas_rh` | số | 1 phút, 1 giờ | chặn đăng ký dồn dập |
| `mcas_gg`, `mcas_gf:*`, `mcas_gl:*` | số | 1 phút, tới 5 phút | chặn dò ID |

Chỉ máy chủ tài khoản trên Vercel đọc, ghi kho này (cùng công cụ chạy tay `rename-id`). Máy chủ phòng Fly không dùng Redis.

**Ba điều cấm vì kho đang chung:** không `FLUSHDB` / `FLUSHALL`; không đổi hay thu hồi mã truy cập của kho cũ (SOS GM2 mất kết nối); không xoá khoá nào ở kho cũ.

## 2. Vì sao phải đóng ghi trước khi chép

App so «máy chủ có đổi không» bằng `updatedAt` khác mốc lần trước, không phải «mới hơn». Nếu kho mới giữ bản chép **thiếu lượt ghi cuối** và máy bé chưa chơi thêm từ lần đồng bộ đó, app sẽ **kéo bản cũ về đè tiến độ trên máy**, không hỏi. Bài `src/app/gate103.test.ts` («dời kho: bản máy chủ cũ hơn») tái hiện đúng việc này.

Vì vậy: không bao giờ cho app đọc một kho chưa đối chiếu xong. Chép trong lúc vẫn ghi rồi đổi kho là mất dữ liệu.

## 3. Các bước dời

### 3.1 Trước ngày dời (không đụng người chơi)

1. Chủ dự án tạo kho mới, cùng vùng với kho cũ và máy chủ Vercel.
2. Bản xem thử (Preview) trỏ vào kho mới, **chỉ** phạm vi Preview. Kiểm trong bảng biến môi trường rằng Preview không còn trỏ kho thật (chưa kiểm được hiện trạng).
3. Chạy `kv-check` (mục 7) vào bản xem thử, rồi thử 1.0.3 theo `DEPLOY-103.md` bằng ID thử. Xem log Vercel: không có dòng «kho từ chối ghi nguyên tử» (cổng C17).
4. Bản thật của công cụ dời **chưa viết** (ngoài phạm vi thẻ này): `tools/relay/kv-move.mjs` chỉ nối `127.0.0.1`. Bản thật chỉ cần thay lớp nối bằng `redisPipeline` đã có, chạy trên máy chủ dự án, và phải tập lại trên kho thử trước.
5. Kiểm giới hạn cỡ một yêu cầu của gói kho mới: một bản ghi có thể tới 4 MB.
6. Dọn kho thử (các tài khoản «Thu») trước khi chép dữ liệu thật: dùng kho mới tinh khác, hoặc xoá riêng ở **kho mới** khi chủ dự án đồng ý. Tài khoản thử còn lại sẽ làm `mcas_n`, `mcas_b` bị kho cũ ghi đè và nằm thành «thừa ở đích».

### 3.2 Ngày dời (giờ không ai chơi)

| Bước | Làm | Đạt khi | Không đạt thì |
|---|---|---|---|
| 1 | Chép trước khi đóng ghi (tập dượt, đo thời gian) | Công cụ chạy hết | Dừng, chưa đụng gì |
| 2 | **Đóng ghi:** đổi mã truy cập của bản thật sang mã **chỉ đọc** của kho cũ, deploy lại | Đọc được; lưu trả 503 | Trả mã cũ, deploy lại |
| 3 | Đợi 2 phút cho lượt gọi dở chạy xong; chép lần cuối | `đã chép N / M khoá` | Mở ghi lại kho cũ |
| 4 | Đối chiếu (`--verify`): đếm khoá và băm từng khoá, cả hạn sống | `thiếu 0 · lệch 0 → ĐẠT` | Chép lại; vẫn lệch thì mở ghi lại kho cũ, huỷ |
| 5 | Trỏ bản thật sang kho mới, deploy lại | Bé thử đăng nhập, lưu, kéo về đủ | Trỏ lại kho cũ (mục 5, chưa có lượt ghi mới thì không cần chép ngược) |
| 6 | Sau 10 phút, 1 giờ, 1 ngày: chạy `--late` | `xung đột 0` | Mục 4 |

- Mã chỉ đọc: tích hợp Upstash của Vercel thường đặt sẵn `KV_REST_API_READ_ONLY_TOKEN`. **Phải xem bảng điều khiển để chắc là có.** Đã thử trên Redis riêng bằng cấm quyền ghi: hỏi `?rev=1` và đọc trả 200, lưu và đăng nhập trả 503, dữ liệu không đổi. Mã chỉ đọc thật của Upstash chưa thử.
- Đổi biến môi trường chỉ có tác dụng ở lần deploy mới. Đường dẫn của các bản deploy cũ vẫn giữ mã ghi cũ; app không dùng các đường đó, và bước 6 bắt được nếu có ai ghi qua.
- Không dời cùng ngày với deploy 1.0.3: hỏng thì không biết do đâu.

### 3.3 Bé đang chơi lúc chuyển

- Ván không dừng: dữ liệu chính nằm trên máy bé. App chỉ đồng bộ ở màn chào và Làng.
- Trong lúc đóng ghi: lượt đồng bộ báo không nối được, thử lại sau; bản trên máy giữ nguyên, mở ghi lại thì đẩy lên.
- Không làm được trong lúc đóng ghi: đăng nhập ID trên máy mới, cấp ID cho bé mới tạo (app tự xin lại sau). Dặn người lớn đừng đổi máy trong giờ đó.
- App không cần cập nhật: địa chỉ máy chủ không đổi, mã phiên được chép theo nên không bé nào bị đá.

## 4. Ghi vào kho cũ sau khi chuyển

`kv-move --late` so kho cũ với tệp băm lập lúc chép:

| Trường hợp | Xử lý |
|---|---|
| Khoá kho cũ đổi, kho mới chưa đụng | chép sang; bản ghi bé chỉ chép khi `updatedAt` mới hơn **và** `saveVersion` không thấp hơn (đúng luật máy chủ) |
| Bé tạo thêm ở kho cũ | chép sang, cộng `mcas_n`, `mcas_b` |
| Cả hai kho cùng đổi | **không đè**, in tên khoá: so tay cấp, kinh nghiệm, vàng rồi chọn; chưa chắc thì để nguyên cả hai |
| Khoá giới hạn tần suất | bỏ qua, tự hết hạn |

Tệp băm còn giữ giá trị bị ghi đè (có bản lưu của bé): quyền `600`, để trên máy chủ dự án, không đưa lên git. Sau khi đã trỏ sang kho mới **không chạy lại lệnh chép vào cùng tệp đó** (mất mốc để so); chép ngược thì đặt tên tệp khác.

## 5. Bước lùi về kho cũ

1. Kho mới **chưa nhận lượt ghi nào** (dừng ở bước 5): trỏ lại kho cũ, deploy.
2. Đã có lượt ghi: làm đúng quy trình trên theo chiều ngược. Đóng ghi kho mới, chép mới → cũ, đối chiếu, trỏ về kho cũ. Không trỏ về khi chưa chép (mục 2).
3. Chép ngược **ghi đè** giá trị ở kho cũ (giá trị bị đè được lưu vào tệp băm), không xoá khoá nào. Bé đã đổi ID ở kho mới (`rename-id`) sẽ còn cả ID cũ ở kho cũ: công cụ báo «thừa», xử lý tay.
4. Bước chép ngược cần mã ghi của kho cũ trên máy chủ dự án.

## 6. Số lệnh và tiền

Đo trên Redis riêng, đếm lệnh máy chủ gửi đi:

| Lượt gọi | Lệnh |
|---|---|
| Hỏi số phiên bản (`?rev=1`) | 4 |
| Đọc cả bản lưu | 4 |
| Lưu (`PUT`) | 6 (10 nếu nhà cung cấp tính cả 4 lệnh chạy bên trong `EVAL`) |
| Đăng nhập | 6 |

Nhịp gọi đọc từ `App.ts`: ở màn chào và Làng, mỗi 60 giây hỏi **từng bé có trên máy**; có thay đổi thì thêm một lượt lưu (tổng 10 lệnh). Quay lại tab, có mạng lại, mở app cũng hỏi.

| Một bé, một ngày | Giả định | Lệnh/ngày | Lệnh/tháng | USD/tháng |
|---|---|---|---|---|
| Chơi ít | 20 phút ở sảnh/Làng, 5 lần lưu, 2 lần mở | ~150 | 4.500 | 0,009 |
| Chơi vừa | 60 phút, 15 lần lưu, 4 lần mở | ~450 | 13.500 | 0,027 |
| Bỏ máy mở ở Làng, màn hình sáng cả ngày | 1.440 lượt hỏi | ~5.800 | 174.000 | 0,35 |

| Cỡ (mức «chơi vừa») | USD lệnh/tháng |
|---|---|
| 10 bé | ~0,3 |
| 100 bé | ~2,7 |
| 2.000 bé (trần tài khoản) | ~54 |

- Dung lượng: trần 200 MB × 0,25 USD/GB ≈ **0,05 USD/tháng**.
- Nhiều bé trên một máy thì mỗi bé đều bị hỏi mỗi phút: tính theo số hồ sơ bé, không theo số máy.
- Các phút ở sảnh/Làng là **giả định**, chưa đo người chơi thật. Sau khi có kho mới nên xem số lệnh một tuần rồi tính lại.
- Băng thông chưa tính (ngoài hai đơn giá được giao). Bản đang chạy 0.9.6 **tải cả bản lưu mỗi phút**; từ bản có `?rev=1` chỉ hỏi số. Nên dời sau khi 1.0.3 đã lên.

## 7. Kịch bản thử trên kho trống (C04, C10, C17)

Trên máy phát triển, tự dựng `redis-server` cổng ngẫu nhiên, không lưu đĩa, chạy xong tắt; máy không có `redis-server` thì bài bỏ qua (nhánh `feat/103-kv-move`):

```bash
npx vitest run tools/relay/kv-empty-store.test.ts tools/relay/kv-move.test.ts --maxWorkers=1
```

Vào bản xem thử đã trỏ kho thử (tạo một tài khoản «Thu» mỗi lần; từ chối tên miền trang thật):

```bash
node tools/relay/kv-check.mjs --base https://<bản-xem-thử>
```

Chép thử giữa hai `redis-server` riêng (cổng 6379 bị từ chối):

```bash
node tools/relay/kv-move.mjs --from <cổng cũ> --to <cổng mới> --manifest /tmp/mcas-manifest.json
node tools/relay/kv-move.mjs --from <cổng cũ> --to <cổng mới> --manifest /tmp/mcas-manifest.json --verify
node tools/relay/kv-move.mjs --from <cổng cũ> --to <cổng mới> --manifest /tmp/mcas-manifest.json --late
```

Kết quả lượt chạy 2027-01-02 trên Redis riêng:

| Cổng | Thử gì | Kết quả |
|---|---|---|
| C04 | 3.000 món, thân thô 725.250 B (trên 512 KB), nén 25.954 B | lưu được, kéo về đủ 3.000 món, giống từng byte |
| C10 | giờ cũ hơn; `saveVersion` thấp dù giờ mới hơn; máy bị đăng nhập chỗ khác | không đè; 409 |
| C17 | cấm `EVAL` (ghi nguyên tử bị từ chối) | lùi về kiểm-rồi-ghi, các mục trên vẫn đạt |

Chưa thay được C04, C17 chính thức: đó là bài trên kho thử cùng nhà cung cấp. Khi `EVAL` bị từ chối, đường lùi không còn nguyên tử giữa các máy chủ.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bản đầu: khoá, các bước dời, ghi muộn, bước lùi, số lệnh và tiền, kịch bản kho trống | (Dev BE) Justin, K-260101-448 |
| v1.01 | 2027-01-03 | Chuyển backlog (H-61 đóng, PD-1220); nội dung kỹ thuật giữ nguyên | (PO) Mia, K-260101-471 |
