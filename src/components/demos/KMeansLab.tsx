import { useMemo, useRef } from 'react';
import { Bars, Panel, Readout, Row, Slider } from '@/components/ui/controls';
import { formatNumber } from '@/lib/format';
import { elbowCurve, wcss } from '@/lib/kmeans';
import { createRandom } from '@/lib/random';
import { KMeansMap } from './KMeansMap';
import { describeProgress, useKMeans } from './useKMeans';

const HEIGHT = 370;
/** The elbow chart uses one fixed shape, so its numbers do not change with the window. */
const ELBOW_ASPECT = 2;

export default function KMeansLab() {
  const map = useRef<HTMLDivElement>(null);
  const kmeans = useKMeans({ k: 3, pointsPerBlob: 12, seed: 21 });
  const { points, centroids } = kmeans;
  const k = centroids.length;
  const aspect = () => map.current!.clientWidth / HEIGHT;
  const elbow = useMemo(() => elbowCurve(points, 6, createRandom(5), ELBOW_ASPECT), [points]);

  return (
    <>
      <Panel title="K-means, one move at a time. Click to add points" span={8}>
        <div ref={map}>
          <KMeansMap {...kmeans} height={HEIGHT} onPick={kmeans.addPoint} />
        </div>
        <Slider
          label="Clusters k"
          value={k}
          display={`${k}`}
          min={1}
          max={6}
          step={1}
          onChange={kmeans.setK}
        />
        <Row>
          <button className="primary" onClick={() => kmeans.moveOnce(aspect())}>
            One move
          </button>
          <button onClick={() => kmeans.run(aspect())}>Run</button>
          <button onClick={kmeans.restart}>New start</button>
          <button onClick={kmeans.newData}>New data</button>
        </Row>
      </Panel>
      <Panel title="Elbow: best WCSS for each k" span={4}>
        <Bars
          bars={elbow.map((value, i) => ({
            label: `k = ${i + 1}`,
            share: value / elbow[0],
            text: formatNumber(value),
            color: i + 1 === k ? 'var(--series-2)' : undefined,
          }))}
        />
        <Readout>
          {describeProgress(kmeans)}{' '}
          <b>WCSS {formatNumber(wcss(points, centroids, ELBOW_ASPECT))}.</b>{' '}
          {kmeans.settled &&
            'If this is clearly above the bar for the same k, this start got stuck.'}
        </Readout>
      </Panel>
    </>
  );
}
