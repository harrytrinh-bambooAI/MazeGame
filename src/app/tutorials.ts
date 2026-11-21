// Hướng dẫn theo tình huống (Input 18.3): giới thiệu thao tác đúng lúc có tình huống để thử; không bắt đọc trang dài;
// thẻ không tự biến mất trước khi người chơi bấm "Đã hiểu"; có thể mở lại ở Kỹ sư Lan.
export interface Tutorial {
  id: string;
  title: string;
  body: string;
  /** Một câu rất ngắn đi kèm tranh (≤ 60 ký tự); `body` là bản đầy đủ, mở bằng nút Đọc. */
  short: string;
  keys?: string[];
}

export const TUTORIALS: Record<string, Tutorial> = {
  hazard: {
    id: 'hazard',
    title: 'Bẫy theo nhịp',
    short: 'Vùng cam báo trước. Chờ bẫy xong rồi đi.',
    body: 'Đá rơi, bùn phun, búa piston, tia nắng, xe mỏ… đều báo trước bằng vùng cam khoảng 1 giây. Chờ bẫy đánh xong rồi đi qua — bẫy luôn có nhịp nghỉ.',
  },
  bridge: {
    id: 'bridge',
    title: 'Cầu gãy',
    short: 'Nhặt bộ phận cầu, quay lại chỗ gãy, nhấn E.',
    body: 'Nước không lội qua được. Tìm bộ phận cầu phát sáng xanh ở nhánh khác (đi qua là nhặt), rồi quay lại chỗ gãy và nhấn E để lắp.',
    keys: ['E'],
  },
  lightchain: {
    id: 'lightchain',
    title: 'Dẫn tia sáng',
    short: 'Nhấn E xoay gương để dẫn tia sáng tới ô thu.',
    body: 'Thấu kính phát tia vàng. Nhấn E ở gương để xoay 90° — dẫn tia tới bộ thu hình lục giác thì cửa nắng mở. Xoay tiếp là đặt lại, không lo kẹt.',
    keys: ['E'],
  },
  conveyor: {
    id: 'conveyor',
    title: 'Băng chuyền',
    short: 'Băng chuyền đẩy theo mũi tên. Đi ngược vẫn được.',
    body: 'Băng chuyền đẩy bạn theo mũi tên vàng. Đi ngược vẫn được, chỉ chậm hơn.',
  },
  fogLamp: {
    id: 'fogLamp',
    title: 'Đèn xua sương',
    short: 'Nhấn E ở đèn cam để xua sương.',
    body: 'Trong sương bạn nhìn gần hơn. Nhấn E ở đèn tín hiệu cam để xua sương quanh đó.',
    keys: ['E'],
  },
  rotor: {
    id: 'rotor',
    title: 'Xoay cho đúng ký hiệu',
    short: 'Nhấn E để xoay, kim chỉ đúng chấm là xong.',
    body: 'Mỗi lần nhấn E vật xoay một nấc. Xoay tới khi kim chỉ đúng chấm đích — không cần nhìn màu.',
    keys: ['E'],
  },
  sequence: {
    id: 'sequence',
    title: 'Bật theo thứ tự',
    short: 'Bật theo thứ tự 1, 2, 3. Sai thì làm lại.',
    body: 'Các vật có số 1, 2, 3… Bật đúng thứ tự. Bật sai thì làm lại từ số 1 — không giới hạn thời gian.',
    keys: ['E'],
  },
  spawner: {
    id: 'spawner',
    title: 'Cổng sinh quái',
    short: 'Tới sát cổng tím, nhấn E để đóng.',
    body: 'Cổng tím còn mở thì quái cứ kéo ra. Tới sát cổng và nhấn E để đóng.',
    keys: ['E'],
  },
  anchor: {
    id: 'anchor',
    title: 'Điểm neo',
    short: 'Nhấn E ở điểm neo để tường đứng yên.',
    body: 'Bật điểm neo (E) để các tường đổi chỗ quanh đó đứng yên, giữ một lối an toàn.',
    keys: ['E'],
  },
  pistonLever: {
    id: 'pistonLever',
    title: 'Công tắc búa',
    short: 'Nhấn E ở cần gạt để tắt búa.',
    body: 'Cần gạt cạnh búa piston: nhấn E để tắt búa đó.',
    keys: ['E'],
  },
  rotroom: {
    id: 'rotroom',
    title: 'Phòng xoay',
    short: 'Mỗi lần gạt cần, đĩa xoay 90°. Đứng trên đĩa an toàn.',
    body: 'Mỗi lần gạt cần (E), đĩa bánh răng xoay 90°. Đứng trên đĩa thì xoay cùng, không lo kẹt. Nút lime đưa đĩa về như cũ.',
    keys: ['E'],
  },
  minecart: {
    id: 'minecart',
    title: 'Xe mỏ và bộ ghi',
    short: 'E ở bộ ghi đổi nhánh. E ở xe để đẩy.',
    body: 'Nhấn E ở bộ ghi để đổi nhánh — đèn cam chỉ đường xe sẽ chạy. Nhấn E ở xe để đẩy; đứng sát xe thì ngồi lên đi cùng. Xe vào nhánh cụt thì bấm nút lime để xe về đầu ray.',
    keys: ['E'],
  },
  layers: {
    id: 'layers',
    title: 'Cầu tầng trên',
    short: 'Lên cầu thang để đi cầu tắt qua tường.',
    body: 'Bước lên cầu thang rồi đi tiếp để lên cầu lan can vàng — cầu vắt qua tường thành, là lối tắt. Trên cầu chỉ đi dọc cầu, xuống ở cầu thang đầu kia. Dưới chân cầu vẫn đi lại bình thường; quái ở dưới không với tới bạn trên cầu.',
  },
  move: {
    id: 'move',
    title: 'Lên đường!',
    short: 'Kéo cần để đi, chạm nút để đánh.',
    body: 'Đi bằng W A S D hoặc phím mũi tên. Nhấn J để đánh, E để mở rương, cửa và nói chuyện.',
    keys: ['W A S D', 'J', 'E'],
  },
  telegraph: {
    id: 'telegraph',
    title: 'Vùng cam = đòn sắp tới',
    short: 'Vùng cam là đòn sắp tới. Bước ra là an toàn.',
    body: 'Quái luôn báo trước bằng vùng màu cam trên đất. Chỉ cần bước ra khỏi vùng cam là an toàn — rồi đánh lại lúc quái đang nghỉ.',
  },
  loot: {
    id: 'loot',
    title: 'Đồ tự bay vào balo',
    short: 'Đồ tự bay vào balo. Mở balo để mặc đồ mới.',
    body: 'Không cần nhặt! Vàng, đồ và nguyên liệu tự vào balo. Nhấn Tab để xem và mặc đồ mới. Món "Phù hợp hơn" được đánh dấu xanh.',
    keys: ['Tab'],
  },
  skillK: {
    id: 'skillK',
    title: 'Kỹ năng mới: phím K',
    short: 'Kỹ năng tốn mana và cần chờ hồi chiêu.',
    body: 'Kỹ năng tốn mana (thanh xanh) và cần chờ hồi chiêu. Mana tự hồi dần theo thời gian.',
    keys: ['K'],
  },
  night: {
    id: 'night',
    title: 'Trời tối rồi',
    short: 'Ban đêm nhìn gần hơn. Ở gần đèn để thấy rõ.',
    body: 'Ban đêm nhìn được gần hơn. Đứng gần trạm an toàn, đèn trụ và bạn đồng hành để thấy rõ. Trời sẽ sáng lại sau 5 phút.',
  },
  shop: {
    id: 'shop',
    title: 'Cửa hàng đổi hàng mỗi lần mở',
    short: 'Mỗi lần mở có 8 món mới. Ghim món thích.',
    body: 'Mỗi lần mở lại có 8 món mới. Thích món nào mà chưa đủ vàng thì bấm "Ghim" — món ghim giữ nguyên giá, không hết hạn.',
  },
  autosell: {
    id: 'autosell',
    title: 'Balo nhiều đồ trắng?',
    short: 'Bật Tự bán để đồ trắng đổi thành vàng.',
    body: 'Bạn có thể bật Tự bán trong Balo: đồ trắng không cần sẽ đổi thành vàng. Đồ hiếm, đồ bộ và đồ bạn khóa luôn được giữ. Bán nhầm thì mua lại được.',
  },
  skillPages: {
    id: 'skillPages',
    title: 'Trang sách kỹ năng',
    short: 'Dùng trang sách để nâng bậc kỹ năng.',
    body: 'Mở Balo → Sách. Dùng trang để nâng bậc kỹ năng gói đã mở: mỗi bậc hồi chiêu nhanh hơn và mạnh hơn một chút. Không bắt buộc — đi theo nhiệm vụ chính vẫn đủ sức.',
  },
  variantBook: {
    id: 'variantBook',
    title: 'Sách biến thể',
    short: 'Sách biến thể mở dạng thứ hai của kỹ năng.',
    body: 'Sách biến thể mở dạng thứ hai của một kỹ năng (Balo → Sách → Học bằng sách). Ở làng, bạn đổi qua lại giữa hai dạng bất cứ lúc nào, miễn phí.',
  },
  runeSlot: {
    id: 'runeSlot',
    title: 'Ô Ấn',
    short: 'Chế Ấn ở Xưởng rồi gắn vào kỹ năng.',
    body: 'Kỹ năng bậc 3 có một ô Ấn. Chế Ấn ở Xưởng bằng mảnh boss và huy hiệu vùng, rồi gắn ở Balo → Sách khi đang ở làng. Tháo ra thì Ấn trở về túi.',
  },
  workshop: {
    id: 'workshop',
    title: 'Xưởng chế tạo',
    short: 'Chọn công thức rồi bấm Chế tạo.',
    body: 'Chọn công thức, xem trước món sẽ nhận rồi bấm Chế tạo — luôn thành công. Thiếu nguyên liệu thì đánh boss hoặc đổi 4 huy hiệu lấy 1 lõi.',
  },
  pet: {
    id: 'pet',
    title: 'Bạn đồng hành!',
    short: 'Tới Bệ Đồng Hành trong làng để chọn bạn.',
    body: 'Bạn đã cấp 10. Tới Bệ Đồng Hành cạnh Trạm sạc trong làng để chọn một bạn đồng hành (Drone, Cáo, Rùa hoặc Tí Tách) — pet soi sáng và báo khi có bí mật gần.',
  },
  station: {
    id: 'station',
    title: 'Trạm nhiệm vụ vùng',
    short: 'Bấm E để nhận nhiệm vụ của vùng.',
    body: 'Mỗi vùng đã mở có người đứng cạnh cổng vùng trong làng. Bấm E để nhận nhiệm vụ cốt truyện của họ, hoặc chọn một hợp đồng vùng (loại + độ khó) rồi vào mê cung có đúng hợp đồng đó.',
  },
  collection: {
    id: 'collection',
    title: 'Bộ sưu tập',
    short: 'Tem, kỷ vật và đồ trang trí nằm ở Bộ sưu tập.',
    body: 'Tem, kỷ vật, ngoại hình pet và đồ trang trí làng nằm trong Căn cứ → Bộ sưu tập. Đồ sưu tập không tăng sức mạnh — chỉ để nhớ lại hành trình. Trang trí tự đặt ở quảng trường làng.',
  },
  partyHelp: {
    id: 'partyHelp',
    title: 'Giúp bạn',
    short: 'Chạm 🤝 để bạn máu yếu uống bình của bạn.',
    body: 'Khi chơi cùng bạn, nút 🤝 (phím F) cho bạn đang thiếu máu ở gần uống một bình hồi phục của bạn. Nút sáng lên khi có bạn cần giúp và bạn còn bình; sau mỗi lần giúp phải đợi một lúc.',
    keys: ['F'],
  },
  partyRevive: {
    id: 'partyRevive',
    title: 'Đỡ bạn dậy',
    short: 'Giữ E cạnh bạn đang 💤 để đỡ bạn dậy.',
    body: 'Bạn nào hết máu sẽ nằm ngủ 💤. Đứng sát bạn ấy và GIỮ nút E (hoặc phím E) cho tới khi vòng sáng đầy là bạn dậy. Không ai đỡ thì bạn tự dậy sau một lúc, nhưng đỡ sớm thì cả đội mạnh hơn.',
    keys: ['E'],
  },
};
