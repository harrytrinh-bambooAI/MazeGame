// K-251231-825: dữ liệu trên máy mới hơn app thì không xoá người chơi (ID / PIN nằm ngoài kho, xoá là mất thật).
import { App } from './App';

it('App: xoá người chơi bị chặn (không mất ID, PIN, hướng dẫn đã xem), chỉ báo 🔄', async () => {
  const calls: string[] = [];
  const spy = (name: string) => async () => void calls.push(name);
  const fake = {
    service: { newerData: true, backupNow: spy('backup'), deleteCharacter: spy('delete') },
    pins: { clear: spy('pin') },
    accounts: { clear: spy('id') },
    onNewer: () => calls.push('🔄'),
  };
  await App.prototype.deleteAccount.call(fake as unknown as App, 'c1');
  expect(calls).toEqual(['backup', '🔄']);
});

