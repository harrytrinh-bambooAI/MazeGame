#!/usr/bin/env python3
"""K-251231-917 (S99-03): số Người Gọi Thú [TẠM]. `goithu.py --emit` ghi JSON + bảng; `goithu.py` kiểm.
`--src <thư mục content/data của rc/0.9.9>` để in sát thương mỗi giây so Pháp Sư / Xạ thủ.
`--code <git ref>` (mặc định origin/rc/0.9.9): dò tên hành vi / tham số / loại thú lạ so với mã."""
import json, sys, re, pathlib, subprocess

HERE = pathlib.Path(__file__).parent
OUT = HERE / 'goithu-content.json'
DOC = HERE.parent / 'GOI-THU-SKILL-NUMBERS.md'
WEAPONS = ['whistle', 'beaststaff', 'vinewhip']          # dạng a / b / c
WNAME = {'whistle': 'Còi', 'beaststaff': 'Trượng', 'vinewhip': 'Roi'}

def P(mul, spd, rng, rad, **kw):   # thú chớp
    return dict(damageMul=mul, projectileSpeed=spd, rangeTiles=rng, radius=rad, **kw)

# (line, level, tên, manaCost a, cooldownMs a, behavior, desc, [params a, b, c])
SKILLS = [
 ('sinhvat', 10, 'Gọi Sói', 16, 5000, 'beast_rush', 'Sói lao cắn quái gần nhất.', [
   P(2.0, 640, 7, 10), P(2.4, 440, 7, 16), P(1.8, 520, 7, 12, stunMs=600)]),
 ('thucvat', 10, 'Roi Dây', 14, 5000, 'slow_zone', 'Dây leo trói quái một giây.', [
   dict(aheadTiles=3, radius=80, durationMs=1000, slowMul=1, stunMs=1000, damageMul=1.8),
   dict(aheadTiles=2.5, radius=112, durationMs=1000, slowMul=1, stunMs=1000, damageMul=1.8),
   dict(aheadTiles=1.5, radius=80, durationMs=1300, slowMul=1, stunMs=1300, damageMul=1.8)]),
 ('sinhvat', 20, 'Gọi Chim Sáng', 18, 8000, 'beast_call', 'Chim bay quanh, đánh dấu quái.', [
   dict(damageMul=0, durationMs=8000, radius=192),
   dict(damageMul=0, durationMs=8000, radius=256),
   dict(damageMul=0, durationMs=8000, radius=160, rootMs=800)]),
 ('thucvat', 20, 'Dây Trói Lan', 20, 7000, 'bounce_shot', 'Dây trói lan sang quái kề.', [
   P(1.2, 560, 7, 11, bounces=2, bounceMul=1.0, bounceRangeTiles=3, stunMs=1200),
   P(1.2, 440, 7, 14, bounces=3, bounceMul=1.0, bounceRangeTiles=3, stunMs=1000),
   P(1.1, 520, 6, 11, bounces=2, bounceMul=1.0, bounceRangeTiles=2.5, stunMs=1600)]),
 ('sinhvat', 30, 'Gọi Gấu Giữ Quái', 24, 10000, 'beast_call', 'Gấu đứng chắn, kéo quái lại.', [
   dict(damageMul=0, intervalMs=500, durationMs=5000, radius=160, aheadTiles=2.5, pull=200),
   dict(damageMul=0, intervalMs=500, durationMs=5000, radius=208, aheadTiles=2.5, pull=240),
   dict(damageMul=0, intervalMs=500, durationMs=5000, radius=144, aheadTiles=2, pull=200, stunMs=200)]),
 ('thucvat', 30, 'Thú Cây Nở', 24, 9000, 'beast_call', 'Thú cây trói quái, hồi máu bạn.', [
   dict(aheadTiles=2.5, radius=128, durationMs=3000, stunMs=1200, damageMul=1.0, healTeamPct=0.01, healEveryMs=500),
   dict(aheadTiles=2, radius=176, durationMs=3000, stunMs=1000, damageMul=1.0, healTeamPct=0.01, healEveryMs=500),
   dict(aheadTiles=1.5, radius=112, durationMs=3000, stunMs=1800, damageMul=0.9, healTeamPct=0.01, healEveryMs=500)]),
 ('sinhvat', 40, 'Bầy Sói', 34, 14000, 'beast_rush', 'Bầy sói lao, sói con theo.', [
   P(1.4, 640, 7, 12, count=3, cubMul=0.7),
   P(1.6, 440, 7, 16, count=3, cubMul=0.8),
   P(1.2, 520, 7, 12, count=3, cubMul=0.6, stunMs=600)]),
 ('thucvat', 40, 'Rừng Thú', 34, 14000, 'beast_call', 'Rừng mọc, thú cây trói quái.', [
   dict(damageMul=0.8, intervalMs=1000, durationMs=5000, radius=176, aheadTiles=3, stunMs=500),
   dict(damageMul=0.8, intervalMs=1000, durationMs=5000, radius=224, aheadTiles=2.5, stunMs=400),
   dict(damageMul=0.75, intervalMs=1000, durationMs=5000, radius=160, aheadTiles=1.5, stunMs=700)]),
 ('sinhvat', 50, 'Gọi Thú Lớn', 44, 20000, 'beast_call', 'Hổ lớn đứng đánh cùng bé.', [
   dict(damageMul=0.9, intervalMs=800, durationMs=8000, radius=112, aheadTiles=2.5),
   dict(damageMul=1.9, intervalMs=1600, durationMs=8000, radius=144, aheadTiles=2.5),
   dict(damageMul=1.0, intervalMs=1000, durationMs=8000, radius=112, aheadTiles=1.5, stunMs=300)]),
 ('thucvat', 50, 'Cây Sinh Mệnh', 44, 20000, 'beast_call', 'Cây lớn hồi máu, trói quái.', [
   dict(aheadTiles=2, radius=192, durationMs=6000, stunMs=1500, damageMul=3.0, healTeamPct=0.01, healEveryMs=500),
   dict(aheadTiles=1, radius=256, durationMs=6000, stunMs=1200, damageMul=3.0, healTeamPct=0.01, healEveryMs=500),
   dict(aheadTiles=1.5, radius=160, durationMs=6000, stunMs=2200, damageMul=3.0, healTeamPct=0.01, healEveryMs=500)]),
]
SUMMON = {'Gọi Chim Sáng': 'bird', 'Gọi Gấu Giữ Quái': 'bear', 'Thú Cây Nở': 'treant', 'Rừng Thú': 'grove', 'Gọi Thú Lớn': 'tiger', 'Cây Sinh Mệnh': 'lifetree'}
LINE_ELEMENT = {'sinhvat': 'sinhvat'}   # thucvat: không có trong combat.elements.cycle, để vắng

