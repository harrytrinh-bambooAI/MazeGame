// Báo "Có bản mới" (D8): không chen vào giữa màn — đang chơi thì đợi tới lúc rời màn chơi (tạm dừng, balo, xong màn, về
// tiêu đề…) rồi mới hiện. Không bao giờ tự tải lại. Chạy giống nhau ở tab trình duyệt và app đã cài (standalone).
import type { Store } from '@/app/store';

export function whenNotPlaying<T extends { screen: string }>(store: Pick<Store<T>, 'get' | 'subscribe'>, show: () => void): void {
  if (store.get().screen !== 'playing') return show();
  const off = store.subscribe((s) => {
    if (s.screen === 'playing') return;
    off();
    show();
  });
}
