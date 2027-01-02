Phiên bản: v1.00 · 2027-01-02 · (PO) Mia · thẻ K-260101-427

# Câu giọng không đọc tên phím

Nguồn: `boards/K-422/giong-con-phim.txt` (39 câu); cách chọn câu đọc ở `origin/fix/103-hint-input` @ `6e2b2b85` (đọc mã).

**Quy tắc (PD-1205):** một câu đọc cho cả chạm, tay cầm, bàn phím. Gọi theo tên nút («Dùng», «nút đánh», «nút kỹ năng», «nút Giúp», «Balo») hoặc việc làm. Chữ trên màn **giữ** theo cách chơi như Will đã làm; chỉ câu đưa cho giọng đọc đổi.

**39 đổi · 0 giữ.** Không câu nào chỉ nghe khi chơi bàn phím: câu «keys» của hướng dẫn cũng được đọc cho người chơi tay cầm; câu chỉ cho cảm ứng vẫn có «nút J», «nút E».

**Tổng ký tự câu mới: 2976** (câu cũ: 3104; không câu nào dài hơn câu cũ).

**Lưu ý cho Dev:** tên tệp giọng tính từ chữ của câu (`tools/tts-gen.mjs`), nên câu mới sinh tệp mới; cột «id» là tệp **cũ** để đối chiếu, id nội dung trong mã giữ nguyên. Mã phải đưa đúng câu mới cho phần đọc, không thì game tìm không ra tệp.

