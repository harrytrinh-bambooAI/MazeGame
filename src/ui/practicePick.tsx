// DN-12 (CLASS-CHANGE-100 D1, D2): thanh nút của Phòng Thử và màn «Chọn chiêu». Chỉ đổi nhân vật TẠM: không lệnh nào, không ghi gì.
import './practicePick.css';
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { kitIconFrame } from '@/app/skillPopupApi';
import type { ClassId } from '@/content';
import { kitLoadoutIds, kitSlotFlag, kitSlotsAfter, kitVault, kitWeaponOf, type KitSlot } from '@/domain/character/classKit';
import { heroAtlas, kidOf } from '@/domain/character/look';
import { PRACTICE_ID, practiceView } from '@/domain/character/practice';
import { talentLaneOf, talentTreeOf } from '@/domain/character/talents';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { AtlasSprite } from './atlasSprite';
import { CLASS_ICON } from './createTwoStep';
import { useKeyboardNav, useStore } from './hooks';
import { hasSkillIcon, Icon } from './icons';
import { loiIcon } from './talentShared';

/** Phòng Thử: «Chọn chiêu» và nút ra luôn thấy ở góc phải trên; ẩn nút balo / bình / gợi ý / đèn / Dùng (không dùng ở đây). */
export function PracticeBar({ app }: { app: App }) {
  const on = useStore(app.store, (s) => s.screen === 'playing' && s.levelId === PRACTICE_ID);
  const charId = useStore(app.store, (s) => s.charId);
  if (!on) return null;
  const classId = charId ? app.service.view(charId)?.character.classId : undefined;
  const label = app.practiceFromVillage ? 'Về Làng' : 'Quay lại';
  return (
    <>
      <style>{'.tb-bag,.tb-potion,.tb-hint,.tb-lantern,.tb-e{display:none!important}'}</style>
      <div class="practice-bar">
        <button class="btn practice-pick" data-testid="practice-pick" onClick={() => app.openPracticePick()}>
          {classId && <Icon atlas="icons_skills" frame={CLASS_ICON[classId]} size={20} />} 📖 Chọn chiêu
        </button>
        <button class="btn practice-exit" data-testid="practice-exit" onClick={() => void app.exitPractice()}>
          <span aria-hidden="true">{app.practiceFromVillage ? '🏡' : '↩'}</span> {label}
        </button>
      </div>
    </>
  );
}