def build():
    skills, variants = [], []
    for line, lv, name, mana, cd, beh, desc, forms in SKILLS:
        base_id = f'kit_beastmaster_{line}_{lv}'
        for i, w in enumerate(WEAPONS):
            m = mana + (2 if i else 0)
            c = round(cd * [1, 1.1, 1.08][i] / 100) * 100
            params = dict(forms[i], fx=base_id)
            if name in SUMMON: params['summon'] = SUMMON[name]
            if beh == 'beast_call' and i: params['form'] = i
            s = {'id': base_id + ('' if i == 0 else f'_{w}'), **({'element': LINE_ELEMENT[line]} if line in LINE_ELEMENT else {}),
                 'classId': 'beastmaster', 'name': name + ('' if i == 0 else f' {WNAME[w]}'), 'line': line, 'level': lv, 'kitOnly': True,
                 'key': 'K', 'unlock': f'kit_{lv}', 'manaCost': m, 'cooldownMs': c, 'castMs': 300, 'behavior': beh,
                 'params': params, 'desc': desc, 'descShort': desc}
            if i: s.update(weapon=w, counterpart=base_id)
            (variants if i else skills).append(s)
    wolf = skills[0]
    intro = {'id': 'wolf_call_intro', 'classId': 'beastmaster', 'name': 'Gọi Sói · Nhập môn', 'key': 'K', 'unlock': 'skill_k_intro',
             'manaCost': 12, 'cooldownMs': 4500, 'castMs': 300, 'behavior': 'power_shot', 'element': 'sinhvat', 'art': wolf['id'],
             'params': P(round(wolf['params']['damageMul'] * 0.85, 2), 640, 6, 10, fx=wolf['id']),
             'desc': 'Sói nhỏ lao cắn quái.', 'descShort': 'Sói lao cắn.'}
    cls = {'id': 'beastmaster', 'baseStats': {'hp': 90, 'mana': 100, 'atk': 14, 'def': 4}, 'growth': {'hp': 10, 'mana': 8, 'atk': 3, 'def': 0.9},
           'baseSpeed': 205, 'manaRegen': 3, 'hpRegenPct': 0, 'cdr': 0.1, 'crit': {'rate': [0.05, 0.05], 'mul': [1.5, 1.5]},
           'pierce': False, 'basicMul': 1, 'lines': [{'id': 'sinhvat', 'name': 'Sinh Vật'}, {'id': 'thucvat', 'name': 'Thực vật'}]}
    combat = {
     'ranged.whistle': {'windupMs': 214, 'recoverMs': 214, 'moveFactor': 0.45, 'projectileSpeed': 480, 'rangeTiles': 5, 'radius': 9, 'damageMul': 1.2, 'beastEvery': 3, 'beastMul': 0.9, 'fx': 'whistle_wave'},
     'ranged.beaststaff': {'windupMs': 400, 'recoverMs': 400, 'moveFactor': 0.3, 'projectileSpeed': 400, 'rangeTiles': 5, 'radius': 9, 'damageMul': 2.9, 'fx': 'light_orb', 'aoeRadius': 64, 'aoeMul': 1},
     'vinewhip': {'range': 192, 'arcDeg': 100, 'windupMs': 400, 'recoverMs': 450, 'moveFactor': 0.35, 'knockback': 120, 'hitstopMs': 60, 'damageMul': 3.1, 'rootMs': 500},
    }
    def aux(node, name, mana, cd, beh, params, desc, **kw):
        i = f'tal_beastmaster_{node.replace(".", "_")}'
        return {'id': i, 'classId': 'beastmaster', 'name': name, 'key': 'L', 'unlock': 'talent_aux', 'manaCost': mana, 'cooldownMs': cd, 'castMs': 300,
                'behavior': beh, 'params': dict(params, fx=i), 'desc': desc, 'descShort': desc, **kw}
    talents = [
        aux('he1.f0', 'Gấu Chắn', 22, 9000, 'beast_call', dict(summon='bear', aheadTiles=2, radius=104, durationMs=4000, intervalMs=500, pull=200, damageMul=0),
            'Gấu đứng chắn, kéo quái lại.', element='sinhvat'),
        aux('he1.f1', 'Dây Siết', 22, 9000, 'slow_zone', dict(aheadTiles=2, radius=80, durationMs=3000, slowMul=1, stunMs=3000),
            'Dây leo trói quái ba giây.'),
    ]
    return {'_note': 'K-251231-917 / 925: mọi số [TẠM]', 'talents.json:aux': talents, 'classKit.classes': [cls], 'classKit.skills': skills,
            'classKit.weaponSkills': variants, 'skills.json': [intro], 'combat.json': combat}

