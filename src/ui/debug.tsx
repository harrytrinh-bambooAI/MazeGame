// Chip DEBUG (chỉ bản dev): Qua màn / Quest tiếp theo / Hồi đầy. Root chỉ dựng khi import.meta.env.DEV → bản PROD không chứa mã này.
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { DEBUG_MARKER, debugHeal, debugNextQuest, debugWinLevel } from '@/app/debugActions';
import { useStore } from './hooks';
import { exportSessionLog } from './logPanel';

export function DebugChip({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const levelId = useStore(app.store, (s) => s.levelId);
  const [open, setOpen] = useState(false);
  if (screen !== 'playing' && screen !== 'paused' && screen !== 'victory') return null;
  const inMaze = screen === 'playing' || screen === 'paused';
  return (
    <div class="debug-chip" data-testid="debug-chip" data-debug={DEBUG_MARKER} onKeyDown={(e) => e.stopPropagation()}>
      <button class="chip" data-testid="debug-toggle" onClick={() => setOpen(!open)}>
        DEBUG {open ? '▾' : '▸'}
      </button>
      {open && (
        <>
          {inMaze && (
            <button class="chip" data-testid="debug-win" onClick={() => debugWinLevel(app)}>
              Qua màn
            </button>
          )}
          <button class="chip" data-testid="debug-next-quest" onClick={() => void debugNextQuest(app, levelId)}>
            Quest tiếp theo
          </button>
          <button class="chip" data-testid="debug-log" onClick={() => void exportSessionLog(app)}>
            Tải nhật ký
          </button>
          {inMaze && (
            <button class="chip" data-testid="debug-heal" onClick={() => debugHeal(app)}>
              Hồi đầy HP
            </button>
          )}
        </>
      )}
    </div>
  );
}
