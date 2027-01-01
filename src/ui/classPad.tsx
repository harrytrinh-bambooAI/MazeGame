// DN-10 (CLASS-CHANGE-100 B1–B5): Bệ Đổi Nghề. Chạm thẻ chỉ đổi hình xem trước; chỉ nút «Đổi» mới ghi.
import './classPad.css';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { kitIconFrame } from '@/app/skillPopupApi';
import type { ClassId, SlotId } from '@/content';
import { CLASS_KIT_LIVE, kitSkillsFor, kitWeaponOf } from '@/domain/character/classKit';
import { heroAtlas, kidOf, KIDS, portraitFrame, type Kid } from '@/domain/character/look';
import { skillsFor } from '@/domain/character/skills';
import { talentLaneOf } from '@/domain/character/talents';
import { HERO_GATE, planOutfit } from '@/domain/commands/heroCommands';
import type { CharacterRecord, Gender } from '@/domain/records';
import { AtlasSprite } from './atlasSprite';
import { CLASS_ICON, KID_PRESET } from './createTwoStep';
import { useKeyboardNav, useStore } from './hooks';
import { hasSkillIcon, Icon, itemIconFrame } from './icons';

export const TRY_LOCK_TEXT = 'Rời phòng rồi thử nhé';
const SLOTS: SlotId[] = ['weapon', 'helmet', 'armor', 'cloak', 'pants', 'boots', 'shield', 'gloves', 'necklace', 'ring', 'ring2', 'belt'];
const LOCK_TEXT = { maze: 'Đi xong mê cung rồi đổi nhé', friends: 'Chơi xong với bạn rồi đổi nhé', trade: 'Đổi đồ xong rồi đổi nhé' } as const;
/** Bé chọn sẵn cho nhân vật cũ chưa có bé (AC-100-2-4): trùng tên thì theo tên, khác thì Sữa. */
export const kidByName = (name: string): Kid => KIDS.find((k) => KID_PRESET[k].name === name.trim().normalize('NFC')) ?? 'sua';

