// S98-02 / AC-098M-3-10: màn bản đồ to đọc được bước chuỗi Lời Nhắn của ván đang chơi (chỉ đọc).
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('AC-098M-3-10 App.chainRun', () => {
  it('trả bước chuỗi đã nhớ theo id màn; màn không có chuỗi → undefined', () => {
    const self = { chainRuns: new Map([['gen:forest:a|q=find_key.medium', { id: 'L1', step: 1 }]]) };
    const read = (id: string) => App.prototype.chainRun.call(self as unknown as App, id);
    expect(read('gen:forest:a|q=find_key.medium')).toEqual({ id: 'L1', step: 1 });
    expect(read('gen:forest:b')).toBeUndefined();
  });
});
