// IN-27 · Chọn hành trình (Docs/design/MAP-SELECT-REDESIGN.md v1.00): một màn — đường vùng + thẻ "Chơi tiếp" + 3 thẻ phụ + 2 màn con.
// Chỉ trình bày lại luật có sẵn (startStory, newMazeId, bossRunId, độ khó, khoá vùng); không thêm chế độ.
import { levelLine, PREREQ_LINE, questsLine, SOON_PART, VERY_HARD_LINE } from '@/domain/lockLines';
import { lockAttrs, showLock } from './lockNote';
import { portraitOf } from '@/domain/character/look';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import { bossQuestFor, missingPrereqs, storyDone } from '@/domain/story/story';
import { regionLevelHint } from '@/domain/story/progress';
import { bossRunId, veryHardLocked } from '@/domain/story/bossDifficulty';
import { bossMissing, coopCardArt, mainDoneCount, mainQuests, nextCard, pathRegions, playingStage, regionState, rewardRowOf, sideRows, sideStats, type RewardChip, type RewardTarget } from '@/domain/story/journeyView';
import type { Content } from '@/content';
import { CoopIcon, Icon } from './icons';
import { CloseX } from './closeX';
import { AtlasSprite } from './atlasSprite';
import { useKeyboardNav, useStore } from './hooks';
import { PityDots } from './pityDots';
import { ModePic } from './modePicker';
import './journeys.css';

const thumbUrl = (id: string) => `url(${import.meta.env.BASE_URL}ui/regions/${id}.webp)`;
const BOSS_IDLE = ['idle_down'];
const lvl = (r: { levelRange: readonly [number, number] | null | undefined }) => (r.levelRange ? `Cấp ${r.levelRange[0]}–${r.levelRange[1]}` : '');
const DIFFS = [
  { id: 'medium', tid: 'normal', skulls: '⭐', name: 'Dễ', mul: '×1' },
  { id: 'hard', tid: 'hard', skulls: '⭐⭐', name: 'Vừa', mul: '🎁×1,25' },
  { id: 'very_hard', tid: 'very_hard', skulls: '⭐⭐⭐', name: 'Khó', mul: '🎁×1,5' },
] as const;

const CHIP_ICON = { gold: '🪙', exp: '⭐', item: '🎒', book: '📖', potion: '🧪' } as const;
const fmt = (n: number) => n.toLocaleString('vi-VN');
const chipText = (c: RewardChip) => (c.kind === 'gold' || c.kind === 'exp' ? `+${fmt(c.n)}` : c.kind === 'item' ? (c.sure ? String(c.n) : `+${c.n}`) : '');
/** Câu đọc to của dòng thưởng (chip mờ nói "có thể có"). */
const rewardLabel = (chips: readonly RewardChip[]) =>
  chips
    .map((c) => {
      const may = c.sure ? '' : 'có thể có ';
      return c.kind === 'gold' ? `Vàng ${fmt(c.n)}` : c.kind === 'exp' ? `Kinh nghiệm ${fmt(c.n)}` : c.kind === 'item' ? `${may}${c.n} món đồ` : c.kind === 'book' ? `${may}trang sách` : `${may}bình thuốc`;
    })
    .join(', ');
const rewardShort = (chips: readonly RewardChip[]) => {
  const g = chips.find((c) => c.kind === 'gold' && c.sure);
  const e = chips.find((c) => c.kind === 'exp' && c.sure);
  const n = chips.filter((c) => c.kind === 'item' && c.sure).reduce((a, c) => a + c.n, 0);
  return `thưởng ${g ? `${fmt(g.n)} vàng` : ''}${e ? `, ${fmt(e.n)} kinh nghiệm` : ''}${n ? `, ${n} món đồ` : ''}`;
};

