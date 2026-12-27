// Bảng nhiệm vụ chính theo cốt truyện (IN-22): tên nhiệm vụ + tiến độ (vd 2/5) + từng bước cần làm. Có [X], nút ≥ 44 px.
import { useEffect, useState } from 'preact/hooks';
import { questBoard } from '@/app/questBoardApi';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import './questBoard.css';

function Panel({ onClose }: { onClose: () => void }) {
  const d = questBoard.get()!;
  const ref = useKeyboardNav(onClose);
  return (
    <div class="overlay dim center" ref={ref} data-testid="quest-board" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div class="panel qb-panel" role="dialog" aria-label="Nhiệm vụ">
        <CloseX onClose={onClose} testid="quest-board-close" autofocus />
        <div class="qb-title">📜</div>
        {d.stories.length === 0 && <div class="qb-goal">{d.fallback}</div>}
        {d.stories.map((s) => {
          const done = s.steps.filter((x) => x.done).length;
          return (
            <div class="qb-story" key={s.id} data-testid="quest-story">
              <div class="qb-head">
                <span class="qb-name">★ {s.name}</span>
                <b class="qb-count" data-testid="quest-count">{done}/{s.steps.length}</b>
              </div>
              {s.steps.map((x, i) => (
                <div class={`qb-step${x.done ? ' done' : ''}`} key={i}>
                  <span aria-hidden="true">{x.done ? '✓' : '◇'}</span> {x.text}
                  {!x.done && x.target > 1 ? ` · ${Math.min(x.progress, x.target)}/${x.target}` : ''}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function QuestBoard() {
  const [, tick] = useState(0);
  useEffect(() => questBoard.subscribe(() => tick((n) => n + 1)), []);
  return questBoard.get() ? <Panel onClose={() => questBoard.close()} /> : null;
}