FX_SKIP = {'fx', 'summon'}
def beats(p):   # số nhịp thật trong sim: nhịp đầu 200 ms rồi mỗi intervalMs; không nhịp = mỗi quái 1 lần
    if 'waves' in p: return p['waves']   # chiêu `rain` của nghề cũ (dùng ở phần ước)
    return p['durationMs'] // p['intervalMs'] if p.get('intervalMs') else 1
def total_mul(p):
    return p['count'] * (p['damageMul'] + p['cubMul']) if p.get('count') else p.get('damageMul', 0) * beats(p)
def rows(d):
    all_ = sorted(d['classKit.skills'] + d['classKit.weaponSkills'], key=lambda s: (s['level'], s['line'] != 'sinhvat', WEAPONS.index(s.get('weapon', 'whistle'))))
    out = []
    for s in d['skills.json'] + all_:
        p = s['params']
        hits = beats(p) if p.get('damageMul', 0) else 0
        if p.get('count'): hits = p['count'] * 2
        if p.get('bounces'): hits = 1
        total = round(total_mul(p), 2)
        reach = p.get('rangeTiles') or (p['aheadTiles'] if 'aheadTiles' in p else 0)
        r = p.get('radius', 0)
        life = f"{p['durationMs']} ms" if 'durationMs' in p else f"bay ≤ {round(reach * 64 / p['projectileSpeed'] * 1000)} + tan ≤ 300 ms"
        eff = []
        if p.get('stunMs'): eff.append(f"trói {p['stunMs']} ms" + (' mỗi đợt' if p.get('intervalMs') else ''))
        if p.get('rootMs'): eff.append(f"trói {p['rootMs']} ms khi đánh dấu")
        if p.get('summon') == 'bird': eff.append('đánh dấu, soi ẩn')
        if p.get('pull'): eff.append(f"kéo {p['pull']} px/s")
        if p.get('bounces'): eff.append(f"lan {p['bounces']} quái trong {p['bounceRangeTiles']} ô")
        if p.get('cubMul'): eff.append(f"{p['count']} sói × {p['damageMul']} + {p['count']} sói con × {p['cubMul']}")
        heal = f"{round(p['healTeamPct'] * p['durationMs'] / p['healEveryMs'] * 100)} % máu tối đa" if p.get('healTeamPct') else '0'
        out.append(f"| `{s['id']}` | {s['name']} | {total} | {hits} | {reach or '0'} | {r} | {life} | {s['manaCost']} | {s['cooldownMs']} | {'; '.join(eff) or 'không'} | {heal} |")
    return out

