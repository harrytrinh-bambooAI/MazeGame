// S98-04 / US-098 nhóm 3, 4, 5: nội dung hai cột. Không cuộn: mỗi cột đo chiều cao rồi chia trang ◀ ▶ riêng (AC-098M-5-1..5-3).
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { paginate, type MapScreenData, type MapStep, type PageSlice } from '@/domain/mapScreen';
import type { MapTierId } from '@/domain/mapLayout';
import { firstFrame, useGroup } from './atlasSprite';
import './mapColumns.css';

/** Ô hình quái / người giao và hình mục Chú ý theo cỡ (MAP-FULL-098 mục 3, 11). */
const ART: Record<MapTierId, { sp: number; nt: number }> = { sm: { sp: 28, nt: 22 }, mid: { sp: 34, nt: 27 }, pad: { sp: 48, nt: 38 }, pc: { sp: 66, nt: 53 } };

/** Một khung atlas đã cắt viền, phóng vừa ô `size`; đứng yên. */
function Fit({ group, name, size }: { group: string; name: string; size: number }) {
  useGroup(group);
  const f = firstFrame(group, name);
  const k = f ? size / Math.max(f.w, f.h) : 0;
  return (
    <span class="mf-art" data-frame={`${group}/${name}`} data-ready={f ? '1' : '0'} aria-hidden="true" style={{ width: `${size}px`, height: `${size}px` }}>
      {f && (
        <span style={{ width: `${f.w * k}px`, height: `${f.h * k}px`, backgroundImage: `url(${f.url})`, backgroundPosition: `${-f.x * k}px ${-f.y * k}px`, backgroundSize: `${f.sheetW * k}px ${f.sheetH * k}px` }} />
      )}
    </span>
  );
}

interface Block {
  key: string;
  head: ComponentChildren;
  rows: ComponentChildren[];
}

/** Một cột chia trang. `sig` đổi (chữ, cỡ) thì đo lại; `start` = dòng phải thấy lúc mở màn. */
function Paged({ blocks, sig, name, start }: { blocks: Block[]; sig: string; name: 'map-info' | 'map-quests'; start?: { key: string; row: number } | undefined }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState('');
  const [done, setDone] = useState<{ key: string; pages: PageSlice[][] } | null>(null);
  const [page, setPage] = useState<number | null>(null);
  const [fonts, setFonts] = useState(0);
  const first = useRef(start); // dòng cần thấy chốt lúc mở màn: tiến độ đổi thì trang không nhảy theo (AC-098M-3-9)
  const key = `${sig}|${size}|${fonts}`;

  // Phông về muộn làm chữ cao khác đi → đo lại.
  useEffect(() => {
    const again = () => setFonts((n) => n + 1);
    void document.fonts?.ready.then(again);
    document.fonts?.addEventListener('loadingdone', again);
    return () => document.fonts?.removeEventListener('loadingdone', again);
  }, []);
  useLayoutEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize(`${el.clientWidth}x${el.clientHeight}`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const measuring = done?.key !== key;
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!measuring || !el.clientHeight) return;
    const heights = [...el.querySelectorAll<HTMLElement>('.mf-sec')].map((sec) => {
      const [head, ...rows] = [...sec.children] as HTMLElement[];
      return { head: head!.offsetHeight, rows: rows.map((r) => r.offsetHeight) };
    });
    const css = getComputedStyle(el);
    const px = (v: string) => parseFloat(css.getPropertyValue(v)) || 0;
    const gap = 2 * px('--gg') + 2;
    let pages = paginate(heights, el.clientHeight, gap);
    if (pages.length > 1) pages = paginate(heights, el.clientHeight - px('--bh') - px('--gg'), gap);
    setDone({ key, pages });
  });

  const pages = done?.pages ?? [];
  // AC-098M-5-2: chưa bấm ◀ ▶ thì đứng ở trang có bước làm tiếp.
  const want = first.current;
  const block = want ? blocks.findIndex((b) => b.key === want.key) : -1;
  const opened = want ? pages.findIndex((pg) => pg.some((s) => s.group === block && want.row >= s.from && want.row < s.to)) : 0;
  const at = Math.min(page ?? Math.max(0, opened), Math.max(0, pages.length - 1));
  // Nút vừa mờ đi mà đang giữ viền sáng thì chuyển sang nút kia (AC-098M-5-9).
  useLayoutEffect(() => {
    const a = document.activeElement as HTMLButtonElement | null;
    if (a?.disabled && a.parentElement && ref.current?.contains(a)) a.parentElement.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
  }, [at]);

  const shown: PageSlice[] = measuring ? blocks.map((b, group) => ({ group, from: 0, to: b.rows.length })) : (pages[at] ?? []);
  return (
    <div class={`mf-paged${measuring ? ' measuring' : ''}`} ref={ref} data-page={at + 1} data-pages={pages.length || 1}>
      <div class="mf-secs" role="list">
        {shown.map((s) => {
          const b = blocks[s.group];
          if (!b) return null;
          return (
            <div class="mf-sec" key={b.key}>
              {b.head}
              {b.rows.slice(s.from, s.to)}
            </div>
          );
        })}
      </div>
      {!measuring && pages.length > 1 && (
        <div class="mf-pager">
          <button type="button" data-nav data-testid={`${name}-prev`} aria-label="Trang trước" disabled={at === 0} onClick={() => setPage(at - 1)}>
            ◀
          </button>
          <span data-testid={`${name}-page`}>
            {at + 1}/{pages.length}
          </span>
          <button type="button" data-nav data-testid={`${name}-next`} aria-label="Trang sau" disabled={at === pages.length - 1} onClick={() => setPage(at + 1)}>
            ▶
          </button>
        </div>
      )}
    </div>
  );
}