/** E2-8 (SPEC-093-D2 §5c): dòng thưởng dùng chung cho hàng nhiệm vụ phụ và thẻ độ khó boss. Số từ `rewardRowOf` (loot.json), không viết tay. */
function RewardRow({ content, character, target }: { content: Content; character: CharacterRecord; target: RewardTarget }) {
  const chips = rewardRowOf(content, character, target);
  if (chips.length === 0) return null;
  return (
    <span class="reward-row" role="group" data-testid="reward-row" aria-label={rewardLabel(chips)}>
      {chips.map((c, i) => (
        <span key={i} class="reward-chip" data-testid="reward-chip" data-kind={c.kind} data-sure={c.sure ? '1' : '0'} data-n={c.n} {...(c.rarity ? { 'data-rarity': c.rarity } : {})}>
          <i aria-hidden="true">{CHIP_ICON[c.kind]}</i>
          {chipText(c) && <b>{chipText(c)}</b>}
          {c.rarity && c.sure && <em class={`rr-${c.rarity}`}>{content.rarityById.get(c.rarity as never)?.name}</em>}
        </span>
      ))}
    </span>
  );
}

type Sub = null | { k: 'diff'; target: 'maze' | 'boss' } | { k: 'side' } | { k: 'main' };

/** Thư viện cảnh (quà EP01, bible 12.2): xem lại thoại của các nhiệm vụ đã xong. */
function SceneLibrary({ app, character }: { app: App; character: CharacterRecord }) {
  if (!character.flags['library:scenes']) return null;
  const done = app.content.story.quests.filter((q) => app.content.story.dialogues[q.id] && storyDone(app.content, character, q));
  return (
    <details class="scene-library" data-testid="scene-library">
      <summary>Thư viện cảnh · {done.length} cảnh</summary>
      {done.map((q) => (
        <button key={q.id} class="chip" data-nav onClick={() => app.replayScene(q.id)}>
          {q.episode} · {q.title}
        </button>
      ))}
    </details>
  );
}

