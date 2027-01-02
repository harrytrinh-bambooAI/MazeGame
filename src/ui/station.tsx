// Trạm nhiệm vụ vùng (B12): bấm E vào NPC cạnh cổng vùng ở làng → nhận nhiệm vụ cốt truyện của NPC đó
// hoặc chọn một hợp đồng vùng (loại + độ khó) rồi vào mê cung mới có đúng hợp đồng ấy.
import { hintText } from '@/domain/input/controlHint';
import './uiShared.css';
import { useCallback, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { activeChain } from '@/domain/quest/chain';
import { stationContracts, stationStory } from '@/domain/story/station';
import { AtlasSprite } from './atlasSprite';
import { Icon } from './icons';
import { useKeyboardNav, usePhoneLand, useStore, useControlMode } from './hooks';

/** Khung hội thoại: hình NPC bên trái, lời thoại bên phải. */
function NpcSay({ npcId, name, text, size }: { npcId: string; name: string; text: string; size: number }) {
  return (
    <div class="station-say" data-testid="station-say">
      <AtlasSprite group={`npc_${npcId}`} names={['idle_down']} size={size} testid="station-npc" />
      <div class="station-bubble">
        <b>{name}</b>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function StationScreen({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const npcId = useStore(app.store, (s) => s.station);
  const diff = useStore(app.store, (s) => s.questDifficulty);
  const back = useCallback(() => app.closeStation(), [app]);
  const ref = useKeyboardNav(back);
  const phone = usePhoneLand();
  const [tabSel, setTab] = useState<'story' | 'contracts' | 'chain' | null>(null);
  const mode = useControlMode(app.store.get().settings.touchControls);
  const c = app.character;
  const npc = npcId ? app.content.npcs.get(npcId) : undefined;
  if (!c || !npc) return null;
  const region = npc.region ? app.content.regionById.get(npc.region) : undefined;
  const story = stationStory(app.content, c, npc);
  const contracts = stationContracts(app.content, npc);
  const open = story.filter((s) => s.status !== 'done');
  const done = story.length - open.length;
  const diffName = app.content.quests.difficulties.find((d) => d.id === diff)?.name ?? diff;
  const keyed = (text: string) => hintText(text, mode);
  const goal = (t: (typeof contracts)[number]) => {
    const n = Object.values(t.variants[diff])[0];
    return keyed(t.goal.replace('{n}', String(n ?? '')));
  };
  // Lời NPC = câu đầu của kịch bản nhiệm vụ đang mở (nguyên văn story.json), ưu tiên nhiệm vụ nhận được.
  const sayQuest = open[0]?.quest;
  const sayLines = sayQuest ? app.content.story.dialogues[sayQuest.id]?.intro : undefined;
  const say = sayLines?.find((l) => l.who === npc.storyId)?.text ?? sayLines?.[0]?.text ?? '';
  const hasContracts = !!region?.levelRange && contracts.length > 0;
  // US-090-10: chuỗi Lời Nhắn đang mở có bước chơi ở vùng của trạm (cờ tắt / chưa mở = không có). Chưa có thoại trong kịch bản → T.B.D, không hiện lời.
  const chain = npc.region ? activeChain(app.content, c, npc.region) : null;
  const chainBtn = chain && (
    <button
      class="card-btn"
      data-nav
      data-testid="station-chain"
      data-chain={chain.id}
      data-step={chain.step}
      onClick={() => {
        app.store.set({ station: null });
        void app.play(c.id, app.newMazeId(npc.region!));
      }}
    >
      <span aria-hidden="true">✉️</span>
      <span class="grow">
        <b>Lời Nhắn {chain.id}</b>
        <small>{chain.step}/3</small>
      </span>
      <span class="go">▶</span>
    </button>
  );
  const tab = tabSel ?? (open.length > 0 || !hasContracts ? 'story' : 'contracts');
  if (phone) {
    const diffs = (
      <div class="row station-diffs">
        <span aria-hidden="true">🎯</span>
        {app.content.quests.difficulties.map((d) => (
          <button key={d.id} class={`chip ${diff === d.id ? 'selected' : ''}`} data-nav onClick={() => app.store.set({ questDifficulty: d.id })}>
            {d.name}
            {d.rewardMul > 1 ? ` ×${String(d.rewardMul).replace('.', ',')}` : ''}
          </button>
        ))}
      </div>
    );
    return (
      <div class="overlay center dim" ref={ref} data-testid="station">
        <div class="panel wide station station-phone" style={{ '--class-color': region?.gateColor ?? '#2de2ff' }}>
          <div class="station-bar">
            <h2>
              {npc.name}
              {region ? <small class="muted"> · {region.name}</small> : null}
            </h2>
            <div class="station-tabs" role="tablist">
              <button role="tab" aria-selected={tab === 'story'} class={`chip ${tab === 'story' ? 'selected' : ''}`} data-nav onClick={() => setTab('story')}>
                📜 Truyện {done}/{story.length}
              </button>
              {chainBtn && (
                <button role="tab" aria-selected={tab === 'chain'} class={`chip ${tab === 'chain' ? 'selected' : ''}`} data-nav data-testid="station-chain-tab" onClick={() => setTab('chain')}>
                  ✉️ Lời Nhắn
                </button>
              )}
              {hasContracts && (
                <button role="tab" aria-selected={tab === 'contracts'} class={`chip ${tab === 'contracts' ? 'selected' : ''}`} data-nav onClick={() => setTab('contracts')}>
                  📋 Hợp đồng
                </button>
              )}
            </div>
            <button class="btn close-x inbar" data-nav data-autofocus aria-label="Quay lại làng" onClick={back}>
              ✖
            </button>
          </div>
          {say && tab === 'story' && <NpcSay npcId={npc.id} name={npc.name} text={say} size={56} />}
          {tab === 'chain' && chainBtn ? (
            <div class="station-pane">{chainBtn}</div>
          ) : tab === 'story' ? (
            <div class="station-pane">
              {open.length === 0 && <small class="muted">🎉 Đã xong mọi nhiệm vụ của {npc.name}.</small>}
              {open.slice(0, 4).map(({ quest: q, status }) => (
                <button
                  key={q.id}
                  class="card-btn"
                  data-nav
                  data-testid={`station-story-${q.id}`}
                  disabled={status !== 'available'}
                  onClick={() => {
                    app.closeStation();
                    app.startStory(c.id, q.id);
                  }}
                >
                  <span class="grow">
                    <b>
                      {q.kind === 'main' ? '★ ' : '◆ '}
                      {q.title}
                    </b>
                    <small>
                      {status === 'need_level' ? `Cần cấp ${q.minLevel}` : status === 'need_prereq' ? 'Xong nhiệm vụ trước' : <>{`+${q.exp.toLocaleString('vi-VN')} EXP · +${q.gold.toLocaleString('vi-VN')} `}<Icon atlas="icons_ui" frame="cur_goldbag" size={14} /></>}
                    </small>
                  </span>
                  <span class="go">{status === 'available' ? '▶' : '🔒'}</span>
                </button>
              ))}
            </div>
          ) : (
            <>
              {diffs}
              <div class="station-pane station-contracts">
                {contracts.map((t) => (
                  <button
                    key={t.id}
                    class="card-btn"
                    data-nav
                    data-testid={`station-contract-${t.id}`}
                    onClick={() => {
                      app.store.set({ station: null });
                      void app.play(c.id, app.newMazeId(region!.id, t.id));
                    }}
                  >
                    <span class="grow">
                      <b>{t.name}</b>
                      <small>{goal(t)}</small>
                    </span>
                    <span class="go">▶</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div class="overlay center dim" ref={ref} data-testid="station">
      <div class="panel wide station" style={{ '--class-color': region?.gateColor ?? '#2de2ff' }}>
        <div class="eyebrow">
          Trạm nhiệm vụ {region ? `· ${region.name}` : ''}
        </div>
        <h2>
          {npc.name} <small class="muted">· {npc.role}</small>
        </h2>
        {say && <NpcSay npcId={npc.id} name={npc.name} text={say} size={96} />}
        {chainBtn && (
          <>
            <h3>Lời Nhắn</h3>
            <div class="list">{chainBtn}</div>
          </>
        )}
        <h3>
          Nhiệm vụ cốt truyện · đã xong {done}/{story.length}
        </h3>
        {open.length === 0 && <small class="muted">Đã xong mọi nhiệm vụ của {npc.name}.</small>}
        <div class="list">
          {open.slice(0, 4).map(({ quest: q, status }) => (
            <button
              key={q.id}
              class="card-btn"
              data-nav
              data-testid={`station-story-${q.id}`}
              disabled={status !== 'available'}
              onClick={() => {
                app.closeStation();
                app.startStory(c.id, q.id);
              }}
            >
              <span class="grow">
                <b>
                  {q.kind === 'main' ? '★ ' : '◆ '}
                  {q.title}
                </b>
                <small>
                  {status === 'need_level' ? `Cần cấp ${q.minLevel} (bạn cấp ${c.level}) · ` : status === 'need_prereq' ? 'Cần xong nhiệm vụ trước · ' : ''}
                  {keyed(q.guide ?? q.steps.slice(0, 2).join(' · '))} · +{q.exp.toLocaleString('vi-VN')} EXP · +{q.gold.toLocaleString('vi-VN')} vàng
                </small>
              </span>
              <span class="go">{status === 'available' ? 'Nhận ▶' : '🔒'}</span>
            </button>
          ))}
        </div>
        {region?.levelRange && contracts.length > 0 && (
          <>
            <h3>Hợp đồng vùng · mê cung mới có đúng hợp đồng đã chọn</h3>
            <div class="row">
              <small class="muted">Độ khó:</small>
              {app.content.quests.difficulties.map((d) => (
                <button key={d.id} class={`chip ${diff === d.id ? 'selected' : ''}`} data-nav onClick={() => app.store.set({ questDifficulty: d.id })}>
                  {d.name} {d.rewardMul > 1 ? `· thưởng ×${String(d.rewardMul).replace('.', ',')}` : ''}
                </button>
              ))}
            </div>
            <div class="list station-contracts">
              {contracts.map((t) => (
                <button
                  key={t.id}
                  class="card-btn"
                  data-nav
                  data-testid={`station-contract-${t.id}`}
                  onClick={() => {
                    app.store.set({ station: null });
                    void app.play(c.id, app.newMazeId(region.id, t.id));
                  }}
                >
                  <span class="grow">
                    <b>{t.name}</b>
                    <small>
                      {goal(t)} · {diffName} · quái cấp {region.levelRange![0]}–{region.levelRange![1]}
                    </small>
                  </span>
                  <span class="go">Vào ▶</span>
                </button>
              ))}
            </div>
          </>
        )}
        <button class="btn ghost" data-nav data-autofocus onClick={back}>
          Quay lại làng
        </button>
      </div>
    </div>
  );
}