export function ClassPad({ app }: { app: App }) {
  const charId = useStore(app.store, (s) => s.charId);
  useStore(app.store, (s) => s.rev);
  const view = charId ? app.service.view(charId) : undefined;
  const c = view?.character;
  const close = () => app.closeClassPad();
  const ref = useKeyboardNav(close);
  const [first] = useState(() => !!c && !kidOf(c)); // B5: giữ khung "trước ▶ sau" tới khi đóng
  const [pick, setPick] = useState<{ classId: ClassId; kid: Kid; gender: Gender } | null>(() => app.padReturn ?? (c ? { classId: c.classId, kid: kidOf(c) ?? kidByName(c.name), gender: c.gender } : null));
  useEffect(() => void (app.padReturn = null), []);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Phòng đếm 3-2-1, cửa sổ đổi đồ… đổi ngoài store: đọc lại khoá đều đặn khi màn đang mở.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 400);
    return () => clearInterval(t);
  }, []);
  const lock = c ? app.changeLock() : null;
  // AC 3-3: chạm thẻ là nạp sẵn hình bé đó, «Đổi» khỏi phải chờ; đổi ý / đóng màn thì trả.
  const ahead = c && pick && !lock && (pick.classId !== c.classId || pick.kid !== kidOf(c) || pick.gender !== c.gender) ? heroAtlas(pick.classId, pick.gender === 'female' ? 'f' : 'm', pick.kid) : null;
  useEffect(() => app.prefetchHero(ahead), [ahead]);
  useEffect(() => () => app.prefetchHero(null), []);
  if (!view || !c || !pick) return null;

  const classes = [...app.content.classes.values()].filter((k) => !HERO_GATE.locked.has(k.id) || k.id === c.classId);
  const cls = app.content.classes.get(pick.classId)!;
  const sx = (g: Gender) => (g === 'female' ? 'f' : 'm');
  const changed = pick.classId !== c.classId || pick.kid !== kidOf(c) || pick.gender !== c.gender;
  const plan = planOutfit(app.content, c, (id) => view.items.get(id), pick.classId);
  const preview: CharacterRecord = { ...c, classId: pick.classId, equipment: plan.equipment };
  const weapon = kitWeaponOf(app.content, preview, view.items);
  const skillsAt = (level: number) => Object.values(CLASS_KIT_LIVE ? kitSkillsFor(app.content, pick.classId, level, c.flags, weapon) : skillsFor(app.content, pick.classId, level, c.flags));
  // «Sẽ có»: cấp còn thấp thì ô vẫn hiện chiêu sẽ mở (mờ), ở cấp thấp nhất đủ 3 ô.
  const have = new Set(skillsAt(c.level).map((s) => s.id));
  let lv = c.level;
  while (lv < 30 && skillsAt(lv).length < 3) lv++;
  const skills = skillsAt(lv);
  const lane = talentLaneOf(app.content, pick.classId, c.flags);
  const starters = new Map(plan.starter.map((id) => [app.content.itemTemplates.get(id)!.slot, id]));

  const set = (p: Partial<typeof pick>) => {
    setFailed(false);
    setPick({ ...pick, ...p });
  };
  const apply = () => {
    if (busy || lock || !changed) return;
    setBusy(true);
    void app
      .changeHero(pick)
      .then((ok) => {
        if (ok && app.store.get().screen === 'classpad') close();
        else if (!ok) setFailed(true);
      })
      .finally(() => setBusy(false));
  };

  return (
    <div class="overlay center dim dnp-wrap" ref={ref} data-testid="classpad">
      <div class="panel wide dnp" role="dialog" aria-label="Đổi nghề" style={{ '--cls': cls.color }}>
        <div class="dnp-top">
          <h2>
            <span aria-hidden="true">🎭</span> Đổi nghề
          </h2>
          <p class={`dnp-note${lock ? ' locked' : failed ? ' warn' : ''}`} data-testid="dnp-note">
            {lock ? (
              <>
                🔒 {LOCK_TEXT[lock]}
              </>
            ) : failed ? (
              <>⚠️ {app.store.get().error ?? 'Chưa đổi được. Thử lại nhé'}</>
            ) : (
              <>
                <span aria-hidden="true">🎒⚡💰</span> <b>✔ Không mất gì</b>
              </>
            )}
          </p>
          <button class="btn ghost dnp-x" data-nav data-testid="dnp-close" aria-label="Đóng" onClick={close}>
            ✖
          </button>
        </div>

        <div class="dnp-me">
          <div class={`dnp-hero${first ? ' two' : ''}`}>
            {first && (
              <>
                <span data-testid="dnp-now">
                  <AtlasSprite group={heroAtlas(c.classId, sx(c.gender))} names={['idle_down']} size={130} />
                </span>
                <b aria-hidden="true">▶</b>
              </>
            )}
            <span data-testid="dnp-after" data-atlas={heroAtlas(pick.classId, sx(pick.gender), pick.kid)}>
              <AtlasSprite group={heroAtlas(pick.classId, sx(pick.gender), pick.kid)} names={['idle_down']} size={first ? 130 : 220} />
            </span>
          </div>
          <div class="dnp-kids" role="radiogroup" aria-label="Chọn bé">
            {(Object.keys(KID_PRESET) as Kid[]).map((k) => (
              <button key={k} class="dnp-pick" data-nav data-testid={`dnp-kid-${k}`} role="radio" aria-checked={pick.kid === k} aria-label={KID_PRESET[k].name} onClick={() => set({ kid: k })}>
                <Icon atlas="icons_portraits" frame={portraitFrame(KID_PRESET[k].head, sx(pick.gender))} size={38} />
              </button>
            ))}
          </div>
          <div class="dnp-genders" role="radiogroup" aria-label="Nam hoặc nữ">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} class="dnp-pick dnp-gender" data-nav data-testid={`dnp-gender-${g}`} role="radio" aria-checked={pick.gender === g} onClick={() => set({ gender: g })}>
                {g === 'male' ? '👦 Nam' : '👧 Nữ'}
              </button>
            ))}
          </div>
        </div>

        <div class={`dnp-classes n${classes.length}`} role="radiogroup" aria-label="Chọn nghề">
          {classes.map((k) => (
            <button
              key={k.id}
              class={`dnp-card${k.id === c.classId ? ' playing' : ''}`}
              style={{ '--class-color': k.color }}
              data-nav
              {...(pick.classId === k.id ? { 'data-autofocus': true } : {})}
              data-testid={`dnp-class-${k.id}`}
              role="radio"
              aria-checked={pick.classId === k.id}
              aria-label={k.id === c.classId ? `${k.name}, đang chơi` : k.name}
              onClick={() => set({ classId: k.id })}
            >
              <span class="dnp-pic">
                <AtlasSprite group={heroAtlas(k.id, sx(pick.gender), pick.kid)} names={['idle_down']} size={112} still />
              </span>
              <span class="dnp-name">
                <Icon atlas="icons_skills" frame={CLASS_ICON[k.id]} size={16} /> {k.name}
              </span>
            </button>
          ))}
        </div>

        <div class="dnp-side">
          <h3 data-testid="dnp-cls">
            <Icon atlas="icons_skills" frame={CLASS_ICON[pick.classId]} size={22} /> {cls.name}
          </h3>
          <div class="dnp-skills" aria-label="Chiêu sẽ có">
            {[0, 1, 2].map((i) => {
              const s = skills[i];
              return (
                <span key={i} class={`dnp-skill${s && have.has(s.id) ? '' : ' dnp-dim'}`} data-testid="dnp-skill" data-skill={s?.id ?? ''} role="img" aria-label={s ? `${s.name.split(' ·')[0]}${have.has(s.id) ? '' : ', chưa mở'}` : 'Ô trống'}>
                  {s && <Icon atlas="icons_skills" frame={kitIconFrame(s as { id: string; kitOnly?: boolean; from?: string }, hasSkillIcon, lane)} size={34} />}
                  {s && !have.has(s.id) && <span class="dnp-lock" aria-hidden="true">🔒</span>}
                </span>
              );
            })}
          </div>
          <div class="dnp-gear" aria-label="Bộ đồ sẽ mặc">
            {SLOTS.map((slot) => {
              const it = plan.equipment[slot] ? view.items.get(plan.equipment[slot]!) : undefined;
              const starter = !it ? starters.get(slot) : undefined;
              const frame = it ? itemIconFrame(app.content, it) : starter ? itemIconFrame(app.content, { templateId: starter, slot }) : null;
              return (
                <span key={slot} class={`dnp-slot${frame ? '' : ' empty'}${starter ? ' starter' : ''}`} data-testid={`dnp-slot-${slot}`} data-item={it?.id ?? starter ?? ''}>
                  {frame && <Icon atlas="icons_items" frame={frame} size={18} />}
                </span>
              );
            })}
          </div>
          <div class="dnp-actions">
            {app.tryLock() ? (
              <button class="btn ghost dnp-try locked" data-nav data-testid="dnp-try" aria-disabled="true" aria-label={`Thử, đang khoá. ${TRY_LOCK_TEXT}`} onClick={() => app.toast(`🔒 ${TRY_LOCK_TEXT}`, 'warn')}>
                🔒👫 Thử
              </button>
            ) : (
              <button class="btn ghost dnp-try" data-nav data-testid="dnp-try" disabled={busy} onClick={() => ((app.padReturn = pick), app.tryClass(pick.classId))}>
                🎯 Thử
              </button>
            )}
            {lock ? (
              <>
                <button class="btn dnp-go locked" data-nav data-testid="dnp-change" aria-disabled="true" aria-label={`Đổi, đang khoá. ${LOCK_TEXT[lock]}`}>
                  🔒 Đổi
                </button>
                {lock === 'maze' && (
                  <button class="btn ghost dnp-resume" data-nav data-testid="dnp-resume" onClick={() => void app.resumeMaze(c.id)}>
                    ▶ Đi tiếp
                  </button>
                )}
              </>
            ) : changed ? (
              <button class="btn primary dnp-go" data-nav data-testid="dnp-change" disabled={busy} onClick={apply}>
                🔄 Đổi
              </button>
            ) : (
              <span class="dnp-go playing-now" data-testid="dnp-playing">
                ✔ Đang chơi
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
