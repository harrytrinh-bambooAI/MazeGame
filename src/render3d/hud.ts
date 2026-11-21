// HUD DOM tối giản cho bản thử 3D: máu/mana/chìa anh hùng, thanh boss, tên phong cách, nút đổi góc camera (≥ 44 px), fps (dev).
// Tôn trọng vùng an toàn (--sa-*) và vùng trống giữa nút cảm ứng (--tc-free-*).
import type { Hero } from '@/sim/hero';
import type { BossBase } from '@/sim/boss';

const CSS = `
.r3d-root{position:fixed;inset:0;pointer-events:none;font-family:'Baloo 2','Be Vietnam Pro',system-ui,sans-serif;color:#fff;z-index:3}
.r3d-overlay{position:absolute;inset:0;pointer-events:none}
.r3d-card{position:absolute;background:rgba(14,18,36,.72);border:2px solid rgba(255,255,255,.14);border-radius:14px;padding:6px 10px;backdrop-filter:blur(4px)}
.r3d-tl{left:calc(10px + var(--sa-l,0px));top:calc(8px + var(--sa-t,0px));display:flex;gap:8px;align-items:center;min-width:170px}
.r3d-ava{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.r3d-name{font-weight:800;font-size:13px;line-height:1.1}
.r3d-bar{width:120px;height:9px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden;margin-top:3px}
.r3d-bar>i{display:block;height:100%;background:#4fd36a;transition:width .12s}
.r3d-bar.mana>i{background:#2de2ff}
.r3d-keys{font-size:12px;font-weight:700;margin-top:2px;color:#ffd23f}
.r3d-tc{left:50%;transform:translateX(-50%);top:calc(8px + var(--sa-t,0px));min-width:200px;text-align:center;padding:4px 14px 8px}
.r3d-tc .r3d-name{font-size:13px}
body.touch-on .r3d-tc{top:calc(66px + var(--sa-t,0px))}
body.touch-on .r3d-toast{top:calc(118px + var(--sa-t,0px))}
.r3d-tc .r3d-bar{width:100%;margin-top:4px}
.r3d-tc .r3d-bar>i{background:#ff6b3a}
.r3d-tr{right:calc(10px + var(--sa-r,0px));top:calc(8px + var(--sa-t,0px));display:flex;gap:6px;align-items:center;padding:4px 6px;pointer-events:auto}
.r3d-btn{min-width:44px;min-height:44px;border:0;border-radius:11px;background:rgba(255,255,255,.12);color:#fff;font:800 13px 'Baloo 2',system-ui,sans-serif;padding:0 10px;cursor:pointer;touch-action:manipulation}
.r3d-btn[aria-pressed="true"]{background:#2de2ff;color:#14122b}
.r3d-style{font-size:12px;font-weight:800;opacity:.85;padding:0 6px}
.r3d-fps{font-size:11px;opacity:.7;min-width:62px;text-align:right}
.r3d-toast{position:absolute;left:50%;transform:translateX(-50%);top:calc(64px + var(--sa-t,0px));font-weight:800;font-size:16px;opacity:0;transition:opacity .2s;background:rgba(14,18,36,.8);padding:6px 14px;border-radius:12px}
.r3d-toast.on{opacity:1}
.r3d-nums{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.r3d-num{position:absolute;left:0;top:0;font:800 20px 'Baloo 2',system-ui,sans-serif;text-shadow:0 2px 0 #14122b,0 0 8px rgba(0,0,0,.6);white-space:nowrap;will-change:transform,opacity}
.r3d-num.big{font-size:28px}
@media (max-height:420px){.r3d-bar{width:100px}.r3d-tl{min-width:150px}.r3d-tc{min-width:170px}}
`;

export class Hud3 {
  readonly root: HTMLElement;
  private hpFill: HTMLElement;
  private mpFill: HTMLElement;
  private keys: HTMLElement;
  private bossCard: HTMLElement;
  private bossFill: HTMLElement;
  private bossName: HTMLElement;
  private fps: HTMLElement;
  private toastEl: HTMLElement;
  private toastT = 0;
  private camBtn: HTMLButtonElement;
  readonly overlay: HTMLElement;

