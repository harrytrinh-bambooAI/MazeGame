// Công tắc dùng chung (DES-UI-REVIEW-01 R08-2): thay ô tích trình duyệt, vùng chạm 56×44.
export function Switch({ on, onToggle, label, disabled, testid }: { on: boolean; onToggle: () => void; label: string; disabled?: boolean; testid?: string }) {
  return (
    <button type="button" class={`switch${on ? ' on' : ''}`} role="switch" aria-checked={on} aria-label={label} data-nav data-testid={testid} disabled={disabled} onClick={onToggle}>
      <i aria-hidden="true" />
    </button>
  );
}
