import { useCallback, useEffect, useState } from 'preact/hooks';
import type { App, RunSummary } from '@/app/App';
import type { ClassId } from '@/content';
import type { CharacterRecord, Gender } from '@/domain/records';
import { BaseScreen } from './base';
import { SettingsScreen } from './settings';
import { TUTORIALS } from '@/app/tutorials';
import { useKeyboardNav, useStore } from './hooks';

const CLASS_INFO: Record<ClassId, { blurb: string; ready: boolean }> = {
  guardian: { blurb: 'Cận chiến, khiên chắc, đẩy lùi quái.', ready: true },
  ranger: { blurb: 'Bắn xa, cơ động, đặt bẫy.', ready: true },
  mage: { blurb: 'Phép diện rộng, nhiều mana.', ready: true },
};

export function Root({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  return (
    <>
      {screen === 'loading' && <div class="overlay center"><div class="loading">Đang tải…</div></div>}
      {screen === 'title' && <Title app={app} />}
      {screen === 'paused' && <Pause app={app} />}
      {screen === 'victory' && <Victory app={app} />}
      {screen === 'base' && <BaseScreen app={app} inMaze={false} />}
      {screen === 'bag' && <BaseScreen app={app} inMaze={true} />}
      {screen === 'settings' && <SettingsScreen app={app} />}
      {screen === 'journeys' && <JourneysOverlay app={app} />}
      {screen === 'help' && <HelpScreen app={app} />}
      <TextScale app={app} />
      <TutorialCard app={app} />
      <Toasts app={app} />
      <SaveBanner app={app} />
    </>
  );
}

function Title({ app }: { app: App }) {
  const characters = useStore(app.store, (s) => s.characters);
  const [creating, setCreating] = useState(false);
  if (creating || characters.length === 0) return <CreateCharacter app={app} onBack={characters.length ? () => setCreating(false) : undefined} />;
  return <CharacterList app={app} characters={characters} onNew={() => setCreating(true)} />;
}

function CharacterList({ app, characters, onNew }: { app: App; characters: CharacterRecord[]; onNew: () => void }) {
  return <CharacterPicker app={app} characters={characters} onNew={onNew} onPick={(c) => void app.enterVillage(c.id)} />;
}

function JourneysOverlay({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const c = app.character;
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  if (!c) return null;
  return <Journeys app={app} character={c} onBack={back} />;
}

function HelpScreen({ app }: { app: App }) {
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  const ref = useKeyboardNav(back);
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel wide">
        <div class="eyebrow">Kỹ sư Lan · Hướng dẫn</div>
        <h2>Cẩm nang Đội Thám Hiểm</h2>
        <div class="settings-grid">
          <section>
            <h3>Điều khiển</h3>
            <Help />
            <h3>Chiến đấu</h3>
            <p class="muted">Vùng <b style={{ color: '#FF7A1A' }}>màu cam</b> trên đất là đòn sắp tới — chỉ cần bước ra khỏi vùng cam. Cầm khiên thì đòn trước mặt nhẹ hơn. Kỹ năng K tốn mana (thanh xanh) và cần hồi chiêu.</p>
          </section>
          <section>
            <h3>Khám phá</h3>
            <p class="muted">Chìa khóa hình lá mở cửa khóa. Trạm sạc (vòng xanh) hồi máu và lưu. Bị hạ thì được đưa về trạm gần nhất — đồ và vàng vẫn còn. Ban đêm tầm nhìn hẹp hơn, đứng gần đèn để thấy rõ.</p>
            <h3>Đồ đạc</h3>
            <p class="muted">Đồ rơi tự vào balo (Tab). Đồ hiếm luôn được giữ. Cửa hàng đổi hàng mỗi lần mở — ghim món muốn tích góp. Bấm G khi lạc để xem gợi ý.</p>
          </section>
        </div>
        <button class="btn primary" data-nav onClick={back}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}

function Journeys({ app, character, onBack }: { app: App; character: CharacterRecord; onBack: () => void }) {
  const ref = useKeyboardNav(onBack);
  const [active, setActive] = useState(false);
  const diff = useStore(app.store, (s) => s.questDifficulty);
  const picked = useStore(app.store, (s) => s.journeyRegion);
  const regions = app.content.regions.filter((r) => r.levelRange && character.unlockedRegions.includes(r.id));
  const region = regions.find((r) => r.id === picked) ?? regions[regions.length - 1] ?? app.content.regionById.get('forest')!;
  const nextRegion = app.content.regions.find((r) => r.index === region.index + 1);
  const bossLevel = Math.max(1, (region.levelRange?.[1] ?? 10) - 2);
  useEffect(() => {
    void app.service.openCharacter(character.id).then(() => setActive(!!app.activeMaze(character.id)));
  }, [app, character.id]);
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel">
        <div class="eyebrow">{character.name} · Cấp {character.level}</div>
        <h2>Chọn hành trình</h2>
        {active && (
          <button class="card-btn" data-nav data-autofocus data-testid="journey-resume" onClick={() => void app.resumeMaze(character.id)}>
            <span class="grow">
              <b>Tiếp tục mê cung đang dở</b>
              <small>Vào lại ở điểm an toàn gần nhất · cửa, rương, quái đã hạ được giữ nguyên</small>
            </span>
            <span class="go">Tiếp ▶</span>
          </button>
        )}
        <div class="row">
          <small class="muted">Độ khó nhiệm vụ phụ:</small>
          {app.content.quests.difficulties.map((d) => (
            <button key={d.id} class={`chip ${diff === d.id ? 'selected' : ''}`} data-nav onClick={() => app.store.set({ questDifficulty: d.id })}>
              {d.name} {d.rewardMul > 1 ? `· thưởng ×${String(d.rewardMul).replace('.', ',')}` : ''}
            </button>
          ))}
        </div>
        {regions.length > 1 && (
          <div class="row" role="tablist">
            {regions.map((r) => (
              <button
                key={r.id}
                class={`chip ${region.id === r.id ? 'selected' : ''}`}
                style={{ borderColor: r.gateColor }}
                data-nav
                data-testid={`journey-region-${r.id}`}
                onClick={() => app.store.set({ journeyRegion: r.id })}
              >
                {r.name}
              </button>
            ))}
          </div>
        )}
        <button class="card-btn" data-nav data-testid="journey-maze" onClick={() => void app.play(character.id, app.newMazeId(region.id))}>
          <span class="grow">
            <b>{region.name} · Mê cung mới</b>
            <small>
              Bố cục ngẫu nhiên · 1–2 nhiệm vụ phụ · quái cấp {region.levelRange?.[0]}–{region.levelRange?.[1]}
              {region.blurb ? ` · ${region.blurb}` : ''}
            </small>
          </span>
          <span class="go">Vào ▶</span>
        </button>
        {region.id === 'forest' && (
          <button class="card-btn" data-nav data-testid="journey-tutorial" onClick={() => void app.play(character.id, 'forest_01')}>
            <span class="grow">
              <b>Rừng Đom Đóm · Lối Vào</b>
              <small>Màn làm sẵn — hợp để làm quen</small>
            </span>
            <span class="go">Vào ▶</span>
          </button>
        )}
        {region.bossId && (
          <button class="card-btn" data-nav data-testid="journey-boss" onClick={() => void app.play(character.id, `boss:${region.id}`)}>
            <span class="grow">
              <b>
                {region.lairName} · Boss {region.bossName}
                {character.flags[`boss:${region.bossId}`] ? ' ✓' : ''}
              </b>
              <small>
                {character.level >= bossLevel
                  ? character.flags[`boss:${region.bossId}`]
                    ? 'Đã thanh tẩy — đánh lại để săn đồ boss'
                    : nextRegion
                      ? `Thanh tẩy ${region.bossName} để mở ${nextRegion.name}`
                      : `Thanh tẩy ${region.bossName} để thắp sáng Đèn Trụ cuối cùng`
                  : `Khuyên cấp ${bossLevel} trở lên (bạn đang cấp ${character.level})`}
              </small>
            </span>
            <span class="go">Vào ▶</span>
          </button>
        )}
        <button class="btn" data-nav data-testid="open-base" onClick={() => void app.openBase(character.id)}>
          Căn cứ · Balo · Cửa hàng · Xưởng
        </button>
        <button class="btn ghost" data-nav onClick={onBack}>
          Quay lại
        </button>
      </div>
    </div>
  );
}

function CharacterPicker({
  app,
  characters,
  onNew,
  onPick,
}: {
  app: App;
  characters: CharacterRecord[];
  onNew: () => void;
  onPick: (c: CharacterRecord) => void;
}) {
  const ref = useKeyboardNav();
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel">
        <div class="eyebrow">Đội Thám Hiểm Ánh Sáng</div>
        <h1>Mê Cung Ánh Sáng</h1>
        <div class="list">
          {characters.map((c) => (
            <button key={c.id} class="card-btn" data-nav data-testid="continue" onClick={() => onPick(c)}>
              <span class={`badge ${c.classId}`}>{c.level}</span>
              <span class="grow">
                <b>{c.name}</b>
                <small>
                  {app.content.classes.get(c.classId)?.name} · Cấp {c.level} · {c.gold.toLocaleString('vi-VN')} vàng
                </small>
              </span>
              <span class="go">Chơi tiếp ▶</span>
            </button>
          ))}
        </div>
        <button class="btn ghost" data-nav onClick={onNew}>
          + Nhân vật mới
        </button>
        <button class="btn ghost" data-nav onClick={() => app.openSettings()}>
          Cài đặt
        </button>
        <Help />
      </div>
    </div>
  );
}

