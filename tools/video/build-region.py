#!/usr/bin/env python3
"""Dựng video vùng (walkthrough cho trẻ) từ cảnh quay LAN 3 người + kịch bản của BA.
Dùng: python3 tools/video/build-region.py <village|forest|crystal_mine|mist_swamp|gear_citadel|sun_moon_castle|all>
Vào : <ROOT>/raw/<vùng>/markers-<maze|boss>.json + *.webm ; <ROOT>/script/<vùng>.json (intro, segments, pauses, outro)
Ra  : <ROOT>/<NN>-<vùng>.mp4 (1920x1080 h264 + aac + mov_text), narration_<vùng>.json
TTS : Google Cloud TTS vi-VN-Chirp3-HD-Charon, speakingRate 0.9. Khoá API đọc lúc chạy từ tệp khoá, KHÔNG in / log / chép đi đâu.
      Chỉ văn bản lời thoại được gửi lên API; mp3 cache theo hash trong <ROOT>/tts_cache. API lỗi thì dừng, không đổi dịch vụ.
Bố cục: Bơ lớn bên trái, Sữa + Kem xếp dọc bên phải, nhãn tên; phụ đề cháy vào hình; nhãn phím keycap; thẻ dừng hình (pause):
        nền tối + khoanh sáng + mũi tên, icon trước, chữ lớn, bước 1-2-3, "Bé thử nhé", giữ >= 4 s và >= lời + 1,5 s.
Phiên bản: v1.01 · 2026-12-25 (v1.01: mốc cơ chế THẬT có toạ độ vật thể → vòng sáng khoanh đúng; thẻ chiêu khớp đúng phím K/L/Space; thẻ boss khoanh đúng boss)
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request, urllib.error
from PIL import Image, ImageDraw, ImageFont

ROOT = os.environ.get('OUT', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.01')
SCRIPT_DIR = os.environ.get('SCRIPT_DIR', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.00/script')
KEYFILE = '/Users/harry/IdeaProjects/Retail-Inventory/.claude/secrets/gcloud_tts_key.local'
VOICE, RATE = 'vi-VN-Chirp3-HD-Charon', 0.9
ORDER = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']
NAMES = {'village': 'Làng Đom Đóm', 'forest': 'Rừng Đom Đóm', 'crystal_mine': 'Mỏ Pha Lê', 'mist_swamp': 'Đầm Lầy Sương', 'gear_citadel': 'Thành Cổ Bánh Răng', 'sun_moon_castle': 'Lâu Đài Nhật Nguyệt'}
TINT = {'village': (60, 120, 90), 'forest': (30, 110, 60), 'crystal_mine': (70, 70, 150), 'mist_swamp': (70, 110, 110), 'gear_citadel': (140, 100, 50), 'sun_moon_castle': (120, 80, 150)}
HEROES = [('bo', 'Bơ', 'Xạ thủ', '🏹'), ('sua', 'Sữa', 'Hộ vệ', '🛡️'), ('kem', 'Kem', 'Pháp sư', '🔮')]
W, H = 1920, 1080
PANE = {'bo': (20, 64, 1280, 720), 'sua': (1320, 64, 580, 326), 'kem': (1320, 398, 580, 326)}
FB = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
FR = '/System/Library/Fonts/Supplemental/Arial.ttf'
FE = '/System/Library/Fonts/Apple Color Emoji.ttc'
TMP = os.path.join(ROOT, 'tmp_build')
_key = None


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit('LỆNH LỖI: ' + ' '.join(cmd[:3]) + '\n' + r.stderr[-800:])
    return r.stdout


def dur(f):
    return float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).strip())


def font(s, bold=True):
    return ImageFont.truetype(FB if bold else FR, s)


# ---------- TTS ----------
def api_key():
    global _key
    if _key is None:
        raw = open(KEYFILE).read()
        m = re.search(r'AIza[0-9A-Za-z_\-]{30,}', raw)
        _key = m.group(0) if m else raw.strip().split('=')[-1].strip()
    return _key


def voice(text):
    """Trả về đường dẫn mp3 (cache theo hash của giọng + tốc độ + văn bản)."""
    h = hashlib.sha1(f'{VOICE}|{RATE}|{text}'.encode()).hexdigest()[:20]
    os.makedirs(os.path.join(ROOT, 'tts_cache'), exist_ok=True)
    f = os.path.join(ROOT, 'tts_cache', h + '.mp3')
    if os.path.exists(f):
        return f
    body = json.dumps({'input': {'text': text}, 'voice': {'languageCode': 'vi-VN', 'name': VOICE}, 'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': RATE}}).encode()
    rq = urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', data=body, headers={'x-goog-api-key': api_key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(rq, timeout=60) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        msg = ''
        try:
            msg = json.load(e).get('error', {}).get('message', '')[:200]
        except Exception:
            pass
        sys.exit(f'TTS LỖI HTTP {e.code}: {msg} (dừng, không đổi dịch vụ)')
    except Exception as e:  # không in URL / khoá
        sys.exit(f'TTS LỖI: {type(e).__name__} (dừng, không đổi dịch vụ)')
    open(f, 'wb').write(base64.b64decode(d['audioContent']))
    return f


# ---------- vẽ ----------
_emoji_cache = {}


def emoji(ch, size):
    k = (ch, size)
    if k not in _emoji_cache:
        im = Image.new('RGBA', (220, 220), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((10, 10), ch, font=ImageFont.truetype(FE, 160), embedded_color=True)
        bb = im.getbbox()
        im = im.crop(bb) if bb else im
        r = size / max(im.size)
        _emoji_cache[k] = im.resize((max(1, int(im.width * r)), max(1, int(im.height * r))), Image.LANCZOS)
    return _emoji_cache[k]


def split_emoji(t):
    """'🍃 Chìa hình lá' -> ('🍃', 'Chìa hình lá')."""
    t = t.strip()
    m = re.match(r'^([^\w\s\u00C0-\u1EF9]+)\s*(.*)$', t)
    return (m.group(1), m.group(2)) if m else ('', t)


def wrap(text, f, maxw, d):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def rrect(d, box, r, fill, outline=None, width=0):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


def base_image(region):
    """Nền tĩnh: màu vùng, khung 3 người chơi + nhãn tên."""
    t = TINT[region]
    im = Image.new('RGBA', (W, H), (14, 16, 26, 255))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=(int(14 + t[0] * 0.18 * (1 - k)), int(16 + t[1] * 0.18 * (1 - k)), int(26 + t[2] * 0.18 * (1 - k)), 255))
    d.text((24, 12), f'🗺 {NAMES[region]}'.replace('🗺 ', ''), font=font(40), fill=(255, 255, 255, 255))
    for key, nm, cls, em in HEROES:
        x, y, w, h = PANE[key]
        rrect(d, (x - 6, y - 6, x + w + 6, y + h + 6), 10, None, (255, 255, 255, 230), 4)
    return im


def draw_tags(im):
    """Nhãn tên + nghề ở góc dưới-trái từng khung (vẽ SAU khi dán hình để không bị che)."""
    d = ImageDraw.Draw(im)
    for key, nm, cls, em in HEROES:
        x, y, w, h = PANE[key]
        tw = 330 if key == 'bo' else 270
        rrect(d, (x, y + h - 52, x + tw, y + h), 8, (0, 0, 0, 215))
        im.alpha_composite(emoji(em, 34), (x + 10, y + h - 44))
        d.text((x + 54, y + h - 48), f'{nm} · {cls}', font=font(30 if key == 'bo' else 26), fill=(255, 255, 255, 255))


def keycaps(d, im, keys, x, y):
    """Hàng keycap: [J] Đánh. Chỉ phím bàn phím (bỏ 'Nút…' / 'Cần…' của cảm ứng)."""
    for k in keys:
        if re.match(r'^(Nút|Cần)', k['key']):
            continue
        f, fl = font(52), font(46)
        tw = d.textlength(k['key'], font=f)
        cw = max(78, int(tw + 36))
        rrect(d, (x, y + 6, x + cw, y + 90), 14, (40, 40, 50, 255), (255, 255, 255, 255), 4)
        rrect(d, (x + 4, y + 2, x + cw - 4, y + 78), 12, (235, 235, 240, 255))
        d.text((x + cw / 2, y + 40), k['key'], font=f, fill=(20, 20, 30, 255), anchor='mm')
        d.text((x + cw + 14, y + 46), k['label'], font=fl, fill=(255, 255, 255, 255), anchor='lm')
        x += cw + 24 + int(d.textlength(k['label'], font=fl)) + 40


def hud_image(text, keys, badge):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw_tags(im)
    d = ImageDraw.Draw(im)
    if keys:
        keycaps(d, im, keys, 40, 800)
    if text:
        f = font(46)
        lines = wrap(text, f, 1760, d)[:3]
        hh = len(lines) * 60 + 24
        y0 = H - 24 - hh
        rrect(d, (60, y0, W - 60, H - 24), 18, (0, 0, 0, 205))
        for i, ln in enumerate(lines):
            d.text((W / 2, y0 + 12 + i * 60 + 30), ln, font=f, fill=(255, 255, 255, 255), anchor='mm')
    if badge:
        f = font(40)
        tw = d.textlength(badge, font=f)
        rrect(d, (W - 60 - tw - 40, 14, W - 60, 74), 14, (255, 200, 0, 255))
        d.text((W - 60 - tw / 2 - 20, 44), badge, font=f, fill=(30, 20, 0, 255), anchor='mm')
    return im


def spotlight(dark, cx, cy, r, box=None):
    """Khoanh sáng: tối cả khung trừ vòng tròn bán kính r quanh (cx, cy) (hoặc khung chữ nhật `box`)."""
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 190))
    m = Image.new('L', (W, H), 255)
    if box:
        ImageDraw.Draw(m).rounded_rectangle(box, 24, fill=0)
    else:
        ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=0)
    ov.putalpha(Image.eval(m, lambda v: int(v * 190 / 255)))
    dark.alpha_composite(ov)
    if box:
        ImageDraw.Draw(dark).rounded_rectangle(box, 24, outline=(255, 214, 0, 255), width=10)
    else:
        ImageDraw.Draw(dark).ellipse((cx - r, cy - r, cx + r, cy + r), outline=(255, 214, 0, 255), width=10)


def arrow(d, x0, y0, x1, y1):
    import math
    d.line([(x0, y0), (x1, y1)], fill=(255, 214, 0, 255), width=18)
    a = math.atan2(y1 - y0, x1 - x0)
    p = [(x1, y1), (x1 - 56 * math.cos(a - 0.5), y1 - 56 * math.sin(a - 0.5)), (x1 - 56 * math.cos(a + 0.5), y1 - 56 * math.sin(a + 0.5))]
    d.polygon(p, fill=(255, 214, 0, 255))


def focus_from_marker(fo):
    """Mốc thật: {key, x, y, r} (toạ độ trang 1280x720 của trình duyệt `key`) hoặc {key, rect:[x,y,w,h]} -> (cx, cy, r, rect) trong khung 1920x1080."""
    x0, y0, w, h = PANE[fo['key']]
    k = w / 1280.0
    if fo.get('rect'):
        rx, ry, rw, rh = fo['rect']
        box = (x0 + rx * k, y0 + ry * k, x0 + (rx + rw) * k, y0 + (ry + rh) * k)
        return ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, max(rw, rh) * k / 2, box)
    return (x0 + fo['x'] * k, y0 + fo['y'] * k, max(40, fo['r'] * k), None)


def focus_xy(focus):
    """Tâm khoanh sáng theo `focus`: hero:<Tên> -> khung của bạn đó; còn lại -> giữa khung Bơ."""
    if focus.startswith('hero:'):
        nm = focus.split(':', 1)[1]
        for key, n, c, e in HEROES:
            if n == nm:
                x, y, w, h = PANE[key]
                return (x + w // 2, y + h // 2 - 10, 80 if key != 'bo' else 130)
    x, y, w, h = PANE['bo']
    return (x + w // 2, y + h // 2 - 20, 130)


def card_image(frames, region, p, fo=None):
    """Thẻ dừng hình: khung ghép đã làm tối + khoanh sáng + mũi tên + thẻ lớn. `fo` = focus của mốc thật (toạ độ vật thể)."""
    im = compose_still(frames, region)
    box = None
    if fo:
        cx, cy, r, box = focus_from_marker(fo)
        if box:
            r = (box[3] - box[1]) / 2
            cy = box[3] - r
    else:
        cx, cy, r = focus_xy(p.get('focus', 'tile'))
    spotlight(im, cx, cy, r, box)
    d = ImageDraw.Draw(im)
    top = 668
    rrect(d, (30, top, W - 30, H - 24), 28, (12, 14, 30, 245), (255, 214, 0, 255), 6)
    ay = (box[3] if box else cy + r) + 14
    if ay < top - 40:
        arrow(d, cx, top - 6, cx, ay)
    em, title = split_emoji(p['title'])
    x = 70
    if em:
        im.alpha_composite(emoji(em, 70), (x, top + 18))
        x += 90
    d.text((x, top + 20), title, font=font(64), fill=(255, 214, 0, 255))
    ff = font(56)
    for i, st in enumerate(p['steps'][:3]):
        y = top + 108 + i * 84
        d.ellipse((70, y + 4, 126, y + 60), fill=(255, 214, 0, 255))
        d.text((98, y + 32), str(i + 1), font=font(44), fill=(20, 20, 30, 255), anchor='mm')
        im.alpha_composite(emoji(st['icon'], 58), (146, y + 2))
        txt = st['text']
        lines = wrap(txt, ff, 940, d)[:2]
        d.text((226, y + 4 if len(lines) == 1 else y - 20), '\n'.join(lines), font=ff, fill=(255, 255, 255, 255), spacing=4)
    d.line([(1240, top + 24), (1240, H - 48)], fill=(255, 255, 255, 90), width=3)
    keycaps(d, im, [k for k in p.get('keys', [])][:1], 1280, top + 30)
    tf = font(56)
    ln = wrap(p.get('tryIt', ''), tf, 560, d)[:3]
    d.multiline_text((1280, top + 160), '\n'.join(ln), font=tf, fill=(120, 255, 160, 255), spacing=8)
    return im.convert('RGB')


def compose_still(frames, region):
    im = base_image(region)
    for key, path in frames.items():
        x, y, w, h = PANE[key]
        im.paste(Image.open(path).convert('RGBA').resize((w, h), Image.LANCZOS), (x, y))
    draw_tags(im)
    return im


def title_card(region, heading, sub, extra_heroes, outro=False):
    t = TINT[region]
    im = Image.new('RGBA', (W, H), (14, 16, 26, 255))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=(int(20 + t[0] * 0.5 * (1 - k)), int(22 + t[1] * 0.5 * (1 - k)), int(34 + t[2] * 0.5 * (1 - k)), 255))
    d.text((W / 2, 230), heading, font=font(120), fill=(255, 255, 255, 255), anchor='mm')
    d.text((W / 2, 340), sub, font=font(52), fill=(255, 214, 0, 255), anchor='mm')
    if extra_heroes:
        for i, (key, nm, cls, em) in enumerate(HEROES):
            x0 = 160 + i * 580
            lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            rrect(ImageDraw.Draw(lay), (x0, 470, x0 + 520, 900), 36, (255, 255, 255, 40), (255, 255, 255, 200), 5)
            im.alpha_composite(lay)
            d = ImageDraw.Draw(im)
            im.alpha_composite(emoji(em, 200), (x0 + 160, 500))
            d.text((x0 + 260, 770), nm, font=font(84), fill=(255, 255, 255, 255), anchor='mm')
            d.text((x0 + 260, 850), cls, font=font(56), fill=(255, 214, 0, 255), anchor='mm')
    else:
        im.alpha_composite(emoji('🎉', 260), (W // 2 - 130, 520))
    return im


# ---------- dựng ----------
def enc_args():
    return ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30', '-g', '30', '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2']


def audio_in(mp3):
    """(-i … args, filter) cho âm thanh: lời trễ 0,3 s hoặc im lặng."""
    if mp3:
        return ['-i', mp3], '[AI:a]adelay=300:all=1,apad[aud]'
    return ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'], '[AI:a]anull[aud]'


def still_piece(png, mp3, D, out):
    ai, af = audio_in(mp3)
    n = 1
    sh(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', png] + ai + ['-filter_complex', af.replace('AI', str(n)), '-map', '0:v', '-map', '[aud]', '-t', f'{D:.3f}'] + enc_args() + [out])


def play_piece(region, run, t0, t1, speed, hud_png, mp3, D, out, base_png):
    """Cảnh gameplay: 3 khung cắt từ 3 file webm (t0..t1 giây theo mốc toàn cục), tốc độ `speed`, giữ khung cuối nếu lời dài hơn."""
    ins, fc = [], []
    for i, (key, nm, cls, em) in enumerate(HEROES):
        off = run['offsets'][key] / 1000.0
        s = max(0.0, t0 - off)
        ins += ['-ss', f'{s:.3f}', '-t', f'{(t1 - t0):.3f}', '-i', os.path.join(run['dir'], run['files'][key])]
        w, h = PANE[key][2], PANE[key][3]
        fc.append(f'[{i}:v]fps=30,setpts=(PTS-STARTPTS)/{speed:.4f},scale={w}:{h},tpad=stop_mode=clone:stop_duration=40[p{i}]')
    ins += ['-loop', '1', '-framerate', '30', '-i', base_png, '-loop', '1', '-framerate', '30', '-i', hud_png]
    ai, af = audio_in(mp3)
    ins += ai
    fc += ['[3:v][p0]overlay=%d:%d[x0]' % PANE['bo'][:2], '[x0][p1]overlay=%d:%d[x1]' % PANE['sua'][:2], '[x1][p2]overlay=%d:%d[x2]' % PANE['kem'][:2], '[x2][4:v]overlay=0:0:format=auto[o]', af.replace('AI', '5')]
    sh(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fc), '-map', '[o]', '-map', '[aud]', '-t', f'{D:.3f}'] + enc_args() + [out])


def grab(run, key, T, out):
    off = run['offsets'][key] / 1000.0
    src = os.path.join(run['dir'], run['files'][key])
    if os.path.exists(out):
        os.remove(out)
    sh(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0.0, T - off):.3f}', '-i', src, '-frames:v', '1', out])
    if not os.path.exists(out):  # webm của máy đó ngắn hơn (máy tải: trình duyệt ngừng phát khung hình) → lấy khung cuối cùng
        sh(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.3', '-i', src, '-frames:v', '1', out])


def srt_t(s):
    return f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int((s % 1) * 1000):03d}'


def load_run(region, kind):
    f = os.path.join(ROOT, 'raw', region, f'markers-{kind}.json')
    if not os.path.exists(f):
        return None
    d = json.load(open(f))
    d['dir'] = os.path.join(ROOT, 'raw', region)
    for m in d['markers']:
        m['T'] = m['t'] / 1000.0
    return d


# Tên cơ chế trong kịch bản -> mốc quay thật (sự kiện sim hoặc loại ô cơ chế đổi trạng thái).
ALIAS = {
    'mechanic:skin': ['collection'], 'mechanic:leaf_key': ['mechanic:keyTaken'], 'mechanic:crystal_door': ['mechanic:doorOpened'],
    'mechanic:moving_wall': ['mechanic:wallShift', 'mechanic:gwall'], 'mechanic:rotating_room': ['mechanic:rroom', 'mechanic:rgate'],
    'mechanic:cycle_trap': ['mechanic:hazard'], 'mechanic:thorn_trap': ['mechanic:hazard'], 'mechanic:bridge_repair': ['mechanic:bgap', 'mechanic:bpart'],
    'mechanic:lantern': ['mechanic:mlamp', 'mechanic:lightLit'], 'mechanic:minecart': ['mechanic:cartStop'], 'mechanic:sun_moon_disc': ['mechanic:pdisk'],
    'mechanic:multilayer': ['mechanic:lstair'], 'mechanic:mirror': ['mechanic:pdoor'], 'mechanic:npc': ['mechanic:npcTalk'], 'mechanic:shop': ['mechanic:supplyTaken'],
    'mechanic:skill': ['skill'], 'mechanic:map': ['mechanic:gateUse'],
}


def find_marker(run, cue, used):
    ms = [m for m in run['markers'] if id(m) not in used]
    for c in [cue] + ALIAS.get(cue, []):
        for m in ms:
            if m['type'] == c or m['type'].startswith(c + ':'):
                return m
    return None


def build(region):
    idx = ORDER.index(region) + 1
    sc = json.load(open(os.path.join(SCRIPT_DIR, region + '.json')))
    maze, boss, room = load_run(region, 'maze'), load_run(region, 'boss'), load_run(region, 'room')
    if not maze:
        sys.exit(f'Thiếu markers-maze.json của {region}')
    tmp = os.path.join(TMP, region)
    os.makedirs(tmp, exist_ok=True)
    for r, k in ((maze, 'maze'), (room, 'room'), (boss, 'boss')):
        if r:
            r['kind'] = k
            r['start'] = next(m['T'] for m in r['markers'] if m['type'] == 'start')
            r['end'] = next((m['T'] for m in r['markers'] if m['type'] == 'end'), r['markers'][-1]['T'])
    pieces, srt, narr, est = [], [], [], []
    clock = [0.0]
    base_png = os.path.join(tmp, 'base.png')
    base_image(region).save(base_png)

    def add(path, D, text=None, entry=None):
        pieces.append(path)
        if text:
            srt.append((clock[0] + 0.3, clock[0] + min(D, 0.3 + entry['audio_s'] + 0.2), text))
        if entry:
            entry['start_s'] = round(clock[0] + 0.3, 2)
            narr.append(entry)
        clock[0] += D

    def mkentry(i, kind, cue, text, mp3, run, T, e):
        return {'id': i, 'kind': kind, 'cue': cue, 'text': text, 'mp3': os.path.basename(mp3), 'audio_s': round(dur(mp3), 2), 'run': run, 'T_s': round(T, 1), 'marker_estimated': e}

    # intro
    txt = ' '.join(x['text'] for x in sc['intro'])
    mp3 = voice(txt)
    D = max(5.0, dur(mp3) + 1.2)
    png = os.path.join(tmp, 'intro.png')
    title_card(region, NAMES[region], sc.get('title', ''), True).convert('RGB').save(png)
    out = os.path.join(tmp, 'p000.mp4')
    still_piece(png, mp3, D, out)
    add(out, D, txt, mkentry('intro', 'intro', 'intro', txt, mp3, 'intro', 0, False))

    # các mục theo từng lần quay
    n = 1
    for run in [r for r in (maze, room, boss) if r]:
        is_boss = run['kind'] == 'boss'
        is_room = run['kind'] == 'room'
        used = set()
        used_p = set()  # thẻ pause và đoạn lời (segment) cùng cue được dùng chung một mốc thật
        items = []
        order = 0

        def want(cue, kind):
            if is_room:  # cảnh quay riêng 1 người (màn 3 người không có phòng xoay): chỉ cue có mốc trong lần quay này
                return cue.startswith('mechanic:') and any(m['type'] == cue for m in run['markers'])
            if is_boss:
                return kind == 'boss' or cue.startswith('boss') or cue == 'exit'
            if room and cue.startswith('mechanic:') and any(m['type'] == cue for m in room['markers']):
                return False
            return not (kind == 'boss' or cue.startswith('boss') or (cue == 'exit' and boss))

        pool = [('seg', s) for s in sc['segments']] + [('pause', p) for p in sc.get('pauses', [])]
        mine = [(t, o) for t, o in pool if want(o['cue'], o.get('kind', 'seg'))]
        for t, o in mine:
            m = None
            u = used_p if t == 'pause' else used
            if t == 'pause' and o['kind'] == 'skill':
                km = re.match(r'^Bấm (K|L|Space)', o['steps'][0]['text'])
                m = find_marker(run, f"{o['cue']}:{km.group(1)}:card", u) if km else None
            elif t == 'pause' and o['kind'] == 'boss':
                m = find_marker(run, 'boss:card', u)
            else:
                m = find_marker(run, o['cue'], u)
            e = False
            if m:
                u.add(id(m))
                T = m['T'] + (0.35 if t == 'pause' and o['kind'] == 'skill' else 0)
            else:
                e = True
                T = run['start'] + (run['end'] - run['start']) * (order + 1) / (len(mine) + 1)
                est.append(f'{o.get("id")}:{o["cue"]}')
            order += 1
            items.append({'T': T, 'ord': order, 't': t, 'o': o, 'e': e, 'm': m})
        items.sort(key=lambda x: (x['T'], 0 if x['t'] == 'seg' else 1, x['ord']))
        segs = [x for x in items if x['t'] == 'seg']
        for it in items:
            o = it['o']
            if it['t'] == 'seg':
                nxt = next((x['T'] for x in segs if x['T'] > it['T'] + 0.01), run['end'])
                t0, t1 = it['T'], max(nxt, it['T'] + 1.0)
                flen = t1 - t0
                skipin = any(m['type'] == 'skip' and t0 - 0.2 <= m['T'] <= t1 for m in run['markers'])
                speed = 1.0
                badge = '⏩ tua nhanh' if skipin else ''
                if flen > 16:
                    speed = min(8.0, flen / 16)
                    badge = f'⏩ tua nhanh ×{speed:.0f}'
                mp3 = voice(o['text'])
                D = max(flen / speed, dur(mp3) + 0.6)
                hud = os.path.join(tmp, f'h{n:03d}.png')
                hud_image(o['text'], o.get('keys'), badge.replace('⏩ ', '')).save(hud)
                out = os.path.join(tmp, f'p{n:03d}.mp4')
                play_piece(region, run, t0, t1, speed, hud, mp3, D, out, base_png)
                add(out, D, o['text'], mkentry(o['id'], 'segment', o['cue'], o['text'], mp3, run['kind'], it['T'], it['e']))
                n += 1
            else:
                T = it['T']
                if o['kind'] == 'boss':
                    # chiếu chậm 0,5x đoạn dẫn tới lúc báo đòn, kết thúc ngay sau khi vùng báo hiện → dừng hình đúng khung đó (boss còn ở chỗ đã khoanh)
                    tel = (it['m']['T'] if it['m'] else next((m['T'] for m in run['markers'] if m['type'].startswith('boss:telegraph')), None)) or T
                    T = tel + 0.25
                    s0 = max(run['start'], T - 2.2)
                    hud = os.path.join(tmp, f'h{n:03d}.png')
                    hud_image('', None, '🐢 chiếu chậm ×0,5').save(hud)
                    out = os.path.join(tmp, f'p{n:03d}.mp4')
                    dsl = (T - s0) / 0.5
                    play_piece(region, run, s0, T, 0.5, hud, None, dsl, out, base_png)
                    add(out, dsl)
                    n += 1
                frames = {}
                for key, *_ in HEROES:
                    fp = os.path.join(tmp, f'f{n:03d}_{key}.png')
                    grab(run, key, T, fp)
                    frames[key] = fp
                png = os.path.join(tmp, f'c{n:03d}.png')
                fo = (it['m'] or {}).get('focus')
                card_image(frames, region, o, fo).save(png)
                say = (o['say'] + ' ' + o.get('tryIt', '')).strip()
                mp3 = voice(say)
                D = max(4.0, dur(mp3) + 1.5 + 0.3)
                out = os.path.join(tmp, f'p{n:03d}.mp4')
                still_piece(png, mp3, D, out)
                en = mkentry(o['id'], 'pause:' + o['kind'], o['cue'], say, mp3, run['kind'], it['T'], it['e'])
                en['focus_real'] = bool(fo)
                en['focus'] = fo
                en['D'] = round(D, 2)
                add(out, D, say, en)
                n += 1

    # outro
    txt = ' '.join(x['text'] for x in sc['outro'])
    mp3 = voice(txt)
    D = max(5.0, dur(mp3) + 1.5)
    png = os.path.join(tmp, 'outro.png')
    title_card(region, 'Giỏi lắm!', NAMES[region], False, True).convert('RGB').save(png)
    out = os.path.join(tmp, 'pzzz.mp4')
    still_piece(png, mp3, D, out)
    add(out, D, txt, mkentry('outro', 'outro', 'outro', txt, mp3, 'outro', 0, False))

    # ghép + phụ đề mov_text
    lst = os.path.join(tmp, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in pieces))
    cat = os.path.join(tmp, 'cat.mp4')
    sh(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', cat])
    sf = os.path.join(tmp, 'sub.srt')
    with open(sf, 'w') as f:
        for i, (a, b, t) in enumerate(srt, 1):
            f.write(f'{i}\n{srt_t(a)} --> {srt_t(b)}\n{t}\n\n')
    final = os.path.join(ROOT, f'{idx:02d}-{region}.mp4')
    sh(['ffmpeg', '-v', 'error', '-y', '-i', cat, '-i', sf, '-map', '0:v', '-map', '0:a', '-map', '1:s', '-c:v', 'copy', '-c:a', 'copy', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=vie', '-metadata', f'title={NAMES[region]} - walkthrough', final])
    json.dump({'version': 'v1.01', 'region': region, 'voice': VOICE, 'speakingRate': RATE, 'total_s': round(clock[0], 1), 'markers_estimated': est, 'items': narr}, open(os.path.join(ROOT, f'narration_{region}.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{final}  {clock[0]:.0f}s  ước lượng mốc: {est}')
    # 4 khung kiểm tra
    fr = os.path.join(ROOT, 'frames')
    os.makedirs(fr, exist_ok=True)
    total = dur(final)
    for en in narr:
        if en['kind'].startswith('pause:'):
            sh(['ffmpeg', '-v', 'error', '-y', '-ss', f"{en['start_s'] - 0.3 + en['D'] / 2:.2f}", '-i', final, '-frames:v', '1', os.path.join(fr, f"{idx:02d}-{region}_{en['id']}.png")])
    for j, frac in enumerate((0.04, 0.3, 0.55, 0.8), 1):
        sh(['ffmpeg', '-v', 'error', '-y', '-ss', f'{total * frac:.2f}', '-i', final, '-frames:v', '1', os.path.join(fr, f'{idx:02d}-{region}_{j}.png')])


if __name__ == '__main__':
    arg = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for r in (ORDER if arg == 'all' else [arg]):
        build(r)
