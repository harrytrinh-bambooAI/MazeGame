// Pop-up mô tả chiêu (DES-SKILL-01 mục 3, SKL-UI-01/02): icon to + tên + 1 câu mô tả + 💧 mana + ⏱ hồi chiêu + 🔊.
// Dùng chung cho 3 chỗ: ô chiêu HUD máy tính (hover), nút cảm ứng (giữ ~0,5 s) và màn kỹ năng (hover / giữ).
// Một thẻ DOM duy nhất gắn vào <body>; không dừng game; mép thẻ tính bằng CSS px.
import { render } from 'preact';
import { speech } from '@/app/speech';
import { GRACE_MS, HIDE_AFTER_HOLD_MS, HOLD_MS, HOVER_MS, setSkillPopupImpl, type PopupInfo, type PopupPlace } from '@/app/skillPopupApi';
import { Icon } from './icons';
import './skillPopup.css';

// ───────────────────────── thẻ ─────────────────────────
let root: HTMLElement | null = null;
let dim: HTMLElement | null = null;
let hideTimer = 0;
let tapOff: ((e: PointerEvent) => void) | null = null;

function ensureRoot(): HTMLElement {
  if (root && root.isConnected) return root;
  root = document.createElement('div');
  root.id = 'skill-popup';
  root.hidden = true;
  // Chuột vào thẻ → giữ lại (đủ thời gian bấm 🔊); chuột rời thẻ → ẩn.
  root.addEventListener('pointerover', (e) => e.pointerType !== 'touch' && window.clearTimeout(hideTimer));
  root.addEventListener('pointerout', (e) => e.pointerType !== 'touch' && !root!.contains(e.relatedTarget as Node | null) && hideSkillPopupGrace());
  document.body.append(root);
  return root;
}

const speakText = (i: PopupInfo) => `${i.name}. ${i.desc}`;
const canSpeak = () => speech.status !== 'unsupported';

