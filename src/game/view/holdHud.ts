// «Giữ Cổng» (US-102 C12, mẫu GIU-CONG-HUD-102): khung cổng, ▶, đĩa báo. DOM thuần trên canvas, HudScene đưa số mỗi khung.
// Không phần tử nào có [data-nav]: tay cầm thấy [data-nav] là coi như đang mở menu.
import { el, gatePicture, holdSprite } from '@/assets/holdArt';
import { iconFrames, loadAtlasFrames } from '@/assets/iconFrames';
import type { GateStage, MarkState } from '@/domain/holdGate';
import type { Plate } from './holdHudModel';
import './holdHud.css';

export interface HoldHudState {
  /** Góc phải trên của khung (CSS px) và hệ số cỡ (1 · 1,15). */
  right: number;
  top: number;
  k: number;
  /** null = khách chưa nhận ảnh đầu: khung trống. */
  gate: { hp: number; max: number; stage: GateStage; marks: MarkState[]; foes: { atlas: string; boss: boolean; rush: boolean }[]; prep: boolean } | null;
  go: { x: number; y: number; size: number; captain: boolean } | null;
  plate: { kind: Plate; x: number; y: number; foe: string | null; stage: GateStage } | null;
  /** PD-1049: chỗ thông báo nhanh của ván (CSS px). 'top' = máy không có nút cảm ứng (giữ chỗ cũ); null = không ở trong ván. */
  toast: { x: number; bottom: number } | 'top' | null;
  /** Bảng kết quả đang che ván: khung cất đi, không đè góc bảng. */
  hidden: boolean;
  reduce: boolean;
  now: number;
}

const FLASH_GAP = 340; // ≤ 3 lần mỗi giây (AC-102-3-6)
const STAGE_LABEL: Record<GateStage, string> = { whole: 'Cổng lành', cracked: 'Cổng nứt', breaking: 'Cổng sắp vỡ' };
const PLATE_LABEL: Record<Plate, string> = { wave: 'Quái đến', boss: 'Trùm nhỏ tới', weak: 'Cổng yếu rồi' };

export class HoldHud {
  private frame = el('hg-frame', 'hold-gate');
  private goBtn: HTMLButtonElement | null = null;
  private plateEl: HTMLDivElement | null = null;
  private sig = '';
  private goSig = '';
  private plateSig = '';
  private toastSig = '';
  private hp: number | null = null;
  private flashAt = -1e9;
  private trail: { from: number; to: number; until: number } | null = null;

  constructor(
    atlases: readonly string[],
    private onGo: () => void,
  ) {
    this.frame.setAttribute('role', 'img');
    document.body.append(this.frame);
    void loadAtlasFrames(atlases);
  }

  destroy() {
    this.frame.remove();
    this.goBtn?.remove();
    this.plateEl?.remove();
    this.placeToasts(null);
  }

  update(s: HoldHudState) {
    this.drawFrame(s);
    this.frame.style.visibility = s.hidden ? 'hidden' : '';
    this.drawGo(s);
    this.drawPlate(s);
    this.placeToasts(s.toast);
  }

  /** Thông báo nhanh là khung chung của app: chỉ đặt lớp và biến trên <body>, kiểu nằm ở holdHud.css. */
  private placeToasts(t: HoldHudState['toast']) {
    const sig = JSON.stringify(t);
    if (sig === this.toastSig) return;
    this.toastSig = sig;
    const { classList, style } = document.body;
    classList.toggle('hold-game', !!t);
    classList.toggle('hold-toast', typeof t === 'object' && !!t);
    if (typeof t === 'object' && t) {
      style.setProperty('--hold-toast-x', `${t.x}px`);
      style.setProperty('--hold-toast-b', `${t.bottom}px`);
    }
  }