def check(d):
    err = []
    base, var = d['classKit.skills'], d['classKit.weaponSkills']
    cells = {(s['line'], s['level'], s.get('weapon', 'whistle')): s for s in base + var}
    miss = [(l, v, w) for l in ('sinhvat', 'thucvat') for v in (10, 20, 30, 40, 50) for w in WEAPONS if (l, v, w) not in cells]
    if len(d['skills.json']) != 1: miss.append('nhập môn')
    types = {'id': str, 'classId': str, 'name': str, 'key': str, 'unlock': str, 'manaCost': int, 'cooldownMs': int, 'castMs': int, 'behavior': str, 'params': dict, 'desc': str}
    for s in base + var + d['skills.json']:
        for k, t in types.items():
            if not isinstance(s.get(k), t): err.append(f"{s['id']}: {k} sai kiểu hoặc trống")
        for k, v in s['params'].items():
            if not isinstance(v, str if k in FX_SKIP else (int, float)): err.append(f"{s['id']}: params.{k}")
        if 'damageMul' not in s['params']: err.append(f"{s['id']}: thiếu damageMul")
        if len(s['desc'].split()) > 12 or 'giết' in s['desc']: err.append(f"{s['id']}: desc")
    if len({s['id'] for s in base + var}) != 30: err.append('id trùng')
    env = {10: ((12, 20), (3400, 9200), (1.8, 4.4)), 20: ((15, 24), (3800, 9200), (0.8, 5.7)), 30: ((17, 31), (6000, 11500), (0.9, 5.0)),
           40: ((26, 40), (11900, 16100), (3.6, 10.5)), 50: ((30, 51), (17000, 25300), (3.0, 14.0))}
    for s in base + var:
        (m, c, dm), p = env[s['level']], s['params']
        total = total_mul(p)
        if not m[0] <= s['manaCost'] <= m[1]: err.append(f"{s['id']}: mana ngoài biên")
        if not c[0] <= s['cooldownMs'] <= c[1]: err.append(f"{s['id']}: hồi ngoài biên")
        if total and not dm[0] <= round(total, 2) <= dm[1]: err.append(f"{s['id']}: sát thương {total} ngoài biên")
        if p.get('intervalMs') and p['durationMs'] % p['intervalMs']: err.append(f"{s['id']}: nhịp không chia hết thời gian")
        if p.get('healEveryMs') and p['healEveryMs'] != 500: err.append(f"{s['id']}: nhịp hồi ≠ 500 (Dược Sĩ)")
        if s['behavior'] == 'beast_call' and p.get('form', 0) != WEAPONS.index(s.get('weapon', 'whistle')): err.append(f"{s['id']}: form")
        if p.get('count') and p['count'] * 2 + 2 > 8: err.append(f"{s['id']}: > 8 đòn (gồm nút Sói Đàn)")
        if s.get('counterpart'):
            a = next(x for x in base if x['id'] == s['counterpart'])
            if s['manaCost'] - a['manaCost'] > 2 or s['cooldownMs'] > a['cooldownMs'] * 1.15: err.append(f"{s['id']}: khuôn a/b/c")
    i, a = d['skills.json'][0], base[0]
    if abs(i['params']['damageMul'] - 0.85 * a['params']['damageMul']) > 1e-9: err.append('nhập môn ≠ 0,85')
    if (i['manaCost'], i['cooldownMs']) != (12, 4500): err.append('nhập môn mana / hồi ≠ 12 / 4500')
    return miss, err

