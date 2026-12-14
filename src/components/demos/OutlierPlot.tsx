import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { DragHandle } from '@/components/ui/marks';
import { Figures, Panel } from '@/components/ui/controls';
import { clamp, formatNumber } from '@/lib/format';
import { boxSummary } from '@/lib/stats';
import { BoxPlot, boxScale } from './BoxPlot';

const RANGE: [number, number] = [-60, 160];

export default function OutlierPlot() {
  const [values, setValues] = useState([12, 18, 22, 41, 45, 50, 57, 118]);
  const box = boxSummary(values);

  return (
    <Panel title="Drag a value until it becomes an outlier">
      <Chart label="Box plot with movable values" height={210}>
        {(width) => {
          const scale = boxScale(RANGE, width);
          return (
            <>
              <BoxPlot summary={box} range={RANGE} width={width} showFences />
              {values.map((value, i) => (
                <DragHandle
                  key={i}
                  x={scale.toPixel(value)}
                  y={145}
                  label={`Value ${value}`}
                  color={box.outliers.includes(value) ? 'var(--series-2)' : 'var(--series-1)'}
                  keyStep={scale.toPixel(1) - scale.toPixel(0)}
                  onMove={(p) => {
                    const next = clamp(Math.round(scale.toValue(p.x)), ...RANGE);
                    setValues(values.map((v, j) => (j === i ? next : v)));
                  }}
                />
              ))}
            </>
          );
        }}
      </Chart>
      <Figures
        items={[
          { label: 'Q1', value: formatNumber(box.q1, 1) },
          { label: 'Median', value: formatNumber(box.median, 1) },
          { label: 'Q3', value: formatNumber(box.q3, 1) },
          { label: 'IQR', value: formatNumber(box.iqr, 1) },
          { label: 'Outliers', value: box.outliers.join(', ') || 'none' },
        ]}
      />
    </Panel>
  );
}
