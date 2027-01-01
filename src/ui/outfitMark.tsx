// DN-10 (CLASS-CHANGE-100 C1, C2 · AC-100-5-6): dấu "món thuộc bộ nghề khác" trong balo. Cờ tắt thì không ai có Tủ đồ nên không hiện.
import './outfitMark.css';
import type { App } from '@/app/App';
import type { ClassDef } from '@/content';
import { heroAtlas, kidOf } from '@/domain/character/look';
import type { CharacterRecord } from '@/domain/records';
import { AtlasSprite } from './atlasSprite';
import { CLASS_ICON } from './createTwoStep';
import { Icon } from './icons';

/** Các nghề (theo thứ tự thẻ) có món này trong bộ đã nhớ. */
export const outfitClasses = (app: App, c: Pick<CharacterRecord, 'outfits'>, itemId: string): ClassDef[] =>
  [...app.content.classes.values()].filter((k) => Object.values(c.outfits?.[k.id] ?? {}).includes(itemId));

export function OutfitMark({ classes }: { classes: ClassDef[] }) {
  const k = classes[0];
  if (!k) return null;
  return (
    <i class="outfit-mark" aria-hidden="true" data-testid="outfit-mark" style={{ '--class-color': k.color }}>
      <Icon atlas="icons_skills" frame={CLASS_ICON[k.id]} size={17} />
      {classes.length > 1 && <b>+</b>}
    </i>
  );
}

export function OutfitNote({ c, classes }: { c: CharacterRecord; classes: ClassDef[] }) {
  const k = classes[0];
  if (!k) return null;
  return (
    <div class="outfit-note" data-testid="outfit-note" style={{ '--class-color': k.color }}>
      <span class="outfit-who">
        <AtlasSprite group={heroAtlas(k.id, c.gender === 'female' ? 'f' : 'm', kidOf(c))} names={['idle_down']} size={84} still />
      </span>
      <p>
        {classes.map((x) => (
          <Icon key={x.id} atlas="icons_skills" frame={CLASS_ICON[x.id]} size={18} />
        ))}
        <br />
        Đồ của bộ {k.name}, không bán được
      </p>
    </div>
  );
}
