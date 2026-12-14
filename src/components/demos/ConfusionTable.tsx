import type { ConfusionMatrix } from '@/lib/classification';

export function ConfusionTable({ matrix }: { matrix: ConfusionMatrix }) {
  return (
    <div className="confusion">
      <div className="is-right">
        <b>{matrix.tp}</b>TP: positive, predicted positive
      </div>
      <div>
        <b>{matrix.fp}</b>FP: negative, predicted positive
      </div>
      <div>
        <b>{matrix.fn}</b>FN: positive, predicted negative
      </div>
      <div className="is-right">
        <b>{matrix.tn}</b>TN: negative, predicted negative
      </div>
    </div>
  );
}
