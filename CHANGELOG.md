# Nhật ký phiên bản

Theo [SemVer](https://semver.org/lang/vi/): `MINOR` khi thêm tính năng/đợt mới, `PATCH` khi chỉ sửa lỗi. Chi tiết kỹ thuật ở `Docs/PROGRESS.md`.

## [Chưa phát hành]
- Sửa lỗi lưu: máy bị máy khác lấy chỗ không còn vào game bằng bản cũ dù chọn bé, gõ ID, hay mở «Chơi cùng»; bấm nhập ID lại lúc đang chờ cũng không làm mất phần vừa chơi.
- Sửa lỗi lưu: máy từng bị máy khác đăng nhập thay, khi nhập lại ID, chờ tải xong phần chơi mới rồi mới cho vào game (mạng chậm hoặc mất mạng thì thử lại, hoặc chọn bé khác), nên không còn mất phần vừa chơi.
- Sửa lỗi lưu: máy còn bản game cũ nhập lại ID không còn đè mất phần bé vừa chơi trên máy đã lên bản mới. Máy cũ vẫn chơi được trên máy, lưu lên máy chủ lại sau khi lên bản mới.
- Sửa lỗi lưu: máy đời cũ (iPhone, iPad dưới iOS 16.4) có rất nhiều đồ nay vẫn gửi được bản lưu lên máy chủ, không còn nguy cơ mất đồ khi nhập lại ID.

## [1.0.0-safe] · bản lùi dự phòng, chỉ dùng khi phải lùi (chưa gắn nhãn, chưa deploy)
- Sửa lỗi lưu: đang lấy bản lưu của một bé từ máy chủ về, hay đang xoá bé, thì việc vừa làm không còn bị mất.
- Giống 1.0.0, thêm một sửa lỗi: mở lượt chơi dở mà bản này chưa hỗ trợ (nhiệm vụ đội mới của 1.0.3…) thì bắt đầu màn mới, không báo lỗi; bé, đồ và vàng giữ nguyên.

## [1.0.0] · 2027-01-02

**Đổi nghề và ba nghề mới**
- Bé đổi được nghề: ở Làng có Bệ Đổi Nghề để xem trước, thử chiêu rồi đổi, không mất gì. Mỗi nghề giữ bộ đồ riêng. Bé cũ giữ nguyên nghề, đồ, vàng.
- Mở Sát Thủ, Dược Sĩ và Người Gọi Thú cho mọi bé. Tạo bé mới theo hai bước: chọn bé, rồi chọn nghề.
- Phòng Thử có ba bù nhìn để thử 6 nghề, 30 Lối và chọn chiêu. Trong phòng bé không mất máu, không có thưởng; ra phòng thì về đúng chỗ cũ, nhân vật thật giữ nguyên.
- Tạo bé mới: đã bấm «Nữ» hoặc «Nam» thì giữ nguyên khi đổi thẻ bé hay thẻ nghề.
- Mỗi bé có hình riêng ở cả 6 nghề: trong màn, chân dung, balo, màn thắng và khi chơi cùng bạn.
- Đang chơi với bạn, kể cả ngồi ở sảnh, thì chưa vào được Phòng Thử: nút «Thử» hiện 🔒.
- Sát Thủ: Phi Tiêu đánh nhẹ hơn một chút để Pháp Sư vẫn có đòn mạnh nhất; nút «Hồi Bóng» có hình mới; lướt ra sau lưng quái không còn làm game đứng hình; bạn nam và bạn nữ có khung mặt riêng.
- Dược Sĩ: chơi một mình, chùm thuốc của Ống Phun phun ra sương hồng thấy rõ; chiêu Độc có màu xanh lá mạ riêng.
- Người Gọi Thú: sói và Chim Sáng vẽ gọn trong một ô đường.

**Tải nhẹ hơn, mạng chậm vẫn chơi được**
- Hình của ba nghề mới chỉ tải khi có bé dùng nghề đó, bớt khoảng 32 MB cho bé không dùng; hình Bệ và Phòng Thử cũng chỉ tải khi cần.
- Mạng chậm: bé vào ngay Làng hay mê cung bằng hình tạm, tải xong thì tự đổi sang hình đúng. Màn tạo bé, Bệ và Balo không còn ô trống khi chờ hình.
- Sảnh đăng ký: đổi Nam / Nữ hay pet lúc hình chưa tải xong không còn để lại ô trống.
- Khung mặt góc trái trong ván không còn trống khi hình tải chậm.

**Chơi chung**
- Đổi đồ với bạn: đưa được cả món nằm trong bộ đồ của nghề khác; đổi xong bộ đó trống ô ấy. Đồ đang mặc, món khoá ⭐, đồ nhiệm vụ và pet vẫn không đổi được.
- Ở làng chung, chạm được mọi ô ➕ khi đổi đồ trên điện thoại; trước đây nút ẩn đè lên hai ô đầu.
- Thẻ thông tin bạn hiện đủ 12 ô đồ, thêm Nhẫn 2 và Áo choàng.
- Hình nghề của bạn chưa tải được thì bạn tạm hiện là Hộ Vệ, không còn bị vẽ bằng hình của mình.
- Trong phòng có bạn mang nghề mà máy khác chưa chơi được: nút «Bắt đầu» hiện ổ khoá và nhắc đổi nhân vật, đổi được ngay trong phòng, có giọng đọc.
- Bạn rớt mạng rồi vào lại ngay trước khi đổi chủ phòng không còn bị đứng hình tới hết ván.
- Chủ phòng mới dùng máy bản cũ thì thanh máu quái không còn hiện sai; bạn cùng phòng nhận ít dữ liệu hơn.
- Sảnh: dòng bạn không còn lòi nút ra ngoài khung, thanh trên không bị đè chữ trên điện thoại nhỏ; đổi nhân vật trước khi vào phòng không còn hiện «⚠️ Lỗi».

**Đồ, màn hình và độ khó**
- Tự mặc đồ và nút «Mặc đồ tốt nhất» chỉ nâng cùng loại vũ khí bé đang cầm; muốn đổi loại thì bé tự bấm Mặc.
- Mức Dễ: khi trùm ra liền ba đòn, hai đòn đầu báo trước lâu hơn (0,6 giây thay vì 0,4).
- Vừa tới lối ra mà bấm Dừng rồi «Về làng» thì Làng không còn hiện nhầm bảng hoàn thành.
- Máy tính: rê chuột lên nút chiêu J, K, L là hiện thẻ mô tả chiêu.
- Máy đã bật «giảm chuyển động» thì game theo ngay; bé hay bố mẹ đã tự bấm công tắc thì giữ đúng lựa chọn đó.
- Cây Trấn Phái: Lối hệ Lửa của Pháp Sư hiện đúng màu cam Lửa; ô «Kích Hạ» không còn lọt mã nội bộ.
- Ô Nhẫn 2 và nút lọc Vũ khí khi đổi đồ hiện đúng hình; nút ✕ của thẻ kỷ niệm không còn chui vào chỗ tai thỏ.

**Nội bộ**
- Dây chuyền hình xuất được 30 cặp «bé + nghề khác» ra WebP không mất nét, sổ riêng, chỉ tải khi cần.
- 115 tệp bài kiểm trên trình duyệt chuyển theo màn tạo bé hai bước; thêm bài giữ bản lưu từ 0.9.6, 0.9.8, 0.9.9 và bài quét 36 cặp bé × nghề.

## [0.9.9] · 2027-01-01

- Nội bộ: bài máy tự đi hết Lâu Đài được chờ tới 20 phút khi máy bận.
- Thêm bài kiểm giữ lỗi cũ không quay lại: ở mê cung lớn nhất (Lâu Đài, 2 và 3 bé), bạn chơi cùng không còn bị đứng hình vì ảnh màn chơi quá lớn.
- Khung giới thiệu chiêu: tên hệ Ám, Độc, Y dược, Sinh Vật có màu riêng (hết chữ trắng), nhánh hệ Ám trong vòng Trấn Phái hiện đường nối tím; Dây Siết vẫn quấn dây khi bé khác tung chiêu chen ngang (K-260101-27).
- Nội bộ: thêm bài kiểm «đăng nhập ID mà máy chủ giữ bản mới hơn game» không ghi gì, bé đang có vẫn chơi (K-260101-22).
- Nội bộ: thêm bài kiểm tự động cho Đổi nghề (bản lưu thật của bản cũ nâng lên không mất gì) và phần còn thiếu của Người Gọi Thú (K-260101-22).
- Người Gọi Thú dùng hình của riêng mình: quái bị Dây Siết trói thì có dây quấn, Roi Dây Leo đánh trúng có tia lá, Đường đua hiện dấu nghề riêng, giảm chuyển động vẫn thấy rõ Hoa hồi máu (kèm bài chụp kiểm hai khổ).
- Nội bộ: sửa kiểu trong bài kiểm mã Lua của kho tài khoản (K-260101-15).
- Tài khoản: khi kho lưu từ chối hoặc đứt giữa lúc ghi ở đường dự phòng, chỗ đã giữ được trả lại, kho không còn báo đầy giả (K-260101-15).
- Chơi chung: chủ phòng lỡ tải lại trang hay đóng tab giữa ván thì sau chừng 15 giây bạn trong đội làm chủ và chơi tiếp; chủ cũ bấm «Về đội» vào lại đúng ván, không còn kẹt ở sảnh trống (K-260101-14).
- Chơi chung: hai bé cùng tải lại trang giữa ván không còn làm quyền chủ phòng nhảy qua lại và bạn thứ ba đứng hình: chủ dừng ở bé còn đang chơi; cả đội cùng tải lại thì đội nghỉ, không treo. Bé tải lại còn dùng app cũ thì cần cập nhật (K-260101-39).
- Chơi chung: đúng lúc một máy xin lại hình, các máy trong đội không còn lỡ tin «hết ẩn thân, hết bóng, hết buff», quái cũng không còn giữ hiệu ứng độc hay chậm đã hết trên máy đó (K-260101-39).
- Nội bộ: thêm bài thử ba máy trên trình duyệt cho việc cùng tải lại trang (K-260101-39).
- Tài khoản: nhiều máy gửi cùng một lúc cũng không làm kho lưu của máy chủ vượt giới hạn hay cấp quá số mã mỗi giờ; đăng ký không thành thì không mất suất (K-260101-03).
- Bổ sung bài kiểm tự động cho Người Gọi Thú (chiêu, thú, vũ khí, bộ đồ, cây kỹ năng) và chặn máy bản cũ ghi đè bản lưu mới trên máy chủ tài khoản.
- Chơi cùng: tải lại trang rồi về đội vẫn đúng mê cung khi có bé vào giữa ván, và khi đó Thẻ Đội cuối ván lấy số của chủ phòng nên các máy giống nhau. Ván không có bé vào giữa thì máy vừa tải lại vẫn đếm thiếu số trên Thẻ Đội (chỉ tính từ lúc vào lại).
- Chơi cùng: máy vừa tải lại không còn hiện 🙈 thay tên bạn trên Thẻ Đội.
- Chơi chung: bé được mời vào giữa ván ở mê cung giờ thấy đúng mê cung của đội (trước đây thấy một mê cung khác, to hơn: đi xuyên tường, rương và chìa nằm sai chỗ); đội có bạn rời rồi vào lại vẫn giữ hợp đồng đội (K-260101-10).
- Chơi chung: bé vào giữa trận trùm giờ thấy đúng máu trùm, và chủ phòng rớt mạng thì máu trùm không còn nhảy lên 150 %; chủ cũ nối lại không còn thấy vạch báo đứng mãi; bé nối lại không còn thấy mình nửa máu khi đã được hồi đầy (K-251231-990).
- Kiểm thử: nâng trần giờ của các ván máy tự chơi dài (Lâu Đài, nhiệm vụ cuối, hợp đồng) từ 5 lên 20 phút, hết đỏ oan khi máy tải nặng (K-251231-645).
- Nội bộ: bot chơi thử nay biết cho Người Gọi Thú gọi thú (cả khi đánh trùm); thêm bài đo cỡ tin và thời gian mỗi bước của tổ 3 bé (K-251231-994).
- Người Gọi Thú (còn ẩn): hoa Roi Hoa nở dưới chân bé cho dễ thấy; thêm bài chụp đúng khung các hiệu ứng và bài chơi chung qua relay cục bộ (K-251231-987).
- Người Gọi Thú (còn ẩn): đã nối 4 hiệu ứng mới vào trận (đạn Trượng, Gấu Chắn, Dây Siết, hoa Roi Hoa), cả khi chơi chung; chim đứng xa vai hơn cho rõ (K-251231-987).
- Nội bộ: vẽ thêm 4 hiệu ứng cho Người Gọi Thú (đang ẩn): đạn vuốt của Trượng, vành giáp Gấu Chắn, thòng lọng Dây Siết, hoa gai nở khi Roi Hoa hồi máu; chưa nối vào trận (K-251231-986).
- Chuẩn bị đổi nghề (đang tắt, chưa có nút): khi đang trong tổ, chờ vào ván, đang đếm 3-2-1, còn mê cung dở hoặc đang đổi đồ thì không đổi được; đổi xong bạn cùng phòng thấy đúng nghề và chỉ số mới, bản lưu được gửi lên máy chủ và Làng dựng lại.
- Giờ trên máy bị sai không còn làm ván đang chơi bị tính là ván cũ (nhận thưởng hai lần); thêm bài kiểm cho gói lưu nặng nhất và tủ đồ có khiên với búa hai tay (K-251231-982).
- Tài khoản: người lạ không còn làm đầy được kho lưu của máy chủ để bé mất chỗ lưu; bé chơi lâu trên bản cũ chưa có mã thì nay được cấp mã; gửi bản lưu quá to không còn bị đứt mạng giữa chừng (K-251231-989).
- Sửa lỗi: chơi chung (làm chủ phòng, làm khách hay được lên dẫn đội) không còn ghi đè mê cung đang chơi dở một mình của bé (K-251231-981).
- Người Gọi Thú (còn ẩn): đã kiểm bộ Bạn Thú Giáp, đồ rơi, quà, cửa hàng và lò rèn; 5 nghề cũ không bao giờ nhận đồ của nghề này và đồ rơi của các nghề đó không đổi.
- Người Gọi Thú (còn ẩn): thêm kiểm thưởng 6 món bộ Bạn Thú Giáp (chiêu bạn thú +8 %).
- Số lẻ trên màn hình dùng dấu phẩy (4,2%, 1,5s); chỉ số bộ đổi chữ «Tốn mana», «Chiêu Thú» cho dễ hiểu.
- Chơi chung: thanh máu quái trên máy bạn cùng đội nay khớp với máy chủ phòng (K-251231-976).
- Trấn Phái: Sát Thủ và Dược Sĩ nay thấy Thử Luyện cấp 40, đủ bốn Thử Luyện được 12 điểm như các nghề khác (K-251231-980).
- Nội bộ: chữ trong cây của Người Gọi Thú (đang ẩn) ngắn lại để không bị cắt ở màn nhỏ; thêm bài chụp vòng cây 667 và 932 (K-251231-974).
- Nội bộ: Người Gọi Thú (đang ẩn) có cây Trấn Phái «Bầy Bạn Thú» 16 nút, 4 Thử Luyện và vòng cây riêng; chơi chung thấy đúng tác dụng nút vũ khí (K-251231-974).
- Nội bộ: hình hiệu ứng chiêu Gọi Thú để làm ở bước sau, bài kiểm tạm bỏ qua nghề này (K-251231-947).
- Nội bộ: bài đếm 35 chiêu của ba nghề đầu bỏ qua chiêu Gọi Thú mới (K-251231-947).
- Nội bộ: thêm bài kiểm cho đòn Còi Thú và Roi Dây Leo (trùm, đòn bị chắn, tính công đúng bé) và siết bài giữ chiêu cũ không đổi (K-251231-947).
- Nội bộ: sửa bài kiểm "quái cầm khiên không bị gấu kéo" để đo đúng hướng (K-251231-947).
- Nội bộ: Người Gọi Thú (đang ẩn) có chiêu Gọi Sói nhập môn từ cấp 3 và 10 chiêu gọi thú, dây leo, cây cho cả ba vũ khí (K-251231-947).
- (Người Gọi Thú, đang ẩn) Chim bay bên vai bé nên nhìn rõ hơn (K-251231-970).
- (Người Gọi Thú, đang ẩn) Trên bản đồ đã thấy sói, chim, gấu, thú cây, hổ, cây lớn, sóc của Còi; đòn Còi, Trượng, Roi và 10 chiêu có hiệu ứng riêng; chim soi được bẫy ẩn (K-251231-970).
- Chơi chung: chủ phòng rớt mạng rồi vào lại không còn thấy sai máu quái và trùm; bạn ấy lên dẫn đội lần nữa thì máu cả đội vẫn đúng.
- Chơi chung: lên dẫn đội lần nữa thì chiêu còn dang dở của lần trước không tự nổ lại.
- (Người Gọi Thú, đang ẩn) Thẻ bé Gọi Thú bị khoá trong phòng đọc đúng tên nghề, không còn đọc thành «Sát Thủ».
- (Người Gọi Thú, đang ẩn) Màn chọn nghề chia đều các thẻ, thẻ thứ 5–6 không còn bị bẹp; tên «Người Gọi Thú» hiện đủ.
- (Người Gọi Thú, đang ẩn) Có trong màn chọn nghề, khung chơi, thẻ đội, màn đua và bản 3D: đúng màu, dấu nghề, chân dung, tên.
- (Người Gọi Thú, đang ẩn) Đồ nghề Gọi Thú có hình riêng: còi, trượng, roi và bộ Bạn Thú Giáp không còn mượn hình nghề khác.
- (Người Gọi Thú, đang ẩn) Vào màn có bé Gọi Thú thì tải cả hình thú; bé nghề khác không phải tải thêm.
- Nội bộ: đã đo tin chơi chung khi 3 bé cùng gọi thú ở màn đông quái, không vượt trần mạng (nghề đang ẩn) (K-251231-938).
- Nội bộ: phòng có bé Người Gọi Thú chỉ bắt đầu được khi mọi máy đã bật nghề này; máy bản cũ thấy ổ khoá (nghề đang ẩn) (K-251231-938).
- Nội bộ: chơi chung thấy thú của Người Gọi Thú trên mọi máy; đổi chủ phòng thì thú đang đứng tan (nghề đang ẩn) (K-251231-938).
- Nội bộ: chơi chung thấy đúng ba vũ khí của Người Gọi Thú trên mọi máy (nghề đang ẩn) (K-251231-938).
- Sửa: máy chưa có giọng Tiếng Việt thì ở màn Dừng chạm nút loa là hiện cách cài (cả iPhone), chạm lần nữa thì ẩn (K-251231-945).
- Sửa: nếu cửa sổ game cũ còn giữ dữ liệu, game nhắc bố mẹ đóng cửa sổ đó (không còn nút «Tải lại» vô ích); đóng xong game tự vào (K-251231-949).
- Sửa: thẻ trò chơi bản cũ còn mở trên cùng máy không còn ghi đè làm mất cấp và vàng mới chơi (tải lại thẻ đó là vào bản mới); máy đầy bộ nhớ lúc nâng bản lưu không còn làm các bé bị lùi về bản sao (K-251231-936).
- Nội bộ: Roi Dây Leo quất trói quái thường nửa giây, trùm không bị trói (nghề đang ẩn) (K-251231-935).
- Nội bộ: Còi Thú đánh trúng ba lần thì gọi một thú nhỏ lao vào quái (nghề đang ẩn) (K-251231-935).
- Nội bộ: chuẩn bị ba vũ khí Còi Thú, Trượng Bạn Thú, Roi Dây Leo cho nghề Người Gọi Thú (đang ẩn, người chơi chưa thấy gì khác) (K-251231-935).
- Sửa: thưởng bộ đồ và chỉ số món không còn hiện chữ máy (nay là «Mana chiêu», «Sát thương bắn»…), tốc độ và giảm hồi chiêu hiện theo phần trăm, thưởng hồi mana hiện đúng «+1», chữ «mốc kế 12» không còn rớt dòng (K-251231-931).
- Sửa: game để yên không còn tải cả bản lưu về mỗi phút (đỡ tốn mạng); chỉ tải khi trên tài khoản có bản mới. Đăng ký ID mới chỉ nhận gói nhỏ, máy có bản lưu lớn vẫn được cấp ID rồi gửi sau (K-251231-972).
- Sửa: bé giữ rất nhiều đồ không bán (thử 3.000 món) vẫn lưu được lên tài khoản, vì game nén bản lưu trước khi gửi; máy đời cũ gửi như trước (K-251231-967).
- Máy chủ tài khoản nhận bản lưu đã nén (và vẫn nhận bản thường của máy cũ), chuẩn bị cho bé giữ rất nhiều đồ (K-251231-967).
- Sửa chữ ở balo: nói đúng là mua lại được 100 món bán gần nhất (K-251231-964).
- Sửa: nếu máy chủ từ chối vì bản lưu quá to, nhật ký lỗi ghi lại một dòng để bố mẹ gửi (K-251231-964).
- Sửa: chơi lâu không còn làm bản lưu quá to khiến máy ngừng đồng bộ lên tài khoản; sổ phần thưởng của các lượt đã chơi xong được dọn, bản lưu cũ tự gọn khi mở (K-251231-964).
- Nền đổi nghề: có lệnh đổi nghề, bé và giới ở Làng, mỗi nghề nhớ bộ đồ riêng (chưa có nút, người chơi chưa thấy gì khác) (K-251231-957).
- Sửa: balo rất nhiều đồ không bị chậm thêm khi game dọn lịch sử bán (K-251231-956).
- Sửa: bé bán nhiều đồ không còn làm bản lưu quá to khiến máy ngừng đồng bộ lên tài khoản; mua lại được 100 lần bán gần nhất, bản lưu cũ tự gọn khi mở (K-251231-956).
- Nền đổi nghề: đồ thuộc bộ của nghề khác không bán, không tự bán và không đổi mất được (chưa có bé nào có bộ thứ hai) (K-251231-954).
- Nền đổi nghề: bản lưu giữ được bộ đồ riêng của từng nghề; mục hỏng chỉ bỏ mục đó, không mất tiến độ (chưa hiện trong game) (K-251231-954).
- Sửa: chọn chiêu hay tẩy điểm của một nghề không còn làm mất ô chiêu đã chọn của nghề khác, chuẩn bị cho đổi nghề (K-251231-921).
- Nội bộ: thêm bài kiểm cho thú gọi ra: không cản đường, dừng khi tạm dừng, đánh trùm và tính công cho đúng bé (K-251231-937).
- Nội bộ: thêm bài kiểm giữ cho chiêu của năm nghề cũ (cả Lốc Dao) không đổi khi thêm thú gọi ra (K-251231-937).
- Nội bộ: gấu gọi ra (chưa mở cho người chơi) nay giữ được quái biết chạy: quái bị kéo thì khựng lại một chút (K-251231-937).
- Sửa: trên điện thoại, khi bàn phím ảo hiện thì ô tên và nút «▶ Chơi» (và nút gỡ người chơi) vẫn thấy được, không bị che (K-251231-939).
- Sửa: khi game không lưu được, nút 🔄 không còn che nút ⬅ Rời ở phòng chơi chung (K-251231-952).
- Sửa: chạm nút đúng lúc màn vẽ lại thì nút vẫn ăn, không phải chạm lần nữa (K-251231-952).
- Sửa: khi game không lưu được, nút 🔄 không còn che tên nhân vật ở đầu Balo (K-251231-952).
- Sửa: khi game không lưu được, nút 🔄 ở bản đồ to đứng cạnh nút ✖, không còn đè chữ hay bản đồ (K-251231-952).
- Sửa: khi game không lưu được, màn Dừng không còn nút 🔄 tròn đè lên «Tiếp tục»; nút «Tải lại» vẫn ở hàng trên (K-251231-952).
- Sửa: bảng Đổi chiêu (bảng nhân vật) đóng được bằng Esc / ○ trên tay cầm; bảng, thẻ hướng dẫn hay hội thoại còn mở thì ván không còn chạy ngầm phía sau (K-251231-939).
- Sửa: màn Chiến thắng và các bảng khác không còn tự kéo ô đang chọn về nút đầu khi màn vẽ lại, nên bàn phím (Tab) và tay cầm đi tới đủ mọi nút (K-251231-939).
- Sửa: màn Chiến thắng và sảnh, thẻ chỉ để xem (ví dụ «Màn 1 · Cấp 1–10») không còn hiện con trỏ tay như nút bấm (K-251231-939).
- Nội bộ: chuẩn bị thú gọi ra (sói lao cắn, gấu, chim, hổ, thú cây) cho nghề Người Gọi Thú sắp có; người chơi chưa thấy gì khác (K-251231-923).
- Sửa (chơi chung): ở màn đông quái nhất, các bạn vẫn được cập nhật đầy đủ định kỳ mà không bị giật hình (K-251231-915).
- Nội bộ: chuẩn bị tách «bé» (Bơ, Sữa, Kem) khỏi nghề cho phần đổi nghề sau này; người chơi chưa thấy gì khác (K-251231-919).
- Nội bộ: đặt nền cho nghề Người Gọi Thú (đang ẩn, người chơi chưa thấy gì khác); bản lưu lên định dạng mới, nhân vật cũ giữ nguyên mọi thứ (K-251231-924).
- Sửa (chơi chung): ở màn rất nhiều quái, máy chủ phòng không còn bị ngắt mạng rồi nối lại do tin gửi quá lớn (K-251231-915).
- Sửa (chơi chung): đổi chủ phòng giữa ván không còn làm quái đang có bị trâu thêm khi đội đã mạnh lên hoặc có bé mới vào (có tác dụng khi máy chủ phòng cũ cũng đã cập nhật) (K-251231-909).
- Sửa (chơi chung): đội trưởng thấy lại nút ➕ để mời bé mới (hoặc bé quay lại) nhận số chỗ của bạn đã rời, khi đội còn chỗ (K-251231-909).
- Nội bộ: bài kiểm nút mời đi đúng lớp mã (không đổi gì trong game) (K-251231-909).
- Sửa (chơi chung): máy vừa mất sóng rồi nối lại vẫn nhớ đúng bạn nào đã rời, kể cả khi đã sang ván mới (K-251231-875).
- Sửa (chơi chung): ở phòng chờ, bé mới vào không còn bị ghi nhầm «Đang trong ván» (K-251231-875).
- Sửa (chơi chung): bé được mời sau không thấy nhân vật đứng yên mang tên bé đang chờ (K-251231-875).
- Sửa (chơi chung, có tác dụng khi máy chủ phòng được cập nhật): đổi chủ phòng thì chọn bé đang chơi, không chọn bé đang chờ nên ván không bị ngắt ngang (K-251231-876).
- Sửa (chơi chung): sau khi đổi chủ phòng, quái có sẵn vẫn đủ máu như trước, vật bổ trợ rơi mới không bị trùng (mất hình), khiên bong bóng không bị khiên đồ đè (K-251231-892).
- Sửa: nếu dữ liệu một bạn trong máy bị hỏng, game chỉ lấy lại bản sao cho bạn đó; các bạn khác giữ nguyên phần đã chơi (K-251231-861).
- Chuẩn bị nghề Người Gọi Thú (đang khoá): hiệu ứng 10 chiêu, đòn thường của 3 vũ khí và dây trói quấn quái, vòng vùng khớp đúng tầm chiêu (K-251231-933, Heather).
- Chuẩn bị nghề Người Gọi Thú (đang khoá): icon nghề, 10 chiêu, 3 vũ khí, 16 nút cây, dấu trói, dấu con mồi và 16 icon món đồ gồm bộ Bạn Thú Giáp; bé chơi nghề khác không phải tải (K-251231-933, Heather).
- Nội bộ: kiểm kê icon và hiệu ứng chiêu của nghề Người Gọi Thú, thêm script đếm khung (K-251231-933, Heather).
- Balo: xem món thuộc bộ 12 món thấy đủ các mốc thưởng mà không phải cuộn (máy màn nhỏ hiện mốc đang bật và mốc kế kèm 6 chấm); số so sánh và mũi tên không rớt dòng.
- Không còn hình trái tim ngoài cây kỹ năng: máu hiện bằng bình đỏ, hồi máu là chiếc lá 🌿, biểu cảm số 2 thành 💪 «Cố lên», bạn đầy máu là ✅ (máy bản cũ vẫn chơi chung được).
- Chuẩn bị nghề Người Gọi Thú (đang khoá): hình nhân vật nam, nữ mặc bộ Bạn Thú Giáp với Còi Thú, Trượng Bạn Thú, Roi Dây Leo, kèm chân dung (K-251231-927, Dom).
- Chuẩn bị nghề Người Gọi Thú (đang khoá): hình sói, sói con, sóc giáp, chim sáng, gấu, thú cây, hổ và cây lớn; bé chơi nghề khác không phải tải thêm (K-251231-927, Dom).
- Cân bằng (Sát Thủ): Phi Tiêu giảm sát thương đòn thường thêm (0,52 → 0,42) (PD-808).
- Cân bằng (nghề mới): Vạc Thuốc đánh xa hơn (2,5 ô) và mạnh hơn một chút; Dao, Phi Tiêu, Móng Vuốt của Sát Thủ giảm sát thương đòn thường (K-251231-874).
- Nội bộ (chưa gắn vào game): tờ ảnh riêng cho màn chào mới, đủ 6 nhân vật và 5 boss, nhẹ hơn màn chào hiện nay (K-251231-865, Dom).
- Nội bộ (Sát Thủ, chưa mở cho bé): vẽ 5 hình hiệu ứng riêng cho chiêu hệ Gió: Lướt Gió, Lướt Chẻ Đôi, Lốc Dao, Lướt Liên Hoàn, Bão Dao, thay hình tia sét đang mượn; chưa nối vào chiêu lướt (K-251231-848).
- Nút 🔄 trong ván không còn đè lên ô nhiệm vụ ở màn hình 932×430.
- Hình mới: icon đinh ghim cho kệ ghim trong cửa hàng, sẵn trong bộ icon, chưa gắn vào nút (Dom, K-251231-849).
- Chuẩn bị màn bản đồ to (chưa hiện trên màn): đọc được thư đang chuyển để sau này đặt tên nhiệm vụ "Thư tới <vùng>" (K-251231-790).
- Chuẩn bị màn bản đồ to (chưa hiện trên màn): gom đủ bước nhiệm vụ kèm bước nên làm tiếp, nhóm mở cổng, quái, lời chú ý và việc phụ của map đang chơi (K-251231-790).
- Chuẩn bị màn bản đồ to (chưa hiện trên màn): câu cách đánh 22 quái, 5 trùm và các lời Chú ý đã thành dữ liệu; có cách chia trang cho hai cột bên (K-251231-790).
- Chuẩn bị màn bản đồ to: 21 hình mới cho mục "Chú ý", hình Tí Tách, và tia sét tầng đầu của cỗ máy Sét vẽ lại cho dễ thấy (hình đã có trong bộ ảnh, chưa gắn vào màn chơi) (K-251231-783, K-251231-772).

## [0.9.8] · 2027-01-01

- Chơi chung: máy khách chỉ đúng việc "làm tiếp" như chủ phòng (bản đồ to, gợi ý, mũi tên), kể cả ở mê cung có công tắc, van, xe mỏ, đĩa Nhật/Nguyệt.
- Bài kiểm chơi chung đo thời gian tính đường bằng giờ thật.

- Sửa: xoay điện thoại khi đang ở màn Dừng không còn hiện khung «game gặp trục trặc» (K-251231-955).
- Bài kiểm tự động của màn Dừng đã theo màn bản đồ mới (không đổi gì trong game) (K-251231-929).
- Sửa hình chiêu bị cắt mép: cột lửa Núi Lửa, Bão Lửa, Thiên Lôi, Mưa Sét của Pháp Sư và 7 chiêu khác giờ hiện trọn hình; tầm đánh và sức mạnh giữ nguyên (K-251231-901, Dom).
- Sửa (điện thoại, iPad): chạm nút Dừng, Balo, Dùng… thì cú chạm đó không còn bấm luôn vào nút vừa hiện dưới ngón tay (trước đây bé bị đưa sang «Chơi cùng») (K-251231-905).
- Sửa: bản lưu hỏng mà không khôi phục được thì không còn báo «đã được khôi phục từ bản sao lưu» (K-251231-902).
- Thêm giọng đọc cho câu báo mất mạng khi nhập ID (K-251231-902).
- Cây kỹ năng không còn hình trái tim: hồi máu dùng lá 🌿, nút Da Dày dùng 🧥 (S98-40).
- Bản lưu bị lỗi thì game hiện câu tiếng Việt «Nhờ bố mẹ bật mạng rồi mở lại game»; các lỗi kỹ thuật tiếng Anh khác cũng không còn hiện ra cho bé (S98-39).
- Nhập ID lúc mất mạng (hoặc máy chủ lỗi) thì game nói «Chưa có mạng», không còn báo ID sai; sai nhiều vẫn bị chờ như trước (S98-38).
- Màn bản đồ: nhóm nhiệm vụ chỉ có một bước thì bỏ số 0/1 ở đầu nhóm; nút Học chơi và Đọc to dùng hình vẽ thay emoji (S98-37).
- Bản đồ to ở màn đua và chạy nhanh: đồng hồ đua không còn đè lên bản đồ (AC 2-1, 5-11).
- Sửa: hết vệt sọc nhỏ cạnh hình ổ khoá (nút Bố mẹ) và các hình không vuông khác; sổ hướng dẫn bỏ La bàn, Bùa (K-893).
- Bản đồ to khi chơi chung: thấy chấm và mặt bạn chạy theo; mở bản đồ không dừng ván của bạn; chip độ trễ không còn đè lên bản đồ (S98-05).
- Nội bộ: bài kiểm màn bản đồ to được chờ lâu hơn khi máy bận.
- Khung chi tiết món đồ: điện thoại lớn (932×430) mở cùng kiểu tấm như máy nhỏ, 4 nút một hàng; chữ «Bán · …» không còn bị cắt ở điện thoại, iPad, máy tính; Cửa hàng ở 844×390 thấy đủ chỉ số.
- Sửa: nút 🔄 (máy đang không lưu được) không còn đè ô nhiệm vụ khi gợi ý dài hoặc chơi chung; trong ván nút đứng ở cột trái, cạnh bản đồ nhỏ hoặc dưới khung máu (K-251231-899).
- Sửa (chơi chung): các bé đứng sát nhau thì hàng icon buff trên đầu xếp chồng lên, không còn che nhau (K-251231-777, PD-714).
- Cân bằng (Sát Thủ): Phi Tiêu giảm sát thương đòn thường còn 0,42 (PD-808).
- Sửa: không còn lỗi khi vẽ số sát thương / thưởng về muộn sau khi đã qua màn; cũng không hiện mũi tên cổng của màn cũ trên màn mới (K-251231-886).
- Sửa (chơi chung): khi đổi chủ phòng giữa ván, quái ra sau vẫn đủ trâu như trước và sức mạnh Dược Sĩ đang ban không bị mất (K-251231-739).
- Sửa: quái và rương không còn rơi La bàn đom đóm, Bùa ổn định (hai món chưa dùng được; bé đang có vẫn còn trong Balo); bản thử 3D không còn trừ mất đèn lồng (K-251231-761).
- Chuẩn bị chiêu lớn tầng 4 (đang khoá): đòn cỗ máy lên boss có hình như đòn lên quái; bản chơi 3D cũng có cỗ máy khi tầng 4 mở (K-251231-752).
- Chuẩn bị chiêu lớn tầng 4 (đang khoá): trên cây Trấn Phái ô tầng 4 nằm cạnh đúng Lối, không còn đè nút và nhãn bên cạnh; cây và bảng chi tiết dùng đúng hình chiêu lớn (K-251231-779).
- Sửa (Sát Thủ): quầng sáng khi tung chiêu không còn đè trắng lên hình chiêu (rõ nhất ở Lướt Liên Hoàn) (K-251231-870).
- Cân bằng (nghề mới): Vạc Thuốc đánh xa hơn (2,5 ô) và mạnh hơn một chút; Dao, Móng Vuốt của Sát Thủ giảm sát thương đòn thường (K-251231-874).
- Sửa (chơi chung): bé mới vào nhận lại đúng số chỗ của bạn đã rời thì chờ ván sau yên ổn: chớp mạng không bị kéo vào ván rồi đứng im, và đội trưởng không còn thấy nút ➕ mời mãi không được.
- Sửa (chơi chung): một bạn mất mạng quá lâu rồi bé mới vào phòng thì nhân vật cũ không còn tự đứng dậy hay đổi vũ khí theo bé mới; mất mạng ngắn rồi quay lại vẫn đúng nhân vật của mình.
- Điện thoại: xem món đồ trong Balo và Lò Rèn thấy đủ mọi dòng chỉ số, không còn bị nút «Mặc vào / Khóa» che; Lò Rèn hiện lại tên món; chữ «Thiếu … vàng» ở Cửa hàng không bị cắt (K-251231-878).
- Phòng làng đông bé: một bạn rời, các ô trên màn chơi dồn lại thì hình mặt, màu, nghề vẫn đúng bé; hình bạn tải hỏng thì game thử tải lại 2 lần; thú cưng của bạn vào giữa ván đã hiện ra (K-251231-867).
- Màn chào mới: đủ 6 nhân vật bên trái và 5 boss bên phải, nhẹ hơn nhiều; mất mạng vẫn mở được màn chào và bấm Bắt đầu (K-251231-877).
- Nội bộ (chưa vào game): vẽ hình gốc Người Gọi Thú, mũ giáp đầu sói và Còi Thú hổ phách, để làm màn chào mới và nhân vật ở bản sau (K-251231-784).
- Sửa (Sát Thủ): 5 chiêu hệ Gió dùng hình riêng, không còn mượn hình Sét; hình lướt quay theo hướng bé lướt; vòng Lốc Dao và Bão Dao khớp đúng vùng đánh (K-251231-862).
- Nội bộ: bài kiểm số phiên bản đọc đúng chữ «v…» ở màn Dừng mới.
- Bấm Dừng giờ mở thẳng màn bản đồ to: các nút cũ (Chơi tiếp, Chơi cùng, Cài đặt, Đổi người, Học chơi, Đọc to, Tải lại, Về làng, Đổi chiêu, Cài app, Bố mẹ) nằm một hàng trên cùng (S98-07).
- Bản đồ to: bước chưa tới lượt hiện ổ khoá và chữ mờ; vài bước giấu bớt truyện bằng câu khác (S98-06).
- Bản đồ to: bên trái có quái, lời chú ý và việc phụ, bên phải đủ mọi bước nhiệm vụ; nhiều quá thì bấm ◀ ▶ sang trang; tia sét tầng đầu của cỗ máy Sét dễ thấy hơn (S98-04).
- Bản đồ to mới: bản đồ lớn nằm giữa hai cột, có nút ✖ để đóng, lúc mở thì mọi nút và ô trên màn chơi ẩn đi (S98-03).
- Sửa (Sát Thủ): bấm Nhát Sau Lưng khi chưa có quái gần thì hiện «🎯 Lại gần quái hơn»; chiêu này đánh được cả boss; Phân Thân Bóng thấy bóng mờ của bé ở chỗ sắp nổ (K-251231-860).
- Máy nhẹ hơn khi chơi: hình Sát Thủ và Dược Sĩ chỉ nạp khi trong màn có bé cần (bé nghề khác đỡ khoảng 98 MB bộ nhớ hình ở máy màn nét).
- Nội bộ (Sát Thủ, chưa mở cho bé): vẽ 5 hình hiệu ứng riêng cho chiêu hệ Gió: Lướt Gió, Lướt Chẻ Đôi, Lốc Dao, Lướt Liên Hoàn, Bão Dao, thay hình tia sét đang mượn (K-251231-848).
- Giọng đọc cho ba rương chọn thưởng đọc đúng chữ mới «6 trang sách kỹ năng».
- Balo → Sách: mô tả chiêu biến thể không còn vỡ mỗi dòng một chữ, nút «Đổi 6 trang» nằm trọn trong khung.
- Sách biến thể thành 6 trang sách kỹ năng cho mọi nghề: nhiệm vụ và rương trao trang, sách bé đã có tự đổi một lần khi mở nhân vật.
- Sửa (Sát Thủ): bé tung chiêu đã thấy hiệu ứng: Hóa Bóng, Nhát Sau Lưng, Bóng Đánh Theo hiện đúng hình; Phi Tiêu và Móng Vuốt dùng chung hình của chiêu; phi tiêu ném từ chiêu không còn vô hình (K-251231-847).
- Sửa: hình bạn pet lớn hiện trọn chân và cánh; nút Ghim không tràn chữ, dùng hình đinh ghim; trên điện thoại Balo nhóm Vật phẩm, Nguyên liệu, Đã bán khi trống cũng có hình (S98-23).
- Hình mới: icon đinh ghim cho kệ ghim trong cửa hàng (Dom, K-251231-849).
- Nội bộ: sửa bài kiểm màn thắng chạy được khi màn có hình nhân vật (S98-23).
- Đẹp hơn: màn thắng (chơi một mình) có nhân vật của bé và bạn pet đứng ăn mừng, đủ mọi nghề đang có (S98-23).
- Đẹp hơn: trên điện thoại, Balo trống và kệ ghim trống có hình lớn kèm chữ ngắn (S98-23).
- Đẹp hơn: ở tab Đồng hành, bạn pet đang chọn hiện to hơn hẳn, xoay vòng như trước (S98-23).
- Đẹp hơn: Xưởng Rèn chưa mở giờ chỉ đường bằng hình (bản đồ → Gấu Rêu → xưởng khoá) kèm vài món sắp chế được, thay cho biểu tượng lửa trơ (S98-23).
- Sửa: một nhân vật bị hỏng dữ liệu không còn làm nhân vật khác mất phần vừa chơi, và không còn đè mất bản sao lưu tốt (K-251231-857).
- Sửa: khôi phục sau khi hỏng dữ liệu giữ được phần vừa chơi mới hơn máy chủ, nhập đúng ID lấy lại được nhân vật bị mất trên máy, bản hỏng không còn đè lên máy chủ (K-251231-854).
- Sửa: sau khi máy tự lấy lại bản cũ, đồng bộ nhiều nhân vật hoặc rớt mạng giữa chừng không còn làm mất đồ vừa chơi; hai tab không gửi bản cũ lên máy chủ (K-251231-852).
- Sửa: máy bị hỏng dữ liệu rồi tự lấy lại bản cũ không còn đè bản tốt hơn trên máy chủ; có mạng thì tiến độ tự về (K-251231-846).
- Nội bộ (chơi chung): thêm danh sách cờ thứ hai để bản sau bật nghề mới mà máy 0.9.6 vẫn thấy bạn trong phòng; bé chơi y như cũ (K-251231-843).
- Sửa: Sát Thủ và Dược Sĩ có chiêu nhập môn ở phím K từ cấp 3 (nhân vật đã có nhận ngay), nên không còn kẹt nhiệm vụ "thử chiêu" (K-251231-821).
- Cân bằng: đòn đánh thường của Dược Sĩ mạnh hơn (Bình Ném, Ống Phun, Vạc Thuốc); Vạc Thuốc đánh nhanh hơn và đỡ chậm chân (K-251231-821).
- Sửa (chơi chung qua mạng): mạng khựng một chút không còn làm vòng đỡ bạn dậy tính lại từ đầu (K-251231-839).
- Sửa: máy chủ dữ liệu từ chối lệnh ghi an toàn thì bé vẫn lưu được và bản cũ vẫn không đè bản mới (K-251231-844).
- Mới: khi đang chơi mà không lưu được (dữ liệu của bản game mới hơn) có nút 🔄 viền vàng đứng suốt để cập nhật (K-251231-838).
- Sửa: máy đang không lưu được (dữ liệu của bản game mới hơn) thì không đổi đồ, tránh món bị nhân đôi hoặc mất (K-251231-838).
- Sửa: mở game ở hai tab, tab cũ không còn ghi đè dữ liệu sau khi tab kia đã lên bản mới (K-251231-838).
- Sửa: hai máy lưu lên máy chủ cùng lúc thì bản cũ không còn lọt vào đè bản mới (K-251231-838).
- Sửa: máy còn bản cũ nhập lại ID không còn đẩy máy đang chơi ra, và sau khi cập nhật thì nhận bản lưu mới thay vì đè lên nó (K-251231-838).
- Nội bộ: thêm kiểm tự động máy có dữ liệu bản mới hơn không gửi, không nhận bản lưu qua máy chủ (K-251231-825).
- Sửa: máy gặp dữ liệu do bản game mới hơn ghi thì vẫn chơi được nhưng không lưu đè gì lên dữ liệu đó, hiện 🔄 và hỏi bản mới (K-251231-825).
- Sửa: khi tài khoản đã có bản lưu của bản game mới hơn, máy vẫn mở được nhân vật, bàn phím ID không bị đơ, hiện 🔄 thay cho báo sai ID và không đẩy máy đang chơi ra (K-251231-817).
- Sửa: máy còn bản game cũ dùng chung ID không còn ghi đè bản lưu mới hơn trên máy chủ; máy gặp dữ liệu của bản mới hơn thì giữ nguyên, không quay về bản sao cũ (K-251231-805).
- Màn bản đồ to: 21 hình mới cho mục "Chú ý", hình Tí Tách, và tia sét tầng đầu của cỗ máy Sét vẽ lại cho dễ thấy (K-251231-783, K-251231-772).

## [0.9.7] · 2027-01-01
- Nội bộ: sửa cách dựng một ca kiểm tự động đổi Kiếm ↔ Búa (tắt Tự mặc đồ trong ca); game không đổi (K-251231-837).
- Nội bộ: sửa 3 ca kiểm tự động về đổi vũ khí đổi bộ chiêu (dựng sai, game không lỗi: cả Búa, Gậy 2 tay, Súng, Nỏ, Pháo, Phi Tiêu, Móng Vuốt, Vạc Thuốc, Ống Phun đều đổi đúng bộ chiêu) (K-251231-810).
- Sửa: trên điện thoại màn thấp, Kho chiêu của Pháp Sư khi có chiêu phụ Trấn Phái không còn bị cắt mất hàng cuối; bé thấy đủ 4 hàng chiêu mà không phải cuộn (K-251231-778).
- Nội bộ: vũ khí Dẫn Lối (quà mốc) của Sát Thủ và Dược Sĩ được gắn khoá nghề như các món cùng nghề; bé chơi không thấy gì đổi (K-251231-828).
- Nội bộ: sửa một bài kiểm tự động cũ theo luật mở tầng 4; tầng 4 vẫn khoá, bé chơi y như cũ (K-251231-818).
- Sửa: bấm "Dùng" hai lần thật nhanh (đèn lồng, Giày Gió, Khiên bong bóng, bình máu ở bản 3D) chỉ mất 1 món (K-251231-796).
- Sửa (chơi chung qua mạng): một bé rời hẳn, bé khác vào trùng chỗ rồi đổi chủ phòng thì Thẻ Đội vẫn hiện đúng bé đã chơi (K-251231-796).
- Sửa (chơi chung qua mạng): đang chờ chủ phòng cho món (Giày Gió / Khiên bong bóng) mà bé bấm thêm hoặc rời màn thì không còn hiện câu "Chưa cần" sai (K-251231-796).
- Nội bộ: gộp bản Dược Sĩ 0.9.7 với nhánh Giáp Cỗ Máy trên nhánh tích hợp riêng, tầng 4 vẫn khoá nên bé chơi y như cũ (K-251231-775).
- Nội bộ: thêm kiểm tự động cho chỉ số giữa ván chơi chung và món Giày Gió / Khiên bong bóng (K-251231-774).
- Sửa (chơi chung qua mạng): đổi đồ giữa màn, khiên bộ đồ vẫn giữ mức trần như lúc vào phòng (K-251231-774).
- Sửa (chơi chung qua mạng): bé mới vào phòng trùng số ghế của bé đã rời không còn làm Thẻ Đội hiện sai bé (K-251231-774).
- Sửa (chơi chung qua mạng): bé không phải chủ phòng dùng Giày Gió / Khiên bong bóng thì món chỉ bị trừ khi chủ phòng đã cho tác dụng; phòng đổi sang chủ phòng bản cũ không còn mất món (K-251231-774).
- Sửa lỗi nhẹ máy: vật bổ trợ đã nhặt không còn chuyển động ngầm sau khi biến mất, chơi lâu trong một màn không bị dồn (K-251231-766).
- Sửa lỗi: hiệu ứng của cỗ máy và của vài chiêu (quầng sáng, vòng phép) giờ tự tắt khi hết đòn hoặc hết vùng, không còn chồng đống trên màn suốt ván (nhẹ máy, đỡ che hình) (K-251231-751).
- Đổi câu mô tả chiêu ném bình sức mạnh của Dược Sĩ: «một mình thì dùng cho mình» thay cho «tự uống» (PD-705, K-251231-753).
- Sửa: Khiên bong bóng nay dùng được trong mê cung (Balo → Vật phẩm dùng → Dùng): đỡ đòn bằng 30 % máu tối đa trong 15 giây; đang có khiên lớn hơn thì không mất món. Số khiên hết hạn không còn đứng lại trên thanh máu (K-251231-753).
- Sửa (chơi chung qua mạng): đổi chủ phòng giữa màn, các bạn giữ nguyên sức mạnh vừa lên cấp / vừa đổi đồ (sát thương, giáp, tốc chạy, máu tối đa), không bị hồi đầy máu nhầm (K-251231-756).
- Nội bộ: kiểm tự động dấu 💤 trên quái bằng vùng ngủ gật thật của Vạc Thuốc (K-251231-744).
- Sửa (chơi chung qua mạng): bạn (không phải chủ phòng) lên cấp hay đổi đồ, đổi vũ khí giữa màn nay có tác dụng ngay: đầy máu khi lên cấp, sát thương, giáp, chiêu mới, tốc chạy và hình vũ khí đúng, hết trượt người (K-251231-745).
- Sửa: bảng giải thích chiêu phụ Vạc Độc, Vùng Hồi, Màn Đêm không còn khuyên "đặt vùng chậm" (K-251231-744).
- Sửa: Giày gió nay dùng được trong mê cung (Balo → Vật phẩm dùng → Dùng): chạy nhanh hơn 15 % trong 20 giây; đang không nhanh thêm được thì không mất giày (K-251231-746).
- Bản 3D thử nghiệm: Dược Sĩ mặc giáp than chì viền hồng neon như bản 2D, không còn trắng xám (K-251231-732).
- Kho chiêu: hàng Độc, Y dược và Trấn Phái có huy hiệu riêng; 11 chiêu phụ Trấn Phái của Hộ Vệ, Pháp Sư, Xạ Thủ mỗi chiêu một hình riêng, bé nhìn là phân biệt được (K-251231-732).
- Sửa: ô chiêu phụ không còn trống hình sau khi xoay máy lúc đang nạp; bật giảm chuyển động thì bong bóng nổ đứng yên; quái đã hạ không còn gửi dấu 💤 qua mạng (K-251231-744).
- Dược Sĩ (thử nghiệm): Vạc Độc luôn đủ 12 nhịp độc dù tung lúc nào, không còn lúc thiếu một nhịp (K-251231-744).
- Sửa (chơi chung qua mạng): máy khách nhặt 👟 tăng tốc không còn bị trượt người khi thả cần (K-251231-727).
- Dược Sĩ chưa mở: quái chậm vì đứng trong Bong Bóng Ngủ Gật (Vạc Thuốc) hay Vạc Bong Bóng Lớn nay cũng hiện 💤, ra khỏi vùng thì tắt (S97-16).
- Dược Sĩ, Sát Thủ: tới mốc cốt truyện nay được tặng vũ khí Dẫn Lối như các nghề khác.
- Dược Sĩ chưa mở: 4 món đổi tên cho khớp hình: «Mũ Bác Sĩ Robot», «Dây Chuyền Cánh Hồng», «Ống Phun Thuốc Hồng», «Áo Giáp Bác Sĩ Robot».
- Dược Sĩ chưa mở: bộ Pháp Chế Bong Bóng có hình riêng cho cả 13 món (giáp than chì tròn, bình chứa và ống dẫn neon xanh chanh).
- Dược Sĩ chưa mở: bộ Thầy Thuốc Đom Đóm có hình riêng cho cả 13 món (giáp trắng cánh nhọn, dấu cộng neon hồng).
- Dược Sĩ, Sát Thủ: Bình Ném, Vạc Thuốc, Ống Phun và dao găm nhặt ở các vùng nay có hình riêng trong Balo, không còn ô trống.
- Sửa: pop-up chiêu vùng độc / hồi máu không còn ghi "Làm chậm 0%".
- Sửa: chiêu phụ của cây Trấn Phái không còn ô trống ở nút bấm, bảng chiêu và pop-up (Hộ Vệ, Pháp Sư, Cung Thủ dùng hình Lối đang chọn).
- Dược Sĩ (thử nghiệm): chiêu Độc không còn thỉnh thoảng hụt nhịp trừ máu cuối cùng.
- Dược Sĩ chưa mở: chơi chung, máy của bạn cũng thấy 💤 trên quái đang bị chiêu Độc làm chậm (S97-16).
- Dược Sĩ (thử nghiệm): quái đã đủ lớp độc đứng trong Vạc Bong Bóng Lớn không còn bị kéo dài độc mãi (cả 3 dạng vạc).
- Nội bộ: nút cây Trấn Phái Dược Sĩ cũng được kiểm tự động qua đúng đường vào trận như 4 nghề kia.
- Sửa: dấu ✔ trên cây Trấn Phái gọn lại đúng cỡ, không còn đè sang nút bên cạnh.
- Dược Sĩ chưa mở: vùng Vạc Độc (lime) và Phước Hồng (hồng) của cây Trấn Phái nay khác màu, bé phân biệt được (S97-16).
- Dược Sĩ chưa mở: máy tự chơi (bot đo cân bằng) biết ném bình buff cho bạn gần nhất và dùng chiêu Độc; nghề cũ không đổi (S97-16).
- Dược Sĩ chưa mở: bật ?cls3 thấy hình thật ở thẻ nghề, chân dung, nút đánh / chiêu, đạn bình và bong bóng, vùng Vạc đi theo bé, icon buff trên đầu bạn, dấu độc và 💤 trên quái; màu nghề hồng #FF4F9A (S97-16).
- Dược Sĩ (thử nghiệm): tab Trấn Phái dùng icon bình thuốc riêng.
- Sửa: cây Trấn Phái Sát Thủ và Dược Sĩ đã hiện kim cương điểm và màu nghề (trước bị trong suốt).
- Cây Trấn Phái Dược Sĩ (thử nghiệm): xếp lại 13 nút cho cân hai bên, không dính nhau.
- Sửa chữ (Dược Sĩ thử nghiệm): mô tả Độc Tích Lớp và Dịch Bùng Phát không ghi số lớp nữa, vì có nút Độc Chồng thì số đổi.
- Sửa (Dược Sĩ thử nghiệm): mua nút Độc Chồng không còn làm chiêu Độc nổ yếu đi hay Vạc Bong Bóng Lớn mạnh quá mức.
- Nội bộ: thêm kiểm tự động để nút Ống Dài của Dược Sĩ luôn tới được máy chủ phòng khi chơi chung.
- Chơi chung: "Đi tiếp" / "Chơi lại" bị chặn vì có máy bản cũ thì hiện 🔒🔄 (nhắc cập nhật) thay vì báo lỗi chung.
- Dược Sĩ (thử nghiệm): đổi tên 2 nút trong cây Trấn Phái, «Độc Xa» và «Vùng Hồi».
- Dược Sĩ (chưa mở): icon và hiệu ứng Y dược đổi từ xanh bạc hà sang hồng neon #FF4F9A cho khớp hình nhân vật; hiệu ứng Độc dược dùng đúng lime #B6F03C; hình không đổi, không có tim (K-251231-679).
- Trấn Phái (chuẩn bị, đang khoá): 6 chiêu lớn tầng 4 có hình riêng trong Kho chiêu và trên nút bấm (khiên ba cánh, sét xoè nanh, mũi tên phá giáp, giáo cắm đất, vòng cầu lửa, tên nối ba quái) thay cho hình tạm của Lối (K-251231-747).
- Trấn Phái (chuẩn bị, đang khoá tới khi cân bằng xong): hiệu ứng cỗ máy tầng 4 của 6 Lối to hơn hẳn tầng 3 và nằm dưới chân quái nên không che quái hay vùng báo đòn; Lối của Hộ vệ có vòng giáp thép và mũi giáo màu xanh cyan mới thay khiên vàng; giảm chuyển động thì hình đứng yên rồi mờ; bản 3D cũng có vòng nổ tầng 4 (Heather, K-251231-725 C9).
- Trấn Phái (chuẩn bị, đang khoá): cây có thêm ô tầng 4 cho bé thấy đã mở hay chưa (ổ khoá cấp 40, cuộn Thử Lòng, cần 2 nút Lối), chiêu lớn tầng 4 có hình riêng trong Kho chiêu; bỏ dòng chữ "mở sớm ở cấp 35" (K-251231-725 C8).
- Nội bộ: nhật ký ván ghi riêng đòn của cỗ máy lên quái và boss để đo cân bằng; bé chơi y như cũ (K-251231-741).
- Nội bộ: thêm bài kiểm Giáp Cỗ Máy lên boss (thử thách, boss bất tử, giữ thanh Giáp, sai cấu hình); bé chơi y như cũ (K-251231-741).
- Nội bộ: thêm bài kiểm "giống 0.9.6" khi pháp sư, xạ thủ cầm đúng gậy và cung, và mọi đòn / chiêu đánh boss không kích cỗ máy khi Giáp chưa mở; bé chơi y như cũ (K-251231-741).
- Nội bộ (Giáp Cỗ Máy, chưa mở): đòn cỗ máy đánh boss được đánh dấu riêng để đo cân bằng tách được khỏi đòn của bé; bé chơi y như cũ (K-251231-741).
- Nội bộ: thêm bài kiểm chiêu do Lối CHUỖI tự thả lên boss (tính như chiêu bé bấm: đúng mana, hồi chiêu, không chịu trần cỗ máy), bé chơi y như cũ (K-251231-729).
- Trấn Phái (chuẩn bị, đang khoá tới khi cân bằng xong): tầng 4 sẽ tự mở khi Lối đã lên tầng 3 và bé qua Thử Lòng cấp 40, không tốn điểm, kèm chiêu lớn trong Kho chiêu (K-251231-725 C7).
- Sửa (chơi chung): khi đổi chủ phòng giữa ván, cỗ máy của các bé (và Giáp khi mở) vẫn chạy tiếp thay vì mất hẳn; thanh Giáp dồn lại từ đầu, công đánh boss của từng bé được giữ, khiên đồ không còn dày hơn mức cho phép (K-251231-733).
- Giáp Cỗ Máy khi chơi chung (chưa mở): trước đây chơi chung không hề có Giáp, giờ máy chủ phòng gắn Giáp cho cả đội với một trần chung; đổi chủ phòng không làm boss vỡ giáp dồn; khi hạ boss có thêm số phần trăm công của từng bé (S97-19, bước C6).
- Sửa (chơi chung): chiêu không còn bị mất hệ (Độc dược, Y dược, Ám, Gió) khi gửi cho máy chủ phòng; bản chơi hiện chưa bật khắc hệ nên bé chơi y như cũ (K-251231-719).
- Nội bộ: bài kiểm "giống từng bit" của cỗ máy không còn báo đỏ giả khi máy đang tải nặng (K-251231-719).
- Nội bộ: gộp bản 0.9.7 (đủ Dược Sĩ) vào nhánh Giáp Cỗ Máy (K-251231-719).
- Giáp Cỗ Máy (chưa mở): phần sát thương vượt trần lên boss dồn thành thanh, thanh đầy thì boss vỡ giáp với vòng sóng nổ (chỉ là hình, boss không bị choáng); lúc boss bất tử hoặc giơ khiên thì không dồn (S97-19, bước C5).
- Giáp Cỗ Máy (chưa mở), sửa theo soát lại: quái tinh anh máu rất ít vẫn bị trừ ít nhất 1 máu mỗi giây, khiên pha lê vẫn vỡ như cũ khi đã chạm trần, quái biến mất khỏi màn thì xoá thanh giáp, bảng số gõ sai khoá thì báo lỗi ngay; thêm bài kiểm để chắc khi chưa bật Giáp thì y như bản 0.9.6 (S97-19).
- Giáp Cỗ Máy lên boss (chưa mở, chỉ khi bật T4): cỗ máy giờ đánh được boss và được đòn của bé lên boss kích hoạt, mỗi giây chỉ trừ tối đa 4 % máu boss (mức khó thì ít hơn), lúc boss bất tử hoặc giơ khiên thì không tính; khi chưa bật thì y như cũ (S97-19, bước C4).
- Chuẩn bị Giáp Cỗ Máy lên boss (chưa mở): tách phần trừ máu của boss thành một hàm chung, không đổi cách boss nhận đòn nên bé chơi y như cũ (S97-19, bước C3).
- Giáp Cỗ Máy lên quái tinh anh (chưa mở, chỉ khi bật T4): cỗ máy chỉ trừ tối đa 10 % máu tinh anh mỗi giây, phần thừa dồn thành thanh, thanh đầy thì tinh anh vỡ giáp và choáng 1 giây; quái thường và khi chưa bật thì y như cũ (S97-19, bước C2).
- Giáp Cỗ Máy (chưa mở): thêm bảng số trần sát thương và vỡ giáp cho cỗ máy lên boss / quái tinh anh (số tạm), chưa bật nên bé chơi y như cũ (S97-19, bước C1).
- Chuẩn bị Giáp Cỗ Máy (chưa mở): chụp sẵn "dấu vân tay" các trận có cỗ máy, boss và quái tinh anh của bản 0.9.6 để chắc chắn khi chưa bật Giáp thì bé chơi y như cũ (S97-19, bước C0).
- Icon tab Trấn Phái riêng cho Dược Sĩ (chưa mở): bình thuốc độc lime ánh mắt dữ, huy hiệu dấu cộng hồng; kèm bản soát cây Trấn Phái Dược Sĩ và vị trí nút mới cân hai bên để Dev chép (Dom, K-251231-714).
- Nội bộ: chuyển kiểm tự động của lời mời / ván kế về đúng lớp mã.
- Sửa (Dược Sĩ thử nghiệm): 5 bong bóng của Ống Phun bay chụm lại (rộng 3° thay vì 12°), đứng trước quái là trúng đủ 5.
- Nội bộ: thêm kiểm tự động để sảnh luôn chặn bắt đầu khi đội có máy bản cũ không hiểu nghề mới.
- Sửa (Dược Sĩ thử nghiệm): sát thương nổ và nổ lan của độc nay cũng được tính là hệ Độc dược (nhận thưởng bộ).
- Sửa (Dược Sĩ thử nghiệm): 4 chiêu Độc dạng Vạc nay nhận thưởng +% của bộ Pháp Chế Bong Bóng khi đánh boss.
- Sửa (chơi chung, Dược Sĩ thử nghiệm): đổi chủ phòng khi quái đang dính độc không còn làm quái mất máu dồn cả đống.
- Sửa (chơi chung, Dược Sĩ thử nghiệm): bé ở máy khách được uống Chạy Nhanh không còn bị giật / trượt khi thả cần.
- Sửa (Sát Thủ): "Chơi tiếp", "Về làng" và mời bạn giữa ván cũng chặn khi trong đội có máy bản cũ không hiểu nghề Sát Thủ.
- Sửa (Dược Sĩ, thử nghiệm): "Chơi tiếp", "Về làng" và mời bạn giữa ván cũng chặn như ở sảnh khi trong đội có máy bản cũ (trước đây bạn máy cũ bị kẹt ngoài ván).
- Sửa (Dược Sĩ, thử nghiệm): Dịch Bùng Phát dạng Vạc nổ tối đa 3 lần cho cả lần dùng chiêu (trước đây đám đông có thể nổ hàng chục lần).
- Dược Sĩ (chưa mở): chiêu Độc dược / Y dược có vòng sáng mạnh dần theo mốc như các nghề khác (lime và hồng neon), quái bị Dược Sĩ hạ tan thành đom đóm lime; trước đây thiếu bảng nên có thể lỗi (K-251231-679).
- Dược Sĩ (chưa mở): chùm bình buff dạng Ống Phun rộng góc toàn phần 60° (nửa góc 30°), số tạm (S97-15).
- Vạc Bong Bóng Lớn dạng Vạc của Dược Sĩ (chưa mở) giờ đi theo bạn Dược Sĩ trong 6 giây thay vì đứng yên; các dạng khác và 4 nghề cũ không đổi (S97-15).
- Chơi nhóm có Dược Sĩ (chưa mở): máy thấy vòng buff trên bạn và quái dính độc; phòng có Dược Sĩ mà có máy bản cũ thì không bắt đầu được, ghế hiện khoá 🔒 (S97-18, bước C11).
- Dược Sĩ có cây Trấn Phái 13 nút "Bình thuốc" (bật bằng ?cls3): chiêu Độc bay xa hơn, nảy thêm, chồng thêm độc; nút theo 3 loại vũ khí và hỗ trợ; chọn 1 trong 2 chiêu phụ Vạc Độc (vùng độc nhẹ) hoặc Phước Hồng (vùng hồi nhẹ cho bạn).
- Dược Sĩ chưa mở: vùng Vạc Bong Bóng Lớn không còn kéo dài độc khi quái đã đủ lớp của vùng (nhịp thêm lớp 950 / 1150 ms để vẫn đủ 6 / 5 lớp); đủ 6 lớp chung thì vẫn làm mới độc (K-251231-674).
- Dược Sĩ chưa mở: 2 bộ đồ Thầy Thuốc Đom Đóm (hồng đào) và Pháp Chế Bong Bóng (xanh lime), mỗi bộ 10 đồ + 3 vũ khí; chỉ rơi cho Dược Sĩ, bộ lime +8% sát thương hệ Độc dược khi mặc đủ 6 món; hình và số là tạm (S97-15).
- Chiêu của nghề Dược Sĩ (chưa mở) đã có thể ném bình buff cho bạn gần nhất (một mình thì rơi lên mình) và gây độc: độc nhảy sang quái kề, chồng lớp rồi nổ, vùng độc thêm lớp theo chu kỳ; chiêu của 4 nghề cũ không đổi (S97-13, bước C5).
- Buff cho bạn của nghề Dược Sĩ (chưa mở): tăng sát thương / chạy nhanh / giáp, cộng dồn nhiều nguồn tới tối đa +30 % mỗi loại, cùng nguồn không chồng; gặp vật bổ trợ cùng loại thì lấy cái lớn hơn; thú cưng không nhận; Hộ vệ cầm khiên vẫn đỡ đòn như cũ (S97-13, bước C4).
- Độc bám quái cho nghề Dược Sĩ (chưa mở): quái dính độc mất máu mỗi nửa giây, tối đa 6 lớp, độc không làm boss chậm hay ngủ gật; nghề cũ không đổi (S97-13, bước C3).
- Dược Sĩ chưa mở: đủ 10 chiêu Độc / Y dược × 3 vũ khí (30 ô) theo bảng số, mỗi chiêu có hệ Độc dược hoặc Y dược; số là số tạm, độc / buff chạy khi cơ chế mới nối xong (S97-14, S97-15).
- Dược Sĩ chưa mở: chơi thử bằng ?cls3 ở chế độ 3D không còn sập, nhân vật có áo màu xanh bạc hà riêng (review Ben R1, K-251231-674).
- Dược Sĩ chưa mở: đòn thường 3 vũ khí đúng bảng số (Bình Ném nổ 1 ô, Vạc Thuốc quét quanh mình 2 ô, Ống Phun 5 bong bóng tầm 4 ô); đạn tầm xa có thêm khoá nổ vùng tuỳ chọn, vũ khí cũ y nguyên (S97-15).
- Dược Sĩ chưa mở: thưởng bộ "sát thương hệ" nay tính cho chiêu hệ Độc dược (cùng đường với hệ Ám), có test lên quái và boss; Y dược không ăn thưởng (S97-14).
- Dược Sĩ vẫn ẩn: thẻ chọn nghề chỉ hiện khi bật ?cls3; rà các chỗ ghi cứng nghề / vũ khí (biểu tượng 🧪, màu, đồ khởi đầu Bình Rêu, hình đầu tạm dùng hình Pháp sư) để chọn Dược Sĩ không lỗi (S97-12).
- Nền nghề Dược Sĩ (chưa mở, chỉ chơi thử bằng ?cls3): thêm nghề, 3 vũ khí Bình Ném / Vạc Thuốc / Ống Phun, bản lưu lên bản 5; chỉ số và đồ là số tạm chờ cân bằng, bé chơi thường chưa thấy gì (S97-12).
- Icon nghề Dược Sĩ (chưa mở): màu lime độc dược đổi sang đúng màu nghề đã chốt #B6F03C, xanh bạc hà Y dược giữ nguyên, hình không đổi (K-251231-679).
- Bộ 28 icon cho nghề Dược Sĩ (chưa mở): 3 vũ khí, 10 chiêu Độc / Y dược, 13 nút cây Trấn Phái, dấu độc và dấu ngủ gật 💤 trên quái; bong bóng lime vui, bình thuốc hồng, không đáng sợ (Heather, K-251231-652).
- Hình nghề Dược Sĩ (chưa bật trong game): anh hùng giáp trắng kiểu bác sĩ robot, kính hồng, ném bình thuốc lime, khuấy vạc, phun bong bóng, khiên hồng khi buff, ngã ra bong bóng không máu; kèm chân dung, đạn bình / bong bóng, ảnh mẫu 2 bộ đồ và bảng 10 chỗ gắn hình (Dom, K-251231-651).
- Icon Dược Sĩ vẽ lại kiểu anh hùng ngầu (ống thuốc giáp thép, quả cầu năng lượng, chữ thập năng lượng xanh bạc hà thay tim hồng); thêm hình hiệu ứng Dược Sĩ (nổ "bụp", vòng buff, vệt chạy nhanh, khiên năng lượng); phi tiêu Sát Thủ có hiệu ứng trúng riêng; sao choáng trên quái là hình thật thay ký tự ★ ở cả bản 2D và 3D (Heather, K-251231-665).
- Hình nghề Dược Sĩ vẽ lại kiểu anh hùng ngầu: giáp than chì, hồng chỉ còn đèn neon, tấm che mặt chữ V và mặt nạ thở, dấu cộng y tế thay tim; chân dung nền tối (Dom, K-251231-686).

## [0.9.6] · 2026-12-31
- Sao vàng đòn hiểm của Sát Thủ giờ là hình vẽ riêng (sao vàng viền mực, vệt chém tím Ám) thay cho ký tự chữ, vẫn nảy lên rồi mờ; bật giảm chuyển động thì đứng yên rồi mờ (Heather, K-251231-640).
- Sửa 3 ca kiểm chỉ số nghề cũ kỹ (Pháp sư máu 95→80, công 13→14; Xạ thủ tốc 220→228; sức mạnh Pháp sư 469) theo bản sắc 3 nghề đã duyệt K-587; chỉ đổi bài kiểm, game và golden không đổi (Justin, K-251231-641).
- Thêm bài kiểm đường chạy thật cho Lướt Liên Hoàn dạng Gió b: ném đúng 3 phi tiêu, tổng 3 × 1,2 (K-633, không đổi luật chơi).
- Cân bằng Sát Thủ theo đo K-610 (K-633): đòn thường Song Đoản Đao 1,0 → 0,7 sát thương, Phi Tiêu 0,9 → 0,7, Móng Vuốt 1,2 → 1,5; chiêu Liên Hoàn dạng Gió ném 3 phi tiêu thay vì 1 (nghề cũ giữ nguyên).
- Sửa bài kiểm sát thương tối thiểu của boss (K-631): Hộ vệ nhận một nửa nên số mong đợi cấp 10 từ 37/50/62 xuống 19/25/31 (Vừa/Khó/Rất khó, đòn nặng); chỉ đổi bài kiểm, game không đổi.
- Thưởng +8 % sát thương hệ Ám của bộ Bóng Đêm Sao giờ cũng tính khi đánh boss (trước chỉ quái thường); sửa bài kiểm tiếng cho đủ 4 nghề (K-627).
- Phi Tiêu của Sát Thủ giờ bay bằng hình sao 4 cánh thép viền tím, xoay khi bay (trước mượn mũi tên Xạ thủ); bật giảm chuyển động thì sao đứng yên (K-632).

- Sát Thủ hạ quái tan thành đom đóm tím (hệ Ám) thay vì hạt xanh lá; chân dung Sát Thủ hiện trên khung nhân vật / đội, nút Đánh đúng icon vũ khí Sát Thủ, Phi Tiêu có hoạt ảnh ném (K-251231-628).
- Sửa soát vòng 3 (K-624): Hộ vệ bị đánh không khiên lại bị đẩy lùi như thường (không còn tính là đỡ đòn), chiêu đập đất/lao/vùng chậm trúng boss nhận đủ sức mạnh nghề, thú cưng không nhân sức mạnh nghề của chủ.
- Gộp Sát Thủ và bản sắc 3 nghề vào bản 0.9.6: khoá tốc đạn nhân của bản sắc đổi tên `projSpeedMul` để không trùng tốc đạn cộng của Sát Thủ; Sát Thủ không chịu bản sắc nghề (có test) (Justin, K-251231-622).
- Bộ Bóng Đêm Sao đủ 6 món: chiêu hệ Ám mạnh thêm 8 % khi bật hệ (không đổi theo màu đồ; chiến lực và 3 nghề cũ giữ nguyên) (Justin, K-251231-619, AC-096-9-6).
- Sửa lỗi phát hành BUG-K607-01: test màu nấc bộ đồ chuyển sang lớp giao diện, lớp dữ liệu không còn import giao diện (K-251231-615).
- Sát Thủ: sao vàng ★ khi đánh hiểm giờ hiện cả với boss, đạn bắn lúc ẩn và máy khách chơi nhóm (sim chỉ thêm cờ đọc, không đổi số) (Charlie, K-251231-612).
- Bộ Bóng Đêm Sao (Sát Thủ) đổi màu theo hệ Ám qua 4 bậc: dấu bậc, chấm mốc và nhãn bậc hiện tím Ám sáng dần (#8676EA → #A399FF → #C6BFFF → #EEEBFF), hình bậc ◆ ⬢ ★ 👑 giữ nguyên; bộ của 3 nghề cũ giữ màu cũ (Heather, K-251231-611)
- Sát Thủ: đòn hiểm hiện sao vàng ★ trên quái lúc trúng; ô chiêu hiện ▲ (khắc) / ▽ (bị khắc) theo hệ chiêu với quái đang nhắm, khi bật hệ Ám (Charlie, K-251231-603)
- Chữ tên Hộ vệ / Xạ thủ / Pháp sư ở màn đăng ký sáng hơn cùng tông, đọc rõ (tương phản 3,0–4,4 → 5,4–5,5 trên nền sảnh/thẻ); màu nhận diện nghề (viền, quầng, chấm bản đồ, HUD) giữ nguyên (Heather, K-251231-600)
- Sát Thủ sửa 4 lỗi QC: Nhát Sau Lưng luôn tính đánh sau lưng (×2,5) cả khi quái đang nhìn về bé, Song Đoản Đao là vũ khí 1 tay, Phi Tiêu trúng quái đứng thẳng ở 4–5 ô (góc mở 12° → 8°), Bóng Đánh Theo có hạn bóng gửi qua mạng (Justin, K-251231-602)
- Chữ tên "Sát Thủ" ở màn đăng ký sáng hơn, đọc rõ như 3 nghề kia: màu nghề đổi sang tím Ám #8676EA (tương phản 2,0 → 5,1 trên nền thẻ); chấm bản đồ, viền thẻ, thẻ đội, 3D HUD đổi theo (Heather, K-251231-599)
- Thẻ Sát Thủ ở màn đăng ký có phụ đề "Ninja Bóng Đêm", icon 🌙🗡 trước tên và hình Sát Thủ thật (không còn dùng hình Xạ thủ); chân dung Sát Thủ ở sảnh, thẻ đội, danh sách nhân vật cũng hiện hình thật thay vì ô trống (K-251231-596)
- Sát Thủ sửa theo Ben vòng 2: nút Nhát Sâu làm Nhát Sau Lưng mạnh hơn (không còn tăng Phân Thân Bóng), Bóng Nổ làm vùng nổ Phân Thân Bóng rộng hơn, chữ nút Nhát Nhanh đúng là giảm hồi chiêu 3 %, Phi Tiêu lúc ẩn chỉ viên đầu nhân ×2,5; thêm test nút Trấn Phái đi đúng một lần vào chỉ số (Justin, K-251231-595)
- Chơi nhóm: vào phòng có chủ phòng chưa cập nhật (thiếu cờ cls2) thì thẻ Sát Thủ khoá 🔒, đang cầm Sát Thủ sẽ tự đổi sang bé khác, không làm máy chủ cũ sập (Justin, K-251231-591)
- Hoàn tác K-592: nút giảm hồi chiêu / hồi mana của cây Trấn Phái đã được tính một lần qua đồ, cộng thêm ở bộ chiêu làm số gấp đôi (Justin, K-251231-595)
- Sảnh chơi nhóm: ghế Sát Thủ hiện 🔒🔄 khi trong tổ có máy chưa cập nhật (thiếu cờ cls2), kể cả host cũ; bot Sát Thủ có test dùng Hóa Bóng (Charlie, K-251231-589)
- Sát Thủ sửa nốt lỗi Ben soát: Song Đoản Đao chỉ nhát đầu là đòn hiểm, quái nhìn về mục tiêu khi tính đòn hiểm, Tiêu Nhanh tăng tốc phi tiêu, Tiêu Xa / Tiêu Nảy / Móng Xé có tác dụng thật, hệ Ám / Gió đồng nhất id, màu Sát Thủ cho chế độ 3D (Justin, K-251231-590)
- Sát Thủ gộp thành một bản chơi được: nút vũ khí trong cây Trấn Phái có tác dụng, chiêu gây sát thương làm lộ ngay lúc tung, Nhát Sau Lưng không tung khi không có quái, Lướt Liên Hoàn trúng tối đa 3 quái, các nút Dòng thêm bóng / kéo dài / tăng sức nổ, dấu trăng và dấu hỏi dùng hình của Dom (K-251231-585)
- Bộ Bóng Đêm Sao (13 món) có icon riêng trong túi đồ (Dom, K-251231-579)
- Sát Thủ chơi được: Hóa Bóng làm bé mờ đi, Nhát Sau Lưng ra đòn hiểm, Lốc Dao hút quái, lướt nhiều lần, Màn Đêm, bóng đánh không làm lộ; Song Đoản Đao 3 nhát, Phi Tiêu 2 viên nảy, Móng Vuốt xé vùng (Justin, K-251231-579)
- Cây Trấn Phái Sát Thủ hiện hình thật cho 16 nút: nút vũ khí là Song Đoản Đao / Phi Tiêu Bóng / Móng Vuốt Bóng, không còn kiếm, cung, búa hay biểu tượng chữ (Will, K-251231-584)
- Tab Trấn Phái của Sát Thủ có icon riêng (bóng mũ trùm trước trăng liềm, dao găm bạc), hết hình vỡ (Heather, K-251231-583)
- Nghề Sát Thủ có bộ hình riêng: 3 vũ khí, 10 chiêu, 16 nút cây Trấn Phái, dấu 🌙 tàng hình và dấu "?" trên quái (trăng liềm, bóng mũ trùm, khói chàm; chưa nối vào game) (Heather, S96-05)
- Sát Thủ có hiệu ứng chiêu hệ Ám mạnh dần từ cấp 10 tới 50 (vệt trăng, khói chàm, bóng mũ trùm không tai) và huy hiệu dòng Ám; chưa nối vào game (Heather, K-251231-558)
- Chơi nhóm với Sát Thủ (bản thử `?cls2`): bạn tàng hình và quái mất dấu hiện đúng trên máy các bạn; phòng có Sát Thủ chỉ bắt đầu khi mọi máy đã có bản mới, máy cũ không bị sập ván (K-251231-575).
- Sát Thủ ẩn thân: bé mờ một nửa kèm vòng đếm 3 giây và dấu 🌙 trên màn hình, quái mất dấu hiện dấu "?" trên đầu; tạo bé Sát Thủ không còn làm ván lỗi (K-251231-576).

- Hệ Ám cho Sát Thủ (cơ chế, chưa gán hệ cho quái nên chưa thấy trong ván): Ám mạnh hơn Sét, yếu trước Sinh Vật; bắn ra là hết tàng hình ngay kể cả bắn trượt; quái mất mục tiêu vì bé ẩn có cờ để hiện dấu "?" (K-251231-573).
- Nghề Sát Thủ (cơ chế, chưa có giao diện): tàng hình 3 giây khiến quái bỏ đuổi và đứng yên, lướt ra sau lưng quái, đòn hiểm gấp 2,5 lần khi đánh từ sau lưng hoặc lúc đang ẩn (K-251231-569).
- Nền cho nghề Sát Thủ (bản thử, bật bằng `?cls2`): thêm nghề vào dữ liệu, bản lưu lên bản 4, máy báo cờ `cls2` khi vào phòng; chưa có chiêu và tàng hình.
- Sát Thủ (bản thử `?cls2`) có 10 chiêu × 3 vũ khí (Song Đoản Đao, Phi Tiêu Bóng, Móng Vuốt Bóng) và bộ đồ Bóng Đêm Sao (10 đồ + 3 vũ khí); chiêu Hóa Bóng, tàng hình, kéo quái, lướt sau lưng chờ phần mô phỏng của Hank (K-251231-571).
- Hình nghề Sát Thủ (nam, nữ) với bộ Bóng Đêm Sao: mũ trùm tai nhọn, áo choàng khói điểm sao, Song Đoản Đao, Phi Tiêu Bóng, Móng Vuốt Bóng; đủ dáng đứng, chạy, đánh, trúng đòn (tan khói bóng), ngã, lên cấp; chưa bật trong game (Dom, K-251231-551)
- Icon riêng cho 12 món bộ Bóng Đêm Sao (mũ trùm không tai, áo, đai, quần, bao tay móng bạc, giày, dây chuyền, nhẫn, áo choàng, Song Đoản Đao, Phi Tiêu, Móng Vuốt) trong túi đồ; không giống icon món nào khác (Dom, K-251231-577)
- Cây Trấn Phái vòng tròn 16 nút cho Sát Thủ (bản thử, dữ liệu và vị trí nút; chưa hiện trong Sách vì Lối riêng của nghề chưa có).
- Sách của Sát Thủ nay hiện tab Trấn Phái với cây vòng tròn 16 nút (không có Lối), vũ khí mặc định Kiếm khi chưa cầm gì (Will, K-251231-582).

- Hộ vệ bớt "bất tử": nhận sát thương ×0,5 thay vì ×0,25 (đo thật thấy 0,25 quá trâu); vùng Thành Cổ Hộ vệ vẫn nhận nhiều, cần theo dõi (K-621).
- Hộ vệ bền và mạnh hơn khi chơi thật: nhận ít sát thương hơn nhiều, đánh mạnh hơn một chút nên ít ngã và qua màn nhanh ngang các nghề khác (K-608).

- Ba nghề khác nhau rõ hơn: Hộ vệ vẫn trâu nhất (giáp, thủ, hồi máu), Xạ thủ chạy nhanh, đánh nhanh, đạn bay nhanh nhất; Pháp sư máu và thủ yếu nhất nhưng phép mạnh nhất (K-251231-587).
- Sửa 3 bài kiểm tự động lỗi thời (không đổi game): chơi chung LAN theo hệ chiêu mới, chữ nổi hệ nhận đúng số mới, nút ▶ Chơi sáng khi tên điền sẵn (K-546).

## [0.9.5] · 2026-12-31
- Chơi nhóm: đang trong ván thì Balo, đổi chiêu, vũ khí và Trấn Phái bị khoá 🔒 (cả chủ phòng), đồ không còn tự mặc giữa ván; một mình vẫn đổi được (Charlie, K-251230-545)

## [0.9.4] · 2026-12-30

- Đầm Sương Mù nhẹ hơn cho chơi một mình: quái bớt đau và Nấm Lao Sương hết đòn nặng, nên bé ít bị hạ hơn (Rừng, Làng, Thành giữ nguyên) (Hank, K-251230-539, PD-635)
- Soát lại phần báo lỗi khi gõ sai tên vùng (trần quái một mình, mẫu nhiệm vụ): đạt, không còn lỗi (Ben, K-251230-532, không đổi game)
- Gõ sai tên vùng trong mẫu nhiệm vụ nay báo lỗi ngay khi tải dữ liệu thay vì lặng lẽ bỏ qua (Hank, K-251230-534, không đổi game)
- Gõ sai tên vùng trong bảng trần quái một mình nay báo lỗi ngay khi tải dữ liệu thay vì lặng lẽ mất trần (Hank, K-251230-532, sửa L1 Ben soát, không đổi game)
- Soát kỹ thuật trần quái một mình: số quái và bản ghi kiểm tự động đúng, còn 1 chỗ cần báo lỗi khi gõ sai tên vùng trong dữ liệu (Ben, K-251230-532, không đổi game)
- Chơi một mình ở Đầm Sương Mù và Thành Bánh Răng không còn gặp quá nhiều quái dồn một màn: tối đa 45 quái ở Đầm, 55 ở Thành (Rừng, Mỏ, Nhật Nguyệt và chơi nhóm giữ nguyên) (Hank, K-251230-532, PD-634)
- Màn Đăng ký mới có logo và anh hùng lớn, 3 đầu nghề, nút ▶ Chơi to; máy tính (có chuột, không cảm ứng) HUD gọn, nút nhỏ lại, thấy mê cung rộng hơn ~70–90 % (Sven, K-251230-525, DR-04/DR-05)
- Hai bài kiểm tự động hết chập chờn: ca tự bán đồ nhận thêm phần thưởng đến khi có món bị bán, ca độ hiếm quầy hàng có trần thời gian 180 giây khi máy bận (K-251230-529, không đổi game).
- Trấn Phái của Hộ vệ thành cây hình khiên: 8 nhánh (2 Lối, 2 hệ chiêu chọn 1, 2 vũ khí, 2 hỗ trợ), nút giá 1 / 2 / 3, điểm 2 / 3 / 3 / 4 tối đa 12; save cũ tự chuyển sang nút mới, không mất điểm, tẩy xoá cả nút cũ (Brian, K-251230-521 đợt 1 · H-49)
- Trấn Phái của Pháp sư (16 nút, hệ chiêu chọn 1 trong 3) và Xạ thủ (14 nút, 4 nhánh vũ khí) cũng thành cây vòng tròn riêng của từng nghề, tối đa 12 điểm; save cũ tự chuyển, không mất điểm; kiểm tự động chuyển hết sang cây mới (Brian, K-251230-521 đợt 2 · H-49)
- Nút Trấn Phái giờ có tác dụng thật: nút lớn của Lối (Kích Phép Pháp sư, Nổ Rộng Hộ vệ…), 23 nút Vũ khí / Hỗ trợ (cầm đúng vũ khí mới sáng); chiêu Trấn Phái đổi tên id theo nghề, save cũ giữ chiêu ở đúng ô, cờ cũ chỉ đếm tầng 1–3 (Brian, K-251230-535 · sửa lỗi Ben K-521)
- Chỉ số chí mạng hiện ở Balo và Sách kỹ năng giờ cộng cả nút Trấn Phái (Xạ thủ cầm Cung có nút Cung Căng thấy +4,5 %), khớp số trong trận (K-251230-541).
- Đổi vũ khí giữa màn giờ cập nhật ngay đòn thường / chí mạng của nút Trấn Phái Vũ khí (trước đó phải đợi lên cấp), và máy chủ chơi chung bỏ nút Lối nhảy cóc chuỗi (K-251230-542).
- Giáp Búa Kim (Hộ vệ cầm Búa) giờ hiện 6 tấm giáp lục giác thép viền năng lượng xanh và vòng nện dưới chân, khớp icon, thay cho vòng tấm đá xám trước đây (Heather, K-251230-522 · H-40 L05)
- 53 icon chiêu theo vũ khí còn lại (Búa, Gậy 2 tay, Súng, Nỏ, Pháo) vẽ lại cùng kiểu 24 icon trước: hình theo hệ, cách bay theo vũ khí, không còn icon nào trông na ná nhau (Dom, K-251230-519)
- Điểm Trấn Phái không bao giờ vượt 12 dù save cũ được hoàn thêm điểm: hoàn chỉ giúp có điểm sớm hơn (Charlie, K-251230-527)
- Hộp cảnh báo Thử Luyện ghi đúng điểm thưởng 2 / 3 / 3 / 4 theo mốc, tên chiêu cuối của Xạ thủ gọn hơn; save cũ có Lối mở đủ 3 tầng được hoàn 1 điểm Trấn Phái mỗi Lối, chỉ một lần (Charlie, K-251230-477)
- Sửa 8 bài kiểm tra tự động (chiêu theo vũ khí, hiệu ứng chiêu, ô chiêu, icon, vật nhặt, chìa khóa) hay treo vì gọi vào game trước khi game dựng xong màn hình chính, và bài chiêu theo vũ khí gán nhầm chiêu của vũ khí khác; game không đổi (Will, K-251230-526)
- Quái ở Lâu Đài Nhật Nguyệt bớt dồn máu bé, Pháp sư và Xạ thủ không còn bị đánh đau hơn Hộ vệ ở các vùng khác; bảng đo trước/sau trong Docs/balance/k505/after.md (Hank, K-251230-514)
- Sét Chuỗi bay bằng đạn tím hệ Sét thay vì quả cầu vàng, Lưới Dây Trói hiện lưới của Súng thay vì bẫy dây leo của Cung (Tommy, K-251230-518 · H-40 L02, L03; L01 Búa Lao Xa và L06 Balo đã sửa từ trước, thêm e2e giữ; L05 Giáp Búa Kim chờ Dom vẽ)
- Chiêu mạnh dần theo mốc 10–50: vòng sáng, mảnh vỡ, lớp sáng + chấm tâm, đuôi mờ dần; Lối T0–T4 rõ từng bậc, 2 Lối cùng hệ khác màu phụ và biểu tượng (Will, K-251230-513)

## [0.9.3] · 2026-12-30
- Thẻ Thử Luyện mở trong Nhật ký nhiệm vụ gọn hơn, danh sách vừa khung điện thoại nhỏ (667×375), không còn phải cuộn (Sven, K-251230-511)
- Bé đang ở tổ từ 2 bé: nút Thử Luyện bị khoá (mờ + 🔒), bấm không còn tách bé khỏi tổ; trạm vùng của NPC cũng không mở khi ở tổ (Charlie, K-251230-509)
- Quái từ Mỏ tới Thành bớt mạnh, bé mặc đồ đúng cấp không còn bị hạ liên tục (Hank, K-251230-504)
- Kiểm thử tự động ổn định hơn khi máy tải cao: 3 bài kiểm (dấu vai, Hai Đèn, thẻ Hai Đèn một mình) chờ đúng trạng thái thay vì đợi cố định (Mason, K-251230-497)
- Chữ mục tiêu trong khung HUD trên máy Android nhỏ 640×360 không còn bé hơn 10,9 px (đã to lên 14, giãn dòng gọn lại để khung vẫn gọn) (Sven, K-251230-498)
- Nhiệm vụ đội «Hai Đèn»: bé vào phòng (không phải chủ phòng) giờ cũng thấy dấu vai ✋/💡 trong ván, và thẻ «Hai Đèn» ở Nhật ký có ô thưởng 🎁 (Charlie, K-251230-499)
- Bé mới không còn bị quái Rừng hạ liên tục: quái chỉ mạnh thêm từ màn cấp 3 trở đi, màn đầu Rừng đánh nhẹ nhàng như trước (Hank, K-251230-490)
- Nhiệm vụ đội «Hai Đèn»: thưởng EXP/vàng theo cấp của bé (bé cao hơn Rừng nhận EXP +1), chỉ lần đầu; chơi một mình thấy thẻ «Hai Đèn» ở bảng nhiệm vụ phụ và làm lại được (Justin, K-251230-489)
- Dấu vai nhiệm vụ đội: đổi icon theo Dom (✋ Giữ Cửa, 💡 Thắp Đèn, 🚩 Dẫn Đường, 👀 Canh Gác) và giao vai theo luật mới (số vai ít hơn số bé thì nhiều bé cùng một vai) (Charlie, K-251230-487)
- Nhiệm vụ đội Rừng «Hai Đèn» (bật thử bằng ?coop): một bé giữ công tắc cổng, bé kia thắp 3 đèn; chủ phòng bấm thẻ 🔦 để chọn; chơi một mình vẫn xong được; bé thứ 3 làm lại một trong hai việc; thưởng danh hiệu «Giữ Đèn» (Justin, K-251230-474)
- Nhiệm vụ đội (E2-9, chỉ hiện khi cờ đội bật): bé được giao vai thấy một icon nhỏ (🛡 Giữ Cửa, 💡 Thắp Đèn, 🧭 Dẫn Đường, ⭐ Canh Gác) dưới hàng Dừng / Balo / Gợi ý; không chữ, không đè nút (Charlie, K-251230-475).
- Sửa bài kiểm tự động của HUD buff, Thử Luyện, nút ◀/✖ và bảng nhiệm vụ: chờ đúng trạng thái thay vì đọc ngay, hết lỗi đỏ giả khi máy tải nặng (Mason, K-251230-481, không đổi game)
- Bài kiểm giao diện điện thoại ngang: ca "mọi bảng DOM" được thêm giờ chạy (máy bận cắt giữa chừng, không phải lỗi game) và bài kiểm hàng thưởng bấm nút quay lại thật thay vì giả lập (không đổi game, Sven, K-251230-480)
- Khung nhiệm vụ đội (E2-9, mặc định TẮT, chưa có nhiệm vụ nào dùng): bước "cùng gạt" (2 bé khác nhau trong 1,5 giây) và "mỗi bé một vai"; chơi một mình hoặc bạn rớt mạng 5 giây thì tự đổi sang gạt lần lượt, không kẹt, không phạt (K-251230-466)
- Thêm bài kiểm vật bổ trợ khi chơi nhóm 2–3 bé: chỉ bé nhặt được buff, vật mất cho cả nhóm, một sự kiện nhặt, ván boss không rơi Vô địch / Hồi chiêu ngay (Justin, K-251230-464, không đổi game)
- Thử Luyện Trấn Phái: mỗi mốc 10/20/30/40 kết bằng boss tinh anh có tên (Hổ Vuốt Thép, Bọ Cạp Pha Lê, Rắn Độc Sương, Nhện Máy Bánh Răng), có EXP + vàng; bấm ▶ Đi hiện hộp báo "thua là về Làng làm lại, hạ boss được điểm" (chỉ khi bật tính điểm), thua thì về Làng, đồ và vàng giữ nguyên (Charlie, K-251230-462)
- Sửa lỗi nút ◀ / ✖ của các bảng mở giữa ván (Hành trình, Balo, Trấn Phái, Sổ Quái, Cài đặt, Tạm dừng…) đôi khi bị đồng hồ ngày/đêm hoặc đồng hồ cỗ máy trên màn chơi đè lên nên bấm không được: nay các nút chạm của HUD tự ẩn khi có bảng mở; thêm bài kiểm 3 khổ máy (Sven, K-251230-463)
- Hàng vật bổ trợ trên màn hình: đọc to thêm "còn N giây", nằm sát dưới khung mục tiêu và tự lùi sang trái khi gần nút bình máu để không đè nhau; thêm bài kiểm đo 4 khổ máy (K-251230-456, không đổi luật rơi hay số giây)
- Sửa 2 chỗ lệch nhỏ: bài kiểm phần thưởng boss tính cả 1 trang sách chắc có lần đầu (luật rơi mới PD-569/587, không đổi game) và khung mục tiêu trên máy tính cao đúng 30 px mỗi hàng như bản thiết kế (Hank, K-251230-452)
- Khung chọn nhiệm vụ phụ và bảng độ khó Boss hiện dòng phần thưởng (🪙 vàng · ⭐ kinh nghiệm · 🎒 số món + độ hiếm · 📖 · 🧪 mờ nếu "có thể có"), số lấy thẳng từ bảng rơi, không đổi luật rơi (Charlie, K-251230-453)
- Sửa 4 bài kiểm Playwright đỏ do tải máy hoặc kỳ vọng cũ, không đổi game: khoảng cách ✕ tính theo px CSS (PC Full HD phóng 2,2×), chuỗi Lời Nhắn tách mỗi chuỗi một ca và chờ thắng ván 30 s, thông báo nổi phát lại ngay trước khi đo, đồng hồ cỗ máy chờ World có mặt (June K-251230-420).
- Trấn Phái: 12 nút nhỏ nhánh phụ đã có hiệu lực trên chiêu phụ (tầm, vùng, thời lượng, làm chậm, hồi chiêu riêng chiêu); Tường Lâu / Dây Lâu / Quái Chậm dùng đúng khoá thời lượng và làm chậm (Justin K-251230-441, E2-2a nối).
- Trấn Phái: 6 chiêu phụ tạm (Lao Cứu, Núi Trấn, Tường Băng, Mưa Phép, Bẫy Dây, Phát Xuyên) vào kho chiêu khi mua nút lớn phụ, nhánh phụ hết khoá tạm (chỉ còn khoá nhau); cờ tắt giữ nguyên từng bit (Justin K-251230-441, E2-2a).
- Đăng ký: đủ 3 hồ sơ Sữa/Bơ/Kem thì ô tên giữ tên nghề và hiện lý do "đã có người chơi tên…" thay vì để trống; màn chọn người chơi trên điện thoại có tai thỏ không còn cuộn cả trang, danh sách tự cuộn trong khung (Mason, K-251230-434)
- Bảng nhiệm vụ: nút cửa đọc đủ "tên vùng · Màn n · cấp", tên vùng xuống dòng thay vì bị cắt "…" ở 667, và bản đồ vừa khít cột giữa, không bị cắt viền phải (BUG-093-L1-02, K-251230-435)
- Trấn Phái: điểm kiếm được = 2 điểm mỗi mốc Thử Luyện đã xong, tính từ cờ nhiệm vụ (không lưu thêm, save cũ giữ điểm đã tiêu); đang TẮT bằng cờ earnLive nên vẫn 8 điểm như nay (Justin K-251230-425, E2-1).
- Trấn Phái: hai nút loại trừ nhau không còn mua được cả hai (trạng thái 🚫 "Đã chọn nút kia"), nút nhỏ và nhánh phụ chưa có hiệu lực nên chưa mua được; Tẩy điểm gỡ khoá (Justin K-251230-425, E2-1).
- Trấn Phái: 12 nút nhỏ của Lối đã có hiệu lực và mua được (cộng một chỉ số của Lối, có trần; chưa mua thì y như cũ); Lớp Dày đổi thành Nổ Sớm (khiên nổ sớm hơn 1 lớp); chơi chung gửi kèm nút nhỏ, máy chủ phòng tự tính lại (Justin K-251230-429, E2-2a).
- Trấn Phái: đồng hồ cỗ máy cạnh chân dung đọc số lớp / số nhảy tối đa cùng nguồn với ván chơi nên đúng cả khi đã mua Nổ Sớm hoặc Nhảy Thêm (Justin K-251230-436, soát R1).
- Trấn Phái: nút nhỏ Lối Phép "Nối Nhanh" đổi thành "Hạ Nối" ⛓💀 (hạ quái cũng kích chiêu nối; chưa mua thì chơi y như cũ) (Justin K-251230-436, PD-575/578).
- Trấn Phái: nạp dữ liệu báo lỗi nếu một Lối có hai nút nhỏ không loại trừ nhau (mỗi Lối chỉ áp một nút nhỏ) (Justin K-251230-436, soát R2).
- Điện thoại ngang (≤ 700 px, hoặc ≤ 820 px có tai thỏ): nút Máu và đèn lồng dời lên hàng phía trên cụm nút kỹ năng, không còn nằm giữa vùng chơi (Hank K-251230-418, DR-20).

- Hạ boss nhận thêm 50% kinh nghiệm và 1 mảnh nguyên liệu (chỉ khi bảng rơi mới bật) (Hank, K-251230-421)- Điện thoại ngang (≤ 700 px, hoặc ≤ 820 px có tai thỏ): nút Máu và đèn lồng dời lên hàng phía trên cụm nút kỹ năng, không còn nằm giữa vùng chơi (Hank K-251230-418, DR-20).
- Nút kỹ năng trên điện thoại không còn in chữ J/K/L/␣; nút chưa mở hiện 🔒 và số cấp to, viền đứt (Hank K-251230-418, DR-08). Máy tính giữ chữ phím như cũ.
- Quái rơi nhiều hơn: quái thường có đồ 30% (trước 20%), bình 15% (trước 6%), thỉnh thoảng rơi trang sách kỹ năng (quái 2%, tinh anh 25%, tối đa 2 trang mỗi màn, boss lần đầu chắc có 1), vàng quái nhiều gấp rưỡi (Hank K-251230-414).
- Vào game một chạm: thẻ chơi gần nhất có nút ▶ Chơi to màu cam, "Người chơi mới" thành nút phụ; đăng ký điền sẵn tên theo nghề (Sữa/Bơ/Kem), bấm Bắt đầu là vào ngay, có nút 🎲 đổi tên; tab Căn cứ đang có focus bàn phím viền đứt vàng, khác tab đang mở (Mason, K-251230-416)
- Tab Pet trên điện thoại ngang thấp (667×375, vùng an toàn dưới lớn) không còn cuộn: hình pet và thông số xếp cùng một hàng (Brian, BUG-R4-01)
- Nhật ký nhiệm vụ chia 3 cột (cửa bên trái, bản đồ giữa, nhiệm vụ bên phải) và mỗi nhiệm vụ hiện đủ nơi ở, người giao, thưởng bằng icon (Charlie, K-251230-413)
- Dọn nền kiểm tự động (không đổi game): 6 ca kiểm hay đỏ giả được chỉnh cho đúng điều kiện chờ và đúng chuẩn mới, thêm script rà mã kiểm mồ côi (Tiara, K-251230-405)
- Chuẩn bị cây Trấn Phái mới: mỗi nghề thêm dữ liệu 20 nút (4 hướng, nút lớn và nhỏ, hai nút chọn một); chưa hiện ra và chưa đổi cách chơi (Will, K-251230-415)
- HUD gọn hơn: khung mục tiêu chỉ còn một hàng icon (chế độ, chìa → cổng, cấp quái 👾, vòng ngày/đêm), thấp hơn khoảng 30 %; chạm vòng ngày/đêm, cấp quái, đồng hồ cỗ máy hoặc thẻ bạn đồng đội thì hiện một câu giải thích ngắn (Sven, K-251230-417)

## [0.9.2] · 2026-12-30
- Bố mẹ lưu ý: sau khi cập nhật, đóng hẳn app (vuốt tắt) rồi mở lại để nhận bản mới; từ bản này mỗi ID chỉ đăng nhập được trên một máy cùng lúc, máy cũ sẽ được báo và tự lấy bản lưu mới nhất khi đăng nhập lại
- Cỗ máy Lối to và sáng dần theo tầng T0 → T4, nhìn là biết Lối đang mạnh tới đâu (BUG-J2, PD-524, K-251229-346)
- Màn Gợi Ý Lối: 2 câu hỏi bằng icon 👥 💥 🛡 gợi ý Lối hợp với cách bé chơi; hòa thì giữ Lối cũ (US-092-6, PD-526, K-251229-352)
- Sửa 2 bài kiểm tự động (không đổi game): bài hiệu ứng chiêu giờ tạo đúng nghề của chiêu và đợi bé dựng xong, bài đăng nhập ID đợi xoá nhân vật xong rồi mới đếm (Helen, K-251230-406, BUG-R3-01/04)
- Màn tạo người chơi: hình anh hùng trong 3 thẻ nghề to rõ hơn, nút ↻ không còn che chữ "Người chơi mới" trên điện thoại nhỏ; tab Pet: hình pet to hơn (Dom K-251230-403)
- Khung chi tiết đồ trên điện thoại ngang: bảng chỉ số luôn thấy đủ (thẻ bộ và khung so sánh nằm dưới chỉ số, cuộn riêng), nhãn dài như "Giảm hồi chiêu" không vỡ 3 dòng (Hank, K-251230-402, BUG-R3-02)
- Chơi tổ đội trên iPad nhẹ bộ nhớ hơn nhiều (từ ~401 MB xuống ~170 MB ở cả máy chủ lẫn máy khách): chỉ nạp hình của các bé thật sự trong tổ, bé vào giữa ván thì nạp thêm lúc đó (Will, K-251230-401)
- Búa Lao Xa (Búa dạng 2 của Lao Kim) hiện đúng vệt lao riêng, và chiêu nảy sét dạng 2 của Gậy 2 tay dùng đúng dải nảy sét thay vì dải lửa
- Hiệu ứng chiêu theo vũ khí khớp icon mới: 21 chiêu dạng 2 có hiệu ứng riêng (không mượn của dạng 1), Xạ thủ cấp 10 hệ Thực vật khác hình hẳn hệ Gió, và 15 hiệu ứng Búa / Gậy 2 tay / Súng / Nỏ / Pháo trước đây gần giống chiêu gốc được vẽ lại; đo lại 0 cặp trùng, 0 cặp giống nặng trong cùng ô (Dom K-251229-398)
- Vật bổ trợ: hàng icon ở cột phải dưới đồng hồ (tối đa 3, mỗi cái to ≥ 44 px, vòng thời gian rút dần, không số đếm ngược), vật rơi trên map có hình riêng 8 loại thay emoji, bỏ vòng nhỏ trên đầu bé (Hank, K-251229-397)
- ⭐ Hạ quái có 15% rơi vật bổ trợ thay cho Pin kỹ năng: ⭐ Vô địch 30 giây, ⚔️ đánh nhanh, 👟 chạy nhanh, ❤️ hồi máu, 💥 đánh mạnh, 🔄 hồi chiêu ngay, 🛡️ khiên, 🏮 đèn lồng; nhặt là có, trên đầu hiện icon kèm vòng thời gian; ván boss không rơi Vô địch / Hồi chiêu ngay; chơi tổ đội ai nhặt người đó được (Ben, K-251229-393)
- Vẽ lại 24 icon chiêu Gậy 2 tay / Súng / Nỏ / Pháo trước đây gần như giống nhau: mỗi hệ một họ hình riêng (lửa, băng, sét, lá, gió), mỗi vũ khí một cách bay (vòng quỹ đạo, chuỗi đạn, chùm 3 mũi nỏ, tia pháo), dạng 2 đổi bố cục; hình vũ khí chỉ còn dấu nhỏ ở góc (K-251229-395)
- Vào map nhẹ bộ nhớ hơn trên iPad (giữ nguyên độ nét): chỉ nạp hình chiêu của nghề đang chơi, pet đang theo, boss khi màn có boss; Rừng 315→205 MB, Mỏ 311→216, Lâu Đài 356→229, Làng 256→185; sửa chữ hướng dẫn phím cho Safari cũ (K-251229-396)
- Dãy dưới khung nhân vật gọn lại: đồng hồ Lối chỉ còn icon Lối + chấm lớp (hoặc ↗×N), bỏ dãy ★ (độ thuần thục đã xem ở Sách → Trấn Phái), và nằm hẳn dưới khung, không đè mép khung nữa (K-251229-394)
- Nút ✖ ở ô người chơi nay là "Gỡ khỏi máy này": chỉ xóa bản trên máy này, bản trên máy chủ còn nguyên, nhập ID là lấy lại; máy bị đá nhập lại ID thì nhận bản máy chủ, không đẩy bản cũ đè lên (K-251229-389)
- PC màn Full HD hết mờ: cửa sổ có thanh trình duyệt (~1920×950) trước đây vẽ khung 1455×720 rồi phóng 1,3× (dùng bộ hình 1×); nay vẽ đúng ~1910×945 bằng bộ hình nét gấp đôi, icon chiêu ở nút đánh vẽ 128 thay 64; điện thoại / iPad / máy cảm ứng giữ nguyên số điểm ảnh (K-251229-392)
- Sửa bài kiểm HUD (UR-11): nhãn cấp đã đổi từ "CẤP" thành "Lv N" từ bản 0.7.6 nên bài kiểm tìm nhãn cũ báo đỏ giả; game không lỗi (K-251229-388)
- Icon chìa ở ô nhân vật (× N), dòng mục tiêu và chip nhặt chìa của đội nay đúng hình chìa trên map của vùng đang chơi (Rừng / Mỏ / Đầm / Thành Cổ / Lâu Đài), trước đó luôn là chìa lá của Rừng (K-251229-385)
- Một nhân vật chỉ chơi được trên MỘT máy: máy thứ hai nhập cùng ID thì máy cũ bị đá về màn chọn, hiện 🔒📱 và phải nhập lại ID, không ghi đè được nữa; hai bản lệch nhau (như Sữa) tự giữ bản mạnh hơn khi đăng nhập lại: cấp cao hơn, bằng cấp thì EXP cao hơn, bằng nữa thì bản lưu sau (K-251229-383, cần deploy Vercel)
- Xong màn cốt truyện (chính, phụ, boss, kể cả boss vào từ Hành trình) bấm "Chơi tiếp" nay vào màn chính kế của cốt truyện (qua cả vùng sau); màn kế là boss, chưa mở hoặc hết cốt truyện thì về Hành trình, không còn rơi sang Mê cung tự do; Nhanh / Đường đua mở mê cung cùng vùng thay vì về Rừng [K-251229-386]
- iPad (Safari): thêm màn báo lỗi bằng icon 😵 + nút 🔄 Thử lại thay cho màn trắng khi giao diện hoặc lúc khởi động bị lỗi; kiểm Bơ/Sữa/Kem trên WebKit iPad ngang + dọc và iPhone, chưa tái hiện được màn trắng bằng giả lập [K-251229-384]
- Số sát thương nổi ở chế độ 3D xếp so le, không che nhau nữa (đo trước: chồng 100%); kiểm hiệu ứng tầng 4 theo hệ đọc ngay lúc đánh (K-251229-378)
- Đổi đồ: rà mọi đường huỷ (bé rớt mạng ở mọi lúc, công tắc phụ huynh, rời làng, chủ phòng đổi, hết giờ): vàng + đồ cả phòng đúng, không nhân vàng; ca e2e "rớt mạng" ngắt máy ngay khi bé thấy đếm thay vì chờ 3 giây (máy chậm làm đôi kia xong trước) [K-251229-379]
- Lối Khiên Dày Lên và Dấu Chồng: tầng đầu (cấp 1) nay nổ thật khi chặn đòn / bắn trúng (trước đó không bao giờ nổ nên không tăng ⭐); ⭐1 của 6 Lối nay đến sau khoảng 8–12 phút ở tầng đầu (Sét Nhảy, Giáo Xuyên Nảy, Hạ Một Nổ Nhiều, Khiên đến sớm hơn); chỉ chỉnh số liệu [K-251229-377, PD-545]
- Lối Phép Kích Phép, Hạ Một Nổ Nhiều, Khiên Dày Lên: ⭐1 nay đến sau 8–12 phút chơi (trước: Phép 100 phút, Hạ 7 phút); chỉnh số liệu, không đổi cách chơi [K-251229-375, BUG-092-H-01]
- Số sát thương nổi khi đánh đông quái không còn chồng lên nhau: số mới xếp so le sang bên hoặc lên hàng trên, đo ≥ 5 quái dồn một cụm đều 0 cặp che quá nửa (trước 16–27 cặp) [K-251229-373, BUG-092-T-01]

- Tab Trấn Phái: câu mô tả Lối và dòng chi tiết tầng hiện đủ, xuống dòng thay vì bị cắt "…" (sửa BUG-092-T-02, Charlie K-251229-374)
- Sảnh chơi cùng 667×375: nút 👢 và ⇄ của bé thứ 4–6 không còn đè lên chân dung bên cạnh hay nút 🚀 Bắt đầu, hàng nút dưới (chế độ / bản đồ / mức boss / 🚀) co lại cho vừa chiều ngang nên không tràn khi nhiều bản đồ hoặc có mức boss; thêm bài đo giao nhau mọi khổ × vùng an toàn [K-251229-372, BUG-092-T-03]
- Tổ 6 bé (cờ `party6`, vẫn TẮT): đội trưởng chọn 🏡 để cả 6 bé vào làng chung thấy nhau; bé phải chờ ⏳ thì về làng riêng của mình (vẫn giữ phòng, thấy ⏳, tới lượt tự vào ván); sửa sảnh Internet 3 bé không còn tràn ngang ở màn 667×375 [K-251229-368, B-369]
- Tổ 6 bé (cờ `party6`, làng chung): 6 bé vào làng không còn đứng chồng lên nhau, bé thứ 4–6 đứng ở ô trống kề bên; 1–3 bé hoặc cờ tắt y như cũ [K-251229-367]
- Tổ 6 bé (cờ `party6`, vẫn TẮT): bắt đầu ván đi hai đường riêng, vào Làng chung thì cả 6 bé cùng vào và cùng thấy làng, vào ván chiến đấu thì vẫn tối đa 3 bé, các bé còn lại chờ ⏳ và không mất gì; cờ tắt hoặc có máy cũ trong phòng thì chơi y như cũ [K-251229-366]
- Tổ 6 bé (cờ `party6`, vẫn TẮT): làng chung giờ dựng được đủ 6 bé, ván chiến đấu vẫn tối đa 3, cờ tắt chơi y như cũ; relay giả để test hiểu bản 7; ảnh làng 6 bé thật đo 1677 byte (≤ 2 KB) [K-251229-356]
- Thêm bài kiểm tự động chơi chung: bé đổi Lối ở Làng rồi vào ván thì cỗ máy của bé đó chạy đúng Lối mới, và có một máy cũ vào ván thì cỗ máy tắt cả ván (không đổi game) [K-251229-364]
- Đổi đồ trong tổ 6 bé (cờ `party6`, mặc định TẮT nên chưa thấy gì): ba đôi bé đổi đồ cùng lúc không lẫn nhau, mỗi bé chỉ đổi với một bạn một lúc, một bé rớt mạng thì chỉ đôi đó huỷ (đồ + vàng nguyên); nhiều bạn đứng chồng thì chạm ra hàng icon 'danh sách bạn' để chọn đúng bạn [K-251229-362]
- Đội 6 bé (cờ `party6`, mặc định TẮT nên chưa thấy gì): HUD hiện 6 ô chân dung 2 cột × 3 hàng (mình to hơn, bé chờ chỉ có ⏳, bé ngã có viền cam + 💤, chạm chân dung bạn mở thẻ bạn) chiếm không quá 1/5 chiều rộng, và thẻ tên các bé đứng sát nhau xếp thành hàng, không còn chồng chữ [K-251229-361]
- Tổ 6 bé: bé nào vào ván thì xoay vòng công bằng, chủ phòng luôn vào, 2 chỗ còn lại lấy 2 bé đầu hàng chờ rồi các bé đó xuống cuối hàng (200 ván: mỗi bé 80 ván, không bé nào chờ quá 2 ván liền); tổ từ 3 bé trở xuống không đổi [K-251229-360]
- Chọn Lối thứ 2 (Giáo Xuyên Nảy, Phép Kích Phép, Hạ Một Nổ Nhiều) không còn hiện "game trục trặc": mỗi Lối có icon riêng cho Lối và 5 tầng, to và rực dần theo tầng [B-K-251229-363]
- Sửa 3 bài kiểm tự động chơi chung (không đổi game): ca "máy cũ không cờ eng" giờ ép tắt cỗ máy đúng cách (dữ liệu gốc đã bật từ 0.9.1), ca chủ phòng đóng băng đọc đúng icon 👑, và chờ sảnh/thẻ hướng dẫn lâu hơn khi máy tải nặng [B-K-251229-357]
- Sảnh tổ 6 bé (cờ `party6`, mặc định TẮT nên chưa thấy gì): khi bật, sảnh hiện 6 ô (ô trống ➕) xếp 2 cột, mã phòng một hàng ở trên, không cuộn dọc; bấm 🚀 chỉ 3 bé vào ván, các bé còn lại chờ ⏳ ở làng và được mời vào như cũ; cờ tắt thì sảnh y như 0.9.1 [K-251229-358]
- Hai Lối CHUỖI giờ mạnh dần theo tầng: Phép Kích Phép tầng thấp chỉ kích phép phụ sau 2–3 lần tung chiêu và phép phụ yếu, tầng 3 kích mỗi lần và mạnh gấp đôi; Hạ Một Nổ Nhiều mạnh dần từ 0,25× đến 4× [K-251229-354]
- Nền cho tổ 6 bé (cờ `party6`, mặc định TẮT nên chưa thấy gì): relay nhận thêm giao thức bản 7 và phòng 6 chỗ, máy 0.9.1 vẫn chơi được (phòng có máy cũ tự khoá ở 3), ván chiến đấu vẫn tối đa 3 bé, bé thừa chờ ⏳ ở làng; ảnh làng 6 bé đo ≤ 2 KB [K-251229-353]
- Cây Trấn Phái giờ có 2 Lối mỗi nghề: bấm hai ô Lối để xem, mua tầng Lối kia bằng chung 8 điểm (một Lối trọn tốn 6), và ở Làng bấm ⇄ để đổi Lối miễn phí, không mất tầng đã mua hay ⭐ [K-251229-351]
- Tab Lối ở Làng có nút 💡 Gợi ý: bé chạm 2 lần theo 3 biểu tượng 👥 💥 🛡 rồi được gợi ý một Lối (hòa thì giữ Lối cũ; chưa có ánh xạ thì không hiện nút) [K-251229-352]
- Hai quái đứng sát nhau không còn bị nhãn tên và cấp chồng lên thành chữ dính: chỉ nhãn của quái gần bạn hơn được hiện [B-K-251229-350]
- Đòn cỗ máy giờ vẽ đúng họ hình của hệ (Kim / Sét / Thực Vật, to dần theo tầng) và số gộp có icon của hệ đứng trước; số đòn và sức mạnh không đổi [K-251229-349]
- Hiệu ứng cỗ máy giờ to và sáng dần theo tầng (tầng 1 nhỏ và mờ nhất, tầng 5 to và rực nhất), không chỉ nhiều hạt hơn; số đòn và sức mạnh không đổi [K-251229-346]
- Lên ⭐ ở Lối giờ vừa sức: mỗi Lối có mức kích hoạt riêng để lên ⭐1 (Khiên Dày Lên chỉ cần ~17, Sét Nhảy 1400, Dấu Chồng 460; đo bằng bot khoảng 10 phút mỗi Lối), thay vì ai cũng 150 như trước [K-251229-344]
- Khiên Dày Lên cấp 10 không còn mạnh hơn bé không Lối (chỉ số đo từ 107 xuống còn 99): Khiên Vững cần 4 lớp mới nổ, vòng nổ nhỏ hơn [K-251229-344]
- Mỗi nghề có thêm Lối thứ hai trong cây Trấn Phái: Hộ vệ Giáo Xuyên Nảy, Pháp sư Phép Kích Phép, Xạ thủ Hạ Một Nổ Nhiều (dữ liệu 5 tầng, tầng 4 vẫn khoá; Phép Kích Phép và Hạ Một Nổ Nhiều chờ động cơ CHUỖI của Ben mới chạy) [K-251229-344]
- Mỗi Lối có điểm gợi ý 👥 💥 🛡 trong dữ liệu để màn Gợi Ý Lối đọc sau (chưa có màn); bảng đo cỗ máy Lối lên bản v1.03 có 6 Lối và bảng trước/sau [K-251229-344]
- Lối thứ hai Phép Kích Phép (Pháp sư) và Hạ Một Nổ Nhiều (Xạ thủ) giờ chạy thật: tung chiêu hoặc hạ quái thì chiêu khác của bé tự bắn, vẫn tốn mana và chờ hồi chiêu, vòng chiêu nối nhau tự dừng sau 4 lần [K-251229-345]
- Vòng Khiên Bùng của Hộ vệ giờ có màu xanh lơ của hệ Kim trong ván thật (trước đó vẫn vàng) [B-K-251229-340]
- Câu mô tả Sét Nhảy sửa cho đúng: "Sét nhảy sang quái gần, yếu dần" (số không đổi) [B-K-251229-340]
- Bộ test case cho đợt 0.9.1 (Lối Chơi Bùng Nổ: cây Trấn Phái 3 nghề, cỗ máy Sét Nhảy / Khiên Dày Lên / Dấu Chồng, tẩy điểm ở Làng, chơi chung): 129 ca, mới viết, chưa chạy, game không đổi (Anna, B-K-251229-310).

## [0.9.1] · 2026-12-29
- Kiểm thử 0.9.1 vòng 3 (chỉ thêm báo cáo và bằng chứng trong Docs/qa, game không đổi): 129 ca, 0 ca hỏng ở nhóm ưu tiên cao nhất, tab Lối không còn cuộn dọc ở mọi vùng an toàn 0/20/21/34 px; còn 1 lỗi nhỏ: vòng khiên Khiên Bùng vẫn màu vàng (Helen, B-K-251229-336).
- Tab Trấn Phái (Lối + hộp Tẩy) không còn cuộn dọc khi vùng an toàn dưới ≥ 21 px (iPhone ngang, tai thỏ); ô tầng 4 còn khoá chỉ hiện 🔒, không ghi "Cấp 35"; vòng khiên của chiêu Khiên Bùng lấy màu hệ (cyan) thay vì vàng cố định [B-K-251229-334]
- Kiểm thử lượt 2 của bản 0.9.1 (129 ca): còn 2 ca chưa đạt vì tab Trấn Phái vẫn cuộn dọc 7 px ở điện thoại ngang có vạch Home (21 px), tầng 4 khoá đúng nhưng ghi nhầm "Cấp 35"; báo cáo Docs/qa/TC-091-RUN-R2.md [B-K-251229-333]
- Tab Trấn Phái: khi tầng 4 còn khoá, hết hiện dòng "⭐4 → mở sớm ở cấp 35" ở ô tầng 4 [B-K-251229-331]
- Trấn Phái mở cho bé ở bản 0.9.1 nhưng tầng 4 (chiêu cuối) còn khoá 🔒 cho tới khi có Giáp Cỗ Máy: chưa mua được, chưa mở sớm ở cấp 35, chiêu lớn tầng 4 chưa vào Kho chiêu, cỗ máy chỉ chạy tới tầng 3 (cả chơi chung) [B-K-251229-332]
- Balo → Sách khi bật Trấn Phái: thanh tab Kho chiêu / Trấn Phái nằm cùng hàng với 3 ô chiêu ở điện thoại ngang thấp, Kho chiêu không còn tràn khung 667×375 (nút chiêu hết nằm ngoài khung, hết cuộn dọc); kiểm tra tự động chạy cả hai cờ [B-K-251229-331]
- Màu hiệu ứng 3 Lối khớp bảng thiết kế: Khiên Dày Lên xanh cyan, Sét Nhảy tím, Dấu Chồng xanh lá sáng (trước đó bạc / vàng / xanh lá dịu) [B-K-251229-330]
- ⭐ Thuần Thục của Lối nay đếm theo số lần cỗ máy kích hoạt (một lần nổ = 1) thay vì theo từng quái bị trúng, cả chơi một mình lẫn chơi chung; ngưỡng ⭐ vẫn là số tạm [B-K-251229-330]
- Chiêu lớn Trấn Phái (tầng 4) nay hiện trong Balo → Sách → Kho chiêu để bé gắn vào ô K / L / Space bằng tay (trước đó chỉ gắn được bằng lệnh) [B-K-251229-330]
- Kiểm tra tự động: ca cờ Trấn Phái tắt (tab Trấn Phái ẩn; kho chiêu nghề vừa khung) tự tắt cờ thay vì tin vào dữ liệu đang bật [B-K-251229-327]
- Cân lại sức mạnh 3 Lối theo đường cong đã định (đầu yếu, cấp 35–40 bùng nổ): Sét Nhảy bớt mạnh ở cấp thấp, Dấu Chồng nay nổ được với quái thường, Khiên Dày Lên nổ đều hơn ở tầng 3; bảng đo còn 3/21 ô lệch (Khiên, có lý do) [B-K-251229-329]
- Thêm công cụ đo cỗ máy Lối `node tools/bench-engine.mjs` (chỉ đo, không đổi số): chỉ số mỗi Lối theo cấp so với bé không Lối, ghi bảng ra Docs/qa/tc091-r1 [B-K-251229-328]
- Kiểm thử 0.9.1 lượt 1 (Helen): 45 ca Lõi động cơ, Thử Luyện dữ liệu, cây Trấn Phái: 44 đạt, 1 chờ công cụ đo; chưa có lỗi game [B-K-251229-324]
- Lượt kiểm thử R1 cho Trấn Phái 0.9.1 (Tiara): chạy 44 ca cho điểm / mua / tẩy ở Làng, ⭐ Thuần Thục, Thử Luyện, chiêu lớn, tab Trấn Phái; ghi 2 lỗi cần sửa (chiêu lớn chưa chọn được ở Kho chiêu, ⭐ đếm theo từng đòn nổ) [B-K-251229-325]
- Chạy thử 40 ca kiểm 0.9.1 phần hiệu ứng cỗ máy, chơi chung và cổng chung (27 đạt, 7 đạt chờ người ký, 3 lỗi, 3 chờ): báo cáo ở Docs/qa/tc091-r1/June.md, chỉ tài liệu và công cụ thử, game chưa đổi (June, B-K-251229-326).
- Kiểm tra tự động Trấn Phái không còn phụ thuộc cờ bật trong dữ liệu: ca "cờ tắt" dùng bản nội dung riêng live:false, ca "cờ bật" dùng bản live:true [B-K-251229-323]
- Bật Trấn Phái và Lối Chơi Bùng Nổ cho bản 0.9.1 (trước đó tắt sẵn để kiểm).
- Sửa kiểu trong kiểm tra tự động hạt cỗ máy (không đổi hành vi) [B-K-251229-322]
- HUD nhắc 📜 tên Thử Luyện khi bé đủ cấp mà chưa xong (Trấn Phái); thêm kiểm tra hạt cỗ máy ≤ 60, giảm chuyển động cho vòng nổ, kết quả ván không đổi khi bật / tắt trần hạt [B-K-251229-322]
- Kiểm tra tự động cho tab Trấn Phái: cờ tắt thì không hiện, mỗi nghề một Lối 5 tầng, 8 ô điểm, mở sớm tầng cuối khi đủ ⭐, không có giá tiền / xếp hạng / ô nhập chữ (Mason, B-K-251229-315).
- Thử Luyện (tắt mặc định): Nhật ký nhiệm vụ hiện Thử Gan / Trí / Đội / Lòng khi bé đủ cấp, có thẻ "Một mình" và nút ▶ Đi; làm xong thì báo mở tầng Trấn Phái (Mason, B-K-251229-315).
- Đồng hồ cỗ máy cạnh chân dung trong ván (tắt mặc định): Khiên / Dấu hiện chấm lớp, Sét hiện số lần nhảy, kèm ⭐ Thuần Thục; không che nút chiêu (Mason, B-K-251229-315).
- Cỗ máy trong ván (tắt mặc định): hiệu ứng không quá 60 hạt mỗi khung (dư thì gộp thành một vòng to), số sát thương của một quái trong 0,25 giây gộp thành một số "×N", bạn chơi chung cũng thấy cỗ máy của nhau (Mason, B-K-251229-315).
- Trấn Phái (tắt mặc định): Balo → Sách có thêm tab ⭐ Trấn Phái với cây 5 tầng bằng hình, 8 ô điểm, mở tầng, tẩy điểm ở Làng, thông báo ngắn khi chưa mở được (Mason, B-K-251229-315).
- Chơi chung có cỗ máy: máy chủ phòng tự tính Lối từ (Lối, tầng, ⭐) của từng bạn bằng dữ liệu của chính mình, không tin số máy khách gửi (sửa máy gửi tầm đánh quá lớn làm treo ván), Lối lạ thì ghế đó không có cỗ máy (Hank, B-K-251229-321)
- Chơi chung có cỗ máy: bé ở máy khách vẫn được tính ⭐ Lối từ đòn cỗ máy của mình (trước đó chỉ máy chủ phòng được tính) (Ben, B-K-251229-320)
- Thử nghiệm chơi chung 2 máy: máy có cờ eng thì host có cỗ máy cho từng ghế, máy cũ trong phòng thì tắt cả ván mà vẫn chơi được (Hank, B-K-251229-319)
- Chơi chung: loadout cỗ máy (Lối, tầng, ⭐) đi cùng thẻ ghế dưới cờ `eng`, host tính cỗ máy cho mọi ghế và gửi 1 sự kiện gộp mỗi bé trong tin ảnh; có máy cũ trong phòng thì tắt cỗ máy cả ván; cờ TALENT_LIVE tắt thì như cũ (Hank, B-K-251229-319)
- Khiên Dày Lên đánh dấu onBlock trong dữ liệu để cỗ máy phân biệt với Dấu Chồng (Charlie, B-K-251229-317)
- Nối Lối vào ván một mình: chọn Lối + tầng + ⭐ đổ vào cỗ máy, đếm đòn cỗ máy ghi ⭐ khi rời ván; đổi tên tham số dữ liệu Lối cho khớp sim; cờ TALENT_LIVE tắt thì như cũ (Charlie, B-K-251229-317)
- Chiêu lớn Trấn Phái (tầng 4) vào kho chọn 3 ô chiêu cùng chiêu kho, không thêm nút; tẩy điểm thì chiêu rời ô; cờ TALENT_LIVE tắt thì danh sách chiêu y như 0.9.0 (Charlie, B-K-251229-314).
- Lệnh mua tầng, chọn Lối, tẩy điểm miễn phí ở Làng và ghi ⭐ sau ván; điểm và ⭐ lưu bằng cờ nên save cũ mở được và app cũ giữ nguyên cờ, vẫn sau cờ TALENT_LIVE tắt (Charlie, B-K-251229-314).
- Luật cây Trấn Phái (giá, cổng cấp và Thử Luyện, tẩy ở Làng) và Độ Thuần Thục ⭐ chỉ tăng không giảm, vẫn sau cờ TALENT_LIVE tắt nên game chưa đổi (Charlie, B-K-251229-314).
- Dữ liệu 3 Lối (Khiên Dày Lên, Sét Nhảy, Dấu Chồng) với 5 tầng, cây Trấn Phái ngân sách 8 và 12 nhiệm vụ Thử Luyện, cờ TALENT_LIVE tắt nên game chưa đổi (Charlie, B-K-251229-314).
- 0.9.1 lõi: Khiên Dày Lên của Hộ vệ có chỗ nối (mỗi đòn chặn thêm một lớp khiên, đủ lớp thì nổ quanh bé) và gỡ móc "mỗi nhịp" chưa động cơ nào dùng; vẫn tắt mặc định, game không đổi (Will, B-K-251229-318).
- 0.9.1 lõi: sửa hai lỗi cỗ máy LAN (quái vừa bị hạ không còn bị nhảy vào xác; nhảy chỉ trừ giáp một lần); game không đổi (Will, B-K-251229-318).
- 0.9.1 lõi: gỡ móc cỗ máy "lúc tung chiêu" chưa động cơ nào dùng (B-K-251229-316); game không đổi.
- 0.9.1 lõi: thêm hai động cơ cỗ máy LAN (đòn trúng nhảy sang quái gần, mỗi nhảy mạnh hơn) và TÍCH (chồng lớp lên quái, đủ lớp thì nổ vùng); vẫn tắt mặc định, chưa có Lối nào để chơi.
- 0.9.1 lõi: thêm cờ `engines` cho mô phỏng (tắt mặc định) cùng khung hàng đợi kích hoạt cỗ máy (≤ 8 mỗi nhịp mỗi bé, chéo tối đa 4 tầng, không rút ngẫu nhiên); cờ tắt thì game y như cũ, chưa có gì hiện ra cho bé.
- Tài liệu: gom các nhánh tài liệu 0.9 về một bản, sửa số quyết định bị trùng (ghi chú kế hoạch đổi từ PD-485..496 sang PD-504..515) và cập nhật kế hoạch 0.9.1 / 0.9.2 cho khớp; game không đổi.
- Tài liệu: thêm US-090 (user story Dev-Ready cho 0.9.0: 4 bộ map tuỳ chọn và chuỗi nhiệm vụ Lời Nhắn), chưa đổi game.
- Tài liệu: PO chốt số thưởng chuỗi Lời Nhắn (EXP/vàng mỗi bước, danh hiệu Người Đưa Thư ở L5) và cờ bật bộ map khi phát hành, ghi PD-485..488; US-090 lên v1.01, chưa đổi game.
- US-091 bản 1.01: thu gọn đợt 0.9.1 còn 3 Lối (Khiên Dày Lên, Sét Nhảy, Dấu Chồng), động cơ LAN + TÍCH; CHUỖI và Lối thứ hai dời sang 0.9.2; chỉ tài liệu, game chưa đổi (Mia, B-K-251229-309).
- Viết tài liệu US-091 cho đợt 0.9.1 (Lối Chơi Bùng Nổ, cây Trấn Phái, nhiệm vụ Thử Luyện): chỉ tài liệu, game chưa đổi (Celine, B-K-251229-308).
- Lên tầng Lối không còn yếu đi: Sét Nhảy T1 tầm 1,3 ô (T0 1,2 ô), Khiên Dày Lên T2 nổ sau 3 lớp như T1, Dấu Chồng T0/T2 nổ 0,05 (T2 vùng 2,1 ô); bảng đo tầng theo cấp v1.02 (Ben, B-K-251229-335).
- Bản thiết kế 0.9.1 (chưa vào game): tab Trấn Phái ⭐ trong Balo → Sách với cây 5 tầng, ô điểm không làm bé thấy "còn 2 điểm" vô dụng, tẩy điểm miễn phí ở Làng, đồng hồ cỗ máy cạnh chân dung, thẻ nhiệm vụ Thử Luyện và 18 icon cho 3 Lối Khiên Dày Lên, Sét Nhảy, Dấu Chồng (Dom, B-K-251229-311).

## [0.9.0] · 2026-12-29
- Kiểm thử 0.9.0 vòng 2 (chỉ thêm báo cáo và bằng chứng trong Docs/qa, game không đổi): 102/103 ca đạt, 12-8 chờ phát hành, cổng bật mặc định đạt (Helen, B-K-251229-306).
- Kiểm thử chuỗi Lời Nhắn: các ca "cờ tắt" dùng dữ liệu tắt riêng vì bản 0.9.0 bật chuỗi (chỉ sửa test, game không đổi)
- Ba bộ map riêng có hình và chọn được ở tab 🎨 Căn cứ sau khi hạ boss: 🤖 Robot cho Rừng (xác robot thép giữa rêu, ngày và đêm), 💎 Pha Lê cho Mỏ (cụm cột pha lê tím/cyan), 🏕️ Nhà Cây cho Làng (bục thép lan can, ván gỗ); cửa / chìa / bẫy giữ nguyên hình cũ (Heather, B-K-251229-305).
- Sửa: chơi ở bộ map Neon thì chìa / cửa / rương / cổng ra không còn hiện hình cũ, luôn lấy hình mới nhất của bản đồ gốc (Heather, BUG-090-R1-01).
- Chạy thử 103 ca kiểm 0.9.0 lần 1: 90 đạt, 4 lỗi (chìa trong map Neon còn hình cũ…), 9 chờ hình 3 bộ map còn lại; báo cáo ở Docs/qa/TC-090-RUN-R1.md (Helen, B-K-251229-304).
- Bật chuỗi Lời Nhắn cho mọi người chơi (cờ questChains.live = true) để kiểm đúng cấu hình phát hành 0.9.0
- Bộ map tuỳ chọn đầu tiên "Mê Cung Neon" cho cả 5 vùng và Làng: tường sáng viền neon màu từng vùng, sàn lưới tối, cửa / chìa / bẫy giữ nguyên hình cũ; mới có hình, chưa chọn được trong game (Heather, B-K-251229-297).
- Bộ map: dữ liệu 4 bộ (Neon mở sẵn; Robot, Pha Lê, Nhà Cây chờ hình) và lệnh chọn bộ cho từng vùng, lưu theo từng bé, bộ chưa mở thì không chọn được (Will, B-K-251229-300).
- Căn cứ có tab 🎨 "Trang trí map": chọn Gốc hay Neon cho từng vùng, bấm là đổi ngay, vào map thấy bộ mới (ngày và đêm); mỗi bé một lựa chọn, atlas Neon lỗi thì tự về hình Gốc (Will, B-K-251229-300).
- Chuỗi nhiệm vụ "Lời Nhắn" L1–L5 xuyên 5 vùng (3 bước mỗi chuỗi, mỗi bước thưởng như 1 hợp đồng Trung bình, L5 tặng danh hiệu Người Đưa Thư không cộng chỉ số); đang tắt sau cờ, nhiệm vụ ngẫu nhiên giữ y như cũ khi không có chuỗi (Charlie, B-K-251229-301).
- Trạm nhiệm vụ có ô "Lời Nhắn" (✉️) để vào ván có bước chuỗi; chơi chung LAN: bé nào có chuỗi mở thì nhận thưởng chuỗi của mình một lần, bé chưa mở vẫn nhận thưởng hợp đồng thường; tải lại giữa ván không mất thưởng chuỗi (Hank, B-K-251229-302).

## [0.8.4] · 2026-12-29
- Chìa khóa vẽ lại cho ra hình chìa: thân thép + 2 răng rõ, đầu là chiếc lá ở Rừng (ô chìa × N trên HUD, chìa trên sàn, chip nhặt chìa của đội); Mỏ/Đầm/Thành/Lâu Đài dùng cùng kiểu chìa, đầu pha lê màu vùng (Heather, B-K-251228-290).
- Ô Mục tiêu trên HUD vẽ hình chìa mới (cùng hình ô chìa × N) thay biểu tượng 🔑 cũ; sửa kiểm thử "chạm chân dung" cho đúng hành vi hiện tại (mở bảng nhân vật), không phải lỗi của người chơi (Hank, B-K-251229-294).
- Cửa hàng: kệ ghim giờ chứa tối đa 10 món (trước là 3); kệ cuộn trong khung riêng nên không kéo dài cả trang (B-K-251228-291)
- Balo: ô trang bị về đúng 2 cột (6 ô trái, búp bê giữa, 6 ô phải) ở mọi khổ, bỏ kiểu rải ô; chip bộ đồ nằm giữa đáy khung, không đè ô nào; chạm chip thì chi tiết bộ hiện trong khung chi tiết bên phải thay vì nổi đè búp bê, chạm một món thì khung phải về chi tiết món (Mason, B-K-251228-292). Khổ 812×375 có vùng an toàn dưới: 6 ô mỗi cột không còn chồng nhau (thu lề và dòng chỉ số, ô vẫn ≥ 44 px).
- Hai iPhone không còn thấy hiệu ứng chiêu khác nhau: máy tự lên bản mới ở màn tiêu đề/căn cứ (không bao giờ giữa ván), mọi tệp hình/cấu hình được kiểm theo sổ tài nguyên của từng bản (đủ số frame, lệch thì tải lại), hiệu ứng thiếu hình thì không vẽ hình thay (Brian, B-K-251228-293).
- Thêm bộ test case cho đợt 0.9.0 (map tuỳ chọn + chuỗi nhiệm vụ Lời Nhắn): 103 ca, phủ 87 điều kiện nghiệm thu, chưa chạy (Anna, B-K-251229-298).

## [0.8.3] · 2026-12-28
- Balo: bảng Bán nhanh và Sắp xếp giờ nằm trên thanh bộ đồ (trước đó thanh vẽ đè che chip và lưới); chip loại ghi tên trên, số dưới nên "Huyền thoại" không tràn; màu độ hiếm đổi cho khỏi trùng viền đang chọn: Tốt xanh lơ → xanh lá, Thần thoại trắng → hồng (Mason, B-K-251228-286).
- Thông báo tự mặc đồ gom thành một dòng "🧥 Đã mặc N món" (không chồng 3–5 cái), tối đa 3 thông báo cùng lúc, và không hiện đè Balo / Căn cứ / Tạm dừng (cảnh báo vẫn hiện); nút ↻ không còn đè tên nhân vật ở màn Căn cứ trên màn hình rộng và iPad (Hank B-K-251228-287).
- Ô vàng ở màn Thắng và Trạm nhiệm vụ hiện lại icon túi vàng (trước là vòng trống); tên món ở Cửa hàng hiện đủ 2 dòng (cửa hàng luôn 2 cột); chi tiết pet không bẻ từng chữ ở khung hẹp; chữ so sánh chỉ số và bộ đồ trong chi tiết món tăng từ 10–11 lên 12 px (Will, B-K-251228-288).

## [0.8.2] · 2026-12-28
- Đua 🏁 chơi một mình: bóng ma của anh em khác nghề/giới giờ hiện đúng hình nhân vật (trước đó chỉ là khối tạm vì chỉ nạp hình nghề đang chơi); bản cập nhật không còn làm rơi tệp danh sách giọng đọc đã tải; đo lại cỡ màn không còn chạy sau khi game đã đóng (Sven, B-K-251228-289).
- Máy đã chơi bản cũ không còn kẹt hình cũ: Balo hết mất icon hàng loạt, chiêu hết hiện sai hiệu ứng (Sét Chuỗi hiện mũi tên lá). Hình atlas và giọng đọc giờ được lưu theo mã băm nội dung nên đổi hình là máy tự tải lại; hình cũ tự bị dọn khi bấm 🔄, save giữ nguyên (Brian, B-K-251228-281).
- Màn mở đầu hiện lại đủ 3 anh hùng Hộ vệ, Xạ thủ, Pháp sư (trước đó chỉ còn Pháp sư vì ảnh nhân vật đã chia trang mà màn mở đầu nạp theo tên cũ; Will B-K-251228-282).
- Thanh bộ đồ trên đầu khung nhân vật trong Balo gọn lại: mỗi bộ một chip (dấu bậc + x/12), bỏ dãy chấm mốc nên không còn tràn mép, không đè ô đồ; trên điện thoại 2 bộ xếp dọc lọt vào khoảng trống giữa hàng ô đầu; chạm vẫn mở chi tiết (Mason, B-K-251228-283).
- Bán nhanh trong Balo: món được chọn giữ đúng viền màu độ hiếm (tím, cam) thay vì viền xanh lam chung, chỉ thêm dấu ✔; nút loại Tím / Huyền thoại khi bật vẫn giữ màu độ hiếm (Mason, B-K-251228-279).
- Chơi web trên PC có tay cầm: icon nút Dừng/Balo/Gợi ý/Đèn/Máu/Dùng lớn đúng cỡ nút, nhãn phím là huy hiệu nhỏ ở góc không đè số đếm; thông báo nổi (nhặt đồ, EXP, đội cứu hộ…) nằm ngang đủ rộng thay vì cột dọc từng chữ; nút ↻ không che chữ "M" tiêu đề danh sách nhân vật (Hank, B-K-251228-280).
- Nút bình trên màn chơi chọn được loại bình: rê chuột lên nút (máy tính) hoặc giữ nút (cảm ứng) để chọn Bình hồi phục hay Bình năng lượng; nút hiện hình và số lượng loại đang chọn, bấm là dùng đúng loại đó, nhớ theo từng nhân vật, hồi chiêu bình giữ nguyên (Hank, K-251228-276).
- Nhãn tên chiêu trên nút cảm ứng không còn bị cắt "Đâm Đ.." hay tràn: tên dài xuống 2 dòng, icon thu nhỏ chút cho vừa (Sven, B-K-251228-278).
- iPhone không còn sập vì hết bộ nhớ (Sven, B-K-251228-278): chỉ nạp hình anh hùng của nghề đang chơi, rời vùng thì trả hình vùng cũ, tải 6 tệp một lúc thay vì 32; hình trong làng 416 → 261 MB, đi 5 vùng liền không còn phình tới 709 MB; xoay ngang đo lại khung chơi để không kẹt khung nhỏ.
- Kế hoạch gameplay 0.9 → 1.0 (Mia v0.04): map tuỳ chọn, nhiệm vụ nối nhau, tổ đội 6 bé, 3 nghề mới, chọn nghề tự do, chiêu Trấn Phái, Lối Chơi Bùng Nổ — chỉ tài liệu, chưa đổi game
- Kế hoạch kỹ thuật v1.04: soát "Lối Chơi Bùng Nổ" của PO (7 cỗ máy, 30 Lối, 9 vũ khí, 38 chiêu), ước công sức và lộ trình chung 0.9.0 → 1.0 (Ben, K-251228-274).
- Kế hoạch kỹ thuật v1.03: thêm nghề Dược Sĩ (độc, tăng sức cho đội), bộ đồ + vũ khí cho 4 hệ mới, tổ đội tối đa 6 bé kèm ước sức chịu của máy chủ (Ben, K-251228-274).
- Kế hoạch kỹ thuật v1.02: 2 nghề mới đổi thành Sát Thủ (tàng hình) và Người Gọi Thú (gọi thú đánh cùng), thêm hệ Ám và Động vật (Ben, K-251228-274).
- Kế hoạch kỹ thuật v1.01: soát bản kế hoạch của PO (ước công sức cho từng ý, kể cả 8 ý kết hợp 3 dòng game), cây trấn phái theo luật mới 8 điểm tiêu tự chọn (Ben, K-251228-274).
- Kế hoạch kỹ thuật cho đợt gameplay mới (chưa đổi game): bản đồ đổi hình, nhiệm vụ nối chuỗi và nhiệm vụ cùng đội, 2 nghề + hệ mới, chọn nhân vật và đổi nghề, cây trấn phái 8 điểm (Ben, K-251228-274, Docs/tech/GAMEPLAY-NEXT-TECH.md).
- Đề xuất "bộ trang trí map": dùng lại 13 mẫu map thiết kế ban đầu chưa dùng làm giao diện map cho bé tự chọn, gợi ý làm trước 4 bộ Neon / Robot / Pha Lê / Căn Cứ Cây (chỉ tài liệu + ảnh ghép, chưa đổi game; Heather K-251228-275).

## [0.8.1] · 2026-12-28
- Ca kiểm chơi chung 3 người hết lúc đỏ lúc xanh (không đổi game, chỉ sửa kiểm thử, Justin B-K-251228-271): chờ bé ngã tự dậy trước khi hạ quái (bé ngã không được ghi công là đúng luật), khoá đòn quái từ đầu, thử lại phím Giúp theo bình chưa bị trừ thay vì máu (máu tự hồi), thử lại phím đánh khi máy tải nặng nuốt phím.
- Bạn vào giữa ván (bấm ✔) không còn làm ván báo lỗi: thẻ tên/vòng chân và hình của bạn mới được dựng ngay khi có chỗ mới, camera chỉ bám sau khi hình đã có (Hank, B-K-251228-270).
- Sửa 2 ca kiểm chơi chung bị đỏ oan (không đổi game): thẻ hướng dẫn Giúp/Đỡ dậy cho máy chưa xem, nút Giúp hiện cả trên máy tính, chờ theo điều kiện khi máy tải nặng; thêm ca kiểm chọn món thật trong túi ở làng chung (Hank, B-K-251228-269).
- Điện thoại ngang thấp (812×375, 640×360, 800×360, 904×360): 12 ô trang bị trong Balo không còn đè nhau (xếp 2 cột mỗi bên), Cài đặt 812×375 hết cuộn dọc; bài kiểm Cửa hàng dùng món bộ nhiều dòng cố định thay vì món ngẫu nhiên (Sven, B-K-251228-266).
- Cửa hàng: khung chi tiết món trên điện thoại ngang (667×375, 844×390) không còn cuộn dọc, bảng so đồ gọn một dòng ⚡ + "Mặc được" (Sven, B-K-251228-263).
- Sửa 17 lỗi UI iPhone ngang đợt 2: bảng chỉ số đồ thẳng cột + icon so sánh, dòng tổng búp bê không bị cắt, Tạm dừng hàng nút đều, Cài đặt hết nhãn trùng, màn thắng tiêu đề gọn, đồng xu thưởng thành icon vàng, thẻ vùng Hành trình không lấy lượt dở vùng khác, Cẩm nang tên thẻ 2 dòng, Sưu tập ẩn thanh trống (Sven, K-251228-245).
- 📜 Đặc tả đồ rơi từ quái tinh anh và boss vùng: nhiều món hơn theo mức ⭐ Dễ/Vừa/Khó, boss lần đầu chắc có đồ Tím trở lên, cứ vài lần hạ boss không thấy đồ cam thì chắc chắn rơi 1 món Huyền thoại hợp nghề (chỉ tài liệu, chưa đổi game) (Mia, K-251228-248)
- 🐉 Bản 3D: tinh anh Khó/Rất khó giờ rơi đồ theo bảng ⭐ nhiệm vụ như bản 2D, không còn luôn tính Dễ (Charlie, B-K-251228-252)
- 🟠 Bật bảng rơi đồ mới: sau khi hạ boss hiện dải chấm cam đếm tới lần chắc chắn ra đồ Huyền thoại (đủ chấm thì nhấp nhẹ, giảm chuyển động thì đứng yên), cũng hiện ở bảng chọn độ khó vào phòng boss; tinh anh tính theo mức ⭐ nhiệm vụ (Charlie, K-251228-251)
- 🎁 Đồ rơi từ quái tinh anh và boss nhiều hơn, tốt hơn theo mức ⭐ (boss lần đầu luôn có món Tím trở lên); đánh boss nhiều lần mà chưa ra đồ cam thì tới lần thứ 5/4/3 (Dễ/Vừa/Khó) chắc chắn rơi 1 món Huyền thoại hợp nghề và đúng loại vũ khí đang cầm, mỗi bé đếm riêng. Đang tắt sau cờ `lootLive`, chưa hiện dải chấm (Justin, K-251228-250)
- 🎨 Vẽ mẫu màn LAN xã hội (chưa code): thẻ xem bạn (đồ mặc, ⚡, chỉ số, nút Mời/Đổi), khung lời mời ✔/✖, cửa sổ đổi đồ 2 bên 20 ô + bàn số vàng, ổ khóa khi xác nhận, vòng đếm 10 s và nút Hủy to; đủ khổ điện thoại và iPad (Dom, K-251228-SOC-D).
- 📝 Viết yêu cầu 0.8.1 "LAN xã hội" (chưa code): thấy nhau mọi nơi, chạm bạn xem trang bị/⚡/chỉ số, mời vào tổ, giao dịch 2 bên (20 ô đồ + vàng, xác nhận khóa, đếm 10 s, rớt mạng thì hủy không mất đồ); không có chat (Celine, K-251228-249).
- 🔁 Hai bé bấm 🔁 mời nhau cùng lúc thì chỉ mở đúng một cửa sổ đổi đồ cho cả hai (trước đó nhiều lần không mở được cửa sổ nào) (Justin, B-K-251228-262)
- 🛠️ Sửa lỗi nghiệm thu LAN: bạn thứ 3 vào ván không còn báo lỗi, chạm chọn đúng bạn gần nhất (chạm ≤ 10 px, ≤ 300 ms), ➕ trên thẻ hiện 👑 cho bé không phải đội trưởng, máy cũ hiện ➕ xám 🔄, nút 🔁 xám 🔒 khi phụ huynh tắt và xám ⏳ khi bên kia đang đổi (Hank, B-K-251228-261)
- ➕ Thẻ thông tin bạn: nút Mời dùng đúng cổng mời tổ (👑 chỉ đội trưởng, 🚫 đã chung tổ/tổ đủ, 🔄 máy cũ, ⏳ đang chờ) và bấm là gửi lời mời (Hank, K-251228-SOC-9)
- 🔁 Ở làng chung, chạm bạn rồi bấm 🔁 Đổi thì mở cửa sổ đổi đồ cho cả hai bé (trong ván chiến đấu vẫn xám ⚔); đổi đồ ở sảnh như cũ (Hank, K-251228-SOC-9)
- 🪪 Chạm vào bạn cùng chơi trong ván chung thì hiện thẻ thông tin: 10 ô đồ đang mặc, ⚡ Chiến lực, chỉ số (không vàng, balo, thú cưng); bạn dùng máy cũ thì hiện 📵; nút ➕ Mời và 🔁 Đổi xám chờ luồng mời và cửa sổ đổi đồ (Hank, K-251228-SOC-5)
- 🔁 Cửa sổ đổi đồ mới: 3 cột mình · nút giữa · bạn, 20 ô mỗi bên + ô vàng bấm bàn số, chọn đồ từ Balo (món đang mặc/khóa xám), ✔ khóa, vòng đếm 10 giây, ✖ Hủy mở khóa, bên kia đổi thì ✔ bị bỏ; bỏ màn đổi đồ cũ chọn giá 3 bậc (Sven, K-251228-SOC-6).
- ➕ Mời vào tổ: đội trưởng bấm ➕ ở bạn đang chờ → bạn thấy khung 👑➕ với ✔/✖ (30 giây tự đóng); ✔ thì vào ván, ✖ hoặc hết giờ thì đội trưởng thấy ✖/⌛ và mời lại được; máy bản cũ không nhận lời mời (Will, K-251228-SOC-7)
- 🔁 (Nền cửa sổ đổi đồ) Sửa lỗ hở: nếu bên kia vừa đổi đồ/vàng đúng lúc mình bấm ✔ thì ✔ đó bị từ chối (mình phải ✔ lại sau khi thấy thay đổi), không còn khóa nhầm phần đã bị sửa (Justin, K-251228-254).
- 🔁 (Nền cửa sổ đổi đồ, chưa có giao diện) Máy chủ phòng điều phối cửa sổ đổi đồ hai bên: mở rỗng, đặt/bớt tới 20 món + vàng, ✔ khóa, bên kia sửa thì ✔ bị xóa, cả hai ✔ thì đếm 10 giây rồi mới giữ chỗ và đổi; hủy trong 10 giây mở khóa cả hai; rớt mạng thì hủy, đồ và vàng nguyên vẹn; phòng có máy bản cũ không mở được (Justin, K-251228-SOC-3).
- 🪪 (Nền thẻ thông tin, chưa có giao diện) Máy trả lời khi bạn chạm xem: gửi đồ đang mặc, ⚡ Chiến lực, cấp, nghề và chỉ số của mình — không vàng, balo, pet hay tên thật; máy nhận kiểm lại từng món, hỏi dồn thì bỏ bớt (Justin, K-251228-SOC-4).
- 🌐 (Nền bạn bè trong phòng, chưa có giao diện) Giao thức phòng lên bản 6: thêm tin xem thẻ thông tin bạn, mời vào tổ và cửa sổ đổi đồ hai bên (không có chữ tự do, không chat); máy bản 5 vẫn vào phòng và chơi như cũ nhưng chưa đổi đồ được (Justin, K-251228-SOC-2).
- 🔁 (Nền đổi đồ) Sửa sau soát: đổi 5 lấy 5 khi balo đầy giờ được, chỗ nhận đồ giữ từ lúc chuẩn bị nên bên chốt sau không bị kẹt "Balo đầy" làm lệch hai bên, và phòng lẫn máy bản cũ không đổi đồ được.
- 🏘️ Làng chung: cả đội đi lại thấy nhau trong cùng một làng (NPC giữ chỗ, không lộ tiến độ bé khác); cửa hàng, nhiệm vụ, cổng chỉ mở trên máy bé đang đứng ở đó (Will, K-251227-223 bước 6)
- 🏡 "Về làng" cả đội đưa mọi bạn vào cùng một ván làng khi tất cả dùng bản mới; có máy cũ thì mỗi bé về làng riêng như trước (Will, K-251227-223 bước 5)
- ➕ Đội trưởng thấy bạn đang chờ (⏳) ở phòng đang chơi và bấm nút ➕ để đưa bạn vào ván; chỉ hiện khi bạn dùng bản mới, nút ≥ 44 px (Will, K-251227-223 bước 4)
- 🤝 Bạn vào phòng đang chơi có thể được đội trưởng đưa vào ván: cả đội thấy đủ 3 bạn; máy bản cũ vẫn chơi như trước, và giao dịch tự đóng khi trong phòng còn máy bản cũ để không nhân đôi đồ (Justin, K-251227-222 bước 3)
- 🧩 Ván chơi chung giờ có thể thêm một bạn vào giữa chừng: bạn mới đứng ở dấu an toàn của đội trưởng, quái sinh sau mạnh theo số người mới, người đang chơi không bị ảnh hưởng (Justin, K-251227-222 bước 2)
- 🌐 Chuẩn bị cho "vào giữa ván": giao thức phòng lên bản 5 (máy báo thêm cờ tính năng, host báo chỗ mới cho cả đội); máy bản cũ vẫn chơi được, chưa có gì thay đổi khi chơi (Justin, K-251227-222 bước 1)
- 🔁 (Nền đổi đồ, chưa có giao diện) Luật giao dịch mới của Harry: mỗi bên đặt tối đa 20 món cùng vàng tự do (bỏ 3 bậc giá), đếm ngược 10 giây thay 5 giây, kiểm vàng khả dụng, thêm máy trạng thái chỉnh/khóa/hủy (Justin, K-251228-SOC-1)

## [0.8.0] · 2026-12-28
- 🔀 Gộp 0.7.14 vào nhánh 0.8 (Bán nhanh chọn theo loại, bảng so sánh đồ, giao diện vừa mọi cỡ màn, chip 💡 Gợi ý giữ nguyên)

- Sửa 2 bài kiểm Balo cho khớp bản hiện tại: thanh công cụ có 4 nút (thêm chip 💡 Gợi ý đã chốt K-225) và Bán nhanh tick màu rồi xác nhận; game không đổi (Sven, K-251228-255)
- Nối 18 icon lô 1 vào màn: nhóm/thanh công cụ Balo, dấu so ⚡ Chiến lực (Balo + bảng so đồ), icon NPC trên bản đồ nhỏ/lớn — hết emoji, hết chữ "RECEIPT" (Sven, K-251228-245).
- ⚖️ So đồ ngay khi chọn món ở Cửa hàng và Balo: hiện ⚡ Chiến lực trước → sau, chỉ số nào tăng (xanh ▲) hay giảm (đỏ ▼), bộ đồ bị phá 💔 hay thêm ✨, và ✅ mặc được hay 🚫 lý do (Hank, K-251228-246)
- 🔀 Gộp các sửa của 0.7.9–0.7.13 vào lô 0.8.x (boss % máu, giáp, hồi; bình 25 giây; bớt giật khi bắn chiêu liên tục)
- 📖 Đổi dạng chiêu thật dễ: ở làng có nút 📖 to cạnh các nút chiêu, bấm một cái là mở ngay bảng chọn dạng chiêu (chỉ hiện khi bé đã học ít nhất 1 dạng 2); đang ở ngoài làng thì nút nằm trong màn Tạm dừng, mờ kèm nhắc "về làng để đổi" (Charlie, K-251228-242)
- Lâu Đài Nhật Nguyệt: sàn lại chỉ có kim cương vàng mỗi 3 ô (bản art Full HD lỡ vẽ lại kim cương lên ô trơn); sửa ở nguồn vẽ để lần dựng sau không mất (Heather, B-K-251227-208-1).
- 📦 Vật nhặt trên map có hình riêng, không còn thùng "chữ thập" dễ nhầm là hồi máu: chìa cửa phụ, mảnh bảng chỉ đường, cuộn bản vẽ, đĩa bản ghi, bánh răng sửa chữa, bánh xe, bó ván, lá thư, kiện hàng, ngọc năng lượng; thùng vật tư mang dáng từng vùng (gỗ lá Rừng, pha lê Mỏ, thùng phuy Đầm, đồng Thành Cổ, vàng Lâu Đài) và cờ ga cho xe hộ tống (Heather, K-251227-192)
- 🛡️ Mỗi bộ đồ có hình riêng: Vệ Binh Bình Minh (giáp vuông, tia nắng), Lữ Khách Gió (vây vuốt ngược, vệt gió), Tinh Tú (chóp nhọn, sao và trăng) đủ 8 món, cùng nhẫn riêng cho 5 bộ vùng và khiên Vệ Binh mới; vẽ sẵn áo choàng cho 8 bộ và áo choàng thường; nhìn ô Balo là biết món thuộc bộ nào (Dom, K-251227-188)
- 🗡️ 55 vũ khí và khiên của bộ có hình riêng theo kiểu từng bộ (tia nắng, vây gió, sao, rêu, pha lê, ống lọc, bánh răng, nhật nguyệt), không còn dùng hình vũ khí chung (Dom K-251227-211).
- ⚔️ Bộ đồ có cả vũ khí và khiên của bộ (Kiếm/Búa, Súng/Cung/Nỏ/Pháo tia sáng, Gậy/Quyền trượng + Khiên; vũ khí 2 tay tính 2 món bộ), số hiệu ứng bộ mới không bao giờ thấp hơn trước khi cùng màu (mốc 2/4/6 giữ nguyên, thêm mốc 8/10/12 và thưởng màu) (Sven, K-251227-202)
- ⭐ Bộ đồ tính theo MÀU: bộ chỉ mạnh theo màu thấp nhất trong số món tốt nhất (Xanh ◆, Tím ⬢, Hoàng kim ★, Huyền thoại 👑; mốc 2 món +2/3/4/5%), bảng bộ luôn hiện đủ 6 mốc (chưa đạt thì khoá mờ), dấu màu + biểu tượng ở thẻ đồ, búp bê, thông tin món và so sánh cửa hàng. Thêm ô Áo choàng và Nhẫn thứ 2 (bộ đủ 12 món); vũ khí 2 tay của bộ tính 2 món đúng màu của nó; bản lưu cũ vẫn nạp được, không mất đồ (Sven, K-251227-189)

- ⚔️ Chiêu đang vung mà bị quái đánh trúng (chiêu bị ngắt, mất hiệu ứng) giờ được trả lại mana và hồi chiêu, bé thử tung lại ngay sau khi né (Charlie, B-K-251227-200-1)
- Thêm bài kiểm tra hiệu ứng riêng của Búa K, Súng L, Nỏ Space ở phím, tay cầm, cảm ứng; tìm ra chiêu mất hiệu ứng vì quái đánh trúng lúc đang vung (Brian, B-K-251227-200-1).
- ✏️ Đổi tên 7 chiêu cho hợp vũ khí và ngắn gọn: Nện Đất → Dậm Đất, Địa Chấn (Búa) → Búa Địa Chấn, Hộ Thần Ánh Sáng → Hộ Thần Sáng, Cầu/Núi Lửa/Thiên Lôi Khổng Lồ → … Lớn, Dây Trói Năng Lượng → Trói Năng Lượng (Brian, K-251227-215)
- 🎒 Mặc vũ khí khác khi đang trong ván (mở Balo → Mặc vào): nhân vật cầm vũ khí mới và ô chiêu đổi theo ngay, có máy kiểm tự động Búa ↔ Kiếm (Charlie, K-251227-199, BUG-K184-01)
- 🖼️ Kho chiêu: ô danh sách của chiêu đang dùng dạng 2 giờ hiện icon dạng 2 có huy hiệu số 2, giống ô chọn 1-2-3 (Charlie, K-251227-199)
- 🔒 Cầm vũ khí nào chỉ tung được chiêu của vũ khí đó: lệnh tung chặn chiêu Búa khi đang cầm Kiếm (và ngược lại), cả bàn phím, cảm ứng và tay cầm (Charlie, K-251227-199)
- 📋 Bảng chiêu theo vũ khí (Hộ vệ Kiếm/Búa, Pháp sư Gậy 1 tay/Gậy 2 tay, Xạ thủ Cung/Súng/Nỏ/Pháo): mỗi vũ khí đủ mọi hệ × 5 chiêu mở ở cấp 10/20/30/40/50, không thiếu chiêu nào; có máy kiểm tự động (Charlie, K-251227-199)
- 🏡 Ở làng không còn hiện nhầm dấu "🌀 Mê cung tự do" còn sót từ ván trước trên khung Mục tiêu.
- 📖 22 dạng 2 cho chiêu theo vũ khí (Búa 4, Gậy 2 tay 6, Súng 4, Nỏ 4, Pháo 4, mốc cấp 10 và 20): mở bằng sách biến thể như bộ chiêu gốc, đổi dạng ở làng ngay trong Balo → Sách (Charlie, K-251227-183)
- 🦸 Tung chiêu có động tác riêng cho 5 vũ khí (trước đây mượn đòn đánh thường): Sữa cầm Búa dồn lực giơ búa cao rồi vung tròn quanh người; Kem cầm Gậy 2 tay giơ hai tay vẽ vòng phép trên đầu; Bơ cầm Súng / Nỏ / Pháo đứng tấn ngắm, nạp vòng sáng rồi giật lùi mạnh khi bắn. Đủ 4 hướng, cả nhân vật nam và nữ (Dom, K-251227-180)
- 🎨 Mọi chiêu đều có icon riêng: đã soát cả 130 chiêu (gồm 22 dạng 2 của chiêu theo vũ khí), không còn chiêu nào mượn hình. 22 dạng 2 của Búa, Gậy 2 tay, Súng, Nỏ, Pháo có icon mới kèm huy hiệu số 2 màu hồng ở góc để bé phân biệt với chiêu gốc (Heather, K-251227-182)

- 🔨🏹 Đã nối hình riêng cho 55 chiêu theo vũ khí vào trận: Sữa cầm Búa, Kem cầm Gậy 2 tay, Bơ cầm Súng / Nỏ / Pháo tung chiêu là thấy hình mới (khiên, đòn nện, đạn, bẫy trói, tường, lao); trói bằng Súng / Nỏ / Pháo có dây quấn riêng trên quái đúng thời gian trói (Charlie, K-251227-176)
- 🔨 25 chiêu của Sữa cầm Búa và Kem cầm Gậy 2 tay có hình riêng: Búa là tấm thép / mảng đất nặng, vòng chấn rộng và sao choáng; Gậy là cầu phép to bay chậm có vòng phép quay, nổ lớn. Đã vẽ xong (31 hình động), chờ nối vào trận (Heather, K-251227-169)
- 🏹 30 chiêu của Bơ khi cầm Súng, Nỏ hay Pháo tia sáng có hình riêng: Súng bắn nhiều viên nhỏ nhanh, Nỏ là mũi nặng với bẫy/trói rộng có cọc cắm đất, Pháo là năng lượng cyan nổ lan và lưới sáng; màu lá/gió như chiêu gốc. Đã vẽ xong, chờ Dev nối vào trận (Dom, K-251227-170)
- 🎨 Full HD: 20 loại quái và 5 boss có thân đổ khối sáng trên – tối dưới, 12 NPC làng có viền mực mịn kèm đổ khối và ánh viền như Bơ/Sữa/Kem; mắt và vạch neon giữ nguyên, kích thước và vùng trúng không đổi (tải thêm khoảng 4 MB ảnh) (Dom, K-251227-165, IN-53b lô 3)
- 🏹 Đạn và hình trúng riêng cho Bơ cầm Nỏ (tên thép ngắn dày, trúng thì xuyên qua) và Pháo tia sáng (đạn năng lượng cyan to, trúng thì nổ lan): đã vẽ xong, chờ Dev nối vào trận (Heather, K-251227-166)
- 🎒 Balo trên điện thoại ngang: bảng Sắp xếp xếp 2 cột, bảng Bán nhanh có tiêu đề "Bán nhanh" và ô chọn rõ ràng; nút Xong / Xác nhận bán luôn nằm trong màn, không phải cuộn (UR-09, UR-10; Hank, K-251227-163)
- 🖼️ Ảnh 6 vùng trong màn Hành trình chụp lại nét gấp 4 (1152×768, mỗi ảnh 21–34 KB): thẻ vùng to trên máy tính không còn mờ nhoè (Dom, K-251227-160, IN-53b lô 2)
- 🎨 30 icon chiêu riêng cho Bơ cầm Súng, Nỏ và Pháo tia sáng: giữ hình chiêu gốc, góc dưới trái có dấu vũ khí (nòng súng / cánh nỏ / nòng pháo sáng). Đã vào bảng icon, chờ Dev ưu tiên hiện icon riêng (Heather, K-251227-162)
- ⚔️ Bơ cầm Pháo và Nỏ giờ có dáng đứng, chạy, bắn riêng (không còn mượn dáng Cung và Quyền trượng) (Hank, K-251227-159)
- 🎨 Full HD: Bơ, Sữa, Kem (nam và nữ, mọi động tác) và chân dung của 3 bạn có giáp đổ khối, ánh viền sáng và viền mực mịn hơn, nhìn rõ nét trên màn máy tính. Bơ có thêm động tác cầm Pháo (vác, bắn khựng giật lùi, khói nòng) và cầm Nỏ (giương ngang, bật dây, kéo dây nạp tên), chờ Dev nối vào trận. Bảng soát Full HD và kế hoạch các lô ở Docs/design/FULLHD-ART.md (Dom, K-251227-153, IN-53b/IN-60)
- ✨ 16 chiêu (Lao Kim, Khiên Neo, Cầu Lửa, Tia Sét, Lửa Nảy, Vòng Băng, Tường Băng, Sóng Nước, Mưa Sét, Thiên Lôi, Tên Xuyên Lá, Tên Gió, Bẫy Dây Leo, Dây Trói, Mưa Tên Gió, Rừng Gai) nay phát hiệu ứng riêng của mình trong trận, và Balo → Sách hiện icon riêng cho những chiêu đã vẽ icon (chiêu chưa có icon vẫn dùng hình cũ).
- 🎨 Vẽ 25 icon riêng cho bộ chiêu theo vũ khí: 10 chiêu Hộ vệ cầm Búa (đầu búa khối nặng) và 15 chiêu Phù thuỷ cầm Gậy 2 tay (cầu phép to), cùng họ với icon chiêu gốc nhưng nhìn là biết vũ khí; chờ Dev cho chiêu dùng icon mới (Heather, K-251227-157, IN-59)
- 🎖️ Bộ trang bị theo màu: Rêu + Pha Lê = Xanh, 3 bộ nghề + Sương Mù = Tím, Bánh Răng + Nhật Nguyệt = Cam; mỗi màu một bảng thưởng mốc 2/4/6/8 (Cam mạnh nhất), Nhẫn nay thuộc bộ nên đủ 8 món; Balo hiện màu bộ và "mốc kế" (Sven, K-251227-156, IN-45 pha 1)
- 🎨 Vẽ lại nút điều khiển cho màn Full HD (viền sáng, hình to, nét rõ: Dùng, Giúp bạn, Đèn, Dừng, Balo, Gợi ý, bình máu/mana), thêm 22 hiệu ứng riêng cho 16 chiêu và 15 icon riêng cho chiêu đang dùng lại icon cũ (Heather, K-251227-154)
- ⚔️ Nối hiệu ứng vũ khí vào trận: Kiếm có vệt chém + dấu chém khi trúng, Búa có vệt vung + nện đất (cả khi đánh trượt) + hình trúng, Gậy 1 tay bắn tia kim, Gậy 2 tay bắn cầu phép to nổ nhỏ; Xạ thủ cầm pháo giữ cầu cũ (Charlie, K-251227-147, IN-58)
- ⚔️ Hiệu ứng đánh thường theo vũ khí: vẽ 9 clip mới (43 khung) — Hộ vệ cầm Kiếm có vệt chém xanh nhanh gọn, cầm Búa có vệt vung nặng + nện đất sóng chấn, đá, bụi; Phù thuỷ cầm Gậy 1 tay bắn tia kim nhỏ nhanh, Gậy 2 tay bắn cầu phép to chậm nổ vùng nhỏ; mỗi loại có hình trúng riêng, giống cách Súng và Cung đã khác nhau; chờ Dev nối vào trận (Dom, K-251227-146, IN-58).
- Chiêu riêng dùng hình mới thay hình mượn: Mưa Lửa, Núi Lửa, Bão Lửa, Lốc Xoáy, Bão Gió, Bão Tuyết, Khiên Sao (cả tia trả đòn), Giáp Đá, Hộ Thần, Núi Chắn, Nện Đất, Chém Kim, Động Đất, Tường Đá, Tia Băng (cả lúc trúng), Sét Chuỗi, Lưới Điện, Hạt Nổ (cả vụ nổ), Tên Chẻ Ba (Charlie, K-251227-145, IN-41a)
- ✨ Hiệu ứng chiêu riêng lô 1: vẽ mới 23 clip cho 19 chiêu (Mưa Lửa, Núi Lửa, Lốc Xoáy, Bão Gió, Khiên Sao, Giáp Đá, Nện Đất, Tường Đá, Chém Kim, Động Đất, Hộ Thần Ánh Sáng, Núi Chắn, Tia Băng, Sét Chuỗi, Lưới Điện, Bão Lửa, Bão Tuyết, Hạt Nổ, Tên Chẻ Ba) thay cho hiệu ứng mượn; chuẩn màu 7 hệ ở Docs/design/SKILL-VFX.md; chờ Dev nối vào trận (Dom, IN-41a).
- 📖 Nâng bậc chiêu rõ hơn: hiện số trang sách có/cần (xanh đủ, đỏ thiếu), so chiêu bậc này với bậc kế (hồi chiêu, sát thương…), cách kiếm trang và bậc tối đa ⭐3;
- 🗺️ Bấm khung nhiệm vụ: mở bản đồ màn đang chơi (tên màn, x/y, chấm bé + lối thoát) kèm các cửa 🚪 sang bản đồ đã mở — chọn cửa rồi bấm ▶ Đi để đổi màn nhanh; thắng màn cốt truyện thì ▶ Chơi tiếp vào thẳng màn cốt truyện kế (chưa đủ cấp hoặc tới boss thì về Hành trình) (Hank, IN-40).
- 👾 Quái thường mạnh gấp ba khi chơi một mình: máu ×3, đánh đau ×3, chạy nhanh và nhận ra bé nhanh hơn ×1,25 (boss và quái tinh anh giữ nguyên; chơi chung giữ như cũ; số chỉnh ở `creepLiveScale` trong combat.json) (Justin, IN-50).
- Soát giao diện trên iPhone 14 Pro Max nằm ngang (31 lỗi, ưu tiên khung chi tiết đồ trong Balo) và vẽ 18 icon mới kiểu giáp anh hùng thay emoji ở Balo, mũi tên so Chiến lực, icon NPC — chưa thay vào màn, Dev sẽ nối (Dom, IN-37, IN-38).
- 🌙 Ban đêm tối hẳn: chỉ thấy quanh bé khoảng 2 ô; đèn lồng (+3 ô) và pet (vùng sáng ×1,5) soi xa hơn, ngày và đêm khác nhau rõ (Sven, IN-46).
- Bản đồ nhỏ ở làng hiện đúng icon NPC (🛒 🔨 ❗ …); khung nhân vật có ⚡ Chiến lực, bấm vào mở bảng nhân vật: 3 ô chiêu đổi được tại chỗ, chỉ số, và hướng dẫn chiêu ngắn (mốc cấp mở chiêu, chọn 1 hệ, hồi chiêu/mana).
- 📜 Thấy rõ đang ở màn nào: trong mê cung hiện tên màn cốt truyện + "Màn x/y" của vùng; Hành trình có nút 📜 x/y mở danh sách 8 màn (✓ đã qua, ▶ đang tới); màn thắng nói rõ "Đã hoàn thành <tên màn>" hoặc "Mê cung tự do · không tính cốt truyện" kèm 📜 x/y (Hank, IN-34).
- 🔎 Có sẵn phép so một món với món đang mặc cùng ô (chênh từng chỉ số, Chiến lực, bộ bị phá/thêm, có mặc được không) để Cửa hàng và Balo hiện bảng so sánh; chưa có giao diện (Justin, IN-44).
- 🎒 Balo gọn lại: chỉ 3 nút (Sắp xếp · 💰 Bán nhanh · Tự mặc đồ); Sắp xếp là một nút mở bảng chọn kiểu (mới nhất/loại/độ hiếm/cấp/tên) + chiều ↑↓; mỗi món có dấu ↑ xanh/＝/↓ đỏ so Chiến lực nếu mặc thay; Bán nhanh: tick màu → tự chọn món → bỏ chọn món muốn giữ → xác nhận; cài tự bán khi nhặt đồ chuyển sang ⚙️ Cài đặt (Brian, IN-30/33/35).
- 📝 Kiểm kê hiệu ứng 35 chiêu nghề để vẽ hiệu ứng riêng (chưa chiêu nào có hiệu ứng riêng) + thêm bài kiểm khẳng định lên cấp 10/20/30/40/50 mở chiêu mốc của mọi dòng nghề cùng lúc (Justin, IN-41).
- 📝 "Chữ đầy đủ ở mục tiêu" bật sẵn cho mọi máy, kể cả máy đã lưu cài đặt cũ: mở game là thấy câu nhiệm vụ đầy đủ (vẫn tắt được trong Cài đặt) (Jarvis, IN-39).
- 🐾 Màn thú cưng: chọn pet là hiện khung chi tiết bên cạnh, có hình pet tự xoay vòng, chỉ số, cách di chuyển và đã lớn lên mấy sao (IN-36).
- 🛡️ Tự mặc đồ giờ chỉ so tổng Chiến lực (đồ + nghề + cấp + hiệu ứng bộ): món cam/tím/xanh lẻ hay vũ khí 2 tay mạnh hơn vẫn được mặc thay, không còn bị chặn vì vỡ bộ (Justin, K-251227-127).
- 📝 Ghi tiến độ 0.7.0 vào PROGRESS.

## [0.7.14] · 2026-12-28
- 💰 Bán nhanh: bấm loại Thường / Tốt / Tím / Huyền thoại (hiện số món đang có) để chọn cả loại, chạm từng món để bỏ chọn, rồi ✓ Xác nhận bán đúng những món đang chọn; đồ đang mặc, khoá, ★ ưa thích không bao giờ bị chọn (Brian, K-251228-247)
- iPad và máy tính dùng chung giao diện như điện thoại xoay ngang: Balo có búp bê, cửa hàng thẻ to, HUD, camera và nút bấm phóng theo màn, iPad 4:3 lấp đầy màn, ẩn chú thích phím trên máy cảm ứng (K-251228-244)
- Đồng bộ tài khoản: khi máy chủ báo lạc token mà bản trên máy chủ vừa cao hơn thì kéo về thay vì đè; so tiến độ theo số nhiệm vụ đã xong thay vì số cờ (Sven, Ben soát B-241)
- Sửa lỗi đồng bộ: máy đang mở game không còn ghi đè bản cao cấp hơn trên máy chủ (cấp 20 bị đẩy lại về 11) — khi hai bản lệch nhau, bản có cấp/EXP/nhiệm vụ cao hơn được giữ (B-K-251227-241).
- Sửa kịch bản chạm thử trên điện thoại: nút chiêu K/L/␣ trong game vẫn bấm ra đòn bình thường, lỗi nằm ở kịch bản giả lập ngón tay (nhả cả hai ngón cùng lúc nên nút chiêu tưởng là giữ lâu) (Sven, K-251228-257)

## [0.7.13] · 2026-12-28
- Nhìn thấy giáp của boss: vòng vàng quanh boss khi bất tử (vòng mảnh khi sắp bật), chữ 🛡 khi đánh trúng giáp, và số xanh "+N" nổi lên khi boss hồi máu (K-251227-235).

## [0.7.12] · 2026-12-28
- Boss biết gọi giáp 🛡 (báo trước, rồi vài giây không bị thương) và tự hồi máu khi bạn ngừng đánh 3 giây; ở mức Khó càng nhanh (K-251227-234).
- Sửa game giật dần khi bé đánh quái liên tục: xác quái đã gục không còn bị vẽ lại mỗi khung hình nữa (B-K-251227-240).

## [0.7.11] · 2026-12-27
- Bình máu hồi chiêu 25 giây (trước 30 giây), tính theo giờ thật nên máy giật cũng không chờ quá 30 giây; vòng hồi chiêu trên nút khớp (K-251227-236).

- 💥 Boss đánh đau thật: một chiêu mất 20% máu (Vừa 25%, Khó 30%), đòn nặng 💨 35–45%, đòn thường 6–10%; đòn thường của boss luôn mạnh hơn quái mạnh nhất cùng vùng, quái tinh anh đau hơn quái thường; khiên vẫn đỡ bớt, đòn ‼️ vẫn phải né (Charlie, K-251227-233)
- 🩹 Bé ngã thì boss hồi 20% máu (Vừa 25%, Khó 30%; chơi đội cách nhau ít nhất 10 giây) (Charlie, K-251227-233)
- ⚔️ Boss ra combo 3 đòn liên tiếp (đòn 1–2 báo nhanh, đòn 3 mạnh báo lâu hơn; mỗi 10 giây, Vừa 8, Khó 6), đánh nhanh hơn và chạy nhanh hơn; trong phòng boss bé không tự hồi máu, chỉ hồi bằng bình máu (Charlie, K-251227-237)

## [0.7.10] · 2026-12-27

- Sửa nút nhỏ trên điện thoại: 5 tab con Bộ sưu tập và nút bộ đồ ở ô nhân vật nay cao đủ 44 px, dễ bấm cho trẻ (Mason, K-251227-231).
- Chọn mức boss ⭐ Dễ / ⭐⭐ Vừa / ⭐⭐⭐ Khó: một mình chọn ở Hành trình; chơi đội thì đội trưởng chọn, bạn khác chỉ xem; khóa khi bắt đầu đếm 3-2-1 (Charlie, K-251227-221)
- ⏱️ Đòn chí tử của boss có hồi chiêu (Dễ 12 giây, Vừa 10, Khó 8), đòn đến sớm chỉ là đòn mạnh; đi đội 3 người quái bớt trâu hơn nữa (Justin, K-251227-220 bước 4)
- 👥 Đi đội 2 người ở Đầm lầy đỡ khó hơn hẳn (quái bớt trâu khi đi đội, bot thắng 2/3 ván); tài liệu cân bằng ghi số đo độ khó boss Dễ/Vừa/Khó (Justin, K-251227-220 bước 3)
- ⭐ Độ khó boss Dễ / Vừa / Khó: Vừa và Khó boss nhiều máu và đau hơn, báo trước ngắn hơn, cuối pha vô địch có nhiều vòng đỏ chí tử hơn (đội thì vòng đỏ rơi dưới chân từng bạn); mức Dễ giữ như hiện tại (Justin, K-251227-220 bước 2)
- 👥 Chơi đội bớt bị vây: số quái chỉ ×1,5 (2 người) / ×2 (3 người), quái chỉ nhanh hơn khi đi một mình; khiên Hộ vệ đỡ đòn mạnh 💨 nhận 70% (Justin, K-251227-220 bước 1)
- 📊 Thêm số đo đội 2 và 3 người ở Rừng/Đầm trước và sau khi quái mạnh lên (chỉ tài liệu, chưa đổi độ khó) (Justin, K-251227-214 bước 5)
- 💨 Quái mạnh đánh đau gấp đôi nhưng báo trước rõ hơn (700–1100 ms theo loại), boss đánh đau hơn (trần 60% máu mỗi đòn), cuối pha vô địch boss tung vòng đỏ chí tử rồi lộ lõi cho bé đánh đau ×1,5; quái đỡ gắt hơn với Xạ thủ/Pháp sư (Justin, K-251227-214 bước 4)
- QA: ca điện thoại 667×375 đỏ ở Bộ sưu tập do 5 nút tab con cao 42 px (< 44 px), không phải lỗi font hay kỳ vọng cũ; có số đo cho Dev ở Docs/qa/B228-RESULT.md (K-251227-228).
- HUD trên điện thoại nhỏ: chữ EXP và số ⚡ chiến lực không còn nhỏ hơn 11 px (trước đây co còn khoảng 9 px).
- Kiểm lại ca "bình máu hiện vòng hồi chiêu" khi máy nghẽn: chạy 38 lượt đều xanh, chưa tái hiện lỗi chập chờn (Tiara, K-229).

## [0.7.9] · 2026-12-27
- Ô ⚡ chiến lực ở góc trái trên luôn có số: không còn trống khi tải chậm, chơi chung, đổi nhân vật hay HUD dựng lại; thiếu dữ liệu thì tính từ chỉ số nhân vật đang có (K-251227-205).
- Balo có nút 💰 Bán nhanh (làng và trong mê cung): bấm là hiện số món + vàng sẽ nhận theo cài đặt Tự bán (chưa cài thì bán đồ Trắng + Xanh), xác nhận mới bán, không bán đồ đang mặc/khóa; nút 🕒 sắp xếp thành MỘT nút chọn kiểu + chiều tăng/giảm, lọc Gợi ý đổi thành chip 💡 để khỏi lẫn với nút xếp (K-251227-186).
- Bảng nhân vật tab Huy hiệu gọn lại trên điện thoại: tab con (Tem, Kỷ vật, Pet, Làng, Quái) đủ chữ 2 dòng, hàng ⭐ + thanh tiến độ + thưởng tách riêng, lưới thẻ giãn hết bề ngang, thẻ ngang thấp, cuộn trong khung (K-251227-195).
- 📜🌀 Chơi cùng nhau có 2 chế độ: 📜 Cốt truyện (cả đội đi màn chính tuyến thấp nhất mà ai cũng đang ở, vd 2/8; xong màn thì cả đội chưa qua màn đó được tính, người đi trước giữ nguyên) và 🌀 Tự do (đội trưởng chọn bản đồ như cũ); mọi bạn thấy chế độ + màn đang chọn (Mason, K-251227-201)
- Nút Thoát ở màn ngoài chỉ hiện khi app đã cài trên máy (bấm là đóng app); mở bằng trình duyệt thường hoặc iPhone thì ẩn nút, không còn nút bấm vào chỉ hiện "Hẹn gặp lại" (K-251227-210).
- Công cụ đổi ID đăng nhập trên máy chủ (`tools/relay/rename-id.mjs`): xem danh sách theo chữ cái, đổi ID giữ nguyên save, mặc định chạy thử, từ chối ID đã có hoặc khác chữ đầu (K-251227-216).
- Đòn chí tử giờ báo bằng vòng ĐỎ to có ‼️ (trúng thì màn đỏ rung mạnh), quái tinh anh có quầng sáng khi đánh chưa mất máu, nút bình máu có vòng hồi chiêu 30 giây, Cẩm nang dặn 💨 phải né vòng đỏ (Charlie, K-251227-217)
- 📊 Quái bớt dễ hơn nữa (đánh thường tối thiểu 8 đòn), bảng trước/sau trong tài liệu cân bằng (Justin, K-251227-214 bước 3)
- ‼️ Boss mạnh hơn và có đòn chí tử (vòng đỏ báo trước ≥ 1,8 giây: đứng trong vòng là ngã, phải chạy ra); mỗi boss một đòn chí tử, bất tử lâu hơn khi đổi pha; tinh anh có Đòn Đỏ chí tử, khiên tạm bất tử ở 66% và 33% máu (Justin, K-251227-214 bước 2)
- 💪 Quái nhiều máu hơn (đánh thường + 1 chiêu không hạ nổi quái cùng cấp), nhanh hơn, đau hơn, tinh anh trâu hơn; hồi máu Hộ vệ chậm lại và chỉ khi ra khỏi giao tranh, bình máu hồi chiêu 30 giây (hồi 25%), khiên bong bóng 20%/10 giây, bất tử sau trúng đòn còn 0,5 giây (Justin, K-251227-214 bước 1)
- ⚔️ Quái khỏe hơn: Hộ vệ cấp cao vào vùng thấp không còn một chém chết quái (quái thấp cấp tối thiểu 4 đòn, đánh đau hơn), tinh anh trâu hơn quái thường, chơi chung cũng có quái mạnh như đi một mình (Justin, K-251227-190)
- Nút đóng ✕ ở mọi hộp thoại gọn lại: chỉ còn dấu ✕ mờ nhẹ (không khung viền), đúng góc phải trên, không còn che chữ bên dưới; vẫn chạm được dễ dàng (hotfix 0.7.8)
- 📜 Chơi cùng nhau chế độ Cốt truyện: bé thấp cấp hơn màn của đội vẫn được ghi nhiệm vụ khi đội thắng, đội sang màn kế thay vì lặp lại màn (chơi một mình vẫn cần đủ cấp) (Mason, K-251227-224)

## [0.7.8] · 2026-12-27
- Bảng mô tả chiêu khi rê hoặc giữ nút đầy đủ hơn: cấp, hệ, kiểu chiêu, sát thương tính thật theo Công của nhân vật, hiệu ứng kèm thời gian (choáng, làm chậm, khiên…), mana, hồi chiêu và một mẹo ngắn (K-251227-198).
- Bấm hoặc chạm vào chân dung nhân vật (vòng, nhãn Lv, ô ⚡) ở góc trái trên sẽ mở Balo, xem đồ đang mặc và chỉ số, ở cả làng lẫn mê cung (K-251227-185).
- Tên quái hiện ngay phía trên nhãn Lv và thanh máu khi đi trong mê cung; ô ⚡ chiến lực không còn trống sau khi màn hình dựng lại, số đếm nhảy (xanh khi tăng, đỏ khi giảm) khi đổi đồ hoặc lên cấp; làng không còn hiện nhầm "🌀 Mê cung tự do" (K-251227-185).

## [0.7.7] · 2026-12-27
- Khối góc trái trên của màn chơi gọn và cân đối hơn, giống nhau ở làng và trong mê cung: chân dung, nhãn cấp Lv gối mép vòng, ô ⚡ chiến lực riêng dưới cột trái, thẳng hàng với vàng và lá (K-251227-178).

- Hành trình: thẻ lớn luôn là ⏯ Chơi tiếp cốt truyện chính; mê cung tự do chỉ hiện khi bấm nút 🌀 Mê cung tự do (vào lại lượt dở ở đó); màn thắng ván tự do ghi "Mê cung nữa", Tạm dừng ván tự do ghi "Tiếp tục" (K-251227-179)

## [0.7.6] · 2026-12-27

- Hành trình: hết nhầm 📜 0/8 với chỗ dừng đom đóm — bấm mốc vùng ở hàng trên cùng (▶ 📜 0/8) là vào màn cốt truyện kế; thẻ lớn bên dưới chỉ còn đi mê cung (nhãn "🌀 Đi mê cung", hoặc "⏯ Chơi tiếp" khi có ván dở), không còn huy hiệu 📜 hay tên màn cốt truyện (Hank, K-251227-177)
- Màn chơi trong mê cung nay có dấu chế độ (📜 Cốt truyện x/y hoặc 🌀 Mê cung tự do) trong khung Mục tiêu, nhãn "Quái Lv N" dễ đọc hơn, góc trái trên hiện chân dung nghề, cấp "Lv N", ⚡ chiến lực và thanh EXP có số "⭐ EXP x/y" (Brian, K-251227-174)

## [0.7.5] · 2026-12-27

- Sửa bản đồ nhỏ ở làng: icon NPC (giỏ hàng, !, búa…) không còn bị lệch lên trên ra ngoài khung, nằm đúng chỗ NPC đứng (K-251227-171)

## [0.7.4] · 2026-12-27

- Chơi chung dùng hệ chiêu mới: người chơi cấp 10 trở lên trong đội có đủ chiêu theo ô, chí mạng và hiệu ứng như khi chơi một mình, đồng đội thấy chiêu của nhau (Justin, K-251227-151, IN-61)

## [0.7.3] · 2026-12-27

- Ô chiêu còn trống trên màn chơi ghi đúng cấp mở chiêu kế tiếp của hệ chiêu mới (Cấp 10, Cấp 20…), không còn "Cấp 40/50" cũ; chơi chung vẫn giữ nhãn cũ (Hank, K-251227-143, IN-61)
- Chơi chung: đội không còn tách ra chơi lẻ sau vài màn (chỉ đội trưởng bấm Chơi tiếp, cả đội cùng vào), đội trưởng có thể mời bạn ra khỏi đội, đội trưởng rớt thì quyền chuyển cho bạn kế tiếp, đội không giải tán (IN-54/57)
- Chơi chung: khách không còn nút tự chơi lẻ, chỉ đội trưởng bấm ▶ Đi tiếp / 🏠 Về làng, khách thấy ⏳ Chờ đội trưởng…; đội trưởng có 👢 mời bạn ra, thành viên có 🚪 rời đội (hỏi ✔/✖), khách thấy bản đồ đã chọn; đội trưởng đổi người thì nút hiện ngay cho người kế (Hank, K-251227-143, IN-54/57)
- Bản đồ nhỏ luôn hiện chấm của mình có vòng đỏ (cả chơi một mình và chơi chung), đồng đội viền trắng (Hank, K-251227-143, IN-55)
- Trong mê cung hiện cấp của màn (Lv N, góc khung Mục tiêu) và mỗi con quái có nhãn Lv N trên thanh máu; boss hiện Lv trên thanh máu boss (IN-56)
- Sửa lỗi giao diện nặng trên iPhone 14 Pro Max ngang (Brian, K-251227-149): khung chi tiết đồ gọn, thấy đủ chỉ số, 4 nút đều; Sách chiêu hết chữ khoá tràn ô; số vàng không đè chìa, nhãn CẤP nằm dưới vòng; nút chiêu cảm ứng cách xa nhau hơn; thông báo ở màn thắng không che nút; thẻ hướng dẫn không chạy chữ vào nút ✖; thẻ người chơi có vòng chọn bao cả thẻ; nút 🔄 không đè nút ◀ trong Nhiệm vụ phụ / độ khó
- 📜 Thấy rõ đang ở màn nào: trong mê cung hiện tên màn cốt truyện + "Màn x/y" của vùng; Hành trình có nút 📜 x/y mở danh sách 8 màn (✓ đã qua, ▶ đang tới); màn thắng nói rõ "Đã hoàn thành <tên màn>" hoặc "Mê cung tự do · không tính cốt truyện" kèm 📜 x/y (Hank, IN-34).
- 🔧 "Chơi tiếp" sau khi xong một màn cốt truyện chính nay vào đúng màn cốt truyện kế (không còn mở mê cung tự do); mê cung hiện tên màn + "Màn x/y", màn thắng ghi "Đã hoàn thành <màn> · x/y" (IN-34)

## [0.7.2] · 2026-12-27

- Chơi trên máy tính có đủ nút như điện thoại ngang: đánh, 3 chiêu, E, bình máu, Balo, Tạm dừng, Gợi ý hiện trên màn, bấm chuột được, ghi phím (J K L ␣ E H Esc Tab G); cắm tay cầm thì ghi nút theo loại: PS ✕○□△ L1 R1 L2 R2, Xbox A B X Y LB RB LT RT, chưa rõ ghi cả hai (IN-51)
- Chơi trên máy tính hết bị mờ: cửa sổ to (Full HD) nay vẽ đúng số điểm ảnh thật và dùng bộ hình nét @2x cho nhân vật, biểu tượng, chữ (IN-53)

## [0.7.1] · 2026-12-27
- 🎮 **Cài đặt có mục Tay cầm:** công tắc bật chế độ tay cầm (ẩn nút cảm ứng), ô thử tay cầm PS báo "Đã nhận" và sáng từng nút/cần khi nhấn, kèm bảng nút → việc trong game (IN-47).
- 🎮 **Tay cầm đủ nút + hướng dẫn đúng nút:** L2 = Bình máu, R2 = Bản đồ (cùng ✕ đánh, ○□△ chiêu, R1 tương tác, L1 đèn, Share balo, Options tạm dừng); menu có viền sáng ô đang chọn, đóng khung trả về ô cũ; mọi lời hướng dẫn/gợi ý đổi theo chế độ (bàn phím E, cảm ứng nút, tay cầm R1/✕…) (IN-48, IN-49).

## [0.7.0] · 2026-12-27
- ⚔️ **Tóm tắt:** 3 nghề khác chất (Sữa trâu hồi máu, Kem phép rộng, Bơ chí mạng ×3 + xuyên), 35 chiêu mở ở cấp 10–50 theo dòng hệ, chọn 3 chiêu tự do ở Balo → Sách, nâng bậc ⭐ + Ấn cho chiêu mới, số chí mạng nổi. Chơi chung tạm giữ bộ chiêu cũ.
- Sửa kiểu dữ liệu trong test thừa hưởng bậc/Ấn để kiểm tra kiểu sạch (Jarvis).
- 🔧 Kho chiêu nghề mới hiện đủ chữ (nhãn dòng "Băng-Nước", "Thực vật" và tên Ấn không còn bị cắt "…"), Kem ở màn nhỏ không còn tràn khung vì danh sách đồ cũ, và khi máy có tai thỏ hàng chiêu nằm trọn vùng an toàn (Will, K-251227-123).
- 🧪 Chạy thử nâng bậc ⭐, Ấn, thừa hưởng từ chiêu cũ, Chiến lực và số chí mạng của nghề mới, cùng chạy lại tốc chạy cấp 50: cả 28 ca đạt, tốc chạy đã đúng 200/200/220; không có lỗi mới (Jennie, K-251227-122).
- 🧪 Chạy thử giao diện kho chiêu nghề mới và hồi quy (golden, cờ tắt, chơi chung): 23/31 ca đạt, 8 ca lỗi nhẹ-vừa do nhãn dòng "Băng-Nước"/"Thực vật" bị cắt chữ và Kem ở 667×375 tràn 20 px (Tiara, K-251227-118).
- 🔧 Nghề mới chạy đúng tốc bảng thiết kế (Sữa 200, Kem 200, Bơ 220 ở cấp 50, không còn cộng thêm thưởng mốc cũ); hiệu ứng tạm của 11 chiêu mới đổi sang hình đúng hệ hơn (Tia Sét/Sét Chuỗi là sét, Tường Đá thành khiên đá, Mưa Lửa/Núi Lửa cam…); chiêu chưa có hình đúng hệ (gió) dùng hình trung tính (Justin, K-251227-121).
- 🔧 Ấn cũ không còn hiện trùng ở hai chiêu mới cùng gốc: chỉ chiêu mới tạo thẳng từ chiêu gốc nhận Ấn, tháo/gắn ở chiêu này không đổi chiêu kia, Ấn về túi đúng 1 (Justin, K-251227-120).
- 📱 Kho chiêu nghề mới vừa khung điện thoại (667×375, 932×430) cho cả 3 nghề, không cuộn: gọn ô chiêu, bỏ tiêu đề, khi chọn chiêu chỉ hiện dòng của chiêu đó; nút Gắn Ấn thành icon 44 px; spec đo từng nút (Will, K-251227-119).
- 🧪 Chạy thử chỉ số 3 nghề và luật chọn 3 ô chiêu: 34/37 ca đạt, 1 lỗi nhẹ (tốc chạy cấp 50 cao hơn bảng thiết kế do hệ số mốc cũ), chờ chủ dự án chốt (Helen, K-251227-116).
- 🧪 Chạy thử 35 chiêu mốc của 3 nghề mới: cả 35 đạt (mở đúng cấp, ra chiêu, tốn mana, hồi chiêu, hiệu ứng khớp bảng), kèm chạy thật trong game 9 chiêu đại diện; không có lỗi mới (June, K-251227-117).
- 🔍 Soát giao diện kho chiêu mới: phát hiện khi mở khung nâng bậc/Ấn thì danh sách chiêu bị che mất trên điện thoại, và dòng chiêu Sét của Kem không thấy ở màn nhỏ; chờ sửa (Ben, K-251227-115).
- 🧪 Bộ test case cho hệ nghề/chiêu mới: 128 ca (chỉ số 3 nghề, 35 chiêu, chọn 3 ô, nâng bậc + Ấn, Chiến lực, hồi quy, giao diện), có đánh dấu ca đã có test tự động (Anna, K-251227-111).
- ⭐ Kho chiêu nghề mới: chiêu đã mở có ⭐ bậc, nút Nâng bậc bằng trang sách và gắn/tháo Ấn từ bậc 3; số chí mạng khi đánh to hơn, màu đỏ hồng; dòng chỉ số ẩn giá trị 0% (Will, K-251227-114).
- 🛠️ Sửa lỗi hệ nghề/chiêu mới: Hạt Nổ của Bơ nổ vùng lại đúng chỗ; chiêu mốc giữ bậc sách và Ấn của chiêu cũ; Tường Băng và Dây Trói gây sát thương như đề xuất; Lao Kim trúng được boss; Hộ Thần hồi đội không bị khoá chung Ấn Hồi; nghỉ lưu máu theo chỉ số mới; đòn chí mạng có cờ để hiện số (Justin, K-251227-113).
- 🎒 Balo → Sách có kho chiêu nghề mới: chiêu xếp theo dòng (có huy hiệu, khoá + cấp mở), chạm chiêu rồi chạm ô 1/2/3 để thay; hiện chí mạng và giảm hồi chiêu; Chiến lực và tự mặc đồ tính theo nghề mới (Will, K-251227-110).
- 🔍 Soát kỹ thuật hệ nghề/chiêu mới: 1 lỗi nặng (chiêu nổ vùng cấp 40 của Bơ không nổ đúng chỗ), 2 lỗi vừa, 4 lỗi nhẹ; chơi chung tạm giữ bộ cũ đợt này (Ben, K-251227-112).
- ⚔️ 3 nghề mới (Sữa trâu / Kem phép rộng / Bơ chí mạng xuyên) + 35 chiêu mở ở cấp 10–50 chọn 3 tự do, chạy sau cờ classKit (bản chơi thật bật, bot/golden giữ nguyên); phần lõi chơi, giao diện chọn chiêu làm riêng (Justin, K-251227-108).
- 🎨 Vẽ sẵn 27 icon cho hệ chiêu mới: 20 chiêu mới (Giáp Đá, Sét Chuỗi, Lốc Xoáy…) và 7 huy hiệu dòng chiêu (Lửa, Băng-Nước, Sét, Gió, Thực vật, Kim, Thổ); chưa hiện trong game (Dom, K-251227-109).
- 📝 Tài liệu: đề xuất mới cho 3 nghề (Sữa trâu / Kem phép rộng / Bơ chí mạng) và chiêu mở ở cấp 10, 20, 30, 40, 50; chờ duyệt, chưa đổi game (Mia, K-251227-107).

## [0.6.0] · 2026-12-27
- 🌐 Tạm ẩn chơi LAN (Wi-Fi nhà); màn Chơi cùng chỉ còn chơi qua Internet và hướng dẫn chơi Internet. Bộ thử vẫn kiểm đường LAN (Will, K-104).
- 📱 Căn cứ trên điện thoại nhỏ: tab Balo không còn che nút 🔄 Tải lại (Brian, K-105).
- 🗺️ Màn chọn đường mới: một màn, 5 vùng ghi Cấp + tiến độ 📜, nút to ▶ Chơi tiếp cốt truyện, Mê cung tự do / Nhiệm vụ phụ / Boss là thẻ phụ, độ khó vào màn con; Tạm dừng không còn nút [X] che "Chơi cùng" (Hank, K-102).
- 🏅 Bộ sưu tập trình bày gọn, có tiến độ từng nhóm; mỗi món mở khoá cộng chỉ số nhỏ (Tem +1 Phòng thủ, Kỷ vật +1 Tấn công, Pet +8 HP, Trang trí +4 Mana) và tăng ⚡ Chiến lực (Tommy, K-98).
- 🧪 Bộ thử Thẻ Đội bỏ bước nút mặt cười đã gỡ (Will, K-91).
- 🎨 Thiết kế lại màn chọn đường: một màn, cốt truyện là nút chính có tiến độ 📜, Mê cung tự do là lựa chọn phụ, đổi ⭐ thành Cấp (Dom, K-101).
- 🗺️ Hiện "Màn N · ⭐ cấp vùng" ở Tạm dừng và màn thắng; đội trưởng chọn bản đồ đã mở cho cả đội; nút 🏠 về căn cứ trong Tạm dừng (Hank, K-93).
- 🔢 Đồ hiện cấp ở góc ô và khi nhận; bấm ⭐ bộ xem từng mốc 2/4/6 cộng gì, mốc nào đã bật (Mason, K-99).
- 🛒❗🔨 NPC có icon chức năng (cửa hàng, nhiệm vụ, xưởng, trợ giúp, balo, thú cưng) ở làng, bản đồ nhỏ và bản đồ lớn (Brian, K-100, IN-26).
- 🔤 Balo (máy lớn): các nút sắp xếp gộp thành MỘT nút bấm xoay vòng có icon kiểu đang chọn (Brian, K-100, IN-14).
- 📐 Thẻ sưu tập: tên, điểm cộng, gợi ý xuống dòng đều nhau, gọn hơn (Brian, K-100, IN-15).
- 🧪 Bộ thử giọng đọc offline tự đếm số câu theo danh sách giọng, không còn số cố định (Charlie, K-95).
- 📄 Đề xuất làm 3 nghề khác biệt + cơ chế chiêu (Mia, K-94).
- 🌗 Ngày và đêm khác nhau rõ: ban ngày sáng trong, ban đêm phủ xanh tím đậm (Sven, K-92).
- 🧭 Màn chơi: bỏ nút mặt cười; ping hiện số ms ở góc; mục tiêu mặc định hiện chữ; đồng đội hiện chân dung nghề, màu Hộ vệ xanh dương / Bơ xanh lá / Kem tím; chạm khung mục tiêu mở bảng nhiệm vụ cốt truyện có tiến độ (Will, K-91).
- 🐾 Màn thú cưng: dấu "Đang đi cùng" đổi thành ✅ rõ hơn, chỉ hiện ở bạn đang đi cùng; thông số bạn đồng hành (⚡ tốc độ, 💡 vùng sáng, bay hay đi đất) hiện ở bên phải (Brian, K-97, IN-18).
- 🔄 Cửa hàng có nút làm mới hàng (miễn phí, giữ tỷ lệ độ hiếm, món đã ghim ở lại, tối đa 3 ghim như cũ) (Brian, K-97, IN-19).
- 💬 Nói chuyện với NPC trạm: hiện hình NPC kèm lời thoại nguyên văn kịch bản, như đang trò chuyện (Brian, K-97, IN-20).
- ⚡ Chiến lực: điểm sức mạnh hiện ở màn nhân vật và khung nhân vật; tự mặc đồ chọn món làm Chiến lực tăng nhiều nhất; công tắc tự mặc đồ chỉ còn ở Cài đặt; tự bán đồ chọn được trắng/xanh/tím và bỏ chọn từng món (Mason, K-96).
- 🎵🔔 Cài đặt tách Nhạc nền và Hiệu ứng: tắt nhạc nền vẫn nghe tiếng đánh, nhặt đồ (Charlie, K-95).
- 🗣️ Thêm 23 câu giọng đọc còn thiếu (sảnh, tài khoản, đổi đồ, thắng) — giờ đủ 694/694 câu (Charlie, K-95).

## [0.5.1] · 2026-12-26
- 🔓🔒 Tạo phòng chọn Mở hoặc Khoá: phòng Mở hiện trong danh sách (cả chơi Internet) và bấm là vào; phòng Khoá hiện 🔒, phải gõ mật khẩu 4 số (sai nhiều lần thì nghỉ một lát). Vào bằng mã phòng vẫn dùng được (Hank, K-89).

## [0.5.0] · 2026-12-26
- 🛡️ Bộ kiểm phát hành chặn đúng tên miền quảng cáo (doubleclick.net), không báo nhầm tên sự kiện nhấp đúp của thư viện giao diện.
- 🩹 Chủ phòng ẩn app quá lâu: cả đội lại thấy đúng lý do "chủ phòng đã nghỉ" (lỗi do phần ping mới, Will K-88).
- 👑 Chơi chung xong màn: đội trưởng bấm Chơi tiếp là cả đội cùng sang màn mới (giữ phòng); bé nào chưa mở vùng/chưa đủ cấp thì hiện 🔒 trên ảnh bé đó và nút mờ, vẫn Chơi lại / Về làng cả đội được; các bạn khác thấy 👑⏳ chờ đội trưởng (Hank, K-79).
- 🚀 Chơi qua Internet mượt hơn nữa: vừa chạy vừa đánh không còn bị trượt lùi, bạn dùng chiêu lướt không còn vọt xuyên tường, vùng chậm của boss/sàn kéo không còn giật về, mất sóng lâu thì đứng chờ thay vì chạy lạc (Will, K-87).
- 🔍 Soát kỹ thuật phần giảm lag (Ben): không có lỗi nặng, 3 lỗi vừa đang sửa (Ben, K-86).
- ✖ Thêm nút [X] cho hướng dẫn chơi cùng, Lò Rèn, cảnh kết, bước học chơi, nhắc nghỉ (Esc/○ cũng tắt) (Brian, K-85).
- 🧥 Tự mặc đồ trong rương đồ: bật công tắc thì lên cấp, vào game, bật công tắc, nhận đồ đổi, ra khỏi ván đều tự mặc món tốt hơn trong balo.
- 🚀 Chơi qua Internet bớt trễ: máy của bé tự đoán bước đi của mình (bấm là thấy đi, ~33 ms thay vì ~330 ms ở bộ thử), không xuyên tường, dừng lại khớp máy chủ phòng; sóng chập chờn thì hình bạn bè đi tiếp mượt thay vì đứng rồi giật (Will, K-82).
- 👾 Chơi chung đông quái hơn theo số bạn: 2 bé ×2, 3 bé ×3 số quái và tốc độ quái hồi; máu quái ×2/×3, đòn quái ×1,3/×1,5; boss máu ×3/×4,5; trần 140/180 quái mỗi màn để máy không giật; chơi một mình không đổi (Sven, K-75).
- ✖ Mọi hộp thoại chính có nút [X] góc trên (cuối màn, Tạm dừng, hướng dẫn, cốt truyện, Hành trình, Balo, đua, chọn quà boss, ID/PIN, bàn phím mã sảnh…); hộp thoại cuối màn bấm là hiện ⏳ + khoá nút, lỗi thì báo, kẹt quá 8 s thì báo và mở lại nút; menu Tạm dừng có nút 🔄 Tải lại (Hank, K-78).
- 🔄 Nút Tải lại trò chơi luôn có ở màn chính, Hành trình và Cài đặt: lưu trước rồi tải lại; đang chơi thì hỏi "Tải lại? Con sẽ rời ván" (Mason, K-80).
- 🔼 Cấp cao hơn quái hoặc vượt cấp màn thì hạ quái / làm nhiệm vụ chỉ được +1 EXP (hiện "EXP +1 🔼👑" gợi ý đi đánh boss); boss vẫn EXP đầy đủ, và mở vùng mới bắt buộc đã thắng boss vùng trước (Charlie, K-83).
- 🔊 Giọng đọc tự tải về máy ở nền khi có mạng (~14 MB), chơi không cần Internet; mất mạng mà chưa đủ bộ giọng thì tự tắt giọng (🔇), câu nào không lên tiếng trong 1,5 s thì bỏ qua — game không còn bị đơ vì giọng (Charlie, K-81).
- 📶 Chơi chung: thẻ từng bạn ở sảnh hiện cột sóng + số ms (xanh/vàng/đỏ), trong ván hiện cột sóng màu cạnh tên; máy bản cũ hiện "?" (Will, K-76).
- 🔍 Đo và tìm nguyên nhân chơi qua Internet bị trễ: máy chủ Fly không chậm, trễ do cách đồng bộ (máy khách chưa tự đoán bước đi) — đang sửa (Ben, K-77).
- 🧥 Balo có nút "Mặc đồ tốt nhất" (bấm 1 lần mặc mọi món tốt hơn) và công tắc Tự mặc đồ ngay trong Balo (Mason, K-74).
- 🏠 Chơi qua máy chủ LAN trong nhà vẫn đăng nhập bằng ID và dùng chung nhân vật/save với link Vercel.
- 🧪 Bình máu không còn tự uống nhầm khi vừa đi vừa đánh: chỉ uống khi nhấc ngón ngay trên nút 🧪 (ngón lướt qua không uống), chạm dồn nhanh chỉ mất 1 bình.

## [0.4.2] · 2026-12-26
- 🩹 Sửa lỗi deploy Vercel: danh sách bỏ qua loại nhầm thư mục cốt truyện của game; bước tạo bộ nhớ offline không còn che lỗi build gốc.
- 🗄️ Kho tài khoản dùng chung Redis có sẵn (miễn phí), mọi khoá của game bắt đầu bằng `mcas_` nên không đụng dữ liệu dự án khác.
- 🛡️ Máy chủ tài khoản: lưu save và token không còn đè nhau khi hai máy cùng vào, bộ chặn đoán ID không còn chặn người có chìa đúng, relay Fly không còn mở API tài khoản (Justin, K-251226-72).
- 🩹 Máy cũ không còn lưu nhầm yêu cầu tài khoản (/api) trong bộ nhớ offline; sửa theo review của Ben (Brian, K-251226-73).
- ☁️ Máy chủ tài khoản chạy trên Vercel và lưu ở kho Upstash Redis (không còn ổ đĩa Fly), giới hạn chống đoán ID giữ nguyên, trần dung lượng hạ còn 200 MB (Justin, K-251226-68).
- ☁️ Tài khoản ID giờ lưu ở máy chủ Vercel cùng địa chỉ với game (không cần relay riêng); thêm lệnh `npm run deploy:vercel` và `vercel.json` ở gốc dự án (Brian, K-251226-69).
- 🩹 Chip "Chơi cùng" ở Hành trình lại xám khi chưa có phòng (BUG-042-01, lỗi sau khi thay icon mới).
- 🧪 Sửa bộ thử chơi chung: thẻ hướng dẫn của ván chung làm máy tạm dừng nên lần thử "giữ nút mở cửa" đôi khi không ăn; game không đổi (Hank, K-61).
- 🔐 Máy chủ tài khoản chắc hơn: chỉ máy có "chìa" (token cấp khi nhập đúng ID) mới ghi đè được save; giờ lưu không thể đặt xa tương lai; chống quét ID nhiều IP; có trần tài khoản/dung lượng/đăng ký mỗi giờ (Justin, K-66).
- 📶 Không có mạng lúc đăng ký: không hiện ID giả nữa, báo "cần mạng để nhận ID" (icon 📶 + giọng), vẫn chơi bằng hồ sơ trên máy; có mạng thì tự nhận ID. Đồng bộ không còn lệch theo giờ máy.

- Nút và tab trong game (Balo, Cửa hàng, Xưởng, Tạm dừng, Gợi ý, Dùng, Chơi cùng, Cài đặt, Cập nhật, ổ khoá…) dùng bộ icon mới đồng bộ thay emoji (Charlie, K-57).
- Quái hồi trong ván chung có trần 60 con mỗi ván, quái hồi đã hạ được dọn đi cho nhẹ, bé đã rời phòng không còn chặn chỗ quái hồi (Sven, K-67).
- 🔍 Soát kỹ thuật quái hồi + tài khoản ID (Ben): 4 Cao / 7 Trung / 8 Thấp, đang sửa trước khi phát hành 0.4.2.
- 🔄 Hai máy cùng ID luôn thấy bản mới nhất: mở app hoặc quay lại tab thì tự kéo save mới hơn từ máy chủ (không đụng khi đang chơi); chọn người chơi ở sảnh cũng lấy bản mới nhất.
- Quái hồi trong ván chơi chung: hạ chỉ nhận một nửa EXP/vàng, không rơi đồ, không tính vào Sổ Quái hay nhiệm vụ.
- 📋 Kịch bản kiểm thử chơi chung cập nhật theo chế độ đội trưởng (bỏ bước "Sẵn sàng", đội trưởng bấm 🚀).
- 🧪 Kiểm lại chơi chung (Đợt 5): đổi đồ khi rớt mạng rồi gặp lại ở phòng mới đã ổn; phát hiện lỗi cửa đôi khi không mở khi bạn thứ 3 giữ nút Dùng (BUG-041-18, đang sửa).

- Đăng nhập bằng ID: đăng ký xong bé nhận ID (chữ đầu tên + 4 số, vd K4821) được đọc to và xem lại ở Cài đặt; nhập ID để vào đúng nhân vật (máy khác cũng vào được khi có mạng), nhân vật cũ tự được cấp ID, mất mạng vẫn chơi bình thường (Brian, K-59).
- 🆔 Máy chủ tài khoản: bé nhập tên được cấp mã 1 chữ + 4 số (vd K4821), lưu nhân vật lên máy chủ theo mã, máy khác nhập mã là vào lại; đoán mã sai 10 lần/phút bị khoá 5 phút (máy chủ chỉ giữ tên, mã và save).
- 🎮 Chơi bằng tay cầm PS: cần trái/D-pad đi, ✕ đánh, ○ □ △ ra chiêu, R1 dùng, L1 đèn lồng, Options tạm dừng, Touchpad mở balo; cắm tay cầm thì nút cảm ứng ẩn, menu chọn bằng D-pad + ✕, ○ quay lại, bị đánh thì tay cầm rung nhẹ
- 👾 Chơi chung: khi mê cung gần hết quái thì sau 30 giây quái mới hiện lại ở chỗ xa các bạn (không bao giờ hiện sát mặt), cho nửa kinh nghiệm và vàng, không tính nhiệm vụ, không rơi rương; chơi một mình không đổi.
- 🔄 Cập nhật bản mới an toàn hơn: nút 🔄 không hiện ở sảnh chơi cùng, nút "Cập nhật" trong Cài đặt khoá khi đang tạm dừng giữa ván; bản mới giữ lại hình và giọng đã tải để chơi không cần mạng
- 🔁 Đổi đồ: rớt mạng lâu, phòng đóng rồi hai bạn vào phòng mới thì giao dịch dở không còn treo, vàng và món được trả lại đủ cho cả hai.
- 🗺 Sảnh thấy bạn đang ở bản đồ nào: thẻ bạn có ảnh vùng + viền màu, 👑 trên đội trưởng, vòng ⏳ chờ / 🟢 trong ván / 📡 mất sóng; danh sách phòng LAN hiện phòng đang chơi với 🎮 và ảnh bản đồ.
- 👑 Chơi chung có đội trưởng: chủ phòng chọn bản đồ, các bạn tự đi theo (không cần bấm "Sẵn sàng"), bấm 🚀 là đếm 3-2-1 rồi cả đội vào cùng; một mình thì 🚀 mờ "chờ bạn vào nhé"; bạn mất sóng không làm kẹt đội.
- 🔔 Nhắc nhiệm vụ bằng giọng: đứng yên 60 giây mà chưa làm được gì thì giọng đọc việc cần làm kèm 1 câu chỉ đường (tối đa 3 lần, cách nhau ≥ 90 giây; không nhắc lúc đánh trùm, nói chuyện hay khi tắt giọng); bật/tắt ở Cài đặt 🔔.
- 🔄 Cập nhật bản mới không cần cài lại: có bản mới thì hiện nút 🔄 ở màn chính/Hành trình (không chen giữa ván), bấm là chạy bản mới, tiến trình giữ nguyên; Cài đặt có số phiên bản và nút "Kiểm tra cập nhật".
- 👥 Sảnh LAN thấy phòng đang chơi: thẻ phòng có thêm bản đồ và dấu "đang chơi" (máy cũ vẫn nối được, thấy thẻ như trước).
- 🧥 Tự mặc đồ: đồ mới nhặt/mua/nhận/đổi mà tốt hơn hẳn (không giảm chỉ số nào) thì bé tự mặc, món cũ về balo; tắt được ở Cài đặt.
- 🎨 Thêm icon riêng cho 3 chiêu nhập môn (Khiên Sao, Tên Xuyên Lá, Tia Lửa) và 8 icon đòn J theo vũ khí; nút K ở cấp 3 hết hiện chữ trơn (Dom).
- 💬 Bé rê chuột (hoặc giữ nút ~0,5 giây trên điện thoại) vào chiêu là hiện thẻ giải thích: hình to, tên, 1 câu ngắn, 💧mana, ⏱hồi chiêu, nút 🔊 đọc to, chiêu chưa mở có 🔒 + cấp; thả tay ra không tung chiêu. Nút đánh J có icon theo vũ khí.
- 🔎 Ben soát chuyển tài khoản sang Vercel: 1 lỗi Cao (bộ nhớ đệm có thể đè save mới bằng save cũ), 4 Trung, 4 Thấp — đang sửa (REVIEW-ACC-VERCEL-01).
- 🔒 Không đưa thư mục liên kết Vercel (.vercel) và tệp biến môi trường cục bộ vào git (Jarvis).

## [0.4.1] · 2026-12-26
- Bản web đã bật 🌐 Chơi qua Internet: bé tạo phòng nhận mã 6 số, bạn ở xa nhập mã là vào chung.
- Chơi qua Internet: máy chủ relay đã chạy trên Fly (Singapore); bản web sẽ bật nút 🌐 khi deploy lại.
- Chip 👥 Chơi cùng ở Hành trình xám ngay lần vào đầu tiên (luật xám / chấm xanh chuyển sang gói giao diện chính, không còn đợi nạp sảnh) (Mason).
- Hành trình: mỗi thẻ màn có ảnh vùng nhỏ viền màu vùng + huy hiệu loại (🌀 mê cung mới, 🚪 lối vào, ⏯ tiếp tục, 👑 boss), chữ một dòng, nút chỉ ▶, thẻ boss chưa mở xám + 🔒; độ khó nhiệm vụ phụ là 💀 / 💀💀 / 💀💀💀 (hệ số thưởng đọc ở nhãn trợ năng); tiêu đề đầu bảng không còn bị cắt (Mason).
- Khung MỤC TIÊU trong mê cung và làng giờ là hàng hình + số (🔑 1/2 → 🚪, ⚔️ → 🚪, 🌲⬆️…) thay cho câu dài; bố mẹ bật "📝 Chữ đầy đủ ở mục tiêu" trong Cài đặt › hiển thị để xem lại chữ (mặc định tắt); đọc to / trợ năng vẫn nhận câu đầy đủ (Hank).
- Kiểm thử: các ca "đọc to" và "không có giọng Việt" của bài Bé học chơi kiểm đường giọng máy (chặn danh sách giọng tạo sẵn), vì câu có trong danh sách giọng tạo sẵn (0.4.1) nay phát tệp mp3 và luôn hiện 🔊; không đổi hành vi game (Hank).
- Đổi đồ: rớt mạng đúng lúc chốt không còn làm bé mua kẹt và lệch vàng/món — nối lại (hoặc mở lại app) bé mua tự hỏi chủ phòng, hoàn tất đúng, màn đếm đóng và mời đổi tiếp được; chủ phòng rớt khi đang đếm thì đổi đồ huỷ ngay thay vì treo vài phút (Sven).
- Đổi đồ: rớt mạng lâu (phòng đã đóng) hoặc để quá 24 giờ không còn làm nhân đôi vàng hay món — bé đưa vàng chốt TRƯỚC, bé đưa món chỉ chốt sau khi bé kia xong; bé kia chỉ tự hoàn khi chắc chắn bạn chưa chốt, còn lại giữ chỗ chờ gặp lại bạn (cả bản lưu cũ đang kẹt); bé mua rớt mạng lúc đếm không còn kẹt màn đếm, nhận được lời mời mới ngay (Sven).
- Cài đặt trên điện thoại ngang: các tab chỉ còn icon 🔊📱👁⌨️🛠 (hết bị cắt chữ), ô tích đổi thành công tắc to dễ chạm, nút đóng là ✖ góc phải (Mason).
- Hướng dẫn "Bé học chơi": bong bóng không còn bị ép một chữ mỗi dòng, thông báo nổi lên trên bong bóng không đè nhau; thẻ hướng dẫn xếp hàng, mỗi lần chỉ hiện một thẻ (Mason).
- Căn cứ: các tab Balo / Cửa hàng / Xưởng / Đồng hành / Sưu tập có icon 🎒🛒⚒️🐾🏅 (điện thoại ngang chỉ còn icon, khoá = 🔒); Xưởng chưa mở hiện lò tắt + 🔒 + Gấu Rêu và nút ➜ 🗺️ mở Hành trình; Đồng hành có hình 4 bạn pet, chưa mở thì hiện bóng pet + 🔒 cấp 10 (Mason).
- Thẻ Đội dùng icon Chơi cùng thay 👥; Đổi đồ và Thẻ Đội tắt chuyển động khi máy bật "giảm chuyển động" (Mason).
- Đăng ký người chơi: thẻ Hộ vệ / Xạ thủ / Pháp sư có hình nhân vật, bỏ đoạn hướng dẫn dài (Mason).
- Nút đóng bảng thống nhất ✖ (Cẩm nang, Trạm nhiệm vụ, Cài đặt) và mọi nút chưa bấm được cùng một kiểu mờ xám thay vì cam đục (Mason).
- Balo: bật Giảm chuyển động thì ô đang chọn không còn nhấp nháy; chỉ một ô được viền chọn; bảng Thú cưng vừa màn 667 không cuộn dọc (Mason).
- Chơi cùng đổi giao diện cho dễ hình dung (DES-NET-01): bấm Chơi cùng luôn hiện màn chọn hai thẻ to 🏠 "Ở nhà" (cùng Wi-Fi, 4 ô số) và 🌐 "Qua Internet" (bạn ở xa, 6 ô số), bé nghe đọc "Chơi ở nhà, hay với bạn ở xa?". Cách nào chưa dùng được thì thẻ mờ kèm huy hiệu lý do (💻✖ chưa có máy chủ ở nhà, 🔒👪 bố mẹ đã tắt, 🌐✖ bản này chưa có Internet, 📶✖ mất mạng); chạm thẻ mờ thì rung nhẹ và đọc lý do, không bị ẩn. Vào sảnh thấy chip "Ở nhà" / "Qua Internet" to + dải màu và nút ⇄ đổi cách; máy chủ ở nhà hỏng thì không còn kẹt ⏳ mà bấm ⇄ sang Internet được; nối hỏng 3 lần hiện 🔄 thử lại / ⇄ đổi cách / ◀🗺️ về mê cung. Phòng Ở nhà chưa có thì có tranh 💻➜📱📱 chỉ nút Tạo phòng; nhập sai mã nhiều lần thì bàn phím phủ mờ ⏳ + số giây, mã đã gõ vẫn giữ; có nút 🔊 đọc mã phòng Internet cho bạn ở xa. Hướng dẫn chơi cùng dùng icon Chơi cùng thay 👥 (Will).
- Góc phụ huynh có mục 🔊⬇ "Giọng đọc offline": bấm một lần để tải trọn bộ giọng đọc (khoảng 14 MB, có thanh tiến độ) vào máy; xong thì hiện ✅ và chơi không có mạng vẫn nghe giọng Google ở mọi câu. Rớt mạng giữa chừng thì bấm lại, tải tiếp từ chỗ dở; có nút 🗑 để xoá; khi có giọng mới thì hiện 🔄 để tải lại. Chưa tải thì vẫn như cũ (câu nào đã nghe thì có sẵn, còn lại rơi về giọng máy) (Mason).
- Đổi đồ giữa các bé: bé nhận món mà balo đầy (tối đa 200 món) thì cả hai bé thấy 🎒✖ "Balo đầy", không ai mất vàng hay món; kiểm lại lúc chốt cho chắc (Sven).
- Sửa 4 lỗi nhẹ vòng test 0.4.1: ở màn điện thoại rộng (932) ô trang bị trong balo to lên 56 (màn 667 giữ 44, không cuộn); nút "Chơi cùng" ở bảng Tạm dừng có viền xanh cyan rõ; mở sảnh từ Tạm dừng hiện 💾✓ ở thanh trên trong 2 giây để bé biết đã lưu; sửa bài test màn rộng.
- Màn Đổi đồ giữa các bé (nút 🔁 trên ô mỗi bạn ở sảnh): chọn bạn, chọn một món chưa mặc, chọn 1 trong 3 bậc giá, bạn bấm ✔, bé bán xác nhận lần cuối, đếm 5 giây (ai chạm ✖ cũng huỷ) rồi đổi; món Hiếm mà giá thấp thì hiện ⚠ và phải GIỮ nút ✔ 1,5 giây; bạn đang đổi thì báo ⏳. Phụ huynh có công tắc "Đổi đồ giữa bạn" (mặc định bật) trong góc phụ huynh; bật "giảm chuyển động" thì vòng đếm nhảy theo giây.
- Chơi cùng: chủ phòng bấm thoát (⬅) ở sảnh hay giữa ván thì quyền chủ phòng chuyển cho bạn kế tiếp như khi rớt mạng, không còn báo "Đội nghỉ" cho cả đội; chỉ khi không còn bạn nào mới đóng phòng (relay LAN + Internet, giữ tương thích v3/v4).
- Sảnh chơi cùng theo bản đồ: mỗi bé chọn bản đồ (🗺 màu cổng), ai chọn cùng bản đồ với chủ phòng và bấm sẵn sàng thì cả nhóm tự đếm 3-2-1 rồi vào chơi chung; bé chọn bản đồ khác thấy 🔀 và chờ ⏳ ở sảnh (vào được ván kế, không bị đuổi); bé vào phòng đang chơi cũng ở dạng chờ ⏳ kèm bản đồ của đội thay vì báo lỗi. Có cả LAN (mã 4 số) và Internet (mã 6 số, ô nhập 6 ô); nhập sai mã nhiều lần thì hiện ⏳ + số giây đếm ngược. Có cả hai đường thì chọn 🏠 / 🌐 ngay ở sảnh. Giao thức nâng lên v4 (PD-476, AC-PARTY-22).
- Đọc to nhiệm vụ bằng giọng Google đầy đủ hơn: thêm 219 câu thoại tạo sẵn cho những câu app tự ghép (Bảng nhiệm vụ gợi ý bước kế, câu Hướng dẫn khi nhận nhiệm vụ, rương chọn 1 món, Lễ Hội EP01, báo mất kết nối sảnh, vật nhiệm vụ); lời thoại giữ nguyên văn, máy chưa tải được giọng thì tự dùng giọng máy như cũ.
- Đổi đồ giữa các bé bằng vàng (phần lõi, chưa có màn hình): đổi đúng một món trang bị lấy vàng theo 3 bậc giá (20% / 60% / 100% giá cửa hàng, làm tròn lên bội 5), hai bước giữ chỗ rồi mới chuyển nên rớt mạng thì hoàn lại, không bé nào mất cả đồ lẫn vàng hay bị nhân đôi; món đang giữ không bán/mặc được; chủ phòng điều phối, tắt công tắc phụ huynh thì huỷ giao dịch đang mở (PD-477, AC-PARTY-23).
- Chơi chung: chìa khoá của cả đội hiện chung trên màn hình của mọi bé (ai nhặt cũng tính cho cả đội); khi bạn đang giữ chìa thì cửa khoá không còn báo "cần chìa" sai; nhặt chìa/mảnh nhiệm vụ thì cả đội thấy chip nhỏ có hình nghề của bé nhặt bay vào ô chìa (giảm chuyển động thì đứng yên). Chơi một mình giữ như cũ (PD-475, AC-PARTY-21).
- Bảng chọn quà sau boss có mũi tên 👇 chỉ vào ba thẻ và ba thẻ nhấp nháy nhẹ cho tới khi bé chạm thẻ đầu tiên; bật "giảm chuyển động" thì mũi tên đứng yên; lời đọc "Chọn một món quà nhé!" giữ như cũ (PD-473).
- Balo trên điện thoại ngang làm lại kiểu búp bê giấy: thấy nhân vật ở giữa, 10 ô trang bị hai bên nối dây vào đúng chỗ (mũ, áo, giày…), ô trống có dấu +, ô có đồ viền màu độ hiếm, ô khiên có ổ khoá khi cầm cung hai tay; chạm ô trống thì lưới đồ bên phải lọc theo ô đó (có nút ✕ bỏ lọc); đồ là lưới biểu tượng, chạm món thì hiện chi tiết với nút Mặc/Tháo; không còn cuộn dọc (DES-BAG-01).
- Nút "Chơi cùng" mới trong bảng Tạm dừng (cạnh "Chơi tiếp"): bấm là mở thẳng sảnh với vùng của mê cung đang chơi, không hỏi lại vì mê cung đã lưu; mờ khi đang đánh boss; thoát sảnh thì Hành trình có thẻ "Tiếp tục mê cung đang dở". Icon 👥 ở Hành trình và màn chọn người chơi đổi sang icon ba bé anh hùng + Wi-Fi.
- Sảnh không nối được máy chủ (bản deploy chưa có máy chủ chung): sau 3 lần hỏng thì dừng quay, hiện 📶✖ 🏠 kèm nút 🔄 và đọc to một lần; không còn thử nối vô hạn (PD-474). Kết nối relay Internet (wss) chờ lần nối đầu tới 8 giây, LAN vẫn 5 giây.
- Chuẩn bị chơi qua Internet (phần máy chủ ghép phòng): lõi phòng tách riêng dùng chung cho LAN và relay Internet (`npm run relay`); chế độ Internet có mã phòng 6 số, không liệt kê phòng, khoá 60 giây khi dò sai mã 5 lần, giới hạn kết nối theo địa chỉ, phòng trống 10 phút hoặc đủ 3 giờ thì đóng, kiểm Origin, `/healthz`; kèm Dockerfile + `fly.toml` (chưa triển khai). Phòng đang chơi cho bạn mới vào chờ (giao thức v4, máy v3 vẫn chạy như cũ). Chơi qua LAN không đổi.
- Chuẩn bị chơi qua Internet (phần máy khách): giao thức sảnh thêm mã phòng 6 số, báo "chờ" khi nhập sai mã nhiều lần, tin chọn bản đồ/đếm 3-2-1 và khung đổi đồ (mới khai báo, chưa dùng); góc phụ huynh có công tắc "🌐 Chơi qua Internet" (mặc định bật; bản lưu cũ vẫn dùng được). Chơi qua mạng LAN không đổi.
- Đọc to không còn bị ngắt sau từ đầu tiên; thẻ hướng dẫn, "Bé học chơi" và mọi lời thoại nhiệm vụ giờ có giọng đọc thật (Google Chirp3 HD) tạo sẵn, phát được cả khi mất mạng sau lần nghe đầu; không có tệp thì vẫn dùng giọng máy; theo thanh âm lượng 🗣️ Giọng.
- Thành Cổ chơi chung 3 người giờ có phòng xoay như chơi 1–2 người (trước đây ô rộng hơn nên phòng xoay biến mất).
- Cửa pha lê ở Mỏ không còn bị tường che: cửa nổi lên trên tường, có viền sáng và quầng cùng màu với công tắc, có ổ khoá trên đầu; cửa mở thì ô tường biến mất; bật "giảm chuyển động" thì quầng đứng yên.
- Cần ảo cảm ứng: chạm ở gần đáy màn hình không còn bị "đi xuống" sẵn, đi LÊN không còn chậm hơn các hướng khác.
- Công cụ quay video: `partyKill` đánh bằng đúng máu quái nên số sát thương không còn 9 chữ số.
- Xử lý góp ý từ video hướng dẫn: ghi lỗi Thành Cổ chơi 3 người không có phòng xoay (BUG-VID-02, kèm bài kiểm tái hiện); số sát thương rất lớn trong video là do công cụ quay, không phải lỗi game; chốt thêm mũi tên + lời đọc "Chọn 1 món quà nhé!" cho bảng quà sau boss ở 0.4.1 (PD-473); đề xuất làm rõ cửa pha lê Mỏ (đang bị lớp tường vẽ đè).
- Chơi chung: xong ván (hoặc chủ phòng thoát) thì cả đội và bé đang chờ ⏳ cùng về sảnh, vẫn ở trong phòng, giữ bản đồ đã chọn để vào ván kế — không còn báo "Đội nghỉ rồi" cho bé chờ; chủ phòng và cả nhóm rớt mạng thì bé chờ được giao phòng và về sảnh (AC-PARTY-22).

## [0.4.0] · 2026-12-15
- Phát hành 0.4.0: chơi chung LAN ổn định hơn (chuyển quyền chủ phòng, emote, Thẻ Đội), xe mỏ tốc hành, nhạc và tranh cảnh kết 4 vùng mới, đèn lồng, cửa pha lê Mỏ; bảng lỗi ghi 2 lỗi công tắc Mỏ đã sửa.
- Gộp lô B16 (sửa kiểm tự động sau lô B14, cổng riêng cho bài kiểm giao diện, emote + Thẻ Đội khi chơi chung, bước "Giúp bạn" xác định): kiểm tích hợp đều đạt (chơi chung LAN đạt 2 lần liên tiếp, chơi offline đạt), kịch bản kiểm cố định không đổi.
- Kiểm tự động chơi chung: bước "Giúp bạn" luôn chọn đúng bạn cần hồi (trước khi thử, cả đội được hồi đầy và không bị quái đánh 3 giây), hết lỗi đỏ ngẫu nhiên khi màn có bạn khác đang yếu máu hơn.
- Sảnh chơi cùng: đóng Thẻ Đội thì con trỏ bàn phím về lại nút vừa bấm; sảnh không giật con trỏ khi bé đã tự chuyển sang nút khác.
- Kiểm tự động: 3 trình duyệt chơi chung thấy emote của nhau (trễ vẽ 0,2–0,4 giây), bấm dồn bị chặn, Thẻ Đội vừa màn điện thoại; sảnh chơi cùng dùng được bằng bàn phím.
- Chơi chung: nút 😀 mở vòng 8 biểu tượng, biểu tượng hiện trên đầu bé ở mọi máy 2 giây; Thẻ Đội (3 bé + số lần đỡ bạn, giúp bạn, chìa, rương, hạ quái) ở sảnh và màn thắng; sảnh chơi cùng tự chọn nút và đóng được bằng Esc.
- Chơi chung: nền cho emote (giới hạn 1 emote mỗi 2 giây, chống bấm dồn) và Thẻ Đội đếm đỡ bạn, giúp bạn, chìa, rương của từng bé.
- Kiểm tự động: bỏ cổng gắn cứng trong các bài kiểm giao diện, mỗi người chạy được ở cổng riêng bằng `PW_PORT` (không đặt thì chạy như cũ).
- Cài app nhẹ hơn ~120 kB (nén): phần dựng mê cung chạy nền chỉ tải khi vào mê cung lần đầu, mất mạng vẫn vào mê cung được; bỏ màn dựng sẵn bị bỏ dở khỏi bộ nhớ; màn cảm ứng có nút 🏮 dùng nhanh đèn lồng khi balo có đèn.
- Chốt: nút đèn lồng mờ khi đèn đang sáng; chơi chung có emote + Thẻ Đội, nhãn dán để bản sau (PD-471, PD-472).
- Gộp lô B15 (Cẩm nang tab Tranh, Tab bàn phím, so ảnh mẫu, đèn lồng, cửa pha lê Mỏ, QA Đua + chạy lại lỗi, PD-470): kiểm tích hợp đều đạt, kịch bản kiểm cố định không đổi; ảnh mẫu màn Cài đặt cập nhật vì có thêm thanh 🗣️ Giọng.
- Tài liệu: không sửa lỗi vùng an toàn ở 0.4.0 (PD-470, giữ nguyên golden Rừng); viết lại tiêu chí và ca kiểm theo hành vi thật; thẻ giữ cho bản sau.
- QA: chạy lại 14 ca lỗi cũ: 11 ca đạt, 3 ca còn lỗi (chuỗi 2 công tắc Mỏ, gạt lại công tắc, quái đánh xuyên vùng an toàn); bảng độ phủ đọc thêm kết quả mới nhất P6I.
- QA: chạy thật nhóm Đua Ánh Sáng: 12 ca Pass (xe mỏ ẩn nút đánh, đổi làn bằng phím/cần/giữ, camera lệch trái, giảm chuyển động không rung, Nhanh, bóng ma, huy chương), 2 ca cần bé 5 tuổi vẫn chờ máy thật; không có lỗi mới.
- Vùng an toàn (BUG-A-08): giữ như cũ ở 0.4.0 vì sửa ranh giới làm đổi kịch bản kiểm Rừng đã đóng băng (PD-469); thêm ca kiểm ghi lại rằng quái vẫn có thể bước vào ô an toàn, chờ PO chốt lại tiêu chí.
- Đèn lồng dùng được: mở balo → Vật phẩm dùng → 🏮 Dùng, bé nhìn xa thêm 2 ô trong 60 giây (dùng lại thì tính lại 60 giây, không cộng thêm); góc trên hiện 🏮 và số giây còn lại (US-VIS-05).
- Mỏ Pha Lê: cửa pha lê chỉ mở khi bé giẫm đủ mọi công tắc cùng màu; giẫm lại công tắc thì cửa đóng (chờ không có ai đứng trong cửa).
- Đo hiệu năng: thêm bài đo ban đêm với 20 nguồn sáng (lần chạy đầu khi máy đang bận: 60 FPS trung bình, 1 khung chậm/50 giây — đạt ngưỡng).
- Bàn phím: phím Tab giờ đi lần lượt qua các nút ở mọi bảng (Tạm dừng, Cửa hàng, Xưởng, Cài đặt…), không còn kẹt ở mục đang đóng trong Cài đặt; thêm kiểm tự động bàn phím cho mọi màn chính và so ảnh chụp với ảnh mẫu (ngưỡng 2%) ở 2 cỡ điện thoại.
- Cẩm nang (Kỹ sư Lan) có thêm tab "🖼️ Tranh": mọi luật đều có tranh, bấm vào là mở lại thẻ hướng dẫn lớn để xem hoặc nghe; thêm kiểm tự động cho số phiên bản và đồng hồ ngày/đêm + nhạc đêm.
- Gộp đợt hoàn thiện âm thanh, mê cung (dựng nền) và chơi chung ổn định: kiểm lại cả bộ chơi chung LAN với mê cung dựng nền, đều đạt; sửa kiểm tự động Cài đặt âm lượng chạy được ở mọi cổng.
- Chốt sửa: đèn lồng dùng được, cửa pha lê Mỏ cần đủ 2 công tắc, ranh giới vùng an toàn (PD-467..469).
- Chơi chung: chủ phòng ẩn app thì cả đội chờ, không đổi chủ phòng (PD-466).
- Tài liệu: đối chiếu danh sách việc với code hiện tại (202 xong / 41 dở / 36 chưa / 5 hoãn-bỏ); PO soát đồng ý các quyết định hoãn nhạc/giọng thật, chơi qua Internet, bỏ phòng mẫu Tiled.
- Chốt hoãn: nhạc/tiếng thật, giọng đọc thật, chơi qua Internet; bỏ phòng mẫu Tiled khỏi 0.4.x (PD-462..465).
- Danh sách US: 5 mục âm thanh (nhạc theo cảnh, chuyển ngày/đêm, tiếng hiệu ứng, 3 âm lượng riêng, giới hạn tiếng khi đông quái) chuyển sang Xong kèm bằng chứng kiểm tự động.
- Âm thanh: Cài đặt có 3 thanh âm lượng riêng 🎵 Nhạc, 🔔 Hiệu ứng, 🗣️ Giọng đọc; khi đông quái chỉ phát tối đa 8 tiếng cùng lúc và tiếng cảnh báo luôn được nghe; thêm kiểm tự động cho nhạc từng cảnh, chuyển ngày/đêm 8 giây và tiếng đánh/trúng/nhặt/cảnh báo.
- Kiểm tự động: màn Cài đặt trên điện thoại ngang (667×375 và 932×430) hiện đủ 3 thanh âm lượng có icon, đủ to để bấm, không phải cuộn; kéo thanh nào thì chỉ âm lượng đó đổi.
- Kiểm tự động bản đồ lớn ở 2 cỡ điện thoại, Maze Lab và tốc độ dựng mê cung (luồng chính chặn dưới 1 ms); danh sách việc: bản đồ, Maze Lab, dựng mê cung nền đã Xong.
- Mê cung mới được dựng ở luồng nền (Web Worker) nên vào màn không còn khựng; máy không hỗ trợ thì dựng như cũ, bản đồ giống hệt.
- Bản đồ lớn: thêm icon 🗺 trên bản đồ nhỏ, bấm Esc cũng đóng được bản đồ (không bật bảng dừng).
- Maze Lab (công cụ chỉnh mê cung): nút xuất số liệu JSON và xuất 20 seed ra CSV, ghi độ dài đường giải.
- Kiểm tự động chơi chung khi Wi-Fi trễ, rớt hẳn 12 giây và khi chủ phòng bị đóng băng trang; thêm danh sách việc cần thử tay trên iPhone thật.
- Chơi chung ổn định hơn: chủ phòng chuyển sang app khác (iPhone đóng băng trang) thì cả đội thấy ⏸👑 và chờ, giữ chỗ tới 2,5 phút; quay lại là chơi tiếp đúng chỗ. Wi-Fi treo im thì máy tự phát hiện sau vài giây và tự vào lại đội.
- QA: kiểm tự động trạm an toàn gần cổng đã theo quyết định mới: Đầm cho phép tới 40 bước ở bản đồ thử thêm, 3 bản đồ mẫu và Mỏ vẫn 30 bước; tất cả đều đạt.
- QA: chủ dự án ủy quyền chốt: trạm an toàn gần cổng ở Đầm chấp nhận tối đa 40 bước với bản đồ thử thêm (3 bản đồ mẫu vẫn ≤ 30), không sửa game; Mỏ giữ 30.
- QA: thêm kiểm tự động "trạm an toàn gần cổng" ở Mỏ và Đầm: 3 bản đồ mẫu đều trong 30 bước; Đầm có 2/8 bản đồ thử thêm xa hơn (40 và 34 bước), ghi lại chờ chủ dự án quyết.
- QA: chạy thêm hai ca bé tự dậy sau 12 giây khi chơi chung 3 cửa sổ: ở trạm an toàn đã dùng thì dậy 50% máu (63/126), ở trạm chưa dùng thì được hồi đầy máu (126/126) đúng như đã chốt là thiết kế; cả hai đạt.
- QA: chạy thật 3 cửa sổ trình duyệt cho chơi chung LAN: bé ngã được bạn giữ E cứu, tự dậy sau 12 giây, chìa mở cửa dùng chung, trạm an toàn hồi riêng từng bé, đạn không bắn trúng đồng đội đều đạt; ghi nhận một chỗ lệch nhỏ: tự dậy ở trạm chưa dùng thì được hồi đầy máu (chờ chủ dự án quyết).
- Gộp lô B13 vào bản thử 0.4.0: lệnh thử ép nhạc, bộ ca hiệu năng, 6 tranh cảnh kết thật (chờ chủ dự án duyệt tranh), nút Chế tạo gọn và nút Bỏ qua rõ.
- QA: Thành Cổ nhạc boss đạt: giai đoạn 2 thêm guitar, giai đoạn 3 thêm dàn dây và hợp xướng; chỗ nhạc đêm lặng 0,14 giây là nghỉ nhịp, không phải đứt tiếng (Lâu Đài cũng kiểm lớp giai đoạn 2, 3)
- QA: chạy lại các ca nhạc Lâu Đài, Mỏ, Đầm, Thành bằng lệnh ép nhạc: nhịp, chuyển ngày/đêm 8 giây và không bị đứt tiếng đều đạt (ca Thành còn chờ kiểm lớp nhạc boss giai đoạn 2, 3).
- QA: lệnh thử ép nhạc boss nay chọn được giai đoạn 1/2/3 và cho biết lớp nhạc cụ đang phát (guitar, dàn dây, hợp xướng…), để kiểm nhạc boss Thành Cổ/Lâu Đài bằng số, không cần nghe.
- QA: thêm lệnh thử (chỉ bản thử) ép nhạc ngày/đêm/boss của vùng đang chơi, để nghe lại nhạc Lâu Đài mà không phải đánh tới boss.
- QA: thêm bộ 11 ca hiệu năng có ngưỡng đo được (mượt ≥ 55 khung/giây, gần như không giật, trễ chạm ≤ 40 ms máy tính / ≤ 75 ms điện thoại giả lập), định nghĩa "cửa" cho Mỏ/Đầm (đề xuất tạm: cổng, trạm an toàn trong 30 bước) và kịch bản thử chơi chung 3 cửa sổ cho ngã/cứu, chìa chung, trạm an toàn, đạn không bắn bạn. Chỉ tài liệu, không đổi game.
- QA kiểm lại tranh cảnh kết sau khi dời bố cục: ở điện thoại 667×375 và 932×430 (có/không giảm chuyển động) boss, Bơ/Sữa/Kem, 4 thú cưng và 5 Đèn Trụ đều nằm trọn trong màn, chấm tiến độ và nút Bỏ qua không che ai; 6 tranh đúng thứ tự, không chữ trong tranh (H-19 đạt)
- Cảnh kết thúc: boss, Bơ/Sữa/Kem và thú cưng được dời lên cao trong tranh nên ở điện thoại màn dài (932×430) không còn bị cắt chân; chấm tiến độ và nút Bỏ qua không che ai nữa, ong Ti Tách bay lơ lửng ở góc phải (H-19).
- QA kiểm lại bằng font thật: nút Chế tạo 48 px một dòng (chữ/nền 6,99:1) và nút Bỏ qua cảnh kết rõ, bấm được ở 667×375 và 932×430 (H-17, H-18 đạt); 6 tranh cảnh kết đúng thứ tự, không chữ trong tranh, có/không giảm chuyển động đều đạt; ghi nhận bản 932×430 cắt chân boss/pet ở đáy tranh (H-19, nhẹ).
- Xưởng rèn: nút Chế tạo gọn một dòng (⚒ Chế tạo ✓ 100%), cao 48 px thay vì 110 px trên điện thoại nhỏ, chữ tối trên nền cam rõ ràng; nút Bỏ qua cảnh kết có nền tối viền trắng, biểu tượng ⏭ trắng dễ thấy (H-18).
- Cảnh kết thúc có 6 tranh vẽ thật: 5 vùng sáng lại với boss đã hiền và Đèn Trụ sáng dần 1→5, tranh chào cuối có Bơ, Sữa, Kem cùng 4 thú cưng (X-33).
- QA cảnh kết và font thật: cảnh kết (Bỏ qua 48 px, Xem lại ở Sổ Quái, giảm chuyển động, cờ còn sau tải lại) đạt ở 667×375 và 932×430; kiểm lại 4 lỗi cỡ nút bằng font thật: 3 đạt, nút Chế tạo bị cao 110 px ở điện thoại nhỏ (thêm bug nhỏ H-18).
- Chủ dự án duyệt 3 hình mới: hiệp sĩ NPC, quái Long Vuốt, quả cầu trăng (PD-456).
- QC: chạy thử chơi chung qua mạng bằng 2–4 cửa sổ trình duyệt riêng có quay video: 10 ca đạt (vào phòng, bạn thứ 4 bị chặn, rớt/nối lại, máy thứ hai thay máy cũ, host rớt chuyển quyền, đội thấy nhau), 0 lỗi mới.
- QA: chạy bằng video 13 ca "cần người nhìn" (mũi tên lối thoát, bộ đồ, mở gói kỹ năng, máy khoan Mỏ, cổng Mỏ/Đầm, HUD hiệu năng…): 9 đạt, 2 lỗi (thiếu điểm an toàn ngay ngoài cửa), thêm bug nhỏ H-17.
- QC: xem video và ghi âm Lâu Đài: sàn, cầu mờ, quầng trăng, chuông 5 tiếng đạt; nhạc ngày 120, đêm 96, boss 140 nhịp đúng, chuyển dần 8 giây đúng, còn chờ nghe lại lúc máy rảnh.
- Nhạc riêng cho 4 vùng mới (Mỏ, Đầm, Thành Cổ, Lâu Đài): mỗi vùng có nhạc ngày, nhạc đêm (chuyển dần 8 giây) và nhạc boss riêng; nhạc boss thêm nhạc cụ khi boss sang giai đoạn mới (Lâu Đài: giai đoạn cuối vang lại giai điệu chủ đề game), rời phòng boss thì về nhạc vùng. Ở Đầm, mạch bùn sủi lục bục to dần 1 giây trước khi phun.
- Hình mới: Hiệp Sĩ Máy giáp đồng cắm kiếm đứng gác ở làng; Long Vuốt Thép thép xanh vuốt vàng (nhún, vồ, trượt, quay đầu thở); cầu trăng của Long Phun có vệt sáng, ban đêm quầng to hơn. Thiếu hình thì game vẫn vẽ bản tạm như trước.
- QC: đo hiệu năng trên bản build (mê cung thường, đông 76 quái, boss Rồng giai đoạn 2/3, màn đua, điện thoại 667×375): 60 khung/giây, 0% khung giật, trễ chạm dưới 50 ms; 26 ca chưa chắc không có ca nào là ca hiệu năng nên chuyển cho người xem/nghe.
- QA: thêm lớp thông số hiệu năng khi mở game với `?perf=1` (FPS, độ trễ chạm→hình, đồng hồ để khớp video, ghi `__perfLog`); người chơi bình thường không thấy và không tải phần này.
- Kết thúc tuyến chính: thanh tẩy Rồng và thắp Đèn Trụ cuối xong, bé xem cảnh kết ~35 giây (5 vùng sáng lại, Đèn Trụ sáng dần theo tiếng chuông, Bơ/Sữa/Kem và các pet chào), có nút Bỏ qua; xem một lần rồi mở nội dung sau game (Rồng Rất khó), muốn xem lại thì bấm 🎬 ở Sổ Quái. Tranh hiện ghép từ hình có sẵn, chờ Art vẽ tranh thật.
- Sửa 2 kịch bản kiểm thử màn hình (nhiệm vụ, lớp nhân vật) để nhận đúng bảng "Hoàn thành" (lỗi H-08, H-09 là lỗi của kịch bản, không phải của game).
- Chủ dự án chốt: clip mở gói kỹ năng và cảnh kết thúc theo phương án A; bắt đầu làm nhạc riêng cho 4 vùng mới và vẽ 3 hình còn thiếu.
- Xưởng rèn trên điện thoại: nút "Chế tạo" không còn che dòng chỉ số cuối (chi tiết cuộn riêng, nút luôn ở dưới).
- Màn điện thoại: dòng 🔒 "Rất khó" ở thẻ boss Rồng hiện gọn không bị cắt; nút ở màn Hành trình và 3 nút biến thể ở Xưởng rèn to đủ để chạm (≥ 44 px), không bị chữ chỉ số đè.
- Lâu Đài: đánh Rồng mà sau 2 vòng tia chưa xoay gương nào thì gương gần bé nhất sáng lên gợi ý. Thêm kiểm tự động: mật mã cổ ở Mỏ/Thành Cổ, Bảo vệ cổng / Vượt hành lang ở Rừng, phòng boss đặt lại khi cả đội ngã (GĐ1 về đầy máu, GĐ3 về mốc GĐ3) và một bé ngã thì được cứu, boss giữ máu.
- QC: chạy thử màn hình thật (e2e) xuyên vùng: tiến trình vùng, ban đêm, rương chọn 1 đạt; nhiệm vụ phụ vẫn lỗi cũ; ghi 3 lỗi nhỏ về chữ bị cắt và nút nhỏ ở màn điện thoại.
- QC: chạy thử các ca kiểm tự động xuyên vùng (cổng vùng, boss, nhiệm vụ, rèn đồ, kỹ năng): 67 ca đạt, 0 lỗi mới; 22 ca còn lại chờ kiểm tay/e2e.
- QC: chạy kiểm thử tự động cho Lâu Đài: 35 ca đạt, 1 ca còn lỗi đã biết (gợi ý mật mã gương), 6 ca cần người xem/nghe.
- Lâu Đài (hình): Long Vuốt Thép có dáng riêng thép xanh vuốt vàng, nhún 4 nhịp trước khi vồ, để lại vệt cào khi trượt, lúc quay đầu hiện vòng ngắm cyan + mũi tên vàng "đánh ngay"; cầu trăng có vệt và quầng (đêm sáng hơn), miệng rồng sáng dần khi sắp phun; gương đặt lại có vòng vàng co về + mũi tên quay lại. Giảm chuyển động: hình đứng yên, không nhấp nháy.
- QC: cập nhật kịch bản kiểm thử theo quyết định mới (giữ cổng không thua, mật mã 3 biểu tượng, Hiệp Sĩ 1,0 s) và thêm 3 ca mới.
- Ghi nhận: duyệt và gộp quái + cơ chế Lâu Đài (Long Vuốt Thép, cầu trăng, Khó ban ngày, gương đặt lại, mật mã 3 biểu tượng), khóa Rồng Rất khó tới khi thanh tẩy và 3 sửa nhỏ phần hình vào bản 0.4.0 đang làm; bảng đếm story M4 124 xong / 130.
- Sửa: chơi tiếp lượt dở đã hạ boss thì mũi tên chỉ lối thoát hiện lại; bật "Giảm chuyển động" thì dấu "!" nhiệm vụ đứng yên; Thành Cổ nhận đúng đợt quái khi đổi danh sách cùng số lượng.
- Rồng Nhật Thực bản Rất khó (cấp 50) thành thử thách sau game: chỉ mở khi đã thanh tẩy Rồng; chưa tới thì trận Rồng chạy bản Khó và có dòng 🔒 giải thích. Boss các vùng khác vẫn chọn Rất khó được mọi lúc như trước (thêm đòn, không tăng cấp).
- Quyết định: mật mã cổ ghép 3 biểu tượng ở cả Mỏ, Thành Cổ, Lâu Đài; trạm duy trì Lâu Đài tính là xong (còn giới hạn ghi rõ); Hiệp Sĩ báo đòn 1,0 s.
- Lâu Đài: thêm quái Long Vuốt Thép (nhún rồi lao vồ, trượt thêm rồi quay đầu — lúc đó đánh được); Long Phun giờ phun cầu trăng bay chậm, ban đêm sáng hơn, chạm tường thì vỡ; độ Khó ban ngày rồng chạy nhanh hơn, vồ xa hơn; gương xoay có thể bấm đặt lại để thử lại; mật mã cổ Trung bình ghép đủ 3 biểu tượng.
- Lâu Đài: sửa gợi ý đĩa Nhật/Nguyệt có lúc không hiện khi bé bị cửa nguyệt chặn hết lối (bé/bot đứng mãi một chỗ).
- Thành Cổ, hành lang bẫy: dấu "!" trên công tắc/cần gạt giờ nhỏ, đỏ, nằm lệch góc nên thấy rõ cơ cấu đỏ (chưa gạt) → xanh (đã gạt); đồng thời bớt tính toán thừa mỗi khung hình.
- Kiểm thử Thành Cổ trên trình duyệt: sàn, đèn xưởng ban đêm, hộp/cổng/cơ cấu bẫy đạt; ghi 2 lỗi nhỏ (nhạc boss chưa riêng, dấu "!" che hình cơ cấu bẫy trước khi gạt).
- Sửa: hạ boss trong lượt chơi dở rồi sang chơi chung hoặc màn ngắn, quay lại lượt đó ra lối thoát thì cổng vùng kế vẫn mở đúng (trước đây phải đánh lại boss).
- Ghi nhận: gộp bản sửa bot phòng xoay, phần hình Thành Cổ (hộp, công tắc, cửa, cơ cấu bẫy, cổng giữ, Hiệp Sĩ Máy ở làng), icon biến thể rèn, "Chơi tiếp" đúng vùng và đồ vật nhiệm vụ tải sẵn vào bản 0.4.0 đang làm; cổng vùng "ra lối thoát mới mở" chưa gộp (còn lỗi mất cổng chờ); bảng đếm story M4 116 xong / 130.
- Hạ boss xong: có mũi tên cam quanh bé chỉ về lối thoát (bé chưa biết đọc vẫn biết đi đâu), đọc to nếu bật "Đọc to"; giảm chuyển động thì mũi tên đứng yên.
- Xưởng: 3 nút kiểu đồ rèn dùng hình vẽ của game (kiếm / khiên / viên năng lượng) thay cho emoji.
- Tải theo vùng: vào thẳng Mỏ/Đầm/Thành Cổ/Lâu Đài giờ vẫn thấy đúng hình rương kho báu, lồng, thùng tiếp tế (trước chỉ có khi đã ghé Rừng); mỗi vùng chỉ tải hình của vùng đó.
- Sau màn thắng, nút "▶ Chơi tiếp" mở mê cung mới ở đúng vùng vừa chơi (trước đây luôn về Rừng), để bé cấp 50 chơi lại mê cung mọi vùng.
- Xưởng: 3 nút chọn kiểu đồ rèn có hình ⚔️ Tấn công / 🛡️ Chống chịu / ⚡ Năng lượng; không chọn thì tự theo nghề.
- Vùng mới: hạ boss xong phải ra tới lối thoát và bấm rời mê cung thì cổng vùng kế mới mở hẳn; hạ boss rồi về làng hoặc chọn đường khác thì cổng vẫn khóa.
- Thành Cổ có hình thật cho cơ chế mới: hộp đồng có bánh răng, công tắc sàn lún xuống và đèn chuyển xanh khi bị đè, cửa ngõ cụt mở chỉ còn hai trụ; công tắc và cần gạt tắt bẫy đổi sang xanh, bẫy đã tắt mờ đi; cổng cần giữ có chấm đếm đợt và mũi tên cam chỉ hướng đợt quái sắp tới; Hiệp Sĩ Máy ở làng có hình riêng. Không lóe, không nhấp nháy.
- Sửa: bé máy tự chơi (bot) ở Thành Cổ không còn gạt phòng xoay mãi — trước đây đứng giữa cần gạt và nút đặt lại thì bấm nhầm nút, đĩa quay về chỗ cũ (BUG-S4C-01).
- Sửa lỗi: Hiệp Sĩ Máy (Thành Cổ) nay báo đòn Chém Quét trước 1 giây thay vì 0,9 giây, đủ thời gian cho bé né như mọi đòn boss khác.
- Sửa: ở Lâu Đài, hợp đồng Hộ tống Khó, bot tự chơi không còn dẫn xe lên cầu tầng trên (xe không lên cầu được) rồi đứng chờ mãi; bot đi đường sàn để xe theo kịp. Bé chơi tay không bị ảnh hưởng.
- Kiểm thử: chạy 42 ca kiểm tự động của Vùng 4 Thành Cổ Bánh Răng, đạt 40; 2 ca còn lỗi đã biết (Chém Quét Hiệp Sĩ Máy báo chậm hơn quyết định; bot kẹt phòng xoay ở một hạt giống), 5 ca xem bằng mắt/nghe chuyển cho tổ kiểm tra giao diện.
- Ghi nhận: duyệt và gộp hộp băng chuyền, giữ cổng theo đợt, hành lang bẫy và Hiệp Sĩ Máy thanh tẩy (Thành Cổ) vào bản 0.4.0 đang làm; bảng đếm story M4 113 xong / 130.
- Quyết định: nhiệm vụ giữ cổng không có máu cổng, bé không thể thua; mẫu giữ cổng và hành lang bẫy dùng chung mọi vùng.
- Kiểm thử: chạy thử Đầm Lầy Sương trên trình duyệt (cỡ điện thoại 667×375 và 932×430): tileset, ván hẹp, đèn cam sáng 2,5 ô, nhạc ngày/đêm đạt 5/8 ca; 3 ca cần người nghe/nhìn chờ chơi tay.
- Kiểm thử: chạy 40 ca kiểm tự động của Vùng 3 Đầm Lầy Sương, đạt cả 40 (không còn ca nghi lỗi); 8 ca xem bằng mắt/e2e chuyển cho tổ kiểm tra giao diện.
- Kiểm thử: ca Rừng Hộ tống Khó giờ kiểm đúng cách chơi thật — quái đứng sát xe tới khi xe hết máu thì xe về ga trước, hồi đầy máu, bé không thua (đạt).
- Ghi nhận: duyệt và gộp cơ chế Đầm Lầy Sương (cầu ánh sáng, van, hộ tống có phục kích, dấu giả) cả phần hình vào bản 0.4.0 đang làm; dấu giả Quái trộm ở Rừng đã kiểm đạt; bảng đếm story M4 109 xong / 130.
- Kiểm thử: chỉnh 3 ca kiểm theo quyết định mới (còi xe mỏ + đèn ray đủ 1 giây, Mưa Pha Lê 0,9 giây, tia ngắm Pháo Thủ 1 giây) và thêm ca Rừng Khó: bé không thua khi hộ tống/đuổi quái trộm; xe hộ tống chưa có máu và chưa có dấu giả (đã ghi lỗi).
- Đầm Lầy Sương (hình): cửa van có song chắn thép vạch đỏ, cần gạt có đèn đỏ ↔ xanh lá và núm lên/xuống (giảm chuyển động: đổi màu tức thì, không lóe); trên ô cầu ánh sáng có chấm vàng đếm số đèn đã bật; xe hộ tống có thanh máu nhỏ phía trên; bấm vào dấu chân giả hiện "🐾❌ Dấu giả! Tìm dấu khác." (đọc to nếu bật Đọc to).
- Sửa lỗi: bot chơi thử (pháp sư/xạ thủ) không còn đứng ép mép nước mãi vì quái bên kia cầu gãy — giờ đi lắp cầu rồi mới đánh. Người chơi không bị ảnh hưởng.
- Đầm Lầy Sương: bật đủ 2–3 đèn xua sương thì cây cầu ánh sáng hiện ra dẫn vào ngõ có rương; nhiệm vụ Thắp sáng bản Rất khó thắp đủ đèn trụ cũng mở một cầu. Thêm cần gạt van (đèn đỏ → xanh lá mở cửa van, gạt lại bao nhiêu lần cũng được, có cần ở cả hai phía cửa nên không bao giờ bị kẹt). Hộ tống bản Khó có quái phục kích ở ga, xe có máu và hồi đầy khi tới ga (hết máu thì xe về ga trước, không thua). Quái trộm đồ bản Khó/Rất khó có dấu chân giả: đi theo dấu giả không tính.
- QC: cập nhật kịch bản kiểm thử theo các quyết định mới (tia ngắm 1,0 s, Ốc Vít, ray xe mỏ, quầng trăng) và thêm ca kiểm Rừng Khó an toàn cho bé.
- Thành Cổ: hộp cạnh băng chuyền — nhấn E đẩy hộp lên băng, băng chở hộp tới công tắc sàn, cửa ngõ cụt có rương mở. Nhiệm vụ Bảo vệ cổng: quái tới theo từng đợt từ lối vào sát cổng (Trung bình 2 đợt một hướng, Khó 2 lối, Rất khó luân phiên 3 lối). Hành lang bẫy: mỗi công tắc/cần gạt tắt một búa piston trên đường, Khó có 2 loại cơ cấu, Rất khó chọn tắt 2 trong 3; xong khi tới cuối hành lang.
- Thành Cổ: hạ Hiệp Sĩ Máy thì hiệp sĩ quỳ cắm kiếm, mắt đỏ chuyển xanh, cổng thành mở; về làng thấy Hiệp Sĩ Máy đứng gác cạnh cổng Thành Cổ.
- Ghi nhận: duyệt và gộp phần Rồng Lâu Đài, nhiệm vụ cứu NPC và lõi ngực NPC vào bản 0.4.0 đang làm; cập nhật bảng đếm story M4 (104 xong / 130).
- Quyết định: tên người máy Thành Cổ là Ốc Vít; tia ngắm Pháo Thủ 1,0 s; phục kích hộ tống và dấu giả dùng chung mọi vùng nhưng bé không bao giờ thua.
- Mỏ Pha Lê: sửa xe mỏ xong thì thấy xe hú còi (đèn đỏ trên xe, đèn vàng trên ray) rồi lăn bánh chạy dọc đoạn ray và đậu ở cuối; bật giảm chuyển động thì xe vẫn chạy nhưng không nảy, đèn không nháy.
- Sửa: quái mới xuất hiện ngoài tầm nhìn ban đêm không còn hiện rõ trong chốc lát rồi mới mờ đi (lỗi BUG-H-11, rõ hơn trên máy chậm). Ghi chú thời lượng cho 2 bộ test cốt truyện và hợp đồng (chạy lâu chứ không treo).
- Lâu Đài Nhật Nguyệt: Hơi Thở Nhật Quang của Rồng giờ cháy thêm 0,8 giây sau khi phun (nón cam mờ dần) — chạy vào nón lúc đó vẫn bị trúng, nấp sau cột vẫn an toàn; Quật Đuôi báo trước 0,9 giây. Hạ Rồng thì mặt trời bừng sáng vàng, rồng cúi chào, Đèn Trụ cuối ở ngai thắp lại và chuông ngân 5 tiếng.
- Làng: Thợ mỏ Đá và người máy Ốc Vít có lõi ngực xám khi còn mắc kẹt, sáng màu cổng vùng (Mỏ xanh cyan, Thành Cổ đồng) khi đã được cứu; lõi đứng yên, không nhấp nháy.
- Nhiệm vụ: cứu Thợ mỏ Đá (Mỏ) và người máy Thành Cổ giờ được ghi nhận là "đã cứu" (làng biết lõi ngực đã bật, hình sáng lên làm sau) và về làng giao nhiệm vụ tiếp; vật phẩm nhiệm vụ không bán, tự bán hay dùng nhầm được (nút Bán mờ, hiện "🔒 Vật nhiệm vụ" và đọc to).
- Kiểm thử: chạy giao diện tự động 4 vùng (4/4 đạt) và hình Mỏ; ghi 1 lỗi nhỏ về độ mờ quái ngoài tầm nhìn.
- Kiểm thử: chạy lại 45 test case tự động của Mỏ Pha Lê sau khi làm xong nội dung vùng (40 đạt, 4 lỗi đã biết).
- Bộ trang bị: mặc 2 món cùng bộ thì quanh bé có viền sáng, 4 món thêm vòng sáng dưới chân, 6 món thêm hào quang (khiên lục giác / lốc gió / chòm sao theo bộ); tháo bớt thì lớp sáng tắt ngay cùng lúc dải đỏ. Mở gói kỹ năng mới: Lõi Lục Giác sáng lên, 6 mảnh ráp lại rồi nở thành icon kỹ năng trong 0,8 giây (bấm ⏭ để bỏ qua; bật giảm chuyển động thì hiện icon luôn).
- Tiến trình: Tháp Đèn Trụ ở làng sáng thêm một đoạn đúng màu cổng vùng mỗi khi bé hạ boss vùng đó; màn chọn hành trình hiện "⭐ Gợi ý cấp 11–20…" (thấp hơn vẫn vào được, chỉ nhắc "hơi khó"); tháo đồ hoặc cầm vũ khí 2 tay làm bộ trang bị rơi mốc 6→5, 4→3, 2→1 thì hiện dải đỏ có icon giáp vỡ 1,5 giây, không chặn thao tác.
- Thành Cổ Bánh Răng: thêm Lính Chốt Búa (giơ búa báo ô cam 2×2, đập xong búa cắm đất đứng yên cho bé đánh); Pháo Thủ chiếu tia ngắm đỏ rồi bắn 3 đinh tán bay chậm; Khiên Bánh Răng quay theo bé chậm, đập khiên xong van hơi sau lưng sáng cam; Đội Trưởng Dây Cót mở giáp ngực khi nạp cưa, bị choáng lúc nạp thì mất đòn. Quái đi nhóm 2–3 con cùng loại, không đứng trong phòng xoay, không ra đòn cùng lúc với bẫy gần bé (lệch ít nhất 1 giây); Khó có Thợ đi kèm Khiên, Rất khó có Đội Trưởng với Khiên đi trước.
- Đầm Lầy Sương: hạ Nấm Lò Phản Ứng thì sương tím tan thành đốm sáng, nấm đổi màu xanh lá dịu, cầu giữa đảo tự nối thẳng ra lối thoát; về làng có nấm "Trạm lọc" ở lại lọc sương. Dải Lốc Bào Tử giữ kiểu nhảy từng bước 45° có vệt cam báo trước.
- Lâu Đài Nhật Nguyệt: cờ vàng kim cắm dọc chân tường đá trắng; đi dưới cầu tầng trên thì mặt cầu mờ đi nhanh (kể cả khi bạn cùng đội ở dưới) để luôn thấy nhân vật; ban đêm quái khuất tối ở gần chỉ hiện hai chấm mắt đỏ mờ, đài trăng tỏa quầng xanh 2 ô, vùng cam báo đòn vẫn luôn hiện.
- Đầm Sương (hình ảnh): thấy rõ nòng nạp hồng của Nấm Pháo Bào Tử, quả bào tử kéo vệt hồng (thấy cả trong sương), vỡ thành 6 hạt khi chạm tường, và viền lóe trắng ở mặt khiên Nấm Khiên Mũ trước khi húc; bật giảm chuyển động thì hiệu ứng đứng yên, không nhấp nháy.
- Quyết định: lối ván ở Đầm Lầy rộng 1–2 ô cho bé dễ né; gai đá chỉ cản quái; máy khoan quay khi dãy đèn còn sáng.
- Đầm Sương: Nấm Pháo Bào Tử nạp nòng hồng 1 giây rồi bắn quả bào tử bay chậm (né ngang hoặc nấp được), chạm tường vỡ 6 hạt, không còn để mây làm chậm; Nấm Khiên Mũ lóe viền trắng 0,7 giây trước khi húc; tinh anh Nấm Ảo Sương chỉ ẩn được trong sương, bật đèn xua sương thì nó phải đánh lộ diện.
- Mỏ Pha Lê: thêm tinh anh Golem Thạch Anh Tím (tách 4 mảnh vỏ, nạp 1 giây rồi mọc hàng gai đứng 3 giây làm chỗ nấp chặn đạn); quái Mỏ xếp theo độ khó (Tinh Thể không canh cửa pha lê; Khó có Trụ sau cửa; Rất khó có Thạch Anh Tím + Tinh Thể, Golem Khiên chắn trước Trụ).
- Mỏ Pha Lê: hạ Cua Xe Khoan thì cua sáng màu xanh cyan (được thanh tẩy), lời báo đúng tên cua; về làng có Cua "Máy đào" đứng gần cổng Mỏ giúp thợ mỏ.
- Mỏ Pha Lê: đường ray chạy dọc lối chính, đèn hầm tắt dần từng dãy khi đêm xuống (chập chờn nhẹ, tắt hẳn chập chờn khi bật giảm chuyển động), trạm đèn tỏa vòng sáng, và máy khoan khổng lồ ở mỗi nhánh lớn (mắt màu + hình riêng) quay khi có điện.
- Mỏ Pha Lê: nhiệm vụ Sửa xe mỏ — lắp đủ bộ phận thì xe hú còi 1 giây rồi chạy trên ray (trước đây lắp xong xe không chạy); nhiệm vụ Tìm chìa ở Mỏ gọi đúng tên "chìa khóa pha lê".
- Đầm Lầy Sương: lối ván hẹp một ô có viền thép hai mép cho dễ thấy chỗ đi được; cọc đèn tín hiệu cam ở góc phòng dọc đường chính, ban đêm sáng 2,5 ô xuyên sương và nhấp nháy chậm (bật giảm chuyển động thì sáng đứng yên).
- Thành Cổ Bánh Răng: vạch dẫn màu theo khu dọc lối chính (đỏ → cam → lime gần lối ra); ban đêm đèn xưởng vàng bật lần lượt từng dãy, đèn đỏ cảnh báo quay ngay trước khi tường hay búa sắp chuyển động và vẫn thấy rõ trong tối (giảm chuyển động: không quay); đoạn tường vừa đổi chỗ chớp vàng 2 giây trên bản đồ nhỏ.
- Thiết kế: ghi chú chi tiết cho 15 phần chưa làm của Vùng 2–5 (đèn hầm, máy khoan, van, nút đặt lại gương, cảnh báo bộ…) để Dev làm không phải đoán.
- Nội bộ: tách mã đòn đánh quái vùng 2–5 thành từng tệp theo vùng (Mỏ, Đầm, Thành Cổ, Lâu Đài); trò chơi không đổi gì.
- Kiểm thử: thêm 6 test case cho gói kỹ năng cấp 20/40/50 (3 story xuyên vùng còn thiếu).
- Công cụ: khoá dấu vân tay mô phỏng của Rừng và Làng (sửa là test báo đỏ); thêm lệnh chỉ cập nhật dấu vân tay Vùng 2–5 kèm báo cáo khác biệt.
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
