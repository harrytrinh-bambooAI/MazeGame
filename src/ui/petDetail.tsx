// IN-36: khung chi tiết pet đang chọn: hình tự xoay vòng (turntable CSS trên sprite sẵn có), chỉ số, đặc điểm, đã nâng cấp.
// Giảm chuyển động (cài đặt hoặc hệ thống) → hình đứng yên. Chỉ dùng dữ liệu sẵn có (pets.json, album.petGrowth, petDeeds, petSkin).
import type { App } from '@/app/App';
import type { PetDef } from '@/content/schemas';
import type { CharacterRecord } from '@/domain/records';
import { petNextAt, petStageOf } from '@/domain/album';
import { AtlasSprite, reducedMotion } from './atlasSprite';
import { useStore } from './hooks';
import './petDetail.css';

export function PetDetail({ app, pet, c }: { app: App; pet: PetDef; c: CharacterRecord }) {
  const calm = useStore(app.store, (s) => s.settings.reduceMotion) || reducedMotion();
  const points = c.petDeeds?.[pet.id] ?? 0;
  const stage = petStageOf(app.content, points);
  const next = petNextAt(app.content, points);
  const skin = c.petId === pet.id ? app.content.pets.skins.find((s) => s.id === c.petSkin) : undefined;
  return (
    <div class="pet-detail" data-testid="pet-detail" data-pet={pet.id} style={{ '--class-color': pet.color }}>
      <div class="pet-turn" data-testid="pet-turntable" data-spin={calm ? 'off' : 'on'}>
        <div class="pet-turn-in">
          {/* S98-23: hình pet cỡ lớn (px logic; màn lớn đã phóng bằng --ui-z). */}
          <AtlasSprite group={`pet_${pet.id}`} names={['idle_down']} size={innerHeight <= 400 ? 140 : 200} />
        </div>
      </div>
      <div class="pet-detail-info" data-testid="pet-stats" data-pet={pet.id}>
        <b class="pet-stats-name">{pet.name}</b>
        <span title="Tốc độ">⚡ {pet.speed}</span>
        <span title="Vùng sáng">💡 {pet.light}</span>
        <span title="Cách di chuyển">{pet.flies ? '🕊️ Bay xuyên tường' : '🐾 Đi trên đất'}</span>
        <span class="pet-up" data-testid="pet-up" data-stage={stage} title="Đã lớn lên">
          ★ {stage}/3{next !== null ? ` · +${next - points} → ★${stage + 1}` : ' · Đầy'}
        </span>
        {skin && (
          <span class="pet-up" data-testid="pet-up-skin">
            ✨ {skin.name}
          </span>
        )}
      </div>
      <small class="muted pet-detail-move">{pet.move}</small>
    </div>
  );
}
