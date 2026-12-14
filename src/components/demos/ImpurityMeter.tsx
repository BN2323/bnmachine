import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Bars, Panel, Readout, Slider } from '@/components/ui/controls';
import { Dot } from '@/components/ui/marks';
import { formatNumber } from '@/lib/format';
import { entropy, gini } from '@/lib/impurity';

const TOTAL = 14;

export default function ImpurityMeter() {
  const [yes, setYes] = useState(9);
  const share = yes / TOTAL;
  const isPure = yes === 0 || yes === TOTAL;

  return (
    <Panel title={`How mixed is this group of ${TOTAL}?`} span={6}>
      <Chart label={`${yes} yes and ${TOTAL - yes} no`} height={130}>
        {(width) => {
          const r = Math.min(22, width / 17);
          return Array.from({ length: TOTAL }, (_, i) => (
            <Dot
              key={i}
              cx={width / 2 + ((i % 7) - 3) * r * 2.3}
              cy={34 + Math.floor(i / 7) * r * 2.5}
              r={r}
              fill={i < yes ? 'var(--series-5)' : 'var(--series-2)'}
            />
          ));
        }}
      </Chart>
      <Slider
        label="Number of “yes”"
        value={yes}
        display={`${yes}`}
        min={0}
        max={TOTAL}
        step={1}
        onChange={setYes}
      />
      <Bars
        bars={[
          { label: 'Entropy', share: entropy(share), text: formatNumber(entropy(share), 3) },
          { label: 'Gini', share: gini(share), text: formatNumber(gini(share), 3) },
        ]}
      />
      <Readout>
        {isPure ? (
          <>
            <b>Pure.</b> No more questions needed: make it a leaf.
          </>
        ) : yes === TOTAL / 2 ? (
          <>
            <b>Maximum mixing.</b> Entropy peaks at 1 and Gini at 0.5.
          </>
        ) : (
          `${yes} yes and ${TOTAL - yes} no. A good question splits this into purer groups.`
        )}
      </Readout>
    </Panel>
  );
}
