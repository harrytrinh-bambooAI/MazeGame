// Dải dưới khung trạng thái (thẻ 217): hàng đồng đội và viên đo cỗ máy. Đơn vị HUD, tính từ T (mép trên vùng an toàn); thuần để kiểm bằng bài đơn vị.
export const STRIP_TOP = 128 + 6;
export const STRIP_H = 28;
export const GAUGE_H = 18;

/** Đỉnh viên đo: một mình ở khe dưới khung; có hàng đồng đội thì xuống khe giữa hàng đội và bản đồ nhỏ. */
export const gaugeTop = (strip: boolean): number => (strip ? STRIP_TOP + STRIP_H : 128 + 1);

/** Đỉnh vùng chạm thẻ đội: đáy trùng đáy hàng thẻ, không thò xuống viên đo. `hit` = 44 px quy ra đơn vị. */
export const stripHitTop = (hit: number): number => STRIP_TOP + STRIP_H - hit;

/** Đỉnh vùng chạm viên đo: có hàng đội thì mọc xuống dưới từ đỉnh viên; một mình canh giữa viên. */
export const gaugeHitTop = (top: number, hit: number, strip: boolean): number => (strip ? top : top + GAUGE_H / 2 - hit / 2);
