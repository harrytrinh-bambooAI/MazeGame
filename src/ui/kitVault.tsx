// Kho chiêu nghề mới ở Balo → Sách (CLASS-SKILL-PROPOSAL v1.02 mục 3): chiêu nhóm theo dòng (mở / khoá + cấp), 3 ô chiêu 1/2/3 (= K / L / Space).
// Chạm chiêu trong kho rồi chạm ô cần thay → lệnh `kit.setSlot`. Đang trong ván (Balo mở từ mê cung) thì chỉ xem, không đổi.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import { kitIconFrame, LOCK_COLOR, popupAtk, skillPopupInfo, type PopupInfo } from '@/app/skillPopupApi';
import { kitCombat, kitLoadout, kitLoadoutIds, kitProgressFlags, kitVault, type KitSlot } from '@/domain/character/classKit';
import { PAGE_KEY, runeKey, runeOf, tierOf } from '@/domain/character/skillBooks';
import { Icon, stackIconFrame } from './icons';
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
const fmtPages = (n: number) => n.toLocaleString('vi-VN');

/** `qty` = số món trong túi theo khoá (trang sách, Ấn). */
export function KitVault({ app, c, inMaze, qty }: { app: App; c: CharacterRecord; inMaze: boolean; qty: (key: string) => number }) {
  const [pick, setPick] = useState<string | null>(null);
  const vault = kitVault(app.content, c.classId, c.level, c.flags);
  const ids = kitLoadoutIds(app.content, c.classId, c.level, c.flags);
  const slots = kitLoadout(app.content, c.classId, c.level, c.flags);
  const combat = kitCombat(app.content, c.classId, c.level);
  const picked = pick ? vault.flatMap((l) => l.skills).find((s) => s.skill.id === pick) : undefined;
  const cfg = app.content.progression.skillBooks;
  const atk = popupAtk(app.content, c, app.service.view(c.id)!.items);
  const pop = (sk: Parameters<typeof skillPopupInfo>[0]) => skillPopupInfo(sk, { atk, content: app.content, tier: tierOf(c.flags, sk.id) });
  const pages = qty(PAGE_KEY);
  const runesOwned = cfg.runes.filter((r) => qty(runeKey(r.id)) > 0);
  const tierFlags = (s: Parameters<typeof kitProgressFlags>[1]) => kitProgressFlags(app.content, s, c.flags);
  const put = (slot: KitSlot) => {
    if (!pick || inMaze) return;
    void app.cmd('kit.setSlot', { slot, skillId: pick });
    setPick(null);
  };
  return (
    <div class="kit-vault" data-testid="kit-vault">
      <div class="kit-head">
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
            info={() => (s ? pop(s) : null) as PopupInfo}
            onClick={() => put((i + 1) as KitSlot)}
          >
            <i class="kit-n" aria-hidden="true">{i + 1}</i>
            {s ? <Icon atlas="icons_skills" frame={kitIconFrame(s as { id: string; kitOnly?: boolean; from?: string })} size={40} /> : <span class="kit-empty" aria-hidden="true">＋</span>}
          </PopBtn>
        ))}
      </div>
        {combat && (combat.critRate > 0 || combat.cdr > 0) && (
          <ul class="kit-combat" data-testid="kit-combat" aria-label="Chiến đấu của nghề">
            {combat.critRate > 0 && <li title="Chí mạng">💥 <b>{pct(combat.critRate)}</b></li>}
            {combat.cdr > 0 && <li title="Giảm hồi chiêu">⏱ <b>−{pct(combat.cdr)}</b></li>}
          </ul>
        )}
      </div>
      <p class="muted small kit-hint" data-testid="kit-hint">
        {inMaze ? 'Đổi chiêu ở làng.' : picked ? `Chạm ô 1, 2 hoặc 3 để đặt ${picked.skill.name.split(' ·')[0]}.` : 'Chạm một chiêu, rồi chạm ô cần thay.'}
      </p>
      {picked && picked.unlocked && (() => {
        const flags = tierFlags(picked.skill);
        const tier = tierOf(flags, picked.skill.id);
        const cost = tier < 3 ? cfg.tierCost[tier - 1]! : 0;
        const rune = runeOf(flags, picked.skill.id);
        return (
          <div class="kit-book" data-testid="kit-book" data-tier={tier}>
            <div class="kit-row">
            <span class="kit-stars" data-testid="kit-book-tier" aria-label={`Bậc ${tier} trên 3`}>{'⭐'.repeat(tier)} <small>{tier}/3</small></span>
            {tier < 3 && (
              <button class="btn" data-nav data-testid="kit-upgrade" disabled={pages < cost} onClick={() => void app.cmd('skill.upgrade', { skillId: picked.skill.id })}>
                Nâng bậc · {cost} trang
              </button>
            )}
            <small class="muted">{fmtPages(pages)} trang</small>
            {tier >= 3 && (
              <>
                {rune && <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(rune))} size={20} />}
                <small class="kit-rune" data-testid="kit-rune">Ấn: {rune ? cfg.runes.find((r) => r.id === rune)?.name : 'trống'}</small>
              </>
            )}
            </div>
            <div class="kit-row">
            {tier < 3 ? (
              <small class="muted">Ô Ấn mở ở bậc 3</small>
            ) : (
              <>
                {!inMaze &&
                  runesOwned.map((r) => (
                    <button key={r.id} class="chip" data-nav data-testid={`kit-rune-${r.id}`} title={r.desc} aria-label={`Gắn ${r.name}`} onClick={() => void app.cmd('rune.equip', { skillId: picked.skill.id, runeId: r.id })}>
                      <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(r.id))} size={26} />
                    </button>
                  ))}
                {!inMaze && rune && (
                  <button class="btn ghost" data-nav data-testid="kit-rune-off" onClick={() => void app.cmd('rune.equip', { skillId: picked.skill.id, runeId: null })}>
                    Tháo Ấn
                  </button>
                )}
                {inMaze && <small class="muted">Gắn/tháo Ấn ở làng</small>}
              </>
            )}
            </div>
          </div>
        );
      })()}
      {vault.filter((l) => !picked || l.skills.some((x) => x.skill.id === pick)).map((line) => (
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
                  info={() => (unlocked ? pop(skill) : { ...pop(skill), color: LOCK_COLOR, lockLevel: level })}
                  onClick={() => unlocked && setPick(pick === skill.id ? null : skill.id)}
                >
                  <Icon atlas="icons_skills" frame={kitIconFrame(skill)} size={36} />
                  {unlocked && tierOf(tierFlags(skill), skill.id) > 1 && <i class="kit-star" aria-hidden="true">⭐{tierOf(tierFlags(skill), skill.id)}</i>}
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