function CreateCharacter({ app, onBack }: { app: App; onBack?: () => void }) {
  const [classId, setClassId] = useState<ClassId>('guardian');
  const [gender, setGender] = useState<Gender>('male');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const back = useCallback(() => onBack?.(), [onBack]);
  const ref = useKeyboardNav(onBack ? back : undefined);
  const start = async () => {
    if (busy) return;
    setBusy(true);
    const c = await app.createCharacter({ name: name || app.content.classes.get(classId)!.name, classId, gender });
    await app.play(c.id);
  };
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel wide">
        <div class="eyebrow">Chọn nghề</div>
        <h2>Bạn là ai trong Đội Thám Hiểm?</h2>
        <div class="classes">
          {[...app.content.classes.values()].map((c) => {
            const info = CLASS_INFO[c.id];
            return (
              <button
                key={c.id}
                class={`class-card ${classId === c.id ? 'selected' : ''}`}
                style={{ '--class-color': c.color }}
                data-nav
                data-autofocus={c.id === 'guardian' ? true : undefined}
                disabled={!info.ready}
                onClick={() => setClassId(c.id)}
              >
                <span class="class-name">{c.name}</span>
                <span class="class-blurb">{info.blurb}</span>
                {!info.ready && <span class="soon">Sắp có</span>}
              </button>
            );
          })}
        </div>
        <div class="row">
          {(['male', 'female'] as const).map((g) => (
            <button key={g} class={`chip ${gender === g ? 'selected' : ''}`} data-nav onClick={() => setGender(g)}>
              {g === 'male' ? 'Nam' : 'Nữ'}
            </button>
          ))}
          <input
            class="name"
            data-nav
            maxLength={24}
            placeholder="Tên của bạn"
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => e.key === 'Enter' && void start()}
          />
        </div>
        <div class="row end">
          {onBack && (
            <button class="btn ghost" data-nav onClick={onBack}>
              Quay lại
            </button>
          )}
          <button class="btn primary" data-nav data-testid="start" disabled={busy} onClick={() => void start()}>
            Bắt đầu phiêu lưu ▶
          </button>
        </div>
        <Help />
      </div>
    </div>
  );
}

