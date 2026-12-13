// Đòn riêng của quái vùng 2–5 (Docs/product/M4-REGIONS.md mục 2.1 / 3.1 / 4.1 / 5.1). Mỗi đòn gây sát thương đều báo trước bằng
// vùng cam qua `w.warn` (≥ 0,9 s, gắn chủ = quái → bot biết né, quái bị hạ thì vùng mất). Không gây sát thương khi chạm.
// Trạng thái thêm của quái (hidden/ward/target…) chỉ sống trong trận: lưu giữa màn quái khôi phục về chỗ như cũ.
//  · slam    Golem Đấm Thạch: giơ nắm đấm → sóng xung kích tròn quanh mình, nắm đấm cắm đất (sơ hở).
//  · saw     Lính Máy Dây Cót: chìa quay nhanh dần → xoay cưa vòng quanh mình (vùng còn nguy hiểm suốt lúc xoay) → quá nhiệt.
//  · fan     Tinh Thể Phóng Mảnh: 3 đường ngắm → 3 mảnh pha lê theo quạt hẹp, không xuyên tường.
//  · rivet   Pháo Bánh Răng: tia ngắm 1 hàng → loạt 3 đinh tán bay chậm cùng hướng.
//  · lob     Nấm Phun Bào Tử: vòng cam đúng chỗ người chơi → bào tử rơi, để lại mây bào tử làm chậm (không sát thương).
//  · burrow  Nấm Lao Sương: chui vào sương → vòng cam chỗ trồi lên → trồi lên + đứng thở 2 s.
//  · dive    Long Giáp Nhật Thực: bay lên → bóng + vòng cam chỗ đáp → đáp tạo sóng → đứng thở 2 s.
//
// Mã đã tách theo vùng (refactor thuần, không đổi hành vi): `src/sim/enemies/` — `shared.ts` (khung chung + khuôn đòn),
// `mine.ts`, `swamp.ts`, `gear.ts`, `castle.ts`, `support.ts`; `index.ts` import tất cả để đăng ký. Tệp này giữ để import cũ chạy.
import './enemies';
export { MIN_TELEGRAPH_MS } from './enemies/shared';
