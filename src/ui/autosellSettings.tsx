// IN-33: cài đặt tự bán khi nhặt đồ (bật/tắt + chọn màu trắng/xanh/tím) nằm ở ⚙️ Cài đặt; bán đồ đang có là nút 💰 Bán nhanh trong Balo.
import type { App } from '@/app/App';
import type { RarityId } from '@/content';
import { RarityBadge } from './icons';
import { Switch } from './switch';
import { useStore } from './hooks';

export function AutosellSettings({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const charId = useStore(app.store, (s) => s.charId);
  const view = charId ? app.service.view(charId) : undefined;
  if (!view) return null;
  const policy = view.character.autosell;
  const setPolicy = (p: Partial<typeof policy>) => void app.cmd('autosell.setPolicy', { policy: { ...policy, ...p } });
  const toggleRarity = (r: RarityId) => setPolicy({ rarities: policy.rarities.includes(r) ? policy.rarities.filter((x) => x !== r) : [...policy.rarities, r] });
  return (
    <div data-testid="autosell-settings">
      <label class="row setting">
        <span class="grow">💰 Bật tự bán khi nhặt đồ</span>
        <Switch on={policy.enabled} onToggle={() => setPolicy({ enabled: !policy.enabled })} label="Bật tự bán khi nhặt đồ" testid="autosell-enabled" />
      </label>
      <div class="row setting">
        {(['common', 'uncommon', 'rare'] as RarityId[]).map((r) => (
          <label key={r} class="row">
            <input type="checkbox" data-nav data-testid={`autosell-${r}`} checked={policy.rarities.includes(r)} onChange={() => toggleRarity(r)} />
            <RarityBadge content={app.content} rarity={r} />
          </label>
        ))}
      </div>
    </div>
  );
}
