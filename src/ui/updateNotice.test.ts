import { describe, expect, it, vi } from 'vitest';
import { createStore } from '@/app/store';
import { whenNotPlaying } from './updateNotice';

describe('whenNotPlaying (báo bản mới)', () => {
  it('ngoài màn chơi: báo ngay', () => {
    const show = vi.fn();
    whenNotPlaying(createStore({ screen: 'title' }), show);
    expect(show).toHaveBeenCalledTimes(1);
  });
  it('đang chơi: đợi tới khi rời màn chơi, báo đúng một lần', () => {
    const store = createStore({ screen: 'playing' });
    const show = vi.fn();
    whenNotPlaying(store, show);
    store.set({ screen: 'playing' });
    expect(show).not.toHaveBeenCalled();
    store.set({ screen: 'paused' });
    store.set({ screen: 'playing' });
    store.set({ screen: 'victory' });
    expect(show).toHaveBeenCalledTimes(1);
  });
});
