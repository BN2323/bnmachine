/*
 * Tokkae, the site's mascot: a tokay gecko, the night-time caller of Cambodian houses.
 * Its orange spots are data points and its tail is a sigmoid curve.
 */
const INK = '#17142b';
const SKIN = '#5d8bff';
const SPOT = '#ff6d55';
const TOE = '#ff9fca';

type Mood = 'hello' | 'think' | 'cheer';

interface Props {
  mood?: Mood;
  /** Show only the face, for the logo. */
  headOnly?: boolean;
  /** Leave empty when the drawing is decoration. */
  label?: string;
  className?: string;
}

function Limb({ d, hand }: { d: string; hand: [number, number] }) {
  const [x, y] = hand;
  const toes = [
    [-10, -5],
    [-4, -12],
    [5, -12],
    [11, -4],
  ];
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={21} strokeLinecap="round" />
      {toes.map(([dx, dy]) => (
        <circle key={dx} cx={x + dx} cy={y + dy} r={6} fill={TOE} stroke={INK} strokeWidth={3} />
      ))}
      <path d={d} fill="none" stroke={SKIN} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
}

function Eye({ x, mood }: { x: number; mood: Mood }) {
  if (mood === 'cheer') {
    return (
      <path
        d={`M${x - 15} 50 Q${x} 26 ${x + 15} 50`}
        fill="none"
        stroke={INK}
        strokeWidth={6}
        strokeLinecap="round"
      />
    );
  }
  const look = mood === 'think' ? { dx: 5, dy: -7 } : { dx: 0, dy: 0 };
  return (
    <g>
      <circle cx={x} cy={44} r={21} fill="#fff" stroke={INK} strokeWidth={4} />
      <circle cx={x + look.dx} cy={44 + look.dy} r={13} fill="#ffd21f" />
      <ellipse cx={x + look.dx} cy={44 + look.dy} rx={5.5} ry={11} fill={INK} />
      <circle cx={x + look.dx + 4} cy={38 + look.dy} r={3.2} fill="#fff" />
    </g>
  );
}

const MOUTHS: Record<Mood, string> = {
  hello: 'M56 90 C74 114 126 114 144 90',
  think: 'M76 102 C90 96 110 108 126 98',
  cheer: 'M62 90 C70 122 130 122 138 90 Z',
};

export function Tokkae({ mood = 'hello', headOnly = false, label, className }: Props) {
  return (
    <svg
      viewBox={headOnly ? '26 8 148 124' : '0 0 220 214'}
      className={className}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {!headOnly && (
        <>
          {[INK, SKIN].map((color, i) => (
            <path
              key={color}
              d="M78 188 C18 196 56 122 14 116"
              fill="none"
              stroke={color}
              strokeWidth={i ? 13 : 20}
              strokeLinecap="round"
            />
          ))}
          <Limb d="M76 190 L64 202" hand={[58, 204]} />
          <Limb d="M124 190 L136 202" hand={[142, 204]} />
          <path
            d="M62 150 C62 112 138 112 138 150 C142 186 128 202 100 202 C72 202 58 186 62 150Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={4}
          />
          <ellipse cx={100} cy={168} rx={23} ry={27} fill="#dfe6ff" />
          <Limb
            d={mood === 'think' ? 'M134 148 Q158 150 134 124' : 'M134 148 Q170 150 182 112'}
            hand={mood === 'think' ? [132, 122] : [184, 102]}
          />
          <Limb
            d={mood === 'cheer' ? 'M66 148 Q34 146 26 100' : 'M66 148 Q44 160 54 174'}
            hand={mood === 'cheer' ? [24, 92] : [58, 180]}
          />
        </>
      )}
      <circle cx={62} cy={44} r={28} fill={SKIN} stroke={INK} strokeWidth={4} />
      <circle cx={138} cy={44} r={28} fill={SKIN} stroke={INK} strokeWidth={4} />
      <path
        d="M32 84 C30 56 60 46 100 46 C140 46 170 56 168 84 C166 112 134 126 100 126 C66 126 34 112 32 84Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={4}
      />
      <circle cx={62} cy={44} r={24} fill={SKIN} />
      <circle cx={138} cy={44} r={24} fill={SKIN} />
      <Eye x={62} mood={mood} />
      <Eye x={138} mood={mood} />
      {[
        [100, 60, 6],
        [89, 72, 3.5],
        [112, 73, 4],
        [46, 82, 5],
        [154, 82, 5],
      ].map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill={SPOT} />
      ))}
      <circle cx={93} cy={84} r={2.2} fill={INK} />
      <circle cx={107} cy={84} r={2.2} fill={INK} />
      <path
        d={MOUTHS[mood]}
        fill={mood === 'cheer' ? SPOT : 'none'}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
