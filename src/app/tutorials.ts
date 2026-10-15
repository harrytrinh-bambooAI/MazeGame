// Hướng dẫn theo tình huống (Input 18.3): giới thiệu thao tác đúng lúc có tình huống để thử; không bắt đọc trang dài;
// thẻ không tự biến mất trước khi người chơi bấm "Đã hiểu"; có thể mở lại ở Kỹ sư Lan.
export interface Tutorial {
  id: string;
  title: string;
  body: string;
  keys?: string[];
}

export const TUTORIALS: Record<string, Tutorial> = {
  move: {
    id: 'move',
    title: 'Lên đường!',
    body: 'Đi bằng W A S D hoặc phím mũi tên. Nhấn J để đánh, E để mở rương, cửa và nói chuyện.',
    keys: ['W A S D', 'J', 'E'],
  },
  telegraph: {
    id: 'telegraph',
    title: 'Vùng cam = đòn sắp tới',
    body: 'Quái luôn báo trước bằng vùng màu cam trên đất. Chỉ cần bước ra khỏi vùng cam là an toàn — rồi đánh lại lúc quái đang nghỉ.',
  },
  loot: {
    id: 'loot',
    title: 'Đồ tự bay vào balo',
    body: 'Không cần nhặt! Vàng, đồ và nguyên liệu tự vào balo. Nhấn Tab để xem và mặc đồ mới. Món "Phù hợp hơn" được đánh dấu xanh.',
    keys: ['Tab'],
  },
  skillK: {
    id: 'skillK',
    title: 'Kỹ năng mới: phím K',
    body: 'Kỹ năng tốn mana (thanh xanh) và cần chờ hồi chiêu. Mana tự hồi dần theo thời gian.',
    keys: ['K'],
  },
  night: {
    id: 'night',
    title: 'Trời tối rồi',
    body: 'Ban đêm nhìn được gần hơn. Đứng gần trạm an toàn, đèn trụ và bạn đồng hành để thấy rõ. Trời sẽ sáng lại sau 5 phút.',
  },
  shop: {
    id: 'shop',
    title: 'Cửa hàng đổi hàng mỗi lần mở',
    body: 'Mỗi lần mở lại có 8 món mới. Thích món nào mà chưa đủ vàng thì bấm "Ghim" — món ghim giữ nguyên giá, không hết hạn.',
  },
  autosell: {
    id: 'autosell',
    title: 'Balo nhiều đồ trắng?',
    body: 'Bạn có thể bật Tự bán trong Balo: đồ trắng không cần sẽ đổi thành vàng. Đồ hiếm, đồ bộ và đồ bạn khóa luôn được giữ. Bán nhầm thì mua lại được.',
  },
  workshop: {
    id: 'workshop',
    title: 'Xưởng chế tạo',
    body: 'Chọn công thức, xem trước món sẽ nhận rồi bấm Chế tạo — luôn thành công. Thiếu nguyên liệu thì đánh boss hoặc đổi 4 huy hiệu lấy 1 lõi.',
  },
  pet: {
    id: 'pet',
    title: 'Bạn đồng hành!',
    body: 'Bạn đã cấp 10. Tới Bệ Đồng Hành cạnh Trạm sạc trong làng để chọn một trong ba pet — pet soi sáng và báo khi có bí mật gần.',
  },
};
