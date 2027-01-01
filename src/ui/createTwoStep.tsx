// DN-9 (Docs/design/CLASS-CHANGE-100.md A1, A2): tạo mới hai bước, chỉ dùng khi cờ HERO_PICK_LIVE bật.
// Trạng thái (bé, giới, tên, nghề) do màn tạo giữ; ở đây chỉ vẽ và giữ bước đang xem.
import './createTwoStep.css';
import type { ComponentChildren } from 'preact';
import { useCallback, useState } from 'preact/hooks';
import type { ClassDef, ClassId } from '@/content';
import { heroAtlas, portraitFrame, type Kid } from '@/domain/character/look';
import type { Gender } from '@/domain/records';
import { AtlasSprite } from './atlasSprite';
import { useKeyboardNav } from './hooks';
import { Icon } from './icons';

/** Ba bé theo thứ tự thẻ: tên gợi ý, giới đặt sẵn (AC-100-1-3), nghề gốc (lấy khung đầu của bé). */
export const KID_PRESET: Record<Kid, { name: string; gender: Gender; head: ClassId }> = {
  sua: { name: 'Sữa', gender: 'male', head: 'guardian' },
  bo: { name: 'Bơ', gender: 'male', head: 'ranger' },
  kem: { name: 'Kem', gender: 'female', head: 'mage' },
};
/** Icon nghề = vũ khí khởi đầu (đầu giờ chỉ người, không chỉ nghề). */
export const CLASS_ICON: Record<ClassId, string> = { guardian: 'atk_sword', ranger: 'atk_bow', mage: 'atk_wand', assassin: 'atk_twin_dagger', alchemist: 'atk_potion_flask', beastmaster: 'atk_whistle' };

interface Props {
  classes: ClassDef[];
  kid: Kid;
  onKid: (k: Kid) => void;
  gender: Gender;
  onGender: (g: Gender) => void;
  classId: ClassId;
  onClass: (c: ClassId) => void;
  name: string;
  onName: (n: string) => void;
  /** Câu báo dưới ô tên (hoặc lỗi khi tạo). */
  msg: string | null;
  error: string;
  blocked: boolean;
  busy: boolean;
  canDice: boolean;
  onDice: () => void;
  onStart: () => void;
  onBack?: (() => void) | undefined;
  /** Nút góc phải: cài app, 🆔. */
  corner: ComponentChildren;
}

export function CreateTwoStep(p: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const toKid = useCallback(() => setStep(1), []);
  const ref = useKeyboardNav(step === 2 ? toKid : p.onBack);
  const sx = p.gender === 'female' ? 'f' : 'm';
  const head = (k: Kid, size: number) => <Icon atlas="icons_portraits" frame={portraitFrame(KID_PRESET[k].head, sx)} size={size} />;
  const next = () => {
    if (!p.blocked) setStep(2);
  };
  const back = step === 2 ? toKid : p.onBack;
  const cls = p.classes.find((c) => c.id === p.classId);
  const big = Math.min(300, Math.round(window.innerHeight * 0.6));
  return (
    <div class="overlay center lobby-reg two-step" ref={ref} style={{ '--cls': cls?.color ?? '#2F6BFF' }}>
      <div class="ts" role="dialog" aria-label={step === 1 ? 'Người chơi mới. Chọn bé' : 'Chọn nghề cho bé'}>
        <div class="ts-top">
          {back && (
            <button class="btn ghost ts-back" data-nav data-testid="step-back" aria-label="Quay lại" onClick={back}>
              ←
            </button>
          )}
          <div class="ts-steps" aria-hidden="true">
            <span class={step === 1 ? 'on' : ''}>{head(p.kid, 22)} 1</span>›
            <span class={step === 2 ? 'on' : ''}>
              <Icon atlas="icons_skills" frame={CLASS_ICON[p.classId]} size={22} /> 2
            </span>
          </div>
          <div class="ts-corner">
            {step === 1 ? (
              p.corner
            ) : (
              <span class="ts-who">
                {head(p.kid, 34)} <b>{p.name}</b>
              </span>
            )}
          </div>
        </div>
        <div class="ts-hero">
          <AtlasSprite group={heroAtlas(p.classId, sx, p.kid)} names={['idle_down']} size={big} testid="lobby-hero" />
        </div>
        {step === 1 ? (
          <div class="ts-side" key="kid">
            <div class="ts-kids" role="radiogroup" aria-label="Chọn bé">
              {(Object.keys(KID_PRESET) as Kid[]).map((k) => (
                <button key={k} class="ts-card" data-nav data-testid={`kid-${k}`} role="radio" aria-checked={p.kid === k} aria-label={KID_PRESET[k].name} onClick={() => p.onKid(k)}>
                  {head(k, 84)}
                  <span class="ts-name">{KID_PRESET[k].name}</span>
                </button>
              ))}
            </div>
            <div class="ts-row">
              {(['male', 'female'] as const).map((g) => (
                <button key={g} class="chip ts-gender" data-nav data-testid={`gender-${g}`} role="radio" aria-checked={p.gender === g} onClick={() => p.onGender(g)}>
                  {g === 'male' ? '👦 Nam' : '👧 Nữ'}
                </button>
              ))}
              <input
                class="name"
                data-nav
                data-autofocus
                data-testid="register-name"
                aria-label="Tên người chơi"
                maxLength={24}
                placeholder={`Ví dụ: ${KID_PRESET[p.kid].name}`}
                value={p.name}
                onFocus={(e) => (e.target as HTMLInputElement).select()}
                onInput={(e) => p.onName((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  next();
                }}
              />
              <button type="button" class="name-dice" data-nav data-testid="name-dice" aria-label="Đổi tên ngẫu nhiên" disabled={p.busy || !p.canDice} onClick={p.onDice}>
                🎲
              </button>
            </div>
            <small class={p.msg ? 'warn' : p.name.trim() ? 'ok' : 'muted'} data-testid="register-msg">
              {p.msg ?? (p.name.trim() ? '✓ Tên dùng được' : '')}
            </small>
            <button class="splash-start lobby-play" data-nav data-testid="next-step" disabled={p.blocked} onClick={next}>
              Chọn nghề ▶
            </button>
          </div>
        ) : (
          <div class="ts-side" key="class">
            <div class={`ts-classes n${p.classes.length}`} role="radiogroup" aria-label="Chọn nghề">
              {p.classes.map((c) => (
                <button
                  key={c.id}
                  class="ts-card"
                  style={{ '--class-color': c.color }}
                  data-nav
                  {...(p.classId === c.id ? { 'data-autofocus': true } : {})}
                  data-testid={`class-${c.id}`}
                  role="radio"
                  aria-checked={p.classId === c.id}
                  aria-label={c.name}
                  onClick={() => p.onClass(c.id)}
                >
                  {/* K-260101-89: chưa có tờ hình cặp thì AtlasSprite tự lùi về hình nghề. */}
                  <span class="ts-pic">
                    <AtlasSprite group={heroAtlas(c.id, sx, p.kid)} names={['idle_down']} size={p.classes.length > 3 ? 132 : 200} still />
                  </span>
                  <span class="ts-name">
                    <Icon atlas="icons_skills" frame={CLASS_ICON[c.id]} size={20} /> {c.name}
                  </span>
                </button>
              ))}
            </div>
            {p.error && (
              <small class="warn" data-testid="register-msg">
                {p.error}
              </small>
            )}
            <button class="splash-start lobby-play" data-nav data-testid="start" disabled={p.busy || p.blocked} onClick={p.onStart}>
              ▶ Chơi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
