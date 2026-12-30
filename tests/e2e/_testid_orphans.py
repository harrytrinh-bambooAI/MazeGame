#!/usr/bin/env python3
"""Rà testid: mọi testid dùng trong tests/ phải còn trong src (mồ côi = 0). Chạy từ gốc repo: python3 tests/e2e/_testid_orphans.py"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
src_files = [p for p in (root/'src').rglob('*') if p.suffix in ('.ts', '.tsx', '.js', '.css')] + [root/'index.html', root/'maze-lab.html']
src_text = '\n'.join(p.read_text(errors='ignore') for p in src_files)

def strings_in(expr):
    return [m.group(2) for m in re.finditer(r'''(['"`])((?:(?!\1).)+?)\1''', expr)]

# 1) testid khai báo trong src: mọi chuỗi nằm trong biểu thức sau data-testid= / testid= / dataset['testid'] =
decl = set()
for m in re.finditer(r'''(?:data-)?test[iI]d['"\]]*\s*[:=]\s*(\{?)''', src_text):
    seg = src_text[m.end(): m.end() + 260]
    if m.group(1):  # {…}: lấy tới dấu } cân bằng
        d, j = 1, 0
        while j < len(seg) and d:
            d += (seg[j] == '{') - (seg[j] == '}'); j += 1
        seg = seg[:j]
    else:
        seg = seg.split('\n')[0]
        seg = re.split(r'[;>]', seg)[0]
    decl.update(strings_in(seg))

def to_re(t):
    out, i = '', 0
    while i < len(t):
        if t.startswith('${', i):
            j, d = i + 2, 1
            while j < len(t) and d:
                d += (t[j] == '{') - (t[j] == '}'); j += 1
            out += '.+'; i = j
        else:
            out += re.escape(t[i]); i += 1
    return out
# mẫu động ở bất kỳ chỗ nào trong src (vd id: `trial-${classId}-${cấp}` rồi gán data-testid={t.id})
anyt = {m.group(1) for m in re.finditer(r'`([^`\n]*\$\{[^`\n]*)`', src_text)}
decl |= {t for t in anyt if re.match(r'^[a-z][\w-]*-\$\{', t)}
decl_re = [re.compile('^' + to_re(t) + '$') for t in decl if '${' in t]
decl_lit = {t for t in decl if '${' not in t}

def in_src(tid, mode=''):
    """mode '' = khớp cả; '^' = tiền tố; '$' = hậu tố; '*' = chứa."""
    if mode == '':
        if tid in decl_lit or any(p.match(tid) for p in decl_re): return True
        # id sinh từ bảng (vd quest-door-${id}, bag-${tab}): mẫu động ở src khớp tiền tố cố định
        # id truyền qua hàm (button('…','touch-pause'), slider(…,'vol-music'), bảng tên): chuỗi nguyên văn trong dấu nháy ở src
        return re.search(r'''(['"`])''' + re.escape(tid) + r'''\1''', src_text) is not None
    key = tid
    for t in decl:
        fixed = re.split(r'\$\{', t)
        if mode == '^' and (t.startswith(key) or (len(fixed) > 1 and key.startswith(fixed[0]) and fixed[0])): return True
        if mode == '$' and (t.endswith(key) or key.rstrip('0123456789') in t): return True
        if mode == '*' and key in t: return True
    return False

# Không phải testid thật (đã soát tay 30/12): tên ảnh, tag, requestId, tham số hàm; hoặc ca CHỦ Ý khẳng định phần tử vắng (toHaveCount(0) / count()=0).
EXEMPT = {
  'boss-1': 'tham số load() của trace_api', 'c-set': 'requestId cheat.apply', 'net-off3': 'tag kịch bản lobby_overlap',
  'install-splash': 'tên ảnh chụp', 'install-register': 'tên ảnh chụp', 'install-pause': 'tên ảnh chụp', 'pin-wrong': 'tên ảnh chụp',
  'room-card': 'so tiền tố startsWith, id thật là room-card-<mã>',
  '[data-testid*=chat]': 'khẳng định không có chat (count 0)',
  'bag-auto-equip-switch': 'khẳng định vắng (toHaveCount(0)) — công tắc đã dời sang Cài đặt',
  'journey-next-story': 'khẳng định vắng (toHaveCount(0))', 'journeys-tab-go': 'khẳng định vắng (toHaveCount(0)) — FE-1 bỏ tab',
  'lobby-ready': 'khẳng định vắng (toHaveCount(0)) — không còn nút Sẵn sàng',
}
used = {}  # (mode, id) -> files
for f in sorted((root/'tests').rglob('*.ts')):
    t = f.read_text(errors='ignore')
    for m in re.finditer(r'''getByTestId\(\s*([`'"])(.+?)\1''', t):
        used.setdefault(('', m.group(2)), set()).add(f.name)
    for m in re.finditer(r'''data-testid([~|^$*]?)=\\?["']?([A-Za-z0-9_\-${}.]+)''', t):
        used.setdefault((m.group(1), m.group(2)), set()).add(f.name)
    # chuỗi dạng testid nằm trong mảng/hàm trợ giúp (vd fits(page, panel, ['quicksell-common'])) : token gạch nối đứng một mình trong dấu nháy, có tiền tố testid quen thuộc
    for m in re.finditer(r'''['"]((?:[a-z]+)(?:-[a-z0-9_]+)+)['"]''', t):
        tid = m.group(1)
        if tid in decl_lit or ('', tid) in used or in_src(tid): continue
        # chỉ xét token trông như testid (tiền tố trùng một testid khai báo trong src)
        pre = tid.split('-')[0] + '-'
        if any(d.startswith(pre) for d in decl) and not re.search(r'(?<![\w-])' + re.escape(tid) + r'(?![\w-])', src_text):
            used.setdefault(('?', tid), set()).add(f.name)

orph = []
for (mode, tid), files in sorted(used.items(), key=lambda x: x[0][1]):
    if (tid if not mode in ('^','$','*') else f'[data-testid{mode}={tid}]') in EXEMPT: continue
    if tid.startswith('data-'): continue  # thuộc tính data-evid / data-kb, không phải testid
    if mode in ('', '?'):
        if '${' in tid:
            # mẫu động phía test: phải có ít nhất một id khai báo cùng tiền tố cố định
            pre = tid.split('${')[0]
            if not any(d.startswith(pre) for d in decl): orph.append((tid, files))
        elif not in_src(tid): orph.append((tid, files))
    elif not in_src(tid, mode): orph.append((f'[data-testid{mode}={tid}]', files))
print(f'testid dùng trong tests: {len(used)} · khai báo trong src: {len(decl)} · mồ côi: {len(orph)} · miễn có lý do: {len(EXEMPT)}')
for tid, files in orph: print(f'  {tid}  <- {", ".join(sorted(files))}')
sys.exit(1 if orph else 0)
