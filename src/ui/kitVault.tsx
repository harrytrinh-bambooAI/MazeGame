// Kho chiêu nghề mới ở Balo → Sách (CLASS-SKILL-PROPOSAL v1.02 mục 3): chiêu nhóm theo dòng (mở / khoá + cấp), 3 ô chiêu 1/2/3 (= K / L / Space).
// Chạm chiêu trong kho rồi chạm ô cần thay → lệnh `kit.setSlot`. Đang trong ván (Balo mở từ mê cung) thì chỉ xem, không đổi.
import type { ComponentChildren } from 'preact';
import { SOON_PART } from '@/domain/lockLines';
import { SoonTile } from './lockNote';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import { kitIconFrame, LOCK_COLOR, popupAtk, skillPopupInfo, type PopupInfo } from '@/app/skillPopupApi';
import { talentLaneOf } from '@/domain/character/talents';
import { talentEffectsOf } from '@/domain/character/talents';
import { kitCombat, kitLoadout, kitLoadoutIds, kitProgressFlags, kitResolve, kitVault, kitWeaponOf, type KitSlot } from '@/domain/character/classKit';
import { bookFits, ownsVariant, PAGE_KEY, runeFlagPrefix, runeKey, runeOf, tierFlag, tierOf, usesVariant, variantOfSkill } from '@/domain/character/skillBooks';
import { hasSkillIcon, Icon, stackIconFrame } from './icons';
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
const num = (n: number) => Number(n.toFixed(2)).toLocaleString('vi-VN');
/** Thông số hiệu lực tăng theo bậc (cùng khoá với POWER_KEYS trong skillBooks.ts): [icon, đơn vị, chia]. */
const POWER_LABEL: Record<string, [string, string, number]> = {
  damageMul: ['⚔', '×', 1],
  aoeMul: ['💥', '×', 1],
  counterMul: ['↩', '×', 1],
  durationMs: ['⏳', 's', 1000],
  stunMs: ['💫', 's', 1000],
  rootMs: ['🕸', 's', 1000],
  wallMs: ['🧱', 's', 1000],
  radius: ['◎', '', 1],
  aoeRadius: ['◎', '', 1],
  pushRadius: ['◎', '', 1],
  tiles: ['↔', '', 1],
};

