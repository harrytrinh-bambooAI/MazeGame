// Bảng cấu hình dữ liệu (kiểm thử, phụ huynh): xem dữ liệu game đang dùng, ghi đè từng file (lưu localStorage, tải lại
// để áp), và xem/sửa/xuất/nhập JSON của nhân vật. Quy tắc gộp: Docs/engineering/CONFIG.md. Thao tác bằng bàn phím như các bảng khác.
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { contentOverrideState, readLocalOverrides, tryContentOverrides, writeLocalOverrides, type RawContent } from '@/content';
import { mergeValue } from '@/content/overrides';
import { useKeyboardNav, useStore } from './hooks';
import './configPanel.css';
import { CloseX } from './closeX';
import './uiShared.css';

type FileKey = keyof RawContent;
type Entry = { path: string[]; item: Record<string, unknown> & { id: string } };

const FILE_HINT: Partial<Record<FileKey, string>> = {
  skills: 'Kỹ năng: tên, mana, hồi chiêu, thông số',
  progression: 'Cấp, đường EXP, mốc mở kỹ năng, sách kỹ năng',
  items: 'Mẫu trang bị: tên, ô, dải cấp',
  itemization: 'Chỉ số trang bị, thuộc tính phụ, giá',
  sets: 'Bộ trang bị & hiệu ứng bộ',
  enemies: 'Quái: máu, công, thủ, EXP, vàng, tốc độ',
  combat: 'Đánh, bẫy, rương, ngày đêm, hồi mana',
  story: 'Nhiệm vụ cốt truyện, lời thoại, NPC',
  quests: 'Hợp đồng lặp: thưởng, độ khó, mẫu',
  shop: 'Cửa hàng: số món, giá quầy',
  loot: 'Rơi đồ: tỉ lệ, boss, rương',
  consumables: 'Bình máu/mana, vật phẩm dùng',
  classes: 'Nghề: chỉ số gốc, tăng theo cấp',
  regions: 'Vùng: tên, khoảng cấp, ngày đêm',
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const hasId = (v: unknown): v is Entry['item'] => isObj(v) && typeof v['id'] === 'string';
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const pretty = (v: unknown) => JSON.stringify(v, null, 2);
const isEmptyOverride = (v: unknown) => v === undefined || (isObj(v) && !Object.keys(v).length) || (Array.isArray(v) && !v.length);

/** Các phần tử có id trong một file (mảng cấp cao, hoặc mảng có id nằm trong object — vd story.quests). */
function entriesOf(data: unknown): Entry[] {
  if (Array.isArray(data)) return data.filter(hasId).map((item) => ({ path: [], item }));
  if (!isObj(data)) return [];
  return Object.entries(data).flatMap(([k, v]) => (Array.isArray(v) && v.length && v.every(hasId) ? v.map((item) => ({ path: [k], item })) : []));
}

const labelOf = (it: Entry['item']) => String(it['name'] ?? it['title'] ?? '');

/** Chặn phím trong ô gõ: mũi tên di chuyển con trỏ (không đổi focus), chữ không lọt xuống game. */
const keepKeys = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') e.stopPropagation();
};

function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Nút mở bảng (đặt trong Cài đặt). */
export function ConfigPanelButton({ app }: { app: App }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button class="btn ghost" data-nav data-testid="config-open" onClick={() => setOpen(true)}>
        Cấu hình dữ liệu (kiểm thử)
      </button>
      {open && <ConfigPanel app={app} onClose={() => setOpen(false)} />}
    </>
  );
}

export function ConfigPanel({ app, onClose }: { app: App; onClose: () => void }) {
  const ref = useKeyboardNav(onClose);
  // Bảng nằm trong Cài đặt: không để phím lọt lên bảng Cài đặt / game phía sau.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const stop = (e: KeyboardEvent) => e.stopPropagation();
    root.addEventListener('keydown', stop);
    return () => root.removeEventListener('keydown', stop);
  }, []);
  const [tab, setTab] = useState<'data' | 'character'>('data');
  const st = contentOverrideState();
  return (
    <div class="overlay center dim config-veil" ref={ref} role="dialog" aria-label="Cấu hình dữ liệu">
      <div class="panel wide config-panel">
        <CloseX onClose={onClose} />
        <div class="row">
          <div class="grow">
            <div class="eyebrow">Kiểm thử · phụ huynh</div>
            <h2>Cấu hình dữ liệu</h2>
          </div>
          <button class="btn ghost" data-nav onClick={onClose}>
            Đóng
          </button>
        </div>
        {st.error ? (
          <pre class="config-msg bad">{st.error}</pre>
        ) : (
          <p class="muted small">
            {st.files.length ? `Đang ghi đè: ${st.files.join(', ')}.` : 'Đang dùng dữ liệu mặc định.'} Thứ tự áp: file
            public/config/overrides.json → ghi đè trong game (dưới đây). Hướng dẫn: Docs/engineering/CONFIG.md.
          </p>
        )}
        <nav class="row">
          <button class={`chip ${tab === 'data' ? 'selected' : ''}`} data-nav onClick={() => setTab('data')}>
            Dữ liệu game
          </button>
          <button class={`chip ${tab === 'character' ? 'selected' : ''}`} data-nav onClick={() => setTab('character')}>
            Dữ liệu nhân vật (JSON)
          </button>
        </nav>
        {tab === 'data' ? <DataTab raw={st.raw} fileLayers={st.layers.slice(0, -1)} /> : <CharacterTab app={app} />}
      </div>
    </div>
  );
}

