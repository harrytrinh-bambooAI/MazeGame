// Tranh minh họa nhỏ, lặp, cho từng thẻ hướng dẫn: ghép từ sprite icon của game (atlas qua `Icon`) và SVG/CSS thuần.
// Quy ước hoạt họa (tutorial.css): chu kỳ 4 giây chia 3 pha — .ph1 .ph2 .ph3 (và .ph12 = pha 1–2). Pha 3 luôn là KẾT QUẢ
// (có dấu tích xanh) nên khi "giảm chuyển động" chỉ còn khung kết quả, tĩnh.
import { actLabel } from '@/domain/input/controlHint';
import { useControlMode, useSay } from './hooks';
import type { ComponentChildren } from 'preact';
import { Icon } from './icons';

const C = { floor: '#1b2838', line: '#2a3d54', orange: '#ff9a2e', green: '#3ddc84', water: '#2b6cb0', wood: '#c08a4e', purple: '#a259ff', yellow: '#ffd23f', cyan: '#36d6ff', body: '#1a8fb3', dark: '#0b1020' };

/** Nền sàn ô vuông. */
function Floor({ tint }: { tint?: string }) {
  const tiles = [];
  for (let x = 0; x < 200; x += 25) tiles.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={130} />);
  for (let y = 0; y < 130; y += 26) tiles.push(<line key={`h${y}`} x1={0} y1={y} x2={200} y2={y} />);
  return (
    <g>
      <rect width={200} height={130} rx={10} fill={tint ?? C.floor} />
      <g stroke={C.line} stroke-width={1} opacity={0.7}>{tiles}</g>
    </g>
  );
}

/** Anh hùng nhỏ (chân ở gốc tọa độ). */
function Hero({ x, y, cls }: { x: number; y: number; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g class={cls}>
        <ellipse cx={0} cy={2} rx={9} ry={3} fill="#0007" />
        <rect x={-8} y={-16} width={16} height={17} rx={5} fill={C.body} />
        <circle cx={0} cy={-20} r={8} fill={C.cyan} />
        <rect x={-5} y={-23} width={10} height={4} rx={2} fill={C.dark} />
      </g>
    </g>
  );
}

function Check({ x, y, cls = 'ta-ph3' }: { x: number; y: number; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g class={`${cls} ta-pop`}>
        <circle r={13} fill={C.green} stroke="#fff" stroke-width={2} />
        <path d="M-6 0 L-2 5 L7 -5" fill="none" stroke="#fff" stroke-width={3.5} stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>
  );
}

/** Chữ trên phím vẽ trong tranh: chạm thì đúng chữ trên nút màn, tay cầm thì nút tay cầm (K-260101-422). */
function useCap() {
  const mode = useControlMode(undefined);
  return (k: 'E' | 'J' | 'K') => (mode === 'keyboard' ? k : mode === 'pad' ? actLabel(k === 'E' ? 'interact' : k === 'J' ? 'attack' : 'K', 'pad') : { E: 'Dùng', J: '⚔', K: '✨' }[k]);
}

/** Nút E tròn (giống nút cảm ứng E). */
function EBtn({ x, y, cls = '' }: { x: number; y: number; cls?: string }) {
  const cap = useCap();
  return (
    <g transform={`translate(${x} ${y})`}>
      <g class={`ta-tap ${cls}`}>
        <circle r={cap('E').length > 2 ? 15 : 13} fill="#1f6b3a" stroke={C.green} stroke-width={2.5} />
        <text y={5} text-anchor="middle" font-size={cap('E').length > 2 ? 9 : 15} font-weight={800} fill="#fff" font-family="inherit">{cap('E')}</text>
      </g>
    </g>
  );
}

function Key({ x, y, t, cls = '' }: { x: number; y: number; t: string; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} class={cls}>
      <rect x={-10} y={-10} width={20} height={20} rx={4} fill="#e9eef7" stroke="#8aa0bd" stroke-width={1.5} />
      <text y={5} text-anchor="middle" font-size={12} font-weight={800} fill="#10203a" font-family="inherit">{t}</text>
    </g>
  );
}