/** Người giao → hình: NPC trên map mang cùng `storyId`; Tí Tách dùng icon riêng (MAP-FULL-098 mục 11). */
function GiverArt({ app, giver, size }: { app: App; giver: string; size: number }) {
  if (giver === 'titach') return <Fit group="icons_ui" name="npc_titach" size={size} />;
  const npc = [...app.content.npcs.values()].find((n) => n.storyId === giver);
  return <Fit group={`npc_${npc?.id ?? giver}`} name="idle_down" size={size} />;
}

export function InfoColumn({ app, data, tier }: { app: App; data: MapScreenData; tier: MapTierId }) {
  const { sp, nt } = ART[tier];
  const empty = app.content.mapGuide.empty;
  const row = (key: string, art: ComponentChildren, name: string, line: string, testid: string) => (
    <div class="mf-row" role="listitem" key={key} data-testid={testid}>
      {art}
      <div>
        <b>{name}</b>
        <small>{line}</small>
      </div>
    </div>
  );
  const blocks: Block[] = [
    {
      key: 'foes',
      head: <h3>Quái ở đây</h3>,
      rows: data.foes.length
        ? data.foes.map((f) =>
            row(
              f.id,
              <span class="mf-tile">
                {f.atlas && <Fit group={f.atlas} name="idle_down" size={sp} />}
                {f.elite && <span class="mf-crown" role="img" aria-label="Tinh anh">👑</span>}
              </span>,
              f.name,
              f.line,
              'map-foe',
            ),
          )
        : [<div class="mf-row mf-empty" key="none">{empty.foes}</div>],
    },
    ...(data.notes.length
      ? [
          {
            key: 'notes',
            head: <h3>Chú ý</h3>,
            rows: data.notes.map((n) => {
              const [group = '', frame = ''] = n.frame.split('/');
              return row(n.name, <Fit group={group} name={frame} size={nt} />, n.left ? `${n.name} · còn ${n.left}` : n.name, n.line, 'map-note');
            }),
          },
        ]
      : []),
    ...(data.hold ? [] : [{
      key: 'sides',
      head: <h3>Việc phụ từ map này</h3>,
      rows: [
        ...(data.sides.length
          ? data.sides.map((s) =>
              row(
                s.id,
                <span class="mf-tile">
                  <GiverArt app={app} giver={s.giver} size={sp} />
                </span>,
                s.title,
                s.sub,
                'map-side',
              ),
            )
          : [<div class="mf-row mf-empty" key="none">{empty.sides}</div>]),
        ...(data.lockedSides ? [<div class="mf-row mf-locked" key="locked" data-testid="map-locked-sides">🔒 {data.lockedSides}</div>] : []),
      ],
    }]),
  ];
  return <Paged name="map-info" blocks={blocks} sig={JSON.stringify([tier, data.foes, data.notes, data.sides, data.lockedSides])} />;
}

const MARK: Record<MapStep['state'], [string, string]> = { done: ['✔', 'đã xong'], next: ['▶', 'làm tiếp theo'], open: ['', 'làm được ngay'], lock: ['🔒', 'chưa tới lượt'] };

function StepRow({ step }: { step: MapStep }) {
  const [mark, say] = MARK[step.state];
  // AC-098M-8A-2/8A-3 (H-55): bước khoá hiện chữ mờ; bước dễ lộ truyện hiện câu thay.
  const text = step.state === 'lock' ? (step.altText ?? step.text) : step.text;
  const count = step.target === undefined ? '' : `${step.progress}/${step.target}`;
  return (
    <div class="mf-row" role="listitem" data-testid="map-step" data-state={step.state} data-step={step.id} aria-label={[text, count, say].filter(Boolean).join(', ')}>
      <div class={`mf-st ${step.state}`}>
        <span class="m" aria-hidden="true">{mark}</span>
        <span class="t">{text}</span>
        {count && <span class="k">{count}</span>}
      </div>
    </div>
  );
}

export function QuestColumn({ data, tier }: { data: MapScreenData; tier: MapTierId }) {
  const blocks: Block[] = data.groups.map((g) => ({
    key: g.id,
    head: (
      <div class="mf-q" data-testid="map-group">
        <span>{g.name}</span>
        {g.total > 1 && (
          <span class="n">
            {g.done}/{g.total}
          </span>
        )}
      </div>
    ),
    rows: g.rows.map((r) => <StepRow key={r.id} step={r} />),
  }));
  const next = data.groups.flatMap((g) => g.rows.map((r, row) => ({ key: g.id, row, state: r.state }))).find((r) => r.state === 'next');
  const { stage } = data;
  return (
    <>
      <div class="mf-where" data-testid="map-title">
        {data.title}
        {stage && ` · màn ${stage.no}/${stage.total}`}
      </div>
      {stage && (
        <div class="mf-pips" data-testid="map-pips" aria-hidden="true">
          {Array.from({ length: stage.total }, (_, i) => (
            <i key={i} class={i + 1 < stage.no ? 'd' : i + 1 === stage.no ? 'c' : ''} />
          ))}
        </div>
      )}
      <Paged name="map-quests" blocks={blocks} sig={JSON.stringify([tier, data.groups])} start={next} />
    </>
  );
}