function Card({ i }: { i: PopupInfo }) {
  const locked = i.lockLevel != null;
  const left = i.cdLeftSec != null;
  return (
    <div class={`skp-card${locked ? ' locked' : ''}`} role="tooltip" aria-label={`${i.name}: ${i.desc}`} data-testid="skill-popup" data-skill={i.id} data-locked={locked ? '1' : '0'}>
      <div class="skp-ico">
        <Icon atlas="icons_skills" frame={i.frame} size={72} />
        {locked && <span class="skp-lock" aria-hidden="true">🔒</span>}
      </div>
      <div class="skp-body">
        <div class="skp-head">
          <b class="skp-name" data-testid="skill-popup-name">{i.name}</b>
          {canSpeak() && (
            <button class="skp-say" type="button" data-testid="skill-popup-say" aria-label="Đọc mô tả" onClick={() => void speech.speak(speakText(i))}>
              🔊
            </button>
          )}
        </div>
        <p class="skp-desc" data-testid="skill-popup-desc">{i.desc}</p>
        <div class="skp-chips">
          {i.variant && <span class="skp-chip" aria-label="Sách">📖</span>}
          {i.elem && <span class="skp-chip elem" style={{ color: i.elem.color }} data-testid="skill-popup-elem">● {i.elem.name}</span>}
          {i.kind && <span class="skp-chip" data-testid="skill-popup-kind">{i.kind}</span>}
          {i.lvl != null && !locked && <span class="skp-chip" data-testid="skill-popup-lvl">Cấp {i.lvl}</span>}
          {i.tier != null && <span class="skp-chip" data-testid="skill-popup-tier">Bậc {i.tier}/3</span>}
          {locked ? (
            <span class="skp-chip lock" data-testid="skill-popup-lock">🔒 Cấp {i.lockLevel}</span>
          ) : (
            <>
              {i.mana != null && <span class={`skp-chip${i.manaLow ? ' low' : ''}`} data-testid="skill-popup-mana">💧 {i.mana}</span>}
              {(i.cdSec != null || left) && <span class="skp-chip" data-testid="skill-popup-cd">⏱ {left ? i.cdLeftSec : i.cdSec} giây</span>}
            </>
          )}
        </div>
      </div>
      {((i.lines && i.lines.length > 0) || i.tip) && (
        <div class="skp-more">
          {i.lines && i.lines.length > 0 && (
            <ul class="skp-lines" data-testid="skill-popup-lines">
              {i.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
          {i.tip && <p class="skp-tip" data-testid="skill-popup-tip">💡 {i.tip}</p>}
        </div>
      )}
    </div>
  );
}

function place(el: HTMLElement, p: PopupPlace) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const card = el.firstElementChild as HTMLElement;
  const full = vh < 400 ? 280 : 340;
  Object.assign(el.style, { left: '', right: '', top: '', bottom: '' });
  if (p.kind === 'corner') {
    // Mép thẻ cách cụm nút 12 px, cách cần ảo ≥ 12 px, đáy theo vùng an toàn → không che nút nào.
    const gap = 12;
    const lo = p.lefty ? p.cluster.x + p.cluster.w + gap : p.rest.x + p.rest.w + gap;
    const hi = p.lefty ? p.rest.x - gap : p.cluster.x - gap;
    const w = Math.max(200, Math.min(full, hi - lo));
    card.style.width = `${w}px`;
    el.style.left = `${p.lefty ? lo : Math.max(lo, hi - w)}px`;
    el.style.bottom = 'max(12px, var(--sa-b, 0px))';
    return;
  }
  card.style.width = `${full}px`;
  const r = p.rect;
  const h = card.offsetHeight || 150;
  const x = Math.min(Math.max(8, r.x + r.w / 2 - full / 2), vw - full - 8);
  let y = r.y - h - 8;
  if (y < 8) y = Math.min(r.y + r.h + 8, vh - h - 8); // chạm mép trên → lật xuống dưới
  el.style.left = `${x}px`;
  el.style.top = `${Math.max(8, y)}px`;
}

function showSkillPopup(info: PopupInfo, where: PopupPlace, o: { hold?: boolean } = {}) {
  window.clearTimeout(hideTimer);
  const el = ensureRoot();
  el.style.setProperty('--skp-c', info.color);
  el.hidden = false;
  render(<Card i={info} />, el);
  place(el, where);
  if (o.hold) {
    if (!dim) {
      dim = document.createElement('div');
      dim.id = 'skill-popup-dim';
      document.body.append(dim);
    }
    dim.hidden = false;
    if (!tapOff) {
      tapOff = (e) => {
        if (root?.contains(e.target as Node)) return;
        hideSkillPopup();
      };
      document.addEventListener('pointerdown', tapOff, true);
    }
  }
}

function hideSkillPopup() {
  window.clearTimeout(hideTimer);
  if (root) {
    root.hidden = true;
    render(null, root);
  }
  if (dim) dim.hidden = true;
  if (tapOff) {
    document.removeEventListener('pointerdown', tapOff, true);
    tapOff = null;
  }
}

/** Thả ngón sau khi đã hiện thẻ: ẩn sau 1,5 s (hoặc khi chạm chỗ khác). */
function hideSkillPopupSoon() {
  window.clearTimeout(hideTimer);
  if (dim) dim.hidden = true;
  hideTimer = window.setTimeout(hideSkillPopup, HIDE_AFTER_HOLD_MS);
}

/**
 * Gắn vào một phần tử DOM (màn kỹ năng): chuột rê 400 ms → hiện, rời → ẩn; ngón giữ 500 ms → hiện (thả ra không làm gì thêm).
 * Trả hàm gỡ. `get` trả null = không có gì để hiện.
 */
export function bindSkillPopup(el: HTMLElement, get: () => PopupInfo | null): () => void {
  let t = 0;
  let touchHeld = false;
  const rect = () => {
    const b = el.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height };
  };
  const show = (hold: boolean) => {
    const i = get();
    if (i) showSkillPopup(i, { kind: 'above', rect: rect() }, { hold });
  };
  const over = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    window.clearTimeout(t);
    t = window.setTimeout(() => show(false), HOVER_MS);
  };
  const out = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    window.clearTimeout(t);
    hideSkillPopupGrace();
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    window.clearTimeout(t);
    touchHeld = false;
    t = window.setTimeout(() => ((touchHeld = true), show(true)), HOLD_MS);
  };
  const up = () => {
    window.clearTimeout(t);
    if (touchHeld) hideSkillPopupSoon();
  };
  el.addEventListener('pointerenter', over);
  el.addEventListener('pointerleave', out);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    window.clearTimeout(t);
    for (const [n, f] of [['pointerenter', over], ['pointerleave', out], ['pointerdown', down], ['pointerup', up], ['pointercancel', up]] as const) el.removeEventListener(n, f as EventListener);
    hideSkillPopup();
  };
}

/** Rời ô chiêu bằng chuột: chờ một nhịp để chuột kịp sang thẻ (bấm 🔊). */
function hideSkillPopupGrace() {
  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(hideSkillPopup, GRACE_MS);
}

setSkillPopupImpl({ show: showSkillPopup, hide: hideSkillPopup, hideSoon: hideSkillPopupSoon, hideGrace: hideSkillPopupGrace });
