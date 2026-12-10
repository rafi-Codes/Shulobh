export const R = 24;
export const SEEDS = 4;
export const CYCLE = 7;

const W = Math.sqrt(3) * R;
const V = 1.5 * R;

type Cell = { id: string; row: number; x: number; y: number };
type Pair = { index: number; seed: Cell; neighbor: Cell };

function polygonPoints(cell: Cell) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    return `${(cell.x + R * Math.cos(angle)).toFixed(2)},${(cell.y + R * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

function buildGrid() {
  const left: Cell[] = [];
  const right: Cell[] = [];

  for (let row = -1; row <= 9; row += 1) {
    for (let column = -1; column <= 17; column += 1) {
      const x = column * W + (row % 2 !== 0 ? W / 2 : 0);
      const cell = { id: `${row}:${column}`, row, x, y: row * V + 8 };
      if (x < 225) left.push(cell);
      else if (x > 455) right.push(cell);
    }
  }

  const used = new Set<string>();
  const leftPairs: Pair[] = [];
  const rightPairs: Pair[] = [];

  for (let index = 0; index < SEEDS; index += 1) {
    const seed = left[(index * Math.floor(left.length / SEEDS) + 3) % left.length];
    if (!seed || used.has(seed.id)) continue;
    const neighbor = left.find((cell) =>
      !used.has(cell.id) && cell.id !== seed.id &&
      Math.hypot(cell.x - seed.x, cell.y - seed.y) <= W * 1.1,
    );
    if (!neighbor) continue;

    leftPairs.push({ index, seed, neighbor });
    used.add(seed.id);
    used.add(neighbor.id);

    const mirrorX = 680 - seed.x;
    const mirror = right
      .filter((cell) => cell.row === seed.row && !used.has(cell.id))
      .sort((a, b) => Math.abs(a.x - mirrorX) - Math.abs(b.x - mirrorX))[0];
    if (!mirror) continue;
    const mirrorNeighbor = right.find((cell) =>
      !used.has(cell.id) && cell.id !== mirror.id &&
      Math.hypot(cell.x - mirror.x, cell.y - mirror.y) <= W * 1.1,
    );
    if (!mirrorNeighbor) continue;

    rightPairs.push({ index, seed: mirror, neighbor: mirrorNeighbor });
    used.add(mirror.id);
    used.add(mirrorNeighbor.id);
  }

  return { left, right, leftPairs, rightPairs };
}

function renderPair(pair: Pair, delay: number) {
  const animationStyle = { animationDelay: `${delay}s`, animationDuration: `${CYCLE}s` };
  return (
    <g key={`${pair.index}-${pair.seed.id}`}>
      <polygon className="hex-lit" points={polygonPoints(pair.seed)} style={animationStyle} />
      <polygon className="hex-ring" points={polygonPoints(pair.seed)} style={animationStyle} />
      <polygon className="hex-lit" points={polygonPoints(pair.neighbor)} style={{ ...animationStyle, animationDelay: `${delay + 0.45}s` }} />
    </g>
  );
}

export function HexBackground() {
  const { left, right, leftPairs, rightPairs } = buildGrid();

  return (
    <div className="hex-background pointer-events-none absolute inset-0 z-0 hidden sm:block" aria-hidden="true">
      <svg width="100%" height="100%" viewBox="0 0 680 290" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="hex-grid" fill="none" stroke="var(--hex-line)" strokeWidth="1">
          {[...left, ...right].map((cell) => <polygon key={cell.id} points={polygonPoints(cell)} />)}
        </g>
        {leftPairs.map((pair) => renderPair(pair, -pair.index * 1.75))}
        {rightPairs.map((pair) => renderPair(pair, -pair.index * 1.75 + 0.6))}
        <ellipse cx="340" cy="140" rx="250" ry="170" fill="var(--hex-bg)" opacity="0.3" />
        <ellipse cx="340" cy="140" rx="200" ry="140" fill="var(--hex-bg)" opacity="0.4" />
      </svg>
    </div>
  );
}
