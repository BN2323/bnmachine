/** Tiny drawings on a 48 by 34 canvas, so each chart type can be recognised by its shape. */
const FILLED: Record<string, string> = {
  'Area chart': 'M4 30V21l11-9 9 6L44 6v24z',
  'Bar chart': 'M5 30V16h7v14zm15 0V6h7v24zm15 0V12h7v18z',
  Histogram: 'M4 30v-7h8v7zm8 0V14h8v16zm8 0V5h8v25zm8 0V12h8v18zm8 0v-8h8v8z',
  'Pie chart': 'M22 5a13 13 0 1 0 13 13H22zM26 2v12h12A12 12 0 0 0 26 2z',
};
const OUTLINED: Record<string, string> = {
  'Line graph': 'M4 27 15 14l9 7L44 5',
  'Scatter plot': 'M8 25h.1M15 18h.1M20 24h.1M25 13h.1M31 17h.1M36 8h.1M42 11h.1',
  'Box plot': 'M4 17h8m24 0h8M4 11v12m40-12v12M12 8h24v18H12zm10 0v18',
  'Stacked bar': 'M6 30V19h10v11zm0-11V9h10v10zm20 11V15h10v15zm0-15V4h10v11z',
};

export function ChartIcon({ name }: { name: string }) {
  const isFilled = name in FILLED;
  return (
    <svg className="chart-icon" viewBox="0 0 48 34" aria-hidden="true">
      <path
        d={isFilled ? FILLED[name] : OUTLINED[name]}
        fill={isFilled ? 'currentColor' : 'none'}
        stroke={isFilled ? 'var(--panel)' : 'currentColor'}
        strokeWidth={isFilled ? 1.5 : name === 'Scatter plot' ? 6 : 3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