function Help() {
  return (
    <div class="help">
      <span><kbd>W A S D</kbd> / <kbd>←↑↓→</kbd> di chuyển</span>
      <span><kbd>J</kbd> đánh</span>
      <span><kbd>K</kbd> kỹ năng</span>
      <span><kbd>E</kbd> tương tác</span>
      <span><kbd>H</kbd> bình máu</span>
      <span><kbd>G</kbd> gợi ý</span>
      <span><kbd>Tab</kbd> balo</span>
      <span><kbd>Esc</kbd> tạm dừng</span>
    </div>
  );
}

function Pause({ app }: { app: App }) {
  const resume = useCallback(() => app.resume(), [app]);
  const ref = useKeyboardNav(resume);
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel">
        <div class="eyebrow">Tạm dừng</div>
        <h2>Nghỉ một chút nhé!</h2>
        <p class="muted">Đồng hồ trong mê cung đã dừng. Vàng và đồ bạn nhận đều đã được lưu.</p>
        <button class="btn primary" data-nav data-testid="resume" onClick={resume}>
          Chơi tiếp
        </button>
        <button class="btn ghost" data-nav onClick={() => app.openSettings()}>
          Cài đặt
        </button>
        <button class="btn ghost" data-nav onClick={() => void app.quitToTitle()}>
          Về màn hình chính
        </button>
        <Help />
      </div>
    </div>
  );
}