export function Journeys({ app, character, onBack, onRace, onParty, partyLive }: { app: App; character: CharacterRecord; onBack: () => void; onRace: () => void; onParty: () => void; partyLive: boolean }) {
  const ref = useKeyboardNav(onBack);
  const [activeLevel, setActiveLevel] = useState<string | null>(null);
  const [sub, setSub] = useState<Sub>(null);
  const [nudge, setNudge] = useState(false);
  const diff = useStore(app.store, (s) => s.questDifficulty);
  const picked = useStore(app.store, (s) => s.journeyRegion);
  const content = app.content;
  const path = pathRegions(content);
  const open = path.filter((r) => character.unlockedRegions.includes(r.id));
  const region = open.find((r) => r.id === picked) ?? open[open.length - 1] ?? content.regionById.get('forest')!;
  const nextRegion = path.find((r) => r.index === region.index + 1);
  const hint = regionLevelHint(region, character.level);
  const bossLevel = Math.max(1, (region.levelRange?.[1] ?? 10) - 2);
  const bossDone = !!(region.bossId && character.flags[`boss:${region.bossId}`]);
  const bossQuest = bossQuestFor(content, region.id);
  const left = bossMissing(content, character, region.id);
  const bossLocked = !bossDone && !!bossQuest && missingPrereqs(content, character, bossQuest).length > 0;
  const vhLocked = veryHardLocked(content, character.flags, region.id);
  useEffect(() => {
    void app.service.openCharacter(character.id).then(() => setActiveLevel(app.activeMaze(character.id)?.levelId ?? null));
  }, [app, character.id]);
  useEffect(() => {
    if (!nudge) return;
    const t = setTimeout(() => setNudge(false), 2400);
    return () => clearTimeout(t);
  }, [nudge]);

  const mains = mainQuests(content, region.id);
  const done = mainDoneCount(content, character, region.id);
  // HOTFIX 0.7.7: "Chơi tiếp" CHỈ cho cốt truyện chính (lượt dở là màn `|s=` → vào lại; không thì màn cốt truyện kế). Lượt mê cung tự do dở chỉ nằm trong bảng 🌀 Mê cung tự do.
  const activeStoryAny = content.storyById.get(/\|s=([A-Za-z0-9_-]+)/.exec(activeLevel ?? '')?.[1] ?? '');
  // K-245 UR-19: lượt cốt truyện dở ở vùng KHÁC không chen vào thẻ lớn của vùng đang xem (trước: thẻ ghi vùng này nhưng "chơi tiếp" vùng kia).
  const activeStory = activeStoryAny && activeStoryAny.region === region.id ? activeStoryAny : undefined;
  const freeActive = activeLevel !== null && !activeStoryAny;
  const card = activeStory ? ({ kind: 'resume' } as const) : nextCard(content, character, region.id, false);
  const side = sideStats(content, character, region.id);
  const jstyle = { '--region': region.gateColor } as Record<string, string>;
  const pickRegion = (id: string) => {
    const r = content.regionById.get(id)!;
    if (character.unlockedRegions.includes(id)) return app.store.set({ journeyRegion: id });
    const prev = path.find((p) => p.index === r.index - 1);
    app.toast(`Hạ 👑 ${prev?.bossName ?? 'boss'} để mở`);
  };
  const playMaze = (d: string) => {
    app.store.set({ questDifficulty: d as typeof diff });
    void app.play(character.id, app.newMazeId(region.id));
  };
  const bossTarget = (d: string): RewardTarget => ({ kind: 'boss', regionId: region.id, difficulty: d as 'medium' | 'hard' | 'very_hard', level: bossLevel });
  const playBoss = (d: string) => {
    app.store.set({ questDifficulty: d as typeof diff });
    void app.play(character.id, bossRunId(content, character.flags, region.id, d));
  };

  const resumeTitle = (() => {
    const id = activeLevel ?? '';
    const m = /^(gen|boss):([a-z0-9_]+)/.exec(id);
    const r = content.regionById.get(m?.[2] ?? '');
    if (m?.[1] === 'boss') return `👑 ${r?.bossName ?? 'Boss'}`;
    if (m?.[1] === 'gen') return `🌀 ${r?.name ?? 'Mê cung'}`;
    return content.levels.get(id)?.name ?? 'Chỗ an toàn';
  })();

  if (sub?.k === 'diff') {
    const boss = sub.target === 'boss';
    return (
      <div class="overlay center" ref={ref}>
        <div class="jn jn-sub" style={jstyle} data-testid="journey-diff-panel">
          <div class="jn-subbar">
            <button class="btn" data-nav data-testid="journey-sub-back" aria-label="Quay lại" onClick={() => setSub(null)}>◀</button>
            <h2>{boss ? `👑 ${region.bossName}` : '🌀 Mê cung tự do'}</h2>
            <CloseX onClose={onBack} label="Đóng" testid="journeys-close" />
          </div>
          {!boss && freeActive && (
            <button class="jn-row available" data-nav data-testid="journey-free-resume" aria-label={`Vào lại lượt dở · ${resumeTitle}`} onClick={() => void app.resumeMaze(character.id)}>
              <span class="jn-rt">↩ Vào lại lượt dở · {resumeTitle}</span>
              <span class="jn-rr"><b>▶</b></span>
            </button>
          )}
          {boss && content.loot.lootLive && content.loot.live && (
            <div class="jn-pity"><PityDots count={character.bossPity ?? 0} need={content.loot.live.pity[diff] ?? content.loot.live.pity.medium!} /></div>
          )}
          <div class="jn-diffs">
            {DIFFS.map((d) => {
              const locked = boss && d.id === 'very_hard' && vhLocked;
              return (
                <button key={d.id} class={`jn-diff${diff === d.id ? ' selected' : ''}`} data-nav data-testid={`journey-diff-${d.tid}`} aria-pressed={diff === d.id} aria-disabled={locked}
                  aria-label={`${d.name} · ${boss ? rewardShort(rewardRowOf(content, character, bossTarget(d.id))) : `thưởng ${d.mul.replace('🎁', '')}`}`} onClick={(e) => (locked ? showLock(VERY_HARD_LINE, e?.currentTarget) : boss ? playBoss(d.id) : playMaze(d.id))}>
                  <span class="sk" aria-hidden="true">{d.skulls}</span>
                  <i class="jn-dn">{d.name}</i>
                  <b>{d.mul}</b>
                  {boss && <RewardRow content={content} character={character} target={bossTarget(d.id)} />}
                  {locked ? <span class="jn-lockic" data-testid="journey-boss-vh-locked" title="Khó mở sau khi thanh tẩy Rồng — trận này chơi bản Vừa">🔒</span> : <span class="jn-go-sm" aria-hidden="true">▶</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (sub?.k === 'main') {
    const firstOpen = mains.findIndex((m) => !storyDone(content, character, m));
    return (
      <div class="overlay center" ref={ref}>
        <div class="jn jn-sub" style={jstyle} data-testid="journey-main-panel">
          <div class="jn-subbar">
            <button class="btn" data-nav data-testid="journey-sub-back" aria-label="Quay lại" onClick={() => setSub(null)}>◀</button>
            <h2>📜 {region.name} · {done}/{mains.length}</h2>
            <CloseX onClose={onBack} label="Đóng" testid="journeys-close" />
          </div>
          <div class="jn-rows">
            {mains.map((m, i) => {
              const d = storyDone(content, character, m);
              const st = d ? 'done' : i === firstOpen ? 'now' : 'todo';
              return (
                <div key={m.id} class={`jn-row ${st}`} data-testid={`journey-main-${m.id}`} data-state={st} aria-label={`Màn ${i + 1} trên ${mains.length} · ${m.title} · ${d ? 'đã qua' : i === firstOpen ? 'đang tới' : 'chưa tới'}`}>
                  <span class="jn-rt">{i + 1}. {m.title}</span>
                  <span class="jn-rr">{d ? '✓' : i === firstOpen ? '▶' : i === mains.length - 1 ? '👑' : '·'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (sub?.k === 'side') {
    const rows = sideRows(content, character, region.id, true) // L9 (PD-1162): nhiệm vụ đội chưa mở vẫn hiện, dạng khoá;
    return (
      <div class="overlay center" ref={ref}>
        <div class="jn jn-sub" style={jstyle} data-testid="journey-side-panel">
          <div class="jn-subbar">
            <button class="btn" data-nav data-testid="journey-sub-back" aria-label="Quay lại" onClick={() => setSub(null)}>◀</button>
            <h2>◆ Nhiệm vụ phụ · {region.name}</h2>
            <CloseX onClose={onBack} label="Đóng" testid="journeys-close" />
          </div>
          <div class="jn-rows">
            {rows.map(({ quest: q, status, need }) => {
              const target: RewardTarget = { kind: 'side', quest: q };
              const shut = 'flag' in q && !(app.coopOpen?.has(q.id) ?? app.coop); // AC-103K-4-5: chưa mở thắng thiếu cấp
              const how = shut ? SOON_PART : status === 'need_level' || status === 'need_prereq' ? (character.level < q.minLevel ? levelLine(q.minLevel) : PREREQ_LINE) : null; // PD-1159: thiếu cấp nói trước
              return (
                <button key={q.id} class={`jn-row ${shut ? 'shut is-locked' : status}`} data-nav data-testid={`story-start-${q.id}`} disabled={status === 'done' && !('flag' in q)} title={need && !shut ? `Xong "${need}" trước` : undefined} aria-label={`${q.title} · ${rewardShort(rewardRowOf(content, character, target))}${shut ? ' · chưa mở' : status === 'need_level' ? ` · cần cấp ${q.minLevel}` : need ? ` · xong ${need} trước` : ''}`} {...(how ? lockAttrs(how) : { onClick: () => app.startStory(character.id, q.id) })}>
                  {'flag' in q && <ModePic art={coopCardArt(q.id)} icon="🤝" />}
                  <span class="jn-rl">
                    <span class="jn-rt"><i aria-hidden="true">◆</i> {q.title}</span>
                    <RewardRow content={content} character={character} target={target} />
                    {/* PD-619: quà nhiệm vụ đội tính theo cấp lúc nhận → chỉ 🎁, không số. */}
                    {'flag' in q && <span class="reward-row" data-testid="coop-gift" role="img" aria-label="Có quà">🎁</span>}
                  </span>
                  <span class="jn-rr">
                    {shut ? '🔒' : status === 'done' ? '✓' : status === 'available' ? <b class="jn-go-sm" aria-hidden="true">▶</b> : status === 'need_level' ? `🔒 Cấp ${q.minLevel}` : '🔒 📜'}
                  </span>
                </button>
              );
            })}
          </div>
          <SceneLibrary app={app} character={character} />
        </div>
      </div>
    );
  }

  // Thẻ lớn = ⏯ Chơi tiếp CỐT TRUYỆN chính (luôn hiện); mê cung tự do chỉ mở sau khi bấm 🌀 Mê cung tự do.
  const stageNo = (q: { id: string }) => `Màn ${mains.findIndex((m) => m.id === q.id) + 1}/${mains.length}`;
  const stage = playingStage(content, activeLevel);
  const nq = 'quest' in card ? card.quest : undefined;
  const need = nq ? missingPrereqs(content, character, nq)[0]?.title : undefined;
  const nextLv = nextRegion?.levelRange?.[0];
  const label = card.kind === 'resume' || (card.kind === 'story' && !card.blocked) ? '⏯ CHƠI TIẾP CỐT TRUYỆN' : '📜 CỐT TRUYỆN';
  const modeTag = card.kind === 'resume' || (card.kind === 'story' && !card.blocked) ? '⏯ Chơi tiếp' : card.kind === 'need_level' ? `🔒 Cần cấp ${nq?.minLevel ?? ''}` : card.kind === 'done' ? '✓ Xong cốt truyện' : '🔒 Chưa tới';
  const title = card.kind === 'resume' ? `📜 ${stage?.no ? `Màn ${stage.no}/${stage.total} · ` : ''}${stage?.title ?? ''}`
    : card.kind === 'story' && !card.blocked ? `📜 ${stageNo(nq!)} · ${nq!.title}`
    : card.kind === 'story' ? `Xong "${need ?? '…'}" trước`
    : card.kind === 'need_level' ? `📜 ${nq!.title}`
    : `${region.name}${nextRegion ? ` · vùng kế${nextLv ? ` cần cấp ${nextLv}` : ''}` : ''}`;
  const kind = card.kind === 'story' && !card.blocked ? 'story' : card.kind === 'resume' ? 'resume' : card.kind;
  const mainClick = () => {
    if (card.kind === 'resume') return void app.resumeMaze(character.id);
    if (card.kind === 'story' && !card.blocked) return app.startStory(character.id, card.quest!.id);
    if (card.kind === 'need_level') {
      setNudge(true);
      return app.toast('Chơi Mê cung tự do để lên cấp');
    }
    setSub({ k: 'main' });
  };
  const nodeClick = (r: (typeof path)[number]) => {
    if (r.id !== region.id || !character.unlockedRegions.includes(r.id)) return pickRegion(r.id);
    const c = nextCard(content, character, r.id, false);
    if (c.kind === 'story' && c.quest && !c.blocked) return app.startStory(character.id, c.quest.id);
    if (c.kind === 'need_level') {
      setNudge(true);
      return app.toast('Chơi Mê cung tự do để lên cấp');
    }
    setSub({ k: 'main' });
  };
  const tutorialShown = region.id === 'forest' && mains[0] && !storyDone(content, character, mains[0]);
  const bossSub = bossLocked ? <><span aria-hidden="true">🔒</span> còn {left} 📜</> : bossDone ? '✓ Săn đồ' : <>⚔ Thanh tẩy{character.level < bossLevel ? <em class="jn-lv"> · Cấp {bossLevel}+</em> : null}</>;
  const bossLong = bossLocked ? `còn ${left} nhiệm vụ chính trước khi tới hang` : bossDone ? 'Đã thanh tẩy — đánh lại để săn đồ boss' : `Thanh tẩy ${region.bossName}${nextRegion ? ` để mở ${nextRegion.name}` : ''}`;

  return (
    <div class="overlay center" ref={ref}>
      <div class="jn" style={jstyle} data-testid="journeys">
        <div class="jn-top">
          <div class="jn-me" aria-label={`${character.name} · Cấp ${character.level}`}>
            <span class="jn-face"><Icon atlas="icons_portraits" frame={portraitOf(character)} size={40} /></span>
            <span><b>{character.name}</b><small>Cấp {character.level}</small></span>
          </div>
          <span class="grow" />
          <button class="btn" data-nav data-testid="journey-race" aria-label={`Đường đua và Nhanh · ${region.name}`} title="🏁 Đường đua · ⏱ Nhanh 3 phút" onClick={onRace}>🏁 <span>Đua</span></button>
          <button class={`btn party-chip ${partyLive ? 'live' : 'idle'}`} data-nav data-testid="journey-party" data-live={partyLive ? '1' : '0'} aria-label={`Chơi cùng bạn · ${region.name}${partyLive ? ' · có bạn đang chờ' : ''}`} title="Chơi cùng bạn" onClick={onParty}>
            <CoopIcon size={26} /> <span>Cùng bạn</span>
            {partyLive && <i class="party-dot" aria-hidden="true" />}
          </button>
          <button class="btn" data-nav data-testid="open-base" aria-label="Căn cứ, Balo, Cửa hàng, Xưởng" onClick={() => void app.openBase(character.id)}>🏰 <span>Căn cứ</span></button>
          <button class="btn close-x inbar" data-nav data-testid="journeys-close" aria-label="Quay lại" onClick={onBack}><span aria-hidden="true">✖</span></button>
        </div>
        <div class="jn-path" data-testid="journey-path">
          {path.map((r, i) => {
            const st = regionState(content, character, r.id, region.id);
            const isDone = !!(r.bossId && character.flags[`boss:${r.bossId}`]);
            const prevDone = i > 0 && !!path[i - 1]!.bossId && !!character.flags[`boss:${path[i - 1]!.bossId}`];
            const nm = mainDoneCount(content, character, r.id);
            const isOpen = character.unlockedRegions.includes(r.id);
            return (
              <button key={r.id} class={`jn-node ${st}${prevDone ? ' after-done' : ''}`} style={{ '--g': r.gateColor, '--gp': i > 0 ? path[i - 1]!.gateColor : r.gateColor } as Record<string, string>} data-nav data-testid={`journey-region-${r.id}`} data-state={st === 'cur' ? 'cur' : isDone ? 'done' : isOpen ? 'open' : 'locked'}
                aria-current={st === 'cur' ? 'true' : undefined} aria-label={`${r.name} · ${lvl(r).toLowerCase()}${isOpen ? ` · cốt truyện ${nm}/8${st === 'cur' ? ' · bấm để vào' : ''}` : ' · khoá'}`} onClick={() => nodeClick(r)}>
                <span class="jn-circ" style={isOpen ? { backgroundImage: thumbUrl(r.id) } : undefined}>
                  {!isOpen && r.bossId && <AtlasSprite group={`boss_${r.bossId}`} names={BOSS_IDLE} size={48} silhouette still />}
                  <i class="jn-badge" aria-hidden="true">{isDone ? '👑' : isOpen ? '📜' : '🔒'}</i>
                </span>
                <span class="jn-nlv">{lvl(r)}</span>
                <span class={`jn-nprog${isDone ? ' ok' : ''}`}>{isOpen ? <>{st === 'cur' ? '▶ ' : ''}📜 {nm}/8{isDone ? ' ✓' : ''}</> : '🔒'}</span>
              </button>
            );
          })}
        </div>
        <div class="jn-body">
          <div class="jn-mainwrap">
          <button class={`jn-main k-${kind === 'resume' ? 'resume' : 'maze'}`} style={{ backgroundImage: `linear-gradient(180deg,#0b0d22cc 0%,#0b0d2255 40%,#0b0d22ee 100%),${thumbUrl(region.id)}` }} data-nav data-autofocus data-testid="journey-next" data-kind={kind}
            aria-label={`${label.replace(/^\S+\s/, '').toLowerCase()} · ${title}`} onClick={mainClick}>
            <span class="jn-mhead">
              <b>{region.name}</b>
              {hint && <span class={`jn-fit${hint.below ? ' below' : ''}`} data-testid="journey-level-hint">{hint.below ? '⚠ hơi khó' : '✓ vừa sức'}</span>}
            </span>
            <span class="jn-gowrap" aria-hidden="true">
              <span class="jn-go">▶</span>
              <span class="jn-mode" data-testid="journey-mode">{modeTag}</span>
            </span>
            <span class="jn-mfoot">
              <small>{label}</small>
              <strong>{title}</strong>
            </span>
          </button>
          <span class="sr-only" data-testid="journey-progress">{done}/{mains.length}</span>
          {tutorialShown && (
            <button class="jn-tut" data-nav data-testid="journey-tutorial" aria-label="Lối Vào · màn làm quen" title="Màn làm sẵn — hợp để làm quen" onClick={() => void app.play(character.id, 'forest_01')}>🎓 Làm quen</button>
          )}
          </div>
          <div class="jn-cards">
            <button class="jn-card" data-nav data-testid="journey-side" aria-label={`Nhiệm vụ phụ · ${side.done} trên ${side.total}${side.fresh ? ` · ${side.fresh} mới` : ''}`} onClick={() => setSub({ k: 'side' })}>
              {side.fresh > 0 && <i class="jn-new" data-testid="journey-side-new">{side.fresh} mới</i>}
              <span class="jn-ico side" aria-hidden="true">◆</span>
              <span class="grow"><b>Nhiệm vụ phụ</b><span class="jn-chips"><small>◆ {side.done}/{side.total}</small><small title="Có thưởng">🎁 thưởng</small></span></span>
              <span class="jn-arrow" aria-hidden="true">▶</span>
            </button>
            <button class={`jn-card${nudge ? ' nudge' : ''}`} style={jstyle} data-nav data-testid="journey-maze" aria-label={`Mê cung tự do · ${region.name}${hint ? ` · gợi ý ${lvl(region).toLowerCase()}${hint.below ? ' · hơi khó, vẫn vào được' : ''}` : ''} · bố cục mới, lên cấp, kiếm đồ, không tính cốt truyện`} onClick={() => setSub({ k: 'diff', target: 'maze' })}>
              <span class="jn-ico maze" aria-hidden="true">🌀</span>
              <span class="grow"><b>Mê cung tự do</b><span class="jn-chips"><small title="Bố cục mới mỗi lần">🎲 mới</small><small title="Lên cấp, kiếm đồ, vàng">💰 đồ</small><small title="Không tính cốt truyện">📜<s>✕</s></small></span></span>
              <span class="jn-arrow" aria-hidden="true">▶</span>
            </button>
            <button class={`jn-card boss${bossLocked ? ' jlocked' : ''}`} data-nav data-testid="journey-boss" aria-disabled={bossLocked} aria-label={`Boss ${region.bossName} · ${bossLong}`} title={`${region.lairName} · ${bossLong}`} onClick={(e) => (bossLocked ? showLock(questsLine(left), e?.currentTarget) : setSub({ k: 'diff', target: 'boss' }))}>
              <span class="jn-ico boss" aria-hidden="true">👑</span>
              <span class="grow"><b>{region.bossName}{bossDone ? ' ✓' : ''}</b><span class="jn-chips"><small>{bossSub}</small></span></span>
              <span class="jn-arrow" aria-hidden="true">{bossLocked ? '🔒' : '▶'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
