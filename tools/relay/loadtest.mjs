#!/usr/bin/env node
// Đo tải relay Internet (K-251228-268): bật relay CỤC BỘ (cổng 5380, chế độ internet), mở N phòng × 3 máy giả đúng giao thức v6.
// Host gửi trạng thái 20 Hz (~600 B); 2 khách gửi input 60 Hz (~40 B). Đo trễ khứ hồi (khách → relay → host → relay → khách),
// CPU% và RSS của tiến trình relay, số lỗi `rate` / `busy`. KHÔNG đổi relay; KHÔNG gọi máy chủ thật.
// Dùng: node tools/relay/loadtest.mjs --steps 10,25,50 [--secs 30] [--warm 5] [--port 5380] [--json out.json]
import { spawn, execFileSync, fork } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { WebSocket } from 'ws';

const HERE = dirname(fileURLToPath(import.meta.url));
const ORIGIN = 'http://loadtest.local';
const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const PORT = Number(arg('port', 5380));

// ---------------------------------------------------------------------------------------------- Tiến trình con: chạy một phần số phòng

async function worker() {
  const { rooms, ipBase, port } = JSON.parse(process.env.LT_CFG);
  const pad = 'x'.repeat(520);
  const snap = JSON.stringify({ t: 'm', d: { k: 'snap', pad } }); // ~560 B cộng khung ≈ 600 B
  let measuring = false;
  const lat = [];
  const st = { sent: 0, got: 0, rate: 0, busy: 0, otherErr: 0, closed: 0 };
  const sockets = [];
  const hostTimers = [];
  const groups = [];
  let ready = 0;
  const fakeIp = (g) => `10.${(g >> 16) & 255}.${(g >> 8) & 255}.${g & 255}`;
  let ipc = ipBase;
  const open = () => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/lan`, { headers: { Origin: ORIGIN, 'Fly-Client-IP': fakeIp(ipc++) } });
    sockets.push(ws);
    ws.on('error', () => {});
    return ws;
  };
  const noteErr = (s) => {
    if (s.includes('"c":"rate"')) st.rate++;
    else if (s.includes('"c":"busy"')) st.busy++;
    else st.otherErr++;
  };

  function makeRoom(idx) {
    const host = open();
    const guests = [];
    let joined = 0;
    const room = { host, guests, seatOf: new Map(), ok: false };
    host.on('close', () => st.closed++);
    host.on('open', () => host.send(JSON.stringify({ t: 'create', v: 6 })));
    host.on('message', (data) => {
      const s = data.toString();
      if (s.includes('"t":"err"')) return noteErr(s);
      if (s.startsWith('{"t":"created"')) {
        const code = JSON.parse(s).code;
        for (let k = 0; k < 2; k++) {
          const g = open();
          guests.push(g);
          g.on('close', () => st.closed++);
          g.on('open', () => g.send(JSON.stringify({ t: 'join', v: 6, code })));
          let seat = -1;
          g.on('message', (d) => {
            const m = d.toString();
            if (m.startsWith('{"t":"joined"')) {
              seat = JSON.parse(m).seat;
              room.seatOf.set(g, seat);
              if (++joined === 2) {
                host.send(JSON.stringify({ t: 'm', d: { k: 'hello', hero: { cls: 'warrior', g: 'm', n: 'Bo', lv: 5 } } }));
                host.send(JSON.stringify({ t: 'lock', on: true, v: 6 }));
                room.ok = true;
                ready++;
              }
            } else if (m.includes('"t":"err"')) noteErr(m);
            else if (m.includes('"k":"echo"')) {
              if (measuring) {
                st.got++;
                lat.push(performance.now() - JSON.parse(m).d.ts);
              }
            }
          });
        }
        return;
      }
      // Host nhận input của khách; mẫu có cờ e:1 → trả lại ngay cho đúng khách (đo khứ hồi, không cộng chờ nhịp 20 Hz).
      if (s.includes('"e":1')) {
        const o = JSON.parse(s);
        host.send(JSON.stringify({ t: 'm', to: o.from, d: { k: 'echo', ts: o.d.ts } }));
      }
    });
    return room;
  }

  const roomList = [];
  for (let i = 0; i < rooms; i++) {
    roomList.push(makeRoom(i));
    await new Promise((r) => setTimeout(r, 4)); // dàn mở phòng
  }
  const t0 = Date.now();
  while (ready < rooms && Date.now() - t0 < 20000) await new Promise((r) => setTimeout(r, 50));
  process.send({ t: 'ready', ok: ready, want: rooms });

  // Nhịp: 8 nhóm lệch pha để không dồn cục. Mỗi nhóm một nhịp 60 Hz (khách) và cứ 3 nhịp một lần host gửi snap (20 Hz).
  const G = 8;
  for (let gi = 0; gi < G; gi++) groups.push(roomList.filter((r, i) => r.ok && i % G === gi));
  const tickN = new Array(G).fill(0);
  let running = true;
  for (let gi = 0; gi < G; gi++) {
    setTimeout(() => {
      hostTimers.push(
        setInterval(() => {
          if (!running) return;
          const n = ++tickN[gi];
          for (const r of groups[gi]) {
            for (const g of r.guests) {
              if (g.readyState !== 1) continue;
              const sample = n % 6 === 0; // 10 Hz mỗi khách có mẫu đo
              if (sample) {
                g.send(`{"t":"m","d":{"k":"in","e":1,"ts":${performance.now()},"mv":[1,0,1,0,0]}}`);
                if (measuring) st.sent++;
              } else g.send('{"t":"m","d":{"k":"in","mv":[1,0,1,0,0,0],"seq":123456}}');
            }
            if (n % 3 === 0 && r.host.readyState === 1) r.host.send(snap);
          }
        }, 1000 / 60),
      );
    }, gi * 2);
  }

  process.on('message', (m) => {
    if (m.t === 'measure') measuring = m.on;
    if (m.t === 'stop') {
      running = false;
      hostTimers.forEach(clearInterval);
      process.send({ t: 'result', lat, st });
      for (const w of sockets) w.terminate();
      setTimeout(() => process.exit(0), 200);
    }
  });
}

// ---------------------------------------------------------------------------------------------- Tiến trình chính

const cpuSec = (pid) => {
  const t = execFileSync('ps', ['-o', 'time=', '-p', String(pid)]).toString().trim().split(':').map(parseFloat);
  return t.reduce((a, x) => a * 60 + x, 0);
};
const rssMb = (pid) => Number(execFileSync('ps', ['-o', 'rss=', '-p', String(pid)]).toString().trim()) / 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor((p / 100) * a.length))] : NaN);

async function runStep(N, secs, warm) {
  const relay = spawn(process.execPath, [join(HERE, 'relay-server.mjs')], {
    env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', ALLOWED_ORIGINS: ORIGIN, NODE_ENV: 'development' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  await sleep(700);
  const W = Math.max(1, Math.min(6, Math.ceil(N / 40)));
  const per = Math.floor(N / W);
  const workers = [];
  let base = 0;
  const loadStart = os.loadavg()[0];
  let readyOk = 0;
  const results = [];
  const readyP = [];
  for (let i = 0; i < W; i++) {
    const rooms = i === W - 1 ? N - per * (W - 1) : per;
    const w = fork(fileURLToPath(import.meta.url), ['--worker'], { env: { ...process.env, LT_CFG: JSON.stringify({ rooms, ipBase: base, port: PORT }) } });
    base += rooms * 3;
    readyP.push(new Promise((ok) => w.once('message', (m) => ((readyOk += m.ok), ok()))));
    workers.push(w);
  }
  await Promise.all(readyP);
  await sleep(warm * 1000);
  // Cửa sổ đo
  const rss = [];
  const c0 = cpuSec(relay.pid);
  const w0 = performance.now();
  workers.forEach((w) => w.send({ t: 'measure', on: true }));
  const end = w0 + secs * 1000;
  while (performance.now() < end) {
    rss.push(rssMb(relay.pid));
    await sleep(1000);
  }
  const c1 = cpuSec(relay.pid);
  const w1 = performance.now();
  workers.forEach((w) => w.send({ t: 'measure', on: false }));
  const resP = workers.map((w) => new Promise((ok) => w.once('message', (m) => (results.push(m), ok()))));
  workers.forEach((w) => w.send({ t: 'stop' }));
  await Promise.all(resP);
  const loadEnd = os.loadavg()[0];
  relay.kill('SIGTERM');
  await sleep(500);
  if (relay.exitCode === null) relay.kill('SIGKILL');
  const lat = results.flatMap((r) => r.lat).sort((a, b) => a - b);
  const sum = (k) => results.reduce((a, r) => a + r.st[k], 0);
  const sent = sum('sent');
  return {
    rooms: N,
    roomsOk: readyOk,
    clients: N * 3,
    workers: W,
    cpuMac: ((c1 - c0) / ((w1 - w0) / 1000)) * 100,
    rssMax: Math.max(...rss),
    p50: pct(lat, 50),
    p95: pct(lat, 95),
    p99: pct(lat, 99),
    max: lat[lat.length - 1],
    samples: lat.length,
    loss: sent ? 1 - sum('got') / sent : 0,
    rate: sum('rate'),
    busy: sum('busy'),
    otherErr: sum('otherErr'),
    closed: sum('closed'),
    loadStart,
    loadEnd,
  };
}

async function main() {
  const steps = arg('steps', '10,25,50,100,200,300').split(',').map(Number);
  const secs = Number(arg('secs', 30));
  const warm = Number(arg('warm', 5));
  console.log(`máy: ${os.cpus()[0].model} · ${os.cpus().length} nhân · node ${process.version} · uptime: ${execFileSync('uptime').toString().trim()}`);
  console.log('phòng | người | CPU Mac % | RSS MB | p50 ms | p95 ms | p99 ms | max ms | mất mẫu % | rate | busy | tải máy (đầu→cuối)');
  const out = [];
  for (const N of steps) {
    const r = await runStep(N, secs, warm);
    out.push(r);
    const f = (x) => (Number.isFinite(x) ? x.toFixed(1) : 'n/a');
    console.log(`${r.rooms} (ok ${r.roomsOk}) | ${r.clients} | ${f(r.cpuMac)} | ${f(r.rssMax)} | ${f(r.p50)} | ${f(r.p95)} | ${f(r.p99)} | ${f(r.max)} | ${f(r.loss * 100)} | ${r.rate} | ${r.busy} | ${f(r.loadStart)}→${f(r.loadEnd)}`);
  }
  const j = arg('json');
  if (j) (await import('node:fs')).writeFileSync(j, JSON.stringify(out, null, 1));
}

if (process.argv.includes('--worker')) await worker();
else await main();