function DataTab({ raw, fileLayers }: { raw: RawContent; fileLayers: unknown[] }) {
  const keys = Object.keys(raw) as FileKey[];
  const [file, setFile] = useState<FileKey>('skills');
  const [search, setSearch] = useState('');
  const [local, setLocal] = useState(readLocalOverrides);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    setText(local[file] === undefined ? '{}' : pretty(local[file]));
    setMsg(null);
    setSearch('');
  }, [file]);

  const data = raw[file];
  const entries = useMemo(() => entriesOf(data), [data]);
  const q = fold(search.trim());
  const shown = q ? entries.filter((e) => fold(`${e.item.id} ${labelOf(e.item)}`).includes(q)).slice(0, 200) : entries.slice(0, 200);
  const view = useMemo(() => (q ? pretty(shown.map((e) => e.item)) : pretty(data)), [data, q, shown.length]);

  const parse = (): { ok: true; value: unknown } | { ok: false } => {
    try {
      return { ok: true, value: text.trim() ? JSON.parse(text) : {} };
    } catch (e) {
      setMsg({ ok: false, text: `JSON sai cú pháp: ${e instanceof Error ? e.message : String(e)}` });
      return { ok: false };
    }
  };
  const nextLocal = (value: unknown) => {
    const n = { ...local };
    if (isEmptyOverride(value)) delete n[file];
    else n[file] = value;
    return n;
  };
  const check = (): Record<string, unknown> | null => {
    const p = parse();
    if (!p.ok) return null;
    const n = nextLocal(p.value);
    const r = tryContentOverrides(...fileLayers, n); // các file (tên gọi, overrides.json) rồi tới ô ghi đè
    if (r.error) {
      setMsg({ ok: false, text: r.error });
      return null;
    }
    setMsg({ ok: true, text: `Hợp lệ ✓${r.files.length ? ` — sẽ ghi đè: ${r.files.join(', ')}` : ' — không có ghi đè'}.` });
    return n;
  };
  const save = () => {
    const n = check();
    if (!n) return;
    writeLocalOverrides(n);
    setLocal(n);
    location.reload();
  };
  const clearFile = () => {
    if (!confirm(`Xóa ghi đè của file "${file}" rồi tải lại?`)) return;
    const n = { ...local };
    delete n[file];
    writeLocalOverrides(n);
    location.reload();
  };
  const clearAll = () => {
    if (!confirm('Xóa TOÀN BỘ ghi đè trong game rồi tải lại? (file public/config/overrides.json không bị xóa)')) return;
    writeLocalOverrides({});
    location.reload();
  };
  /** Chép phần tử vào ô ghi đè (gộp với nội dung đang có). */
  const copyEntry = (e: Entry) => {
    const p = parse();
    if (!p.ok) return;
    const ov = e.path.length ? { [e.path[0]!]: [e.item] } : [e.item];
    const base = isEmptyOverride(p.value) ? (e.path.length ? {} : []) : p.value;
    setText(pretty(mergeValue(base, ov, file)));
    setMsg({ ok: true, text: `Đã chép "${e.item.id}" — xóa bớt trường không đổi rồi bấm Kiểm tra.` });
  };
  const copyWhole = () => {
    setText(pretty(data));
    setMsg({ ok: true, text: 'Đã chép cả file — chỉ giữ lại trường muốn đổi rồi bấm Kiểm tra.' });
  };

  return (
    <div class="config-grid">
      <section class="config-col">
        <label class="row setting">
          <span class="grow">File dữ liệu</span>
          <select data-nav value={file} onChange={(e) => setFile((e.target as HTMLSelectElement).value as FileKey)}>
            {keys.map((k) => (
              <option key={k} value={k}>
                {k}
                {local[k] !== undefined ? ' •' : ''}
              </option>
            ))}
          </select>
        </label>
        {FILE_HINT[file] && <p class="muted small">{FILE_HINT[file]}</p>}
        {entries.length > 0 ? (
          <>
            <input class="name" data-nav placeholder="Tìm theo id / tên" value={search} onKeyDown={keepKeys} onInput={(e) => setSearch((e.target as HTMLInputElement).value)} />
            <div class="config-entries" role="list">
              {shown.map((e) => (
                <button key={`${e.path.join('.')}:${e.item.id}`} class="config-entry" data-nav title="Chép vào ô ghi đè" onClick={() => copyEntry(e)}>
                  <code>{e.path.length ? `${e.path[0]}/` : ''}{e.item.id}</code> <span class="muted">{labelOf(e.item)}</span>
                </button>
              ))}
              {!shown.length && <p class="muted small">Không có mục khớp.</p>}
            </div>
          </>
        ) : (
          <button class="btn ghost" data-nav onClick={copyWhole}>
            Chép cả file vào ô ghi đè
          </button>
        )}
        <pre class="config-json" tabIndex={0} aria-label="Dữ liệu đang dùng (chỉ xem)">{view}</pre>
      </section>
      <section class="config-col">
        <h3>Ghi đè “{file}”</h3>
        <p class="muted small">
          Mảng có <code>id</code>: chỉ ghi <code>{'{"id": …, trường đổi}'}</code>; id mới = thêm; <code>"_remove": true</code> = xóa. Object: chỉ ghi khóa cần đổi. Mảng không có id: ghi lại cả mảng.
        </p>
        <textarea class="config-text" data-nav spellcheck={false} value={text} onKeyDown={keepKeys} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
        {msg && <pre class={`config-msg ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</pre>}
        <div class="row wrap">
          <button class="btn ghost" data-nav onClick={() => void check()}>
            Kiểm tra
          </button>
          <button class="btn primary" data-nav onClick={save}>
            Lưu & tải lại
          </button>
          <button class="btn ghost" data-nav disabled={local[file] === undefined} onClick={clearFile}>
            Xóa ghi đè file này
          </button>
          <button class="btn ghost" data-nav disabled={!Object.keys(local).length} onClick={clearAll}>
            Xóa toàn bộ ghi đè
          </button>
        </div>
      </section>
    </div>
  );
}

function CharacterTab({ app }: { app: App }) {
  const characters = useStore(app.store, (s) => s.characters);
  const current = useStore(app.store, (s) => s.charId);
  const [charId, setCharId] = useState(current ?? characters[0]?.id ?? '');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const err = (e: unknown) => setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) });

  const load = useCallback(async () => {
    if (!charId) return setText('');
    try {
      setText(await app.service.exportCharacter(charId));
      setMsg(null);
    } catch (e) {
      err(e);
    }
  }, [charId]);
  useEffect(() => void load(), [load]);

  const check = async (t = text) => {
    try {
      const r = await app.service.checkCharacter(t);
      setMsg({ ok: true, text: `Hợp lệ ✓ — ${r.replaces ? 'sẽ thay dữ liệu' : 'sẽ thêm nhân vật mới'} "${r.name}".` });
      return r;
    } catch (e) {
      err(e);
      return null;
    }
  };
  const save = async (t = text) => {
    const r = await check(t);
    if (!r) return;
    const q = r.replaces ? `Thay toàn bộ dữ liệu của "${r.name}" bằng JSON này? (Game tự sao lưu trước khi ghi.)` : `Thêm nhân vật mới "${r.name}"?`;
    if (!confirm(q)) return;
    try {
      await app.service.importCharacter(t);
      location.reload();
    } catch (e) {
      err(e);
    }
  };
  const exportFile = () => {
    const name = characters.find((c) => c.id === charId)?.name ?? 'nhan-vat';
    download(`me-cung-anh-sang-${fold(name).replace(/[^a-z0-9]+/g, '-')}.json`, text);
  };
  const importFile = async (f: File | undefined) => {
    if (!f) return;
    const t = await f.text();
    setText(t);
    await save(t);
    if (fileRef.current) fileRef.current.value = '';
  };

  if (!characters.length) return <p class="muted">Chưa có nhân vật nào — tạo nhân vật trước, hoặc nhập file JSON.</p>;
  return (
    <div class="config-col">
      <div class="row wrap">
        <label class="row setting grow">
          <span>Nhân vật</span>
          <select data-nav value={charId} onChange={(e) => setCharId((e.target as HTMLSelectElement).value)}>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · cấp {c.level}
              </option>
            ))}
          </select>
        </label>
        <button class="btn ghost" data-nav disabled={!text} onClick={exportFile}>
          Xuất file .json
        </button>
        <button class="btn ghost" data-nav onClick={() => fileRef.current?.click()}>
          Nhập file .json…
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => void importFile((e.target as HTMLInputElement).files?.[0])} />
      </div>
      <p class="muted small">
        Gồm character, items, stacks (bình/nguyên liệu/trang sách), grants (thưởng đã nhận), sales, shops, mazes. Cùng id → thay nhân vật đó; id mới → thêm nhân vật. Sổ giao dịch giữ nguyên.
      </p>
      <textarea class="config-text tall" data-nav spellcheck={false} value={text} onKeyDown={keepKeys} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
      {msg && <pre class={`config-msg ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</pre>}
      <div class="row wrap">
        <button class="btn ghost" data-nav onClick={() => void check()}>
          Kiểm tra
        </button>
        <button class="btn primary" data-nav onClick={() => void save()}>
          Lưu
        </button>
        <button class="btn ghost" data-nav onClick={() => void load()}>
          Hoàn tác (đọc lại)
        </button>
      </div>
    </div>
  );
}