# ---- ước sát thương mỗi giây: 1 quái đứng yên, không đồ, không cây, 3 chiêu tốt nhất, kỳ vọng chí mạng ----
def dps(cls, skills, level, basic, mul=1.0, atk_speed=1.0):
    atk = cls['baseStats']['atk'] + cls['growth']['atk'] * (level - 1)
    lerp = lambda p: p[0] + (p[1] - p[0]) * (level - 1) / 49
    crit = 1 + lerp(cls['crit']['rate']) * (lerp(cls['crit']['mul']) - 1)
    tot = lambda s: total_mul({'damageMul': 0, 'cubMul': 0, **s['params']})
    avail = [(tot(s) / (s['cooldownMs'] * (1 - cls['cdr']) / 1000), s['manaCost'] / (s['cooldownMs'] * (1 - cls['cdr']) / 1000)) for s in skills if s['level'] <= level]
    from itertools import combinations
    best = 0
    for k in (1, 2, 3):
        for c in combinations(avail, k):
            use = sum(x[1] for x in c)
            best = max(best, sum(x[0] for x in c) * min(1, cls['manaRegen'] / use if use else 1))
    return atk * mul * crit * (basic * atk_speed + best)

def estimate(d, src):
    kit = json.load(open(f'{src}/classKit.json'))
    cb = json.load(open(f'{src}/combat.json'))
    cls = {c['id']: c for c in kit['classes']}
    per = lambda w: w['damageMul'] / ((w['windupMs'] + w['recoverMs']) / 1000)
    of = lambda c: [s for s in kit['skills'] if s['classId'] == c]
    c = d['combat.json']; w = c['ranged.whistle']
    basics = {'whistle': (w['damageMul'] + w['beastMul'] / w['beastEvery']) / 0.428, 'beaststaff': per(c['ranged.beaststaff']), 'vinewhip': per(c['vinewhip'])}
    me = d['classKit.classes'][0]
    print('| Cấp | Pháp Sư | Xạ thủ | Còi | % Pháp Sư | Trượng | % | Roi | % | Giờ so đối chứng (Còi / Trượng / Roi) |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    worst = []
    for lv in (10, 20, 30, 40, 50):
        mg = dps(cls['mage'], of('mage'), lv, per(cb['ranged']['wand']), 2.0)
        rg = dps(cls['ranger'], of('ranger'), lv, per(cb['ranged']['bow']), 0.85, 1.3)
        vals = [dps(me, [s for s in d['classKit.skills'] + d['classKit.weaponSkills'] if s.get('weapon', 'whistle') == k], lv, basics[k]) for k in WEAPONS]
        time = [(mg + rg) / 2 / v - 1 for v in vals]
        print(f"| {lv} | {mg:.0f} | {rg:.0f} | " + ' | '.join(f"{v:.0f} | {v / mg:.0%}" for v in vals) + ' | ' + ' / '.join(f"{t:+.0%}" for t in time) + ' |')
        worst += [(v / mg, t) for v, t in zip(vals, time)]
    print(f"dps {min(a for a, _ in worst):.0%}..{max(a for a, _ in worst):.0%} Pháp Sư · giờ tối đa {max(t for _, t in worst):+.0%}")

# ---- dò tên so với mã ----
# Tham số bảng cần nhưng mã ở --code CHƯA đọc (GT-3 thêm): báo riêng, không tính là lạ. Mã đọc được rồi thì tự hết khỏi danh sách.
CHUA_CO = {'beastEvery': 'đòn thường Còi (GT-3)', 'beastMul': 'đòn thường Còi (GT-3)', 'rootMs': 'meleeSwing của Roi (TECH-099 5.2, GT-3)'}
def code_names(d, ref):
    show = lambda path: subprocess.run(['git', '-C', str(HERE), 'show', f'{ref}:{path}'], capture_output=True, text=True, check=True).stdout
    ts, beasts, schemas = show('src/sim/skills.ts'), show('src/sim/beasts.ts'), show('src/content/schemas.ts')
    keys = lambda body: set(re.findall(r"num\(s, '(\w+)'", body) + re.findall(r"s\.params\['(\w+)'\]", body) + re.findall(r"s\.params\.(\w+)", body))
    helper = lambda name: keys(re.search(r'const %s = .*?(?=\nconst |\n/\*\*)' % name, ts, re.S).group(0))
    beh = {}
    for name, body in re.findall(r"^registerSkill\('(\w+)', \{(.*?)^\}\);", ts, re.S | re.M):
        beh[name] = keys(body)
        if re.search(r'\bmods\(s\)', body): beh[name] |= helper('mods') | helper('poisonMods')
        elif 'poisonMods(s)' in body: beh[name] |= helper('poisonMods')
    kinds = re.findall(r"'(\w+)'", re.search(r'BEAST_KINDS = \[(.*?)\]', beasts).group(1))
    ranged = set(re.findall(r'^      (\w+):', re.search(r'  ranged: z\.record\((.*?)\n  \),', schemas, re.S).group(1), re.M))
    melee = set(re.findall(r'^  (\w+):', re.search(r'const meleeSwing = z\.object\(\{(.*?)\n\}\);', schemas, re.S).group(1), re.M))
    la, cho = [], set()
    for s in d['classKit.skills'] + d['classKit.weaponSkills'] + d['skills.json'] + d['talents.json:aux']:
        if s['behavior'] not in beh: la.append(f"{s['id']}: hành vi {s['behavior']}"); continue
        la += [f"{s['id']}: tham số {k}" for k in s['params'] if k != 'fx' and k not in beh[s['behavior']]]
        if 'summon' in s['params'] and s['params']['summon'] not in kinds: la.append(f"{s['id']}: loại thú {s['params']['summon']}")
        if s['behavior'] == 'beast_call' and 'summon' not in s['params']: la.append(f"{s['id']}: beast_call thiếu summon")
    for name, w in d['combat.json'].items():
        for k in w:
            if k in (ranged if name.startswith('ranged.') else melee): continue
            if k in CHUA_CO: cho.add(k)
            else: la.append(f'combat.{name}: {k}')
    return la, cho

d = build()
if '--emit' in sys.argv:
    OUT.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print('\n'.join(rows(d)))
miss, err = check(json.loads(OUT.read_text()))
if json.loads(OUT.read_text()) != d: err.append('JSON ≠ script')
if DOC.exists():
    doc = DOC.read_text()
    err += [f'doc thiếu dòng: {r.split("|")[1].strip()}' for r in rows(d) if r not in doc]
ref = sys.argv[sys.argv.index('--code') + 1] if '--code' in sys.argv else 'origin/rc/0.9.9'
la, cho = code_names(json.loads(OUT.read_text()), ref)
if '--src' in sys.argv: estimate(d, sys.argv[sys.argv.index('--src') + 1])
print(f'ô thiếu: {len(miss)} · vi phạm: {len(err)} · tên lạ: {len(la)} · dòng kiểm: {len(rows(d))} · mã: {ref}')
print('mã chưa có (chờ): ' + (', '.join(f'{k} = {CHUA_CO[k]}' for k in sorted(cho)) or 'không'))
for e in (err + la)[:20]: print(' ', e)
sys.exit(1 if miss or err or la else 0)