const fmtTime = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function Victory({ app }: { app: App }) {
  const summary = useStore(app.store, (s) => s.summary) as RunSummary | null;
  const ref = useKeyboardNav();
  const charId = useStore(app.store, (s) => s.charId);
  const levelId = useStore(app.store, (s) => s.levelId);
  if (!summary) return null;
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel">
        <div class="eyebrow">Hoàn thành</div>
        <h2>{summary.levelName}</h2>
        <div class="stats">
          <div><b>{fmtTime(summary.timeMs)}</b><small>Thời gian</small></div>
          <div><b class="exp">+{summary.exp}</b><small>EXP</small></div>
          <div><b class="gold">+{summary.gold}</b><small>vàng</small></div>
          <div><b>{summary.defeated}</b><small>quái hạ</small></div>
          <div><b>{summary.chests}</b><small>rương</small></div>
        </div>
        <button class="btn primary" data-nav data-testid="new-maze" onClick={() => charId && void app.play(charId, app.newMazeId('forest'))}>
          Mê cung mới ▶
        </button>
        <button class="btn ghost" data-nav data-testid="replay" onClick={() => charId && void app.play(charId, levelId ?? undefined)}>
          Chơi lại bố cục này
        </button>
        <button class="btn ghost" data-nav data-testid="victory-village" onClick={() => charId && void app.enterVillage(charId)}>
          Về làng (cửa hàng, xưởng, pet)
        </button>
        <button class="btn ghost" data-nav onClick={() => void app.quitToTitle()}>
          Về màn hình chính
        </button>
      </div>
    </div>
  );
}

function TutorialCard({ app }: { app: App }) {
  const id = useStore(app.store, (s) => s.tutorial);
  if (!id || !TUTORIALS[id]) return null;
  // key: mỗi thẻ mount lại → tự focus nút "Đã hiểu" (bàn phím dùng được ngay).
  return <TutorialCardBody key={id} app={app} id={id} />;
}

function TutorialCardBody({ app, id }: { app: App; id: string }) {
  const close = useCallback(() => app.dismissTutorial(), [app]);
  const ref = useKeyboardNav(close);
  const t = TUTORIALS[id]!;
  return (
    <div class="overlay center tutorial-veil" ref={ref}>
      <div class="panel tutorial" role="dialog" aria-label={t.title}>
        <div class="eyebrow">Hướng dẫn</div>
        <h2>{t.title}</h2>
        <p>{t.body}</p>
        {t.keys && (
          <div class="row">
            {t.keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}
          </div>
        )}
        <button class="btn primary" data-nav data-autofocus data-testid="tutorial-ok" onClick={close}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}

/** Cỡ chữ giao diện theo cài đặt (biến CSS --scale). */
function TextScale({ app }: { app: App }) {
  const scale = useStore(app.store, (s) => s.settings.textScale);
  useEffect(() => document.documentElement.style.setProperty('--scale', String(scale)), [scale]);
  return null;
}

function Toasts({ app }: { app: App }) {
  const toasts = useStore(app.store, (s) => s.toasts);
  return (
    <div class="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} class={`toast ${t.tone}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

function SaveBanner({ app }: { app: App }) {
  const mode = useStore(app.store, (s) => s.saveMode);
  const error = useStore(app.store, (s) => s.error);
  if (mode === 'idb' && !error) return null;
  return <div class="banner">{error ?? 'Trình duyệt đang chặn bộ nhớ — chơi được nhưng tiến trình sẽ không được lưu.'}</div>;
}
