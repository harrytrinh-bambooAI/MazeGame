import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSettings, parseSettings, saveSettings } from './settings';
import { App } from './App';

// K-260101-111 (B-2): «giảm chuyển động» mặc định theo máy; bé / bố mẹ đã tự chọn công tắc thì giữ lựa chọn đó.
const box = new Map<string, string>();
let os = false;

beforeEach(() => {
  box.clear();
  os = false;
  vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: os && q.includes('prefers-reduced-motion') }));
});
afterEach(() => vi.unstubAllGlobals());

const toggle = (reduceMotion: boolean) => {
  const state = { settings: loadSettings() };
  const app = { store: { get: () => state, set: (p: object) => Object.assign(state, p) }, logs: { apply: () => {}, log: { event: () => {} } } };
  App.prototype.updateSettings.call(app as unknown as App, { reduceMotion });
};

describe('giảm chuyển động theo cài đặt của máy', () => {
  it('máy mới: theo máy (bật và tắt)', () => {
    expect(loadSettings().reduceMotion).toBe(false);
    os = true;
    expect(loadSettings().reduceMotion).toBe(true);
  });

  it('bản lưu cũ ghi sẵn false mà chưa ai chọn → theo máy', () => {
    os = true;
    expect(parseSettings({ reduceMotion: false }).reduceMotion).toBe(true);
  });

  it('bản lưu cũ đã bật → giữ bật dù máy không bật', () => {
    expect(parseSettings({ reduceMotion: true }).reduceMotion).toBe(true);
  });

  it('tự tắt công tắc → giữ tắt dù máy bật', () => {
    os = true;
    toggle(false);
    expect(loadSettings().reduceMotion).toBe(false);
  });

  it('tự bật công tắc → giữ bật', () => {
    toggle(true);
    expect(loadSettings().reduceMotion).toBe(true);
  });

  it('chưa chọn mà lưu cài đặt khác → tắt giảm chuyển động ở máy thì game cũng tắt theo', () => {
    os = true;
    saveSettings({ ...loadSettings(), muted: true });
    os = false;
    expect(loadSettings().reduceMotion).toBe(false);
  });
});
