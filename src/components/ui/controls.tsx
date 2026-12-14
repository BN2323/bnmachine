import { useId, type ReactNode } from 'react';
import { clamp, formatNumber } from '@/lib/format';

export function Panel({
  title,
  span = 12,
  children,
}: {
  title?: string;
  /** Columns out of 12 on wide screens. */
  span?: 4 | 5 | 6 | 7 | 8 | 12;
  children: ReactNode;
}) {
  return (
    <div className={`panel span-${span}`}>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display?: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, display, onChange, ...range }: SliderProps) {
  const id = useId();
  return (
    <label className="slider" htmlFor={id}>
      {label} <b>{display ?? formatNumber(value)}</b>
      <input
        id={id}
        type="range"
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        {...range}
      />
    </label>
  );
}

export const Sliders = ({ children }: { children: ReactNode }) => (
  <div className="sliders">{children}</div>
);

export const Row = ({ children }: { children: ReactNode }) => <div className="row">{children}</div>;

/** The line under a demo that explains what just happened. */
export const Readout = ({ children }: { children: ReactNode }) => (
  <p className="readout" aria-live="polite">
    {children}
  </p>
);

interface Option<T> {
  value: T;
  label: string;
}

export function ButtonGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="row" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<NoInfer<T>>[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export interface Bar {
  label: string;
  /** Bar length as a share from 0 to 1. */
  share: number;
  text?: string;
  color?: string;
}

export function Bars({ bars }: { bars: readonly Bar[] }) {
  return (
    <div className="bars">
      {bars.map((bar) => (
        <div key={bar.label}>
          <span>{bar.label}</span>
          <i style={{ width: `${clamp(bar.share, 0, 1) * 100}%`, background: bar.color }} />
          <span>{bar.text ?? formatNumber(bar.share)}</span>
        </div>
      ))}
    </div>
  );
}

export function Figures({ items }: { items: readonly { label: string; value: string }[] }) {
  return (
    <div className="figures">
      {items.map((item) => (
        <div key={item.label}>
          <b>{item.value}</b>
          {item.label}
        </div>
      ))}
    </div>
  );
}
