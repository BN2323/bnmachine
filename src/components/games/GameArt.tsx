import type { ReactNode } from 'react';
import type { GameId } from './gameInfo';

const INK = 'var(--black)';
const line = { stroke: INK, strokeWidth: 4, strokeLinecap: 'round', fill: 'none' } as const;
const shape = { stroke: INK, strokeWidth: 3 } as const;

/** Dots from a string such as "40,30 52,64". */
const dots = (points: string, fill: string, r = 7) =>
  points.split(' ').map((point) => {
    const [x, y] = point.split(',');
    return <circle key={point} cx={x} cy={y} r={r} fill={fill} {...shape} />;
  });

/** Small drawings on a 200 by 120 canvas, one for each game. */
const PICTURES: Record<GameId, ReactNode> = {
  ai: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={20 + i * 41} y={40} width={37} height={46} fill="#e9ebff" {...shape} />
      ))}
      <circle cx={39} cy={63} r={21} fill="var(--yellow)" {...shape} />
      {dots('33,60 45,60', INK, 2)}
      <path d="M66 63h52m-11-9 11 9-11 9" {...line} />
      {dots('153,56 168,63 156,74', 'var(--coral)', 5)}
    </>
  ),
  ml: (
    <>
      {['var(--mint)', 'var(--pink)', 'var(--yellow)'].map((fill, i) => (
        <path key={fill} d={`M${18 + i * 58} 66h48l-6 40h-36z`} fill={fill} {...shape} />
      ))}
      <rect x={76} y={8} width={48} height={30} rx={5} fill="#fff" {...shape} />
      <path d="M86 19h28M86 28h18" {...line} strokeWidth={3} />
      <path d="M100 42v14m-7-7 7 8 7-8" {...line} />
    </>
  ),
  data: (
    <>
      <path d="M14 88h172" {...line} />
      {dots('34,72 52,72 43,56 70,72 61,56 52,40', 'var(--blue)', 8)}
      <circle cx={152} cy={64} r={25} fill="#fff" {...shape} />
      <path d="m170 83 17 19" {...line} strokeWidth={8} />
      {dots('152,64', 'var(--coral)', 9)}
    </>
  ),
  viz: (
    <>
      <path d="M20 12v92h74" {...line} />
      {[34, 60, 46].map((h, i) => (
        <rect
          key={h}
          x={30 + i * 21}
          y={102 - h}
          width={15}
          height={h}
          fill="var(--pink)"
          {...shape}
        />
      ))}
      <circle cx={148} cy={58} r={36} fill="var(--yellow)" {...shape} />
      <path d="M148 58V22a36 36 0 0 1 33 50z" fill="var(--blue)" {...shape} />
    </>
  ),
  lin: (
    <>
      <path d="M24 8v98h160" {...line} />
      <path d="M36 94 172 22" {...line} stroke="var(--blue)" strokeWidth={6} />
      {dots('52,74 76,82 98,52 122,58 146,26 164,38', 'var(--coral)')}
    </>
  ),
  log: (
    <>
      <path d="M16 60h168" {...line} strokeWidth={2} strokeDasharray="5 8" />
      <path d="M16 100C88 100 88 20 184 20" {...line} stroke="var(--blue)" strokeWidth={6} />
      {dots('34,100 62,93', 'var(--coral)', 9)}
      {dots('134,27 168,20', 'var(--mint)', 9)}
    </>
  ),
  eval: (
    <>
      <rect x={46} y={16} width={84} height={92} rx={8} fill="#fff" {...shape} />
      <rect x={70} y={8} width={36} height={16} rx={5} fill="var(--coral)" {...shape} />
      <path d="M58 68h14l9-24 13 44 10-28 5 8h12" {...line} stroke="var(--blue)" />
      <path d="M152 46v44m-22-22h44" stroke={INK} strokeWidth={22} />
      <path d="M152 49v38m-19-19h38" stroke="var(--mint)" strokeWidth={15} />
    </>
  ),
  tree: (
    <>
      <path d="M100 34 52 74m48-40 48 40" {...line} />
      <rect x={72} y={8} width={56} height={30} rx={8} fill="var(--yellow)" {...shape} />
      {[20, 116].map((x) => (
        <rect key={x} x={x} y={70} width={64} height={40} rx={5} fill="#fff" {...shape} />
      ))}
      {dots('36,90 52,90 68,90', 'var(--mint)', 6)}
      {dots('132,90 148,90 164,90', 'var(--coral)', 6)}
    </>
  ),
  clus: (
    <>
      {dots('28,36 52,22 60,52 34,60', 'var(--mint)')}
      {dots('140,30 166,20 174,48 148,58', 'var(--pink)')}
      {dots('80,86 102,106 120,84', 'var(--yellow)')}
      <path d="m39 37 10 10m0-10L39 47m113-14 10 10m0-10-10 10M96 84l10 10m0-10L96 94" {...line} />
    </>
  ),
  nn: (
    <>
      <path d="M44 30 106 60 44 92M106 60h56" {...line} />
      {dots('40,30 40,92', 'var(--blue)', 15)}
      <circle cx={106} cy={60} r={24} fill="var(--pink)" {...shape} />
      <path d="M94 68c12 0 12-16 24-16" {...line} />
      <path d="m168 36-14 24h12l-8 24 24-32h-13l9-16z" fill="var(--yellow)" {...shape} />
    </>
  ),
};

export const GameArt = ({ id }: { id: GameId }) => (
  <svg className="game-art" viewBox="0 0 200 120" aria-hidden="true">
    {PICTURES[id]}
  </svg>
);
