// US-PARTY-18: vòng đời trang → setPaused/kick đúng lúc (EventTarget giả, không cần DOM).
import { describe, expect, it } from 'vitest';
import { watchPageLifecycle } from './lifecycle';

function mk(hidden0 = false) {
  const doc = new EventTarget();
  const win = new EventTarget();
  const st = { hidden: hidden0 };
  const calls: string[] = [];
  const off = watchPageLifecycle({ setPaused: (on) => calls.push(on ? 'pause' : 'resume'), kick: () => calls.push('kick') }, doc as never, win as never, () => st.hidden);
  return { doc, win, st, calls, off };
}

describe('watchPageLifecycle', () => {
  it('ẩn → pause; hiện → resume; freeze/pagehide → pause; resume/pageshow → theo document.hidden; online → kick', () => {
    const t = mk();
    t.st.hidden = true;
    t.doc.dispatchEvent(new Event('visibilitychange'));
    t.st.hidden = false;
    t.doc.dispatchEvent(new Event('visibilitychange'));
    t.doc.dispatchEvent(new Event('freeze'));
    t.doc.dispatchEvent(new Event('resume'));
    t.win.dispatchEvent(new Event('pagehide'));
    t.win.dispatchEvent(new Event('pageshow'));
    t.win.dispatchEvent(new Event('online'));
    expect(t.calls).toEqual(['pause', 'resume', 'pause', 'resume', 'pause', 'resume', 'kick']);
  });
  it('trang đã ẩn lúc gắn → pause ngay; gỡ rồi thì không nghe nữa', () => {
    const t = mk(true);
    expect(t.calls).toEqual(['pause']);
    t.off();
    t.doc.dispatchEvent(new Event('visibilitychange'));
    t.win.dispatchEvent(new Event('online'));
    expect(t.calls).toEqual(['pause']);
  });
  it('trang đóng hẳn (`pagehide` không vào bfcache): không báo nghỉ, kể cả `visibilitychange` bắn sau; đang nghỉ thì rút lại', () => {
    const t = mk();
    t.win.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: false }));
    t.st.hidden = true;
    t.doc.dispatchEvent(new Event('visibilitychange'));
    expect(t.calls).toEqual(['resume']);
    t.st.hidden = false;
    t.win.dispatchEvent(new Event('pageshow'));
    t.doc.dispatchEvent(new Event('visibilitychange'));
    expect(t.calls).toEqual(['resume', 'resume', 'resume']);
  });
  it('`pagehide` vào bfcache = tạm nghỉ như cũ', () => {
    const t = mk();
    t.win.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
    expect(t.calls).toEqual(['pause']);
  });
});