  constructor(host: HTMLElement, opts: { name: string; cls: string; color: string; styleLabel: string; dev: boolean; onCamera: () => void; overlayCss?: string }) {
    const style = document.createElement('style');
    style.textContent = CSS;
    this.root = document.createElement('div');
    this.root.className = 'r3d-root';
    this.root.dataset['testid'] = 'r3d-hud';
    this.root.append(style);
    this.overlay = document.createElement('div');
    this.overlay.className = 'r3d-overlay';
    if (opts.overlayCss) this.overlay.setAttribute('style', opts.overlayCss);
    this.root.append(this.overlay);
    const tl = el('div', 'r3d-card r3d-tl');
    const ava = el('div', 'r3d-ava');
    ava.textContent = opts.name.slice(0, 1).toUpperCase();
    ava.style.background = opts.color;
    const info = el('div', '');
    const nm = el('div', 'r3d-name');
    nm.textContent = `${opts.name} · ${opts.cls}`;
    const hp = el('div', 'r3d-bar');
    hp.setAttribute('role', 'progressbar');
    hp.setAttribute('aria-label', 'Máu');
    this.hpFill = el('i', '');
    hp.append(this.hpFill);
    const mp = el('div', 'r3d-bar mana');
    this.mpFill = el('i', '');
    mp.append(this.mpFill);
    this.keys = el('div', 'r3d-keys');
    info.append(nm, hp, mp, this.keys);
    tl.append(ava, info);
    this.bossCard = el('div', 'r3d-card r3d-tc');
    this.bossName = el('div', 'r3d-name');
    const bb = el('div', 'r3d-bar');
    this.bossFill = el('i', '');
    bb.append(this.bossFill);
    this.bossCard.append(this.bossName, bb);
    this.bossCard.hidden = true;
    const tr = el('div', 'r3d-card r3d-tr');
    const st = el('span', 'r3d-style');
    st.textContent = `3D · ${opts.styleLabel}`;
    this.camBtn = document.createElement('button');
    this.camBtn.className = 'r3d-btn';
    this.camBtn.type = 'button';
    this.camBtn.textContent = '⟂ Trên';
    this.camBtn.setAttribute('aria-label', 'Đổi góc camera (phím C)');
    this.camBtn.setAttribute('aria-pressed', 'false');
    this.camBtn.dataset['testid'] = 'r3d-cam';
    this.camBtn.addEventListener('click', opts.onCamera);
    this.fps = el('span', 'r3d-fps');
    this.fps.hidden = !opts.dev;
    tr.append(st, this.camBtn, this.fps);
    this.toastEl = el('div', 'r3d-toast');
    this.root.append(tl, this.bossCard, tr, this.toastEl);
    host.append(this.root);
  }

  setCamera(mode: 'iso' | 'top') {
    this.camBtn.setAttribute('aria-pressed', String(mode === 'top'));
    this.camBtn.textContent = mode === 'top' ? '◈ 3/4' : '⟂ Trên';
  }

  toast(text: string) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('on');
    this.toastT = 2.2;
  }

  update(h: Hero, boss: BossBase | null, dt: number, fpsText: string) {
    this.hpFill.style.width = `${Math.max(0, (100 * h.hp) / h.maxHp).toFixed(1)}%`;
    this.mpFill.style.width = `${Math.max(0, (100 * h.mana) / Math.max(1, h.maxMana)).toFixed(1)}%`;
    this.keys.textContent = h.keys ? `🍃 × ${h.keys}` : '';
    const showBoss = !!boss && boss.state !== 'dormant' && boss.alive;
    this.bossCard.hidden = !showBoss;
    if (showBoss && boss) {
      this.bossName.textContent = boss.displayName;
      this.bossFill.style.width = `${Math.max(0, (100 * boss.hp) / boss.maxHp).toFixed(1)}%`;
    }
    if (!this.fps.hidden) this.fps.textContent = fpsText;
    if (this.toastT > 0) {
      this.toastT -= dt;
      if (this.toastT <= 0) this.toastEl.classList.remove('on');
    }
  }

  dispose() {
    this.root.remove();
  }
}

function el(tag: string, cls: string) {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
}