/** `qty` = số món trong túi theo khoá (trang sách, Ấn). */
export function KitVault({ app, c, inMaze, qty, initialPick }: { app: App; c: CharacterRecord; inMaze: boolean; qty: (key: string) => number; initialPick?: string }) {
  const [pick, setPick] = useState<string | null>(initialPick ?? null);
  const weapon = kitWeaponOf(app.content, c, app.service.view(c.id)?.items ?? new Map());
  // Chiêu đang dùng dạng biến thể (id `_v1`) vẫn nằm ở chỗ chiêu gốc: giao diện khoá theo id chiêu vũ khí gốc (`variantOf`).
  const vault = kitVault(app.content, c.classId, c.level, c.flags, weapon).map((l) => ({ ...l, skills: l.skills.map((x) => ({ ...x, iconId: x.skill.id, skill: x.skill.variantOf ? { ...x.skill, id: x.skill.variantOf } : x.skill })) }));
  const ids = kitLoadoutIds(app.content, c.classId, c.level, c.flags, weapon);
  const slots = kitLoadout(app.content, c.classId, c.level, c.flags, weapon);
  const combat = kitCombat(app.content, c.classId, c.level, talentEffectsOf(app.content, c.classId, c.flags, weapon));
  const picked = pick ? vault.flatMap((l) => l.skills).find((s) => s.skill.id === pick) : undefined;
  const cfg = app.content.progression.skillBooks;
  const atk = popupAtk(app.content, c, app.service.view(c.id)!.items);
  const lane = talentLaneOf(app.content, c.classId, c.flags);
  const pop = (sk: Parameters<typeof skillPopupInfo>[0]) => skillPopupInfo(sk, { frame: kitIconFrame(sk, hasSkillIcon, lane), atk, content: app.content, tier: tierOf(c.flags, sk.id) });
  const pages = qty(PAGE_KEY);
  const pageQ = Object.values(app.content.quests.reward.pages?.byDifficulty ?? { x: 1 }).filter((n) => n > 0);
  const runesOwned = cfg.runes.filter((r) => qty(runeKey(r.id)) > 0);
  const tierFlags = (s: Parameters<typeof kitProgressFlags>[1]) => kitProgressFlags(app.content, s, c.flags);
  const put = (slot: KitSlot) => {
    if (!pick || inMaze) return;
    void app.cmd('kit.setSlot', { slot, skillId: pick });
    setPick(null);
  };
  // rows4: đếm trước khi lọc theo chiêu đang chọn, chạm chiêu không làm các ô nhảy chỗ (T4-LAYOUT-098 §2.2).
  return (
    <div class={`kit-vault${vault.length >= 4 ? ' rows4' : ''}`} data-testid="kit-vault">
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
            {s ? <Icon atlas="icons_skills" frame={kitIconFrame(s as { id: string; kitOnly?: boolean; from?: string }, hasSkillIcon, lane)} size={40} /> : <span class="kit-empty" aria-hidden="true">＋</span>}
          </PopBtn>
        ))}
      </div>
        {combat && (combat.critRate > 0 || combat.cdr > 0) && (
          <ul class="kit-combat" data-testid="kit-combat" aria-label="Chiến đấu của nghề">
            {combat.critRate > 0 && <li title="Chí mạng">💥 <b>{pct(combat.critRate)}</b></li>}
            {combat.cdr > 0 && <li title="Giảm hồi chiêu">⏱ <b>−{pct(combat.cdr)}</b></li>}
          </ul>
        )}
        {/* US-103-PHAN-KHOA L8: một ô, không liệt kê chiêu. */}
        <SoonTile testid="kit-cross" icon={<Icon atlas="icons_skills" frame="kit_cross_learn" size={32} />} name="Học chéo" line={SOON_PART} />
      </div>
      <p class="muted small kit-hint" data-testid="kit-hint">
        {inMaze ? 'Đổi chiêu ở làng.' : picked ? `Chạm ô 1, 2 hoặc 3 để đặt ${picked.skill.name.split(' ·')[0]}.` : 'Chạm một chiêu, rồi chạm ô cần thay.'}
      </p>
      {picked && picked.unlocked && picked.skill.line !== 'talent' && (() => {
        const flags = tierFlags(picked.skill);
        const tier = tierOf(flags, picked.skill.id);
        const cost = tier < 3 ? cfg.tierCost[tier - 1]! : 0;
        const rune = runeOf(flags, picked.skill.id);
        return (
          <div class="kit-book" data-testid="kit-book" data-tier={tier}>
            <div class="kit-row">
            <span class="kit-stars" data-testid="kit-book-tier" aria-label={`Bậc ${tier} trên 3`}>{'⭐'.repeat(tier)} <small>{tier}/3{tier >= 3 ? ' · tối đa' : ''}</small></span>
            {tier < 3 && (
              <>
                <span class={`kit-need ${pages >= cost ? 'ok' : 'lack'}`} data-testid="kit-need" data-ok={pages >= cost ? '1' : '0'} aria-label={`Có ${pages} trang sách, cần ${cost}`}>
                  <Icon atlas="icons_items" frame={stackIconFrame(app.content, PAGE_KEY)} size={22} />
                  <b>{fmtPages(pages)}/{cost}</b>
                </span>
                <button class="btn" data-nav data-testid="kit-upgrade" disabled={pages < cost} onClick={() => void app.cmd('skill.upgrade', { skillId: picked.skill.id })}>
                  Nâng ⭐{tier + 1}
                </button>
              </>
            )}
            {tier >= 3 && (
              <>
                {rune && <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(rune))} size={20} />}
                <small class="kit-rune" data-testid="kit-rune">Ấn: {rune ? cfg.runes.find((r) => r.id === rune)?.name : 'trống'}</small>
              </>
            )}
            </div>
            <div class="kit-row">
            {tier < 3 ? (
              <>
                {(() => {
                  const at = (n: 1 | 2 | 3) => {
                    const f: Record<string, true> = { ...flags };
                    for (const k of Object.keys(f)) if (k.startsWith(`skilltier:${picked.skill.id}:`) || k.startsWith(runeFlagPrefix(picked.skill.id))) delete f[k];
                    if (n >= 2) f[tierFlag(picked.skill.id, 2)] = true;
                    if (n >= 3) f[tierFlag(picked.skill.id, 3)] = true;
                    return kitResolve(app.content, picked.skill, f);
                  };
                  const a = at(tier);
                  const b = at((tier + 1) as 2 | 3);
                  const parts: string[] = [];
                  if (b.cooldownMs !== a.cooldownMs) parts.push(`⏱ ${num(a.cooldownMs / 1000)}→${num(b.cooldownMs / 1000)}s`);
                  for (const [k, [ic, unit, div]] of Object.entries(POWER_LABEL)) {
                    const x = a.params[k];
                    const y = b.params[k];
                    if (typeof x === 'number' && typeof y === 'number' && x !== y) parts.push(`${ic} ${unit === '×' ? '×' : ''}${num(x / div)}→${num(y / div)}${unit === 's' ? 's' : ''}`);
                  }
                  return (
                    <small class="kit-cmp" data-testid="kit-compare">
                      ⭐{tier}→⭐{tier + 1}: {parts.slice(0, 3).join(' · ')}
                    </small>
                  );
                })()}
              </>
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
            {(() => {
              const v = variantOfSkill(app.content, picked.skill.id);
              if (!v) return null;
              const key = (picked.skill as { counterpart?: string }).counterpart ?? picked.skill.id;
              const own = ownsVariant(c.flags, key);
              const use = usesVariant(c.flags, key);
              const baseName = app.content.classKit.weaponSkills.find((x) => x.id === picked.skill.id)?.name ?? picked.skill.name;
              return (
                <div class="kit-row kit-form" data-testid="kit-form">
                  {own ? (
                    <>
                      <button class={`chip ${!use ? 'selected' : ''}`} data-nav data-testid="kit-form-base" disabled={inMaze} onClick={() => void app.cmd('skill.setForm', { skillId: picked.skill.id, variant: false })}>
                        {baseName}
                      </button>
                      <button class={`chip ${use ? 'selected' : ''}`} data-nav data-testid="kit-form-variant" disabled={inMaze} onClick={() => void app.cmd('skill.setForm', { skillId: picked.skill.id, variant: true })}>
                        {v.name}
                      </button>
                      {inMaze && <small class="muted">Đổi dạng ở làng</small>}
                    </>
                  ) : (
                    <>
                      <small class="muted kit-desc">
                        Biến thể <b>{v.name}</b>: {v.descShort ?? v.desc}
                      </small>
                      {['book:variant_1', 'book:variant_2', 'book:variant']
                        .filter((b) => qty(b) > 0 && bookFits(b, v.unlock))
                        .slice(0, 1)
                        .map((b) => (
                          <button key={b} class="btn primary" data-nav data-testid="kit-learn-book" onClick={() => void app.cmd('skill.learnVariant', { skillId: picked.skill.id, using: b })}>
                            Học bằng sách
                          </button>
                        ))}
                      <button class="btn ghost" data-nav data-testid="kit-learn-pages" disabled={pages < cfg.pagesPerBook} onClick={() => void app.cmd('skill.learnVariant', { skillId: picked.skill.id, using: 'pages' })}>
                        Đổi {cfg.pagesPerBook} trang
                      </button>
                    </>
                  )}
                </div>
              );
            })()}
            {tier < 3 && (
              <small class="muted kit-src" data-testid="kit-source">
                <Icon atlas="icons_items" frame={stackIconFrame(app.content, PAGE_KEY)} size={16} /> Kiếm trang: nhiệm vụ màn (+{Math.min(...pageQ)}–{Math.max(...pageQ)}) · boss vùng chọn 📖 · tối đa ⭐3, Ô Ấn mở ở bậc 3
              </small>
            )}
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
            {line.skills.map(({ skill, level, unlocked, iconId }) => {
              const frame = kitIconFrame({ ...skill, id: iconId }, hasSkillIcon, lane); // dạng 2 → icon `_v1` có huy hiệu 2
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
                  info={() => ({ ...skillPopupInfo(skill, { frame, atk, content: app.content, tier: tierOf(c.flags, skill.id) }), ...(unlocked ? {} : { color: LOCK_COLOR, lockLevel: level }) })}
                  onClick={() => unlocked && setPick(pick === skill.id ? null : skill.id)}
                >
                  <Icon atlas="icons_skills" frame={frame} size={36} />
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
