interface Props {
  value: number;
  total: number;
  label: string;
}

export function ProgressBar({ value, total, label }: Props) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
    >
      <i style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  );
}