  private drawFrame(s: HoldHudState) {
    const g = s.gate;
    if (g) {
      if (this.hp !== null && g.hp < this.hp && !s.reduce && s.now - this.flashAt >= FLASH_GAP) {
        this.flashAt = s.now;
        this.trail = { from: g.hp / g.max, to: this.hp / g.max, until: s.now + 300 };
      }
      this.hp = g.hp;
    }
    if (this.trail && (s.now >= this.trail.until || s.reduce)) this.trail = null;
    const sig = JSON.stringify([s.right, s.top, s.k, g, this.trail?.until ?? 0, iconFrames.size]);
    if (sig === this.sig) return;
    this.sig = sig;
    const { k } = s;
    const f = this.frame;
    f.style.cssText = `left:${s.right - 224 * k}px;top:${s.top}px;width:${224 * k}px;height:${60 * k}px;--k:${k}`;
    f.replaceChildren();
    f.dataset['stage'] = g?.stage ?? '';
    f.dataset['hp'] = g ? String(g.hp) : '';
    f.setAttribute('aria-label', g ? STAGE_LABEL[g.stage] : 'Cổng');
    if (!g) return;
    const pic = gatePicture(g.stage, 24 * k, true);
    pic.classList.add('hg-gate');
    const bar = el('hg-bar', 'hold-bar');
    const fill = el('hg-fill');
    fill.style.width = `${(g.hp / g.max) * 100}%`;
    bar.append(fill);
    if (this.trail) {
      const t = el('hg-trail', 'hold-trail');
      t.style.left = `${this.trail.from * 100}%`;
      t.style.width = `${(this.trail.to - this.trail.from) * 100}%`;
      bar.append(t);
    }
    for (const at of [30, 60]) {
      const tick = el('hg-tick');
      tick.style.left = `${at}%`;
      bar.append(tick);
    }
    for (let i = 0; i < ['whole', 'cracked', 'breaking'].indexOf(g.stage); i++) bar.append(el(`hg-crack c${i}`));
    const marks = el('hg-marks', 'hold-marks');
    g.marks.forEach((state, i) => {
      const boss = i === g.marks.length - 1;
      const m = el(`hg-mark ${state}${boss ? ' boss' : ''}`);
      m.dataset['state'] = state;
      const crown = boss ? holdSprite(['icons_ui/crown'], 13 * k) : null;
      if (crown) m.append(crown);
      marks.append(m);
    });
    const foes = el(`hg-foes${g.prep ? '' : ' later'}`, 'hold-foes');
    const tight = g.foes.length > 3; // bốn icon (ba vai + quái phá cổng) vẫn không chạm dấu đợt
    if (tight) foes.classList.add('tight');
    const size = (tight ? 20 : g.prep ? 25 : 21) * k;
    if (g.foes.length) foes.append(Object.assign(document.createElement('b'), { textContent: '>' }));
    for (const foe of g.foes) {
      const face = el('hg-foe');
      face.dataset['atlas'] = foe.atlas;
      if (foe.boss) face.dataset['boss'] = '1';
      face.style.width = face.style.height = `${size}px`;
      const art = holdSprite([`${foe.atlas}/idle_down/00`], size);
      if (art) face.append(art);
      const crown = foe.boss ? holdSprite(['icons_ui/crown'], size * 0.55, 'hg-crown') : null;
      if (crown) face.append(crown);
      if (foe.rush) {
        face.dataset['rush'] = '1';
        const gate = gatePicture('whole', size * 0.5, true);
        gate.classList.add('hg-rush');
        face.append(gate);
      }
      foes.append(face);
    }
    f.append(pic, bar, marks, foes);
    if (g.stage === 'breaking') f.append(Object.assign(el('hg-bang'), { textContent: '!' }));
  }

  private drawGo(s: HoldHudState) {
    if (!s.go) {
      this.goBtn?.remove();
      this.goBtn = null;
      this.goSig = '';
      return;
    }
    const sig = JSON.stringify(s.go);
    if (sig === this.goSig) return;
    this.goSig = sig;
    if (!this.goBtn) {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1; // như mọi nút HUD: bàn phím bấm E, tay cầm bấm R1
      b.dataset['testid'] = 'hold-go';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5 20 12 7 19.5Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><i aria-hidden="true">⏳</i>';
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.onGo();
      });
      document.body.append(b);
      this.goBtn = b;
    }
    const { x, y, size, captain } = s.go;
    this.goBtn.className = `hg-go${captain ? '' : ' guest'}`;
    this.goBtn.setAttribute('aria-label', captain ? 'Bắt đầu đợt' : 'Chờ đội trưởng');
    if (captain) this.goBtn.removeAttribute('aria-disabled');
    else this.goBtn.setAttribute('aria-disabled', 'true');
    this.goBtn.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
  }

  private drawPlate(s: HoldHudState) {
    if (!s.plate) {
      this.plateEl?.remove();
      this.plateEl = null;
      this.plateSig = '';
      return;
    }
    const sig = JSON.stringify([s.plate, iconFrames.size]);
    if (sig === this.plateSig) return;
    this.plateSig = sig;
    if (!this.plateEl) {
      this.plateEl = el('', 'hold-plate');
      this.plateEl.setAttribute('role', 'img');
      document.body.append(this.plateEl);
    }
    const p = this.plateEl;
    const { kind, x, y, foe, stage } = s.plate;
    p.className = `hg-plate ${kind}`;
    p.dataset['kind'] = kind;
    p.setAttribute('aria-label', PLATE_LABEL[kind]);
    p.style.cssText = `left:${x}px;top:${y}px`;
    p.textContent = kind === 'wave' ? '🌊' : '';
    if (kind === 'weak') {
      p.dataset['stage'] = stage;
      p.append(gatePicture(stage, 17, true), Object.assign(el('hg-alert'), { textContent: '!' }));
    }
    if (kind === 'boss') {
      const face = foe ? holdSprite([`${foe}/idle_down/00`], 30) : null;
      const crown = holdSprite(['icons_ui/crown'], 22, 'hg-crown');
      for (const a of [face, crown]) if (a) p.append(a);
      if (!face && !crown) p.textContent = '👑';
    }
  }
}
