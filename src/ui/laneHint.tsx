// Màn Gợi Ý Lối (US-092-6, PD-526): 2 câu cùng 3 biểu tượng, mỗi câu một lần chạm → 1 Lối gợi ý + 1 dự phòng; chạm để chọn, ✖ để bỏ qua (không phạt).
// Luật ở laneHintModel (đọc `laneHints` từ dữ liệu). Chọn Lối đi qua lệnh `talent.pick` (luật đổi Lối US-092-5 ở đó).
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import { talentLaneDesc, talentLaneOf } from '@/domain/character/talents';
import { hintSetOf, suggestLanes } from './laneHintModel';
import { elClass, loiIcon } from './talentTab';
import { elOf } from './talentModel';
import { TRY_LOCK_TEXT } from './classPad';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import './laneHint.css';

const LABEL: Record<string, string> = { '👥': 'Đông quái', '💥': 'Đòn to', '🛡': 'Chắc bền' };
const QUESTION = ['⚔ Bạn thích gì?', '✨ Còn gì nữa?'];

export function LaneHint({ app, c, onClose, onPicked }: { app: App; c: CharacterRecord; onClose: () => void; onPicked: () => void }) {
  const set = hintSetOf(app.content, c.classId);
  const [answers, setAnswers] = useState<string[]>(() => app.hintReturn ?? []);
  useEffect(() => void (app.hintReturn = null), []);
  // BUG-B6: bé vào / rời phòng không đổi gì trong store → vẽ lại đều như Bệ để nút «Thử» đổi khoá.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 400);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onClose]);
  if (!set) return null;
  const done = answers.length >= 2;
  const res = done ? suggestLanes(set, answers) : null;
  const cur = talentLaneOf(app.content, c.classId, c.flags);
  const choose = (laneId: string) => {
    if (laneId !== cur) {
      void app.cmd('talent.pick', { laneId, levelId: 'village' }); // nút Gợi ý chỉ có ở Làng
      onPicked();
    }
    onClose();
  };
  // DN-12 (AC-100-6-6): «Thử» vào Phòng Thử với Lối đó, ra thì về đúng màn này. Cờ tắt: không có nút.
  const tryLane = (laneId: string) => {
    app.hintReturn = answers;
    void app.enterPractice({ classId: c.classId, lane: laneId }).then((ok) => {
      if (!ok) app.hintReturn = null;
    });
  };
  return (
    <div class="tp-veil lh-veil" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div class="lh-dlg" role="dialog" aria-label="Gợi ý Lối" data-testid="lane-hint">
        <div class="lh-head">
          <span class="lh-step" aria-hidden="true">{done ? '💡' : `${answers.length + 1}/2`}</span>
          {!done && <b>{QUESTION[answers.length]}</b>}
          <button type="button" class="tp-btn lh-x" data-nav data-testid="lane-hint-close" aria-label="Bỏ qua" onClick={onClose}>✖</button>
        </div>
        {!done && (
          <div class="lh-ans" data-testid="lane-hint-answers">
            {set.icons.map((i) => (
              <button type="button" key={i} class="tp-btn lh-a" data-nav data-testid="lane-hint-answer" aria-label={LABEL[i] ?? i} onClick={() => setAnswers([...answers, i])}>
                <span class="ic" aria-hidden="true">{i}</span>
                <small>{LABEL[i] ?? ''}</small>
              </button>
            ))}
          </div>
        )}
        {res && (
          <div class="lh-res" data-testid="lane-hint-result">
            {[res.pick, ...res.alt].map((l, n) => {
              const card = (
                <button type="button" key={l.id} class={`tp-btn lh-lane ${elClass(elOf(l.element))}${n === 0 ? ' pick' : ''}`} data-nav data-testid={n === 0 ? 'lane-hint-pick' : 'lane-hint-alt'} data-lane={l.id} aria-label={`${n === 0 ? 'Gợi ý' : 'Dự phòng'}: ${l.name}`} onClick={() => choose(l.id)}>
                  <span class="tag" aria-hidden="true">{n === 0 ? '⭐' : '↔'}</span>
                  <img src={loiIcon(l.id, 'loi')} alt="" />
                  <span class="tx"><b>{l.name}</b><small>{talentLaneDesc(app.content, c.classId, l.id, c.flags)}</small></span>
                </button>
              );
              return HERO_GATE.live ? (
                <div class="lh-row" key={l.id}>
                  {card}
                  <button type="button" class="tp-btn lh-try" data-nav data-testid="lane-hint-try" data-lane={l.id} aria-label={`Thử ${l.name}`} aria-disabled={app.tryLock()} onClick={() => (app.tryLock() ? app.toast(`🔒 ${TRY_LOCK_TEXT}`, 'warn') : tryLane(l.id))}>
                    <span aria-hidden="true">{app.tryLock() ? '🔒👫' : '🎯'}</span> Thử
                  </button>
                </div>
              ) : (
                card
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
