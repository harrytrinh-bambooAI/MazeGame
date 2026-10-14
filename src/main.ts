// Khởi động: chọn nơi lưu (IndexedDB, dự phòng bộ nhớ) → GameService local → App → Phaser + giao diện.
import { App } from '@/app/App';
import { getContent } from '@/content';
import { createGame } from '@/game/createGame';
import { LocalGameService } from '@/services/local/LocalGameService';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import { mountUi } from '@/ui/mount';

const devMode = import.meta.env.DEV || import.meta.env.MODE === 'test' || new URLSearchParams(location.search).has('dev');

async function openStorage(): Promise<{ storage: StorageAdapter; mode: 'idb' | 'memory' }> {
  try {
    return { storage: await IdbStorage.open(), mode: 'idb' };
  } catch (e) {
    console.warn('IndexedDB không dùng được, chuyển sang chế độ không lưu', e);
    return { storage: new MemoryStorage(), mode: 'memory' };
  }
}

async function main() {
  const content = getContent();
  const { storage, mode } = await openStorage();
  const service = new LocalGameService(storage, content, { allowDev: devMode });
  const app = new App(service, content, mode, devMode);
  mountUi(app, document.getElementById('ui')!);
  await createGame(app, 'game');
  await app.boot();
  // Tạm dừng thật khi rời tab (Input 18.4).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.pause();
  });
}

void main();