function Hand({ x, y, cls = 'ta-tapfinger' }: { x: number; y: number; cls?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g class={cls}>
        <path d="M0 0 L0 -9 a3.6 3.6 0 0 1 7.2 0 L7.2 -3 L16 -1 a5 5 0 0 1 4 6 L17 16 L4 16 L-3 6 a3 3 0 0 1 5 -3 L0 0 Z" fill="#ffe0bd" stroke="#8a5a2b" stroke-width={1.5} stroke-linejoin="round" />
      </g>
    </g>
  );
}

function Arrow({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path class="ta-bob" d="M-14 -6 H2 V-13 L16 0 L2 13 V6 H-14 Z" fill={C.yellow} stroke="#7a5b00" stroke-width={1.5} stroke-linejoin="round" />
    </g>
  );
}

function Hourglass({ x, y, cls = 'ta-ph2' }: { x: number; y: number; cls?: string }) {
  return (
    <g class={cls} transform={`translate(${x} ${y})`}>
      <g class="ta-flip">
        <path d="M-9 -13 H9 M-9 13 H9 M-7 -13 C-7 -2 7 -2 7 13 M7 -13 C7 -2 -7 -2 -7 13" fill="none" stroke="#fff" stroke-width={2.5} stroke-linecap="round" />
        <path d="M-5 -10 H5 L0 -3 Z" fill={C.yellow} />
        <path d="M-6 12 H6 L0 4 Z" fill={C.yellow} />
      </g>
    </g>
  );
}

function Scene({ children, label }: { children: ComponentChildren; label: string }) {
  const say = useSay(undefined);
  return (
    <svg class="ta-svg" viewBox="0 0 200 130" role="img" aria-label={say(label)}>
      {children}
    </svg>
  );
}