export function PracticePick({ app }: { app: App }) {
  const charId = useStore(app.store, (s) => s.charId);
  const view = charId ? app.service.view(charId) : undefined; // đang thử: đây là nhân vật tạm
  const close = () => app.closePracticePick();
  const ref = useKeyboardNav(close);
  const [pick, setPick] = useState<{ classId: ClassId; lane?: string; slots?: (string | null)[] }>(() => ({
    classId: view!.character.classId,
    lane: talentLaneOf(app.content, view!.character.classId, view!.character.flags),
    slots: kitLoadoutIds(app.content, view!.character.classId, app.content.progression.maxLevel, view!.character.flags, kitWeaponOf(app.content, view!.character, view!.items)),
  }));
  const [slot, setSlot] = useState<KitSlot>(1);
  if (!view) return null;

  const { content } = app;
  const max = content.progression.maxLevel; // kho chiêu mở như cấp cao nhất (AC-100-6-2)
  const c = view.character;
  const tmp = practiceView(content, view, pick.classId, pick.lane, pick.slots);
  const weapon = kitWeaponOf(content, tmp.character, tmp.items);
  const flags = tmp.character.flags;
  const vault = kitVault(content, pick.classId, max, flags, weapon);
  const ids = kitLoadoutIds(content, pick.classId, max, flags, weapon);
  const lane = talentLaneOf(content, pick.classId, flags);
  const idOf = (s: { id: string; variantOf?: string }) => s.variantOf ?? s.id;
  const all = vault.flatMap((l) => l.skills.map((x) => x.skill));
  const frameOf = (s: (typeof all)[number]) => kitIconFrame(s, hasSkillIcon, lane);
  const nameOf = (s: (typeof all)[number]) => s.name.split(' ·')[0]!;
  const lanes = (talentTreeOf(content, pick.classId)?.branches ?? []).flatMap((b) => content.engines.lanes.find((l) => l.id === b.laneId) ?? []);
  const classes = [...content.classes.values()].filter((k) => !HERO_GATE.locked.has(k.id) || k.id === c.classId);

  const put = (skillId: string) => {
    // Cờ ô đang chọn dở phải nằm trong flags để luật đổi chỗ nhìn thấy.
    const now: Record<string, true> = { ...flags };
    for (const k of Object.keys(now)) if (k.startsWith('kitslot:')) delete now[k];
    ids.forEach((id, i) => id && (now[kitSlotFlag((i + 1) as KitSlot, id)] = true));
    const next = kitSlotsAfter(content, pick.classId, max, now, slot, skillId, weapon);
    if (next) setPick({ ...pick, slots: next });
    setSlot(((slot % 3) + 1) as KitSlot);
  };
  const go = () => {
    close();
    void app.enterPractice({ classId: pick.classId, lane: pick.lane, slots: ids });
  };

  return (
    <div class="overlay center dim prp-wrap" ref={ref} data-testid="practicepick">
      <div class="panel wide prp" role="dialog" aria-label="Thử chiêu">
        <div class="prp-top">
          <h2>
            <span aria-hidden="true">🎯</span> Thử chiêu
          </h2>
          <div class="prp-slots" role="radiogroup" aria-label="Ba ô chiêu">
            {ids.map((id, i) => {
              const s = all.find((x) => idOf(x) === id || x.id === id);
              return (
                <button key={i} class="prp-slot" data-nav role="radio" aria-checked={slot === i + 1} data-testid={`prp-slot-${i + 1}`} data-skill={id ?? ''} aria-label={`Ô ${i + 1}: ${s ? nameOf(s) : 'trống'}`} onClick={() => setSlot((i + 1) as KitSlot)}>
                  {s ? <Icon atlas="icons_skills" frame={frameOf(s)} size={34} /> : '＋'}
                  <i aria-hidden="true">{i + 1}</i>
                </button>
              );
            })}
          </div>
          <button class="btn primary prp-go" data-nav data-testid="prp-go" onClick={go}>
            ▶ Thử
          </button>
          <button class="btn ghost prp-x" data-nav data-testid="prp-close" aria-label="Đóng" onClick={close}>
            ✖
          </button>
        </div>
        <div class="prp-classes" role="radiogroup" aria-label="Chọn nghề">
          {classes.map((k) => (
            <button
              key={k.id}
              class="prp-card"
              style={{ '--class-color': k.color }}
              data-nav
              {...(pick.classId === k.id ? { 'data-autofocus': true } : {})}
              role="radio"
              aria-checked={pick.classId === k.id}
              aria-label={k.name}
              data-testid={`prp-class-${k.id}`}
              onClick={() => k.id !== pick.classId && (setSlot(1), setPick({ classId: k.id }))}
            >
              <AtlasSprite group={heroAtlas(k.id, c.gender === 'female' ? 'f' : 'm', kidOf(c) ?? undefined)} names={['idle_down']} size={66} still />
              <span>
                <Icon atlas="icons_skills" frame={CLASS_ICON[k.id]} size={14} /> {k.name.replace('Người ', '')}
              </span>
            </button>
          ))}
        </div>
        <div class="prp-main">
          {lanes.length > 0 && (
            <div class="prp-lanes" role="radiogroup" aria-label="Chọn Lối">
              {lanes.map((l) => (
                <button key={l.id} class="prp-lane" data-nav role="radio" aria-checked={l.id === lane} data-testid={`prp-lane-${l.id}`} onClick={() => l.id !== lane && (setSlot(1), setPick({ classId: pick.classId, lane: l.id }))}>
                  <img src={loiIcon(l.id, 'loi')} alt="" /> {l.name}
                </button>
              ))}
            </div>
          )}
          {vault.map((line) => (
            <div key={line.id} class="prp-line">
              <span class="prp-lname">{line.name}</span>
              {line.skills.map(({ skill }) => {
                const at = ids.indexOf(idOf(skill)) + 1 || ids.indexOf(skill.id) + 1;
                return (
                  <button key={skill.id} class={`prp-skill${at ? ' on' : ''}`} data-nav data-testid="prp-skill" data-skill={idOf(skill)} aria-label={`${nameOf(skill)}${at ? `, ô ${at}` : ''}`} aria-pressed={!!at} onClick={() => put(idOf(skill))}>
                    <Icon atlas="icons_skills" frame={frameOf(skill)} size={40} />
                    {!!at && <i aria-hidden="true">{at}</i>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
