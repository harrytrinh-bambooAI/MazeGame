// Bảng nhân vật (IN-32): mở từ khung nhân vật ở HUD. Cột trái = 3 ô chiêu + kho chiêu (dùng lại KitVault, đổi chiêu bằng `kit.setSlot`),
// cột phải = chiến lực + chỉ số hiện tại. Có [X], nút ≥ 44 px; trong ván thì ván tạm dừng khi bảng mở (HudScene lo).
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { charPanel } from '@/app/charPanelApi';
import { kitIconFrame } from '@/app/skillPopupApi';
import { CLASS_KIT_LIVE, kitFormIds, kitLoadout, kitSkillsOf, kitVault, kitWeaponOf } from '@/domain/character/classKit';
import { characterPower } from '@/domain/character/power';
import { talentLaneOf } from '@/domain/character/talents';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { CloseX } from './closeX';
import { useKeyboardNav, useStore } from './hooks';
import { hasSkillIcon, Icon } from './icons';
import { KitVault } from './kitVault';
import './charPanel.css';

const fmt = (n: number) => n.toLocaleString('vi-VN');

/** IN-41b: hướng dẫn ngắn (icon + chữ ngắn) từ dữ liệu sẵn có: mốc mở chiêu, chọn 1 hệ, cách thay ô, thuộc tính chiêu đang dùng. */
function KitGuide({ app, c }: { app: App; c: NonNullable<ReturnType<App['service']['view']>>['character'] }) {
  const levels = [...new Set(kitSkillsOf(app.content, c.classId).map((s) => s.level))].sort((a, b) => a - b);
  const next = levels.find((l) => l > c.level);
  const weapon = kitWeaponOf(app.content, c, app.service.view(c.id)?.items ?? new Map());
  const lines = kitVault(app.content, c.classId, c.level, c.flags, weapon).map((l) => l.name);
  const slots = kitLoadout(app.content, c.classId, c.level, c.flags, weapon);
  const lane = talentLaneOf(app.content, c.classId, c.flags);
  return (
    <ul class="cp-guide" data-testid="char-panel-guide">
      <li data-testid="guide-next">🔓 {next ? <>Cấp <b>{next}</b> mở chiêu mới</> : 'Đã mở hết chiêu'} <small>({levels.join(' · ')})</small></li>
      <li data-testid="guide-lines">🌈 Mỗi mốc có {lines.length} hệ ({lines.join(' · ')}): chọn <b>1</b> hệ</li>
      <li data-testid="guide-swap">👆 Chạm chiêu → chạm ô <b>1 · 2 · 3</b> để thay</li>
      {slots.map((s, i) => {
        if (!s) return null;
        const dmg = (s as { params?: { damageMul?: number } }).params?.damageMul;
        return (
          <li key={i} class="cp-skill" data-testid={`guide-skill-${i + 1}`}>
            <i aria-hidden="true">{i + 1}</i>
            <Icon atlas="icons_skills" frame={kitIconFrame(s as { id: string; kitOnly?: boolean; from?: string }, hasSkillIcon, lane)} size={24} />
            <b>{s.name.split(' ·')[0]}</b>
            {dmg ? <span title="Sát thương theo Tấn công">⚔ ATK ×{dmg.toLocaleString('vi-VN')}</span> : <span>🛡</span>}
            <span title="Hồi chiêu">⏱ {(Math.round(s.cooldownMs / 100) / 10).toLocaleString('vi-VN')}s</span>
            <span title="Mana">💧 {s.manaCost}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Panel({ app }: { app: App }) {
  const [guide, setGuide] = useState(false);
  useStore(app.store, (s) => s.rev);
  const charId = useStore(app.store, (s) => s.charId);
  const view = charId ? app.service.view(charId) : undefined;
  const close = () => charPanel.close();
  const ref = useKeyboardNav(close); // thiếu ref thì Esc lọt xuống ván: mở màn Dừng dưới bảng rồi chạy tiếp sau bảng
  // Bấm vào chỗ trống trong bảng làm focus rơi ra ngoài: Esc vẫn phải đóng bảng.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.activeElement !== document.body) return;
      e.stopPropagation();
      charPanel.close();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, []);
  if (!view) return null;
  const c = view.character;
  const kc = { ...c, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE };
  const stats = characterStats(app.content, kc, view.items);
  const power = characterPower(app.content, kc, view.items);
  const qty = (k: string) => view.stacks.get(k)?.qty ?? 0;
  return (
    <div class="overlay dim center" ref={ref} data-testid="char-panel" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div class="panel cp-panel" role="dialog" aria-label="Nhân vật">
        <CloseX onClose={close} testid="char-panel-close" autofocus />
        <div class="cp-body">
          <div class="cp-kit">
            {guide ? <KitGuide app={app} c={c} /> : <KitVault app={app} c={c} inMaze={false} qty={qty} initialPick={charPanel.form() ? kitFormIds(app.content, c.classId, c.level, c.flags, kitWeaponOf(app.content, c, view.items))[0] : undefined} />}
          </div>
          <ul class="cp-stats" data-testid="char-panel-stats" aria-label="Chỉ số">
            <li class="cp-power" data-testid="char-panel-power" title="Chiến lực">⚡ <b>{fmt(power)}</b></li>
            <li title="HP"><Icon atlas="icons_core" frame="potion_hp" size={18} /><b>{fmt(stats.hp)}</b></li>
            <li title="Mana"><Icon atlas="icons_core" frame="mana" size={18} /><b>{fmt(stats.mana)}</b></li>
            <li><small>ATK</small><b>{fmt(stats.atk)}</b></li>
            <li><small>DEF</small><b>{fmt(stats.def)}</b></li>
            <li><small>SPD</small><b>{Math.round(stats.speed)}</b></li>
            <li>
              <button type="button" class="btn cp-help" data-nav data-testid="char-panel-guide-toggle" aria-pressed={guide} aria-label={guide ? 'Về kho chiêu' : 'Hướng dẫn chiêu'} onClick={() => setGuide(!guide)}>{guide ? '🎯' : '❓'}</button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function CharPanel({ app }: { app: App }) {
  const [, tick] = useState(0);
  useEffect(() => charPanel.subscribe(() => tick((n) => n + 1)), []);
  return charPanel.isOpen() ? <Panel app={app} /> : null;
}