function Warn({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g class="ta-pulse">
        <path d="M0 -13 L14 11 H-14 Z" fill={C.orange} stroke="#fff" stroke-width={2} stroke-linejoin="round" />
        <path d="M0 -5 V3" stroke={C.dark} stroke-width={3} stroke-linecap="round" />
        <circle cy={7} r={1.8} fill={C.dark} />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- các cảnh

function HazardArt({ enemy = false }: { enemy?: boolean }) {
  return (
    <Scene label={enemy ? 'Vùng cam báo đòn đánh, bước ra là an toàn' : 'Vùng cam báo bẫy, chờ rồi đi qua'}>
      <Floor />
      <rect class="ta-ph12" x={70} y={22} width={64} height={84} rx={8} fill={C.orange} opacity={0.5} stroke={C.orange} stroke-width={2.5} stroke-dasharray="6 4" />
      {enemy && (
        <g transform="translate(102 56)">
          <ellipse cy={14} rx={14} ry={4} fill="#0007" />
          <path class="ta-bob" d="M-14 12 C-16 -10 16 -10 14 12 Z" fill="#8f5bd6" stroke="#fff" stroke-width={1.5} />
          <circle cx={-5} cy={0} r={2.5} fill="#fff" />
          <circle cx={5} cy={0} r={2.5} fill="#fff" />
        </g>
      )}
      <Warn x={102} y={enemy ? 96 : 40} />
      <Hourglass x={102} y={enemy ? 96 : 78} />
      <Hero x={34} y={92} cls="ta-walk" />
      <Check x={168} y={30} />
    </Scene>
  );
}

function BridgeArt() {
  return (
    <Scene label="Nhặt bộ phận cầu, nhấn E ở chỗ gãy để lắp">
      <Floor tint="#1c3a2a" />
      <rect x={0} y={44} width={200} height={42} fill={C.water} />
      <g stroke="#7fb8f0" stroke-width={2} opacity={0.6} fill="none"><path d="M10 56 q8 -6 16 0 t16 0" /><path d="M120 76 q8 -6 16 0 t16 0" /></g>
      <rect x={0} y={40} width={64} height={50} fill={C.wood} stroke="#6b4420" stroke-width={2} />
      <rect x={136} y={40} width={64} height={50} fill={C.wood} stroke="#6b4420" stroke-width={2} />
      <rect class="ta-ph3" x={64} y={44} width={72} height={42} fill={C.wood} stroke="#6b4420" stroke-width={2} />
      <g class="ta-ph12" transform="translate(100 102)">
        <rect class="ta-glow" x={-16} y={-8} width={32} height={16} rx={3} fill={C.green} stroke="#fff" stroke-width={2} />
      </g>
      <g class="ta-ph12"><Arrow x={100} y={30} rot={90} /></g>
      <g class="ta-ph2"><EBtn x={100} y={65} /><Hand x={104} y={70} /></g>
      <Hero x={50} y={36} />
      <Check x={170} y={20} />
    </Scene>
  );
}

function LightArt() {
  return (
    <Scene label="Nhấn E xoay gương để dẫn tia sáng tới ô thu">
      <Floor tint="#161f33" />
      <g transform="translate(26 40)"><circle r={13} fill={C.yellow} stroke="#fff" stroke-width={2} class="ta-pulse" /><circle r={5} fill="#fff" /></g>
      <path class="ta-ph12" d="M39 40 H100 V96" stroke={C.yellow} stroke-width={4} fill="none" opacity={0.9} />
      <path class="ta-ph3" d="M39 40 H160" stroke={C.yellow} stroke-width={4} fill="none" />
      <g transform="translate(100 40)"><g class="ta-turn"><rect x={-14} y={-4} width={28} height={8} rx={3} fill="#cfe7ff" stroke="#fff" stroke-width={1.5} transform="rotate(-45)" /></g></g>
      <g transform="translate(166 40)"><path d="M0 -15 L13 -7 V7 L0 15 L-13 7 V-7 Z" fill="#2a2f4d" stroke={C.yellow} stroke-width={2.5} /><path class="ta-ph3" d="M0 -9 L7 -4 V4 L0 9 L-7 4 V-4 Z" fill={C.yellow} /></g>
      <g class="ta-ph12"><EBtn x={100} y={78} /></g>
      <Check x={166} y={90} />
    </Scene>
  );
}

function ConveyorArt() {
  const chev = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 28 - 28} 50 l12 14 l-12 14`} fill="none" stroke={C.yellow} stroke-width={5} stroke-linecap="round" stroke-linejoin="round" />);
  return (
    <Scene label="Băng chuyền đẩy theo mũi tên vàng; đi ngược vẫn được">
      <Floor />
      <rect x={0} y={38} width={200} height={52} fill="#3a3f4d" />
      <rect x={0} y={36} width={200} height={4} fill="#14161d" />
      <rect x={0} y={88} width={200} height={4} fill="#14161d" />
      <g class="ta-belt">{chev}</g>
      <Hero x={60} y={70} cls="ta-ride" />
      <Check x={170} y={20} />
    </Scene>
  );
}

function FogArt() {
  return (
    <Scene label="Nhấn E ở đèn cam để xua sương">
      <Floor />
      <g transform="translate(100 66)">
        <rect x={-3} y={0} width={6} height={22} fill="#7a7f8c" />
        <circle cy={-4} r={9} fill={C.orange} class="ta-pulse" stroke="#fff" stroke-width={2} />
      </g>
      <g class="ta-ph12" fill="#cfd8e6" opacity={0.78}>
        <ellipse cx={40} cy={40} rx={46} ry={26} /><ellipse cx={150} cy={36} rx={48} ry={26} /><ellipse cx={100} cy={106} rx={80} ry={24} /><ellipse cx={30} cy={90} rx={36} ry={22} /><ellipse cx={170} cy={92} rx={36} ry={22} />
      </g>
      <g class="ta-ph3"><circle cx={100} cy={62} r={42} fill={C.orange} opacity={0.18} /></g>
      <g class="ta-ph12"><EBtn x={100} y={104} /></g>
      <Hero x={66} y={84} />
      <Check x={172} y={22} />
    </Scene>
  );
}

function RotorArt() {
  return (
    <Scene label="Mỗi lần nhấn E xoay một nấc, kim chỉ đúng chấm là xong">
      <Floor />
      <g transform="translate(100 62)">
        <circle r={38} fill="#26334a" stroke="#8aa0bd" stroke-width={3} />
        <circle class="ta-pulse" cx={0} cy={-30} r={6} fill={C.green} stroke="#fff" stroke-width={2} />
        <g class="ta-needle"><path d="M-5 0 L0 -26 L5 0 Z" fill={C.yellow} stroke="#7a5b00" stroke-width={1.5} /></g>
        <circle r={6} fill="#cfe7ff" />
      </g>
      <EBtn x={30} y={100} />
      <Check x={168} y={30} />
    </Scene>
  );
}

function SequenceArt() {
  return (
    <Scene label="Bật theo thứ tự 1, 2, 3">
      <Floor />
      {[1, 2, 3].map((n) => (
        <g key={n} transform={`translate(${40 + (n - 1) * 60} 60)`}>
          <circle r={19} fill="#26334a" stroke="#8aa0bd" stroke-width={3} />
          <circle class={`ta-node ta-n${n}`} r={19} fill={C.yellow} />
          <text y={7} text-anchor="middle" font-size={22} font-weight={800} fill="#fff" stroke={C.dark} stroke-width={3} paint-order="stroke" font-family="inherit">{n}</text>
        </g>
      ))}
      <EBtn x={100} y={106} />
      <Check x={168} y={24} />
    </Scene>
  );
}

function SpawnerArt() {
  return (
    <Scene label="Tới sát cổng tím và nhấn E để đóng">
      <Floor />
      <g transform="translate(130 58)">
        <g class="ta-portal">
          <ellipse rx={26} ry={34} fill={C.purple} opacity={0.35} />
          <ellipse rx={20} ry={28} fill="none" stroke={C.purple} stroke-width={4} />
          <ellipse rx={10} ry={16} fill="none" stroke="#e1c8ff" stroke-width={3} />
        </g>
      </g>
      <g class="ta-ph12"><g class="ta-out"><path d="M-9 8 C-11 -8 11 -8 9 8 Z" transform="translate(130 70)" fill="#8f5bd6" stroke="#fff" stroke-width={1.5} /></g></g>
      <g class="ta-ph12"><EBtn x={72} y={108} /></g>
      <Hero x={86} y={90} />
      <Check x={168} y={24} />
    </Scene>
  );
}

function AnchorArt() {
  return (
    <Scene label="Nhấn E ở điểm neo để tường đứng yên">
      <Floor />
      <g class="ta-ph1"><rect x={40} y={20} width={22} height={90} fill="#5b6478" /><rect x={138} y={20} width={22} height={90} fill="#5b6478" /></g>
      <g class="ta-ph2"><rect x={64} y={20} width={22} height={90} fill="#5b6478" /><rect x={114} y={20} width={22} height={90} fill="#5b6478" /></g>
      <g class="ta-ph3"><rect x={40} y={20} width={22} height={90} fill="#5b6478" /><rect x={138} y={20} width={22} height={90} fill="#5b6478" /><rect x={62} y={52} width={76} height={26} fill={C.green} opacity={0.25} /></g>
      <g transform="translate(100 98)">
        <circle r={12} fill="#26334a" stroke={C.cyan} stroke-width={3} class="ta-pulse" />
        <path d="M0 -6 V6 M-6 0 H6 M-5 3 Q0 9 5 3" stroke={C.cyan} stroke-width={2.5} fill="none" stroke-linecap="round" />
      </g>
      <g class="ta-ph2"><EBtn x={146} y={98} /></g>
      <Hero x={100} y={52} />
      <Check x={170} y={20} />
    </Scene>
  );
}

function PistonArt() {
  return (
    <Scene label="Nhấn E ở cần gạt để tắt búa">
      <Floor />
      <rect x={96} y={10} width={14} height={34} fill="#5b6478" />
      <g class="ta-ph12"><g class="ta-hammer"><rect x={102} y={44} width={2} height={0} /><rect x={86} y={44} width={34} height={22} rx={4} fill="#c0c7d6" stroke="#fff" stroke-width={2} /></g></g>
      <g class="ta-ph3"><rect x={86} y={44} width={34} height={22} rx={4} fill="#6f7686" stroke="#fff" stroke-width={2} /></g>
      <g transform="translate(40 96)"><rect x={-12} y={-4} width={24} height={10} rx={3} fill="#5b6478" /><g class="ta-ph12"><path d="M0 0 L-9 -22" stroke={C.orange} stroke-width={5} stroke-linecap="round" /></g><g class="ta-ph3"><path d="M0 0 L9 -22" stroke={C.green} stroke-width={5} stroke-linecap="round" /></g></g>
      <g class="ta-ph12"><EBtn x={40} y={64} /></g>
      <Check x={166} y={26} />
    </Scene>
  );
}

function RotroomArt() {
  const teeth = Array.from({ length: 8 }, (_, i) => <rect key={i} x={-5} y={-44} width={10} height={9} rx={2} fill="#7a869c" transform={`rotate(${i * 45})`} />);
  return (
    <Scene label="Mỗi lần gạt cần, đĩa xoay 90 độ; đứng trên đĩa vẫn an toàn">
      <Floor />
      <g transform="translate(100 64)"><g class="ta-disc">{teeth}<circle r={38} fill="#3a4357" stroke="#8aa0bd" stroke-width={3} /><path d="M0 -26 L8 -14 H-8 Z" fill={C.yellow} /><g transform="translate(0 -4)"><Hero x={0} y={14} /></g></g></g>
      <EBtn x={30} y={104} />
      <g class="ta-quarter"><path d="M24 40 a22 22 0 0 1 22 -20" fill="none" stroke={C.yellow} stroke-width={4} stroke-linecap="round" /></g>
      <Check x={170} y={24} />
    </Scene>
  );
}

function MinecartArt() {
  return (
    <Scene label="Nhấn E ở bộ ghi để đổi nhánh, nhấn E ở xe để đẩy">
      <Floor />
      <g stroke="#8a8f9c" stroke-width={5} fill="none" stroke-linecap="round"><path d="M10 70 H90 L170 34" /><path d="M90 70 H190" /></g>
      <g class="ta-ph3"><path d="M90 70 L170 34" stroke={C.green} stroke-width={6} fill="none" stroke-linecap="round" opacity={0.7} /></g>
      <g transform="translate(90 92)"><circle r={7} fill={C.orange} class="ta-pulse" stroke="#fff" stroke-width={2} /></g>
      <g class="ta-cart"><rect x={-14} y={-18} width={28} height={16} rx={3} fill="#c08a4e" stroke="#6b4420" stroke-width={2} /><circle cx={-8} cy={-1} r={4} fill="#333" /><circle cx={8} cy={-1} r={4} fill="#333" /></g>
      <EBtn x={90} y={118} cls="ta-ph12" />
      <Check x={176} y={92} />
    </Scene>
  );
}

function LayersArt() {
  return (
    <Scene label="Lên cầu thang để đi cầu tắt qua tường">
      <Floor />
      <rect x={84} y={50} width={30} height={70} fill="#5b6478" stroke="#2a3140" stroke-width={2} />
      <path d="M20 96 L56 60 H144 L180 96" fill="none" stroke={C.yellow} stroke-width={5} stroke-linejoin="round" />
      <g stroke="#9aa3b5" stroke-width={3}><path d="M26 98 l8 -8 M36 98 l8 -8 M46 98 l8 -8" /></g>
      <Hero x={24} y={104} cls="ta-over" />
      <Check x={168} y={26} />
    </Scene>
  );
}

function MoveArt({ touch: onTouch }: { touch: boolean }) {
  const cap = useCap();
  const pad = useControlMode(undefined) === 'pad';
  const touch = onTouch || pad; // tay cầm: vẽ cần, không vẽ W A S D
  return (
    <Scene label={touch ? 'Kéo cần để đi, chạm nút để đánh' : 'Dùng W A S D để đi, J để đánh, E để mở'}>
      <Floor />
      {touch ? (
        <g transform="translate(46 80)">
          <circle r={34} fill="none" stroke={C.cyan} stroke-width={3} stroke-dasharray="5 5" opacity={0.8} />
          <g class="ta-stick"><circle r={15} fill="#26334a" stroke={C.cyan} stroke-width={3} /><Hand x={-2} y={2} cls="" /></g>
        </g>
      ) : (
        <g>
          <Key x={46} y={52} t="W" /><Key x={22} y={78} t="A" /><Key x={46} y={78} t="S" /><Key x={70} y={78} t="D" />
        </g>
      )}
      <Hero x={130} y={78} cls="ta-roam" />
      <g transform="translate(176 36)"><circle r={13} fill="#7a3b12" stroke={C.orange} stroke-width={2.5} class="ta-tap" /><text y={5} text-anchor="middle" font-size={cap('J').length > 2 ? 10 : 14} font-weight={800} fill="#fff" font-family="inherit">{cap('J')}</text></g>
    </Scene>
  );
}

// ---------------------------------------------------------------- cảnh dựng bằng icon (sprite atlas)

function Row({ children, label }: { children: ComponentChildren; label: string }) {
  const say = useSay(undefined);
  return (
    <div class="ta-row" role="img" aria-label={say(label)}>
      {children}
    </div>
  );
}
const I = ({ atlas = 'icons_items', frame, size = 40 }: { atlas?: string; frame: string; size?: number }) => <Icon atlas={atlas} frame={frame} size={size} />;
const Big = ({ children, cls = '' }: { children: ComponentChildren; cls?: string }) => <span class={`ta-big ${cls}`}>{children}</span>;

function LootArt() {
  return (
    <Row label="Vàng và đồ tự bay vào balo">
      <div class="ta-fly"><I atlas="icons_core" frame="coin" size={34} /><I frame="helmet" size={34} /><I atlas="icons_core" frame="potion_hp" size={34} /></div>
      <Big cls="ta-arrow">➜</Big>
      <Big cls="ta-pulse">🎒</Big>
      <Big cls="ta-ph3 ta-tick">✔</Big>
    </Row>
  );
}
function SkillKArt() {
  const cap = useCap();
  return (
    <Row label="Kỹ năng tốn mana, cần chờ hồi chiêu">
      <div class="ta-skillbtn ta-pulse"><I atlas="icons_skills" frame="fireball_1" size={52} /><b>{cap('K')}</b></div>
      <div class="ta-mana"><span /></div>
      <Big>⏳</Big>
    </Row>
  );
}
function NightArt() {
  return (
    <Scene label="Ban đêm nhìn gần hơn; ở gần đèn để thấy rõ">
      <rect width={200} height={130} rx={10} fill="#0b1226" />
      <g fill="#fff"><circle cx={30} cy={20} r={1.5} /><circle cx={70} cy={34} r={1.2} /><circle cx={150} cy={18} r={1.5} /><circle cx={180} cy={40} r={1.2} /></g>
      <path d="M172 16 a14 14 0 1 0 14 22 a11 11 0 1 1 -14 -22 Z" fill={C.yellow} />
      <circle class="ta-glow" cx={100} cy={80} r={44} fill={C.yellow} opacity={0.16} />
      <circle cx={100} cy={80} r={28} fill={C.yellow} opacity={0.14} />
      <Hero x={100} y={92} />
      <g transform="translate(50 100)"><rect x={-2} y={-18} width={4} height={20} fill="#7a7f8c" /><circle cy={-22} r={6} fill={C.orange} class="ta-pulse" /></g>
    </Scene>
  );
}
function ShopArt() {
  return (
    <Row label="Cửa hàng có món mới mỗi lần mở; ghim món thích">
      <div class="ta-grid"><I frame="armor" size={32} /><I frame="boots" size={32} /><I frame="ring" size={32} /><I frame="bow" size={32} /></div>
      <Big>📌</Big>
      <Big cls="ta-spin">🔄</Big>
    </Row>
  );
}
function AutosellArt() {
  return (
    <Row label="Tự bán: đồ trắng đổi thành vàng">
      <div class="ta-grid ta-white"><I frame="gloves" size={32} /><I frame="pants" size={32} /></div>
      <Big cls="ta-arrow">➜</Big>
      <I atlas="icons_core" frame="coin" size={44} />
    </Row>
  );
}
function PagesArt() {
  return (
    <Row label="Dùng trang sách để nâng bậc kỹ năng">
      <I frame="book_page" size={44} />
      <Big cls="ta-arrow">➜</Big>
      <I atlas="icons_skills" frame="ice_ring_2" size={48} />
      <Big cls="ta-bob">⭐</Big>
    </Row>
  );
}
function VariantArt() {
  return (
    <Row label="Sách biến thể mở dạng thứ hai của kỹ năng">
      <I atlas="icons_skills" frame="fireball_1" size={48} />
      <Big cls="ta-spin">⇄</Big>
      <I atlas="icons_skills" frame="fireball_1_v" size={48} />
    </Row>
  );
}
function RuneArt() {
  return (
    <Row label="Chế Ấn rồi gắn vào ô Ấn của kỹ năng">
      <I frame="rune_heal" size={44} />
      <Big cls="ta-arrow">➜</Big>
      <div class="ta-skillbtn"><I atlas="icons_skills" frame="star_shield_1" size={48} /></div>
      <Big cls="ta-ph3 ta-tick">✔</Big>
    </Row>
  );
}
function WorkshopArt() {
  return (
    <Row label="Chọn công thức rồi bấm Chế tạo">
      <I frame="recipe_scroll" size={44} />
      <I frame="hammer" size={44} />
      <Big cls="ta-arrow">➜</Big>
      <I frame="armor" size={48} />
      <Big cls="ta-ph3 ta-tick">✔</Big>
    </Row>
  );
}
function PetArt() {
  return (
    <Row label="Chọn một bạn đồng hành ở Bệ Đồng Hành">
      <Big cls="ta-bob">🤖</Big>
      <Big cls="ta-bob d2">🦊</Big>
      <Big cls="ta-bob d3">🐢</Big>
    </Row>
  );
}
function StationArt() {
  const cap = useCap();
  return (
    <Row label="Bấm E để nhận nhiệm vụ của vùng">
      <I atlas="icons_core" frame="quest_marker" size={48} />
      <Big cls={cap('E').length > 2 ? 'ta-key long' : 'ta-key'}>{cap('E')}</Big>
      <Big>📜</Big>
    </Row>
  );
}
function CollectionArt() {
  return (
    <Row label="Bộ sưu tập tem, kỷ vật và đồ trang trí">
      <div class="ta-grid"><I frame="deco_lamp_nest" size={34} /><I frame="deco_mailbox" size={34} /><I frame="outfit_festival" size={34} /><I frame="compass" size={34} /></div>
      <Big>⭐</Big>
    </Row>
  );
}

function PartyHelpArt() {
  return (
    <Row label="Chạm nút 🤝 để cho bạn uống bình máu">
      <Big cls="ta-bob">🧪</Big>
      <Big>➜</Big>
      <Big cls="ta-bob d2">🤕</Big>
      <Big cls="ta-ph3">🌿</Big>
    </Row>
  );
}
function PartyReviveArt() {
  const cap = useCap();
  return (
    <Row label="Giữ E cạnh bạn đang ngủ để đỡ bạn dậy">
      <Big>💤</Big>
      <Big cls={cap('E').length > 2 ? 'ta-key long' : 'ta-key'}>{cap('E')}</Big>
      <Big>⏳</Big>
      <Big cls="ta-bob d2">🙌</Big>
    </Row>
  );
}

/** Tranh cho thẻ `id`; null nếu chưa có (thẻ chỉ hiện chữ). */
export function TutorialArt({ id, touch }: { id: string; touch: boolean }) {
  switch (id) {
    case 'hazard': return <HazardArt />;
    case 'telegraph': return <HazardArt enemy />;
    case 'bridge': return <BridgeArt />;
    case 'lightchain': return <LightArt />;
    case 'conveyor': return <ConveyorArt />;
    case 'fogLamp': return <FogArt />;
    case 'rotor': return <RotorArt />;
    case 'sequence': return <SequenceArt />;
    case 'spawner': return <SpawnerArt />;
    case 'anchor': return <AnchorArt />;
    case 'pistonLever': return <PistonArt />;
    case 'rotroom': return <RotroomArt />;
    case 'minecart': return <MinecartArt />;
    case 'layers': return <LayersArt />;
    case 'move': return <MoveArt touch={touch} />;
    case 'night': return <NightArt />;
    case 'loot': return <LootArt />;
    case 'skillK': return <SkillKArt />;
    case 'shop': return <ShopArt />;
    case 'autosell': return <AutosellArt />;
    case 'skillPages': return <PagesArt />;
    case 'variantBook': return <VariantArt />;
    case 'runeSlot': return <RuneArt />;
    case 'workshop': return <WorkshopArt />;
    case 'pet': return <PetArt />;
    case 'station': return <StationArt />;
    case 'collection': return <CollectionArt />;
    case 'partyHelp': return <PartyHelpArt />;
    case 'partyRevive': return <PartyReviveArt />;
    default: return null;
  }
}

export const ART_IDS = ['hazard', 'telegraph', 'bridge', 'lightchain', 'conveyor', 'fogLamp', 'rotor', 'sequence', 'spawner', 'anchor', 'pistonLever', 'rotroom', 'minecart', 'layers', 'move', 'night', 'loot', 'skillK', 'shop', 'autosell', 'skillPages', 'variantBook', 'runeSlot', 'workshop', 'pet', 'station', 'collection', 'partyHelp', 'partyRevive'];