| # | id (tệp cũ) | Câu cũ | Câu mới | Giữ / đổi |
|---|---|---|---|---|
| 1 | `8f07a4caa0c8c166a124.mp3` | Bấm J để đánh | Bấm nút đánh | Đổi |
| 2 | `97f2b04a4c04bb500fd5.mp3` | Bấm K dùng kỹ năng | Bấm nút kỹ năng | Đổi |
| 3 | `22bffaa77513f1557455.mp3` | Bấm Tab mở balo | Bấm Balo để mở | Đổi |
| 4 | `ebd965daf13c7ac10bce.mp3` | Bấm W A S D để đi | Bé đi thử nhé! | Đổi |
| 5 | `0e83a7da72de3c1e0e34.mp3` | Bật thiết bị nhiệm vụ. Đứng sát bên và nhấn nút E! | Bật thiết bị nhiệm vụ. Đứng sát bên và bấm Dùng! | Đổi |
| 6 | `e20e05efa078cdf5ab31.mp3` | Công tắc búa. Cần gạt cạnh búa piston: nhấn E để tắt búa đó. | Công tắc búa. Cần gạt cạnh búa piston: bấm Dùng để tắt búa. | Đổi |
| 7 | `d01f3c24ffcf9fba1284.mp3` | Công tắc búa. Nhấn E ở cần gạt để tắt búa. | Công tắc búa. Bấm Dùng ở cần gạt để tắt. | Đổi |
| 8 | `774c1802dd1beee247ad.mp3` | Cầu gãy. Nhặt bộ phận cầu, quay lại chỗ gãy, nhấn E. | Cầu gãy. Nhặt mảnh cầu, quay lại chỗ gãy, bấm Dùng. | Đổi |
| 9 | `1a2ba794b096b2350c67.mp3` | Cầu gãy. Nước không lội qua được. Tìm bộ phận cầu phát sáng xanh ở nhánh khác (đi qua là nhặt), rồi quay lại chỗ gãy và nhấn E để lắp. | Cầu gãy. Nước không lội qua được. Tìm bộ phận cầu phát sáng xanh ở nhánh khác (đi qua là nhặt), rồi quay lại chỗ gãy bấm Dùng để lắp. | Đổi |
| 10 | `4c298b09d87ce86657e2.mp3` | Cổng sinh quái. Cổng tím còn mở thì quái cứ kéo ra. Tới sát cổng và nhấn E để đóng. | Cổng sinh quái. Cổng tím còn mở thì quái cứ kéo ra. Tới sát cổng bấm Dùng để đóng. | Đổi |
| 11 | `cf46567187d207df906a.mp3` | Cổng sinh quái. Tới sát cổng tím, nhấn E để đóng. | Cổng sinh quái. Tới sát cổng tím, bấm Dùng. | Đổi |
| 12 | `14c7c15faacffdc37fe9.mp3` | Dẫn tia sáng. Nhấn E xoay gương để dẫn tia sáng tới ô thu. | Dẫn tia sáng. Bấm Dùng xoay gương cho tia tới ô thu. | Đổi |
| 13 | `59ffe319b139a253ad54.mp3` | Dẫn tia sáng. Thấu kính phát tia vàng. Nhấn E ở gương để xoay 90° — dẫn tia tới bộ thu hình lục giác thì cửa nắng mở. Xoay tiếp là đặt lại, không lo kẹt. | Dẫn tia sáng. Thấu kính phát tia vàng. Bấm Dùng ở gương để xoay 90° — đưa tia tới bộ thu hình lục giác thì cửa nắng mở. Xoay tiếp là đặt lại, khỏi kẹt. | Đổi |
| 14 | `ae4efae8521d7830c5dc.mp3` | Giúp bạn. Khi chơi cùng bạn, nút 🤝 (phím F) cho bạn đang thiếu máu ở gần uống một bình hồi phục của bạn. Nút sáng lên khi có bạn cần giúp và bạn còn bình; sau mỗi lần giúp phải đợi một lúc. | Giúp bạn. Khi chơi cùng bạn, nút Giúp cho bạn đang thiếu máu ở gần uống một bình hồi phục của bạn. Nút sáng lên khi có bạn cần giúp và bạn còn bình; sau mỗi lần giúp phải đợi một lúc. | Đổi |
| 15 | `df030dd73c3caaf9cc36.mp3` | Hướng dẫn. Đi theo những cọc đèn tới trạm nghỉ. Nhấn J để đánh quái chặn đường. | Hướng dẫn. Đi theo những cọc đèn tới trạm nghỉ. Bấm nút đánh hạ quái cản đường. | Đổi |
| 16 | `ed6c504c8a68afbe91db.mp3` | Hạ quái theo nhiệm vụ. Đi theo mũi tên sáng và đánh nút J! | Hạ quái theo nhiệm vụ. Đi theo mũi tên sáng và đánh! | Đổi |
| 17 | `8f6a09c65b26dd94f1d2.mp3` | Kỹ năng mới: phím K. Kỹ năng tốn mana (thanh xanh) và cần chờ hồi chiêu. Mana tự hồi dần theo thời gian. | Kỹ năng mới: nút kỹ năng. Tốn mana (thanh xanh), cần chờ hồi chiêu. Mana tự hồi dần theo thời gian. | Đổi |
| 18 | `bfb94107fce77d8dc447.mp3` | Kỹ năng mới: phím K. Kỹ năng tốn mana và cần chờ hồi chiêu. | Kỹ năng mới: nút kỹ năng. Tốn mana, chờ hồi chiêu. | Đổi |
| 19 | `94aa9dd93eb3de881c7f.mp3` | Lên đường!. Bấm W A S D để đi, J để đánh. | Lên đường!. Bé đi thử, rồi đánh. | Đổi |
| 20 | `4f5fb14fb903d737d08d.mp3` | Lên đường!. Đi bằng W A S D hoặc phím mũi tên. Nhấn J để đánh, E để mở rương, cửa và nói chuyện. | Lên đường!. Điều khiển để đi. Bấm nút đánh để đánh, Dùng để mở rương, cửa và nói chuyện. | Đổi |
| 21 | `2a7b55080e22d86d6159.mp3` | Lên đường!. Đặt ngón tay ở nửa trái màn hình rồi kéo để đi. Chạm nút J để đánh; nút E để mở rương, cửa và nói chuyện. | Lên đường!. Đặt ngón tay ở nửa trái màn hình rồi kéo để đi. Chạm nút đánh để đánh; Dùng để mở rương, cửa, trò chuyện. | Đổi |
| 22 | `1f55457edf3a81c34a94.mp3` | Lại gần rương hoặc cửa, bấm E | Tới rương hoặc cửa, bấm Dùng | Đổi |
| 23 | `f1682ad9d951265e8c34.mp3` | Lại gần rương hoặc cửa, chạm E | Tới rương hoặc cửa, chạm Dùng | Đổi |
| 24 | `d9b25959cef7fecbfa6c.mp3` | Mở cửa khóa bằng chìa. Đi tới cửa rồi nhấn nút E! | Mở cửa khóa bằng chìa. Đi tới cửa rồi bấm Dùng! | Đổi |
| 25 | `2f56815f4d4dba4003e4.mp3` | Phòng xoay. Mỗi lần gạt cần (E), đĩa bánh răng xoay 90°. Đứng trên đĩa thì xoay cùng, không lo kẹt. Nút lime đưa đĩa về như cũ. | Phòng xoay. Mỗi lần gạt cần, đĩa bánh răng xoay 90°. Đứng trên đĩa thì xoay cùng, không lo kẹt. Nút lime đưa đĩa về như cũ. | Đổi |
| 26 | `b3f005210946057ab8e5.mp3` | Ra lối thoát để lên đường. Đi tới cổng xanh lá rồi nhấn nút E! | Ra lối thoát để lên đường. Đi tới cổng xanh lá rồi bấm Dùng! | Đổi |
| 27 | `6c25350512b35f67447f.mp3` | Trạm nhiệm vụ vùng. Bấm E để nhận nhiệm vụ của vùng. | Trạm nhiệm vụ vùng. Bấm Dùng để nhận việc của vùng. | Đổi |
| 28 | `efe97cfd7d43bed4f69f.mp3` | Trạm nhiệm vụ vùng. Mỗi vùng đã mở có người đứng cạnh cổng vùng trong làng. Bấm E để nhận nhiệm vụ cốt truyện của họ, hoặc chọn một hợp đồng vùng (loại + độ khó) rồi vào mê cung có đúng hợp đồng đó. | Trạm nhiệm vụ vùng. Mỗi vùng đã mở có người đứng cạnh cổng vùng trong làng. Bấm Dùng để nhận nhiệm vụ cốt truyện, hoặc chọn một hợp đồng vùng (loại + độ khó) rồi vào mê cung có đúng hợp đồng đó. | Đổi |
| 29 | `0a2c65bcf2f84fe3782c.mp3` | Xe mỏ và bộ ghi. E ở bộ ghi đổi nhánh. E ở xe để đẩy. | Xe mỏ và bộ ghi. Dùng bộ ghi: đổi ray. Dùng xe: đẩy. | Đổi |
| 30 | `7d4010551c79537c3dc9.mp3` | Xe mỏ và bộ ghi. Nhấn E ở bộ ghi để đổi nhánh — đèn cam chỉ đường xe sẽ chạy. Nhấn E ở xe để đẩy; đứng sát xe thì ngồi lên đi cùng. Xe vào nhánh cụt thì bấm nút lime để xe về đầu ray. | Xe mỏ và bộ ghi. Bấm Dùng ở bộ ghi để đổi nhánh — đèn cam chỉ đường xe chạy. Bấm Dùng ở xe để đẩy; đứng sát xe thì ngồi lên đi cùng. Vào nhánh cụt thì bấm nút lime cho xe về đầu ray. | Đổi |
| 31 | `7fbf6a0c4b83c3d335a2.mp3` | Xoay cho đúng ký hiệu. Mỗi lần nhấn E vật xoay một nấc. Xoay tới khi kim chỉ đúng chấm đích — không cần nhìn màu. | Xoay cho đúng ký hiệu. Mỗi lần bấm Dùng vật xoay một nấc. Xoay tới khi kim chỉ đúng chấm đích, khỏi nhìn màu. | Đổi |
| 32 | `3f5d0d1f8cfe77d95b00.mp3` | Xoay cho đúng ký hiệu. Nhấn E để xoay, kim chỉ đúng chấm là xong. | Xoay cho đúng ký hiệu. Bấm Dùng để xoay, kim đúng chấm là xong. | Đổi |
| 33 | `4fa065195a64fb75faab.mp3` | Điểm neo. Bật điểm neo (E) để các tường đổi chỗ quanh đó đứng yên, giữ một lối an toàn. | Điểm neo. Bật điểm neo để các tường đổi chỗ quanh đó đứng yên, giữ một lối an toàn. | Đổi |
| 34 | `4352bb45fb2eae6efb33.mp3` | Điểm neo. Nhấn E ở điểm neo để tường đứng yên. | Điểm neo. Bấm Dùng ở neo cho tường đứng yên. | Đổi |
| 35 | `8b71e88a81e7ec987156.mp3` | Đèn xua sương. Nhấn E ở đèn cam để xua sương. | Đèn xua sương. Bấm Dùng ở đèn cam. | Đổi |
| 36 | `b6584aff5c0e4d145ea4.mp3` | Đèn xua sương. Trong sương bạn nhìn gần hơn. Nhấn E ở đèn tín hiệu cam để xua sương quanh đó. | Đèn xua sương. Trong sương bạn nhìn gần hơn. Bấm Dùng ở đèn hiệu cam để xua sương quanh đó. | Đổi |
| 37 | `70ac0ac6bfca2f9fddff.mp3` | Đồ tự bay vào balo. Không cần nhặt! Vàng, đồ và nguyên liệu tự vào balo. Nhấn Tab để xem và mặc đồ mới. Món "Phù hợp hơn" được đánh dấu xanh. | Đồ tự bay vào balo. Không cần nhặt! Vàng, đồ và nguyên liệu tự vào balo. Mở Balo để xem và mặc đồ mới. Món "Phù hợp hơn" được đánh dấu xanh. | Đổi |
| 38 | `89bb82219d5f4610a117.mp3` | Đỡ bạn dậy. Bạn nào hết máu sẽ nằm ngủ 💤. Đứng sát bạn ấy và GIỮ nút E (hoặc phím E) cho tới khi vòng sáng đầy là bạn dậy. Không ai đỡ thì bạn tự dậy sau một lúc, nhưng đỡ sớm thì cả đội mạnh hơn. | Đỡ bạn dậy. Bạn nào hết máu sẽ nằm ngủ 💤. Đứng sát bạn ấy và GIỮ nút Dùng cho tới khi vòng sáng đầy là bạn dậy. Không ai đỡ thì bạn tự dậy sau một lúc, nhưng đỡ sớm thì cả đội mạnh hơn. | Đổi |
| 39 | `3403412bb577b8b48b8c.mp3` | Đỡ bạn dậy. Giữ E cạnh bạn đang 💤 để đỡ bạn dậy. | Đỡ bạn dậy. Giữ Dùng cạnh bạn đang 💤 để đỡ bạn. | Đổi |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | 39 câu mới | (PO) Mia, K-260101-427 |
