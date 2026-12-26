// Kho chiêu nghề mới ở Balo → Sách (CLASS-SKILL-PROPOSAL v1.02 mục 3): chiêu nhóm theo dòng (mở / khoá + cấp), 3 ô chiêu 1/2/3 (= K / L / Space).
// Chạm chiêu trong kho rồi chạm ô cần thay → lệnh `kit.setSlot`. Đang trong ván (Balo mở từ mê cung) thì chỉ xem, không đổi.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import { kitIconFrame, LOCK_COLOR, skillPopupInfo, type PopupInfo } from '@/app/skillPopupApi';
import { kitCombat, kitLoadout, kitLoadoutIds, kitVault, type KitSlot } from '@/domain/character/classKit';
import { Icon } from './icons';
import { bindSkillPopup } from './skillPopup';
import './kitVault.css';

/** Nút có pop-up mô tả chiêu (rê chuột / giữ ngón) — chạm ngắn vẫn là bấm. */
function PopBtn({ info, children, ...rest }: { info: () => PopupInfo; children: ComponentChildren } & import('preact').JSX.IntrinsicElements['button']) {
  const ref = useRef<HTMLButtonElement>(null);
  const get = useRef(info);
  get.current = info;
  useEffect(() => (ref.current ? bindSkillPopup(ref.current, () => get.current()) : undefined), []);
  return (
    <button ref={ref} type="button" {...rest}>
      {children}
    </button>
  );
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

export function KitVault({ app, c, inMaze }: { app: App; c: CharacterRecord; inMaze: boolean }) {
  const [pick, setPick] = useState<string | null>(null);
  const vault = kitVault(app.content, c.classId, c.level, c.flags);
  const ids = kitLoadoutIds(app.content, c.classId, c.level, c.flags);
  const slots = kitLoadout(app.content, c.classId, c.level, c.flags);
  const combat = kitCombat(app.content, c.classId, c.level);
  const picked = pick ? vault.flatMap((l) => l.skills).find((s) => s.skill.id === pick) : undefined;
  const put = (slot: KitSlot) => {
    if (!pick || inMaze) return;
    void app.cmd('kit.setSlot', { slot, skillId: pick });
    setPick(null);
  };
  return (
    <div class="kit-vault" data-testid="kit-vault">
      <h3>Chiêu · 3 ô</h3>
      <div class="kit-slots" role="group" aria-label="Ba ô chiêu">
        {slots.map((s, i) => (
          <PopBtn
            key={i}
            class={`kit-slot${pick && !inMaze ? ' target' : ''}`}
            data-nav
            data-testid={`kit-slot-${i + 1}`}
            data-skill={s?.id ?? ''}
            aria-label={`Ô ${i + 1}: ${s ? s.name.split(' ·')[0] : 'trống'}`}
            aria-disabled={inMaze || !pick}
            info={() => (s ? skillPopupInfo(s) : null) as PopupInfo}
            onClick={() => put((i + 1) as KitSlot)}
          >
            <i class="kit-n" aria-hidden="true">{i + 1}</i>
            {s ? <Icon atlas="icons_skills" frame={kitIconFrame(s as { id: string; kitOnly?: boolean; from?: string })} size={40} /> : <span class="kit-empty" aria-hidden="true">＋</span>}
          </PopBtn>
        ))}
      </div>
      <p class="muted small kit-hint" data-testid="kit-hint">
        {inMaze ? 'Đổi chiêu ở làng.' : picked ? `Chạm ô 1, 2 hoặc 3 để đặt ${picked.skill.name.split(' ·')[0]}.` : 'Chạm một chiêu, rồi chạm ô cần thay.'}
      </p>
      {combat && (
        <ul class="kit-combat" data-testid="kit-combat" aria-label="Chiến đấu của nghề">
          <li title="Chí mạng">💥 <b>{pct(combat.critRate)}</b></li>
          <li title="Giảm hồi chiêu">⏱ <b>−{pct(combat.cdr)}</b></li>
        </ul>
      )}
      {vault.map((line) => (
        <div key={line.id} class="kit-line" data-testid={`kit-line-${line.id}`}>
          <span class="kit-badge" title={line.name}>
            <Icon atlas="icons_skills" frame={`kit_line_${line.id}`} size={30} />
            <b>{line.name}</b>
          </span>
          <div class="kit-skills">
            {line.skills.map(({ skill, level, unlocked }) => {
              const slot = ids.indexOf(skill.id) + 1;
              const name = skill.name.split(' ·')[0];
              return (
                <PopBtn
                  key={skill.id}
                  class={`kit-skill${unlocked ? '' : ' locked'}${pick === skill.id ? ' selected' : ''}`}
                  data-nav
                  data-testid={`kit-skill-${skill.id}`}
                  data-locked={unlocked ? '0' : '1'}
                  aria-label={unlocked ? `${name}${slot ? `, đang ở ô ${slot}` : ''}` : `${name}, mở ở cấp ${level}`}
                  aria-pressed={pick === skill.id}
                  aria-disabled={!unlocked}
                  info={() => (unlocked ? skillPopupInfo(skill) : { ...skillPopupInfo(skill), color: LOCK_COLOR, lockLevel: level })}
                  onClick={() => unlocked && setPick(pick === skill.id ? null : skill.id)}
                >
                  <Icon atlas="icons_skills" frame={kitIconFrame(skill)} size={36} />
                  {unlocked ? slot > 0 && <i class="kit-on" aria-hidden="true">{slot}</i> : <i class="kit-lv" aria-hidden="true">🔒{level}</i>}
                </PopBtn>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
