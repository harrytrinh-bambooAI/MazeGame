// Các thẻ của Cẩm nang.
import { SOON_PART } from '@/domain/lockLines';
import { lockAttrs } from './lockNote';

export type HelpTab = 'rules' | 'pics' | 'wheel';

/** `he` tắt: thẻ «Hệ» hiện khoá (US-103-PHAN-KHOA), bấm chỉ hiện câu hẹn, không đổi trang. */
export function HelpTabs({ tab, setTab, he }: { tab: HelpTab; setTab: (v: HelpTab) => void; he: boolean }) {
  const chip = (id: HelpTab) => ({ type: 'button' as const, role: 'tab' as const, class: `chip ${tab === id ? 'selected' : ''}`, 'aria-selected': tab === id, 'data-nav': true, 'data-testid': `help-tab-${id}`, onClick: () => setTab(id) });
  return (
    <div class="row help-tabs" role="tablist">
      <button {...chip('rules')}>
        📜 Luật
      </button>
      <button {...chip('pics')}>
        🖼️ Tranh
      </button>
      {he ? (
        <button {...chip('wheel')} aria-label="Bánh xe hệ">
          🎡 Hệ
        </button>
      ) : (
        <button type="button" role="tab" class="chip is-locked" aria-selected={false} aria-label="Bánh xe hệ, chưa mở" data-nav data-testid="help-tab-wheel" {...lockAttrs(SOON_PART)}>
          <span class="lock-dim" aria-hidden="true">🎡</span>
          <span class="soon-name">Hệ</span> <i aria-hidden="true">🔒</i>
        </button>
      )}
    </div>
  );
}
