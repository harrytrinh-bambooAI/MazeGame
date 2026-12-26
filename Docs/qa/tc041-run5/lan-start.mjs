import { startLanServer } from '/tmp/helen-k53-src/tools/lan-server.mjs';
const s = await startLanServer({ dist: '/tmp/helen-k53-dist', port: 5291, host: '127.0.0.1', lockMs: 20000, hostGraceMs: 3000 });
console.log('LAN up 5291'); setInterval(()=>{}, 1e6);
