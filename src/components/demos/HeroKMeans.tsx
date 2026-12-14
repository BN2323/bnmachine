import { useRef } from 'react';
import { KMeansMap } from './KMeansMap';
import { describeProgress, useKMeans } from './useKMeans';

const HEIGHT = 420;

export default function HeroKMeans() {
  const map = useRef<HTMLDivElement>(null);
  const kmeans = useKMeans({ k: 4, pointsPerBlob: 15, seed: 7, crowdedStart: true });
  const aspect = () => map.current!.clientWidth / HEIGHT;

  return (
    <>
      <div ref={map}>
        <KMeansMap
          {...kmeans}
          height={HEIGHT}
          label="K-means clustering map. Click to add points."
          onPick={kmeans.addPoint}
        />
      </div>
      <div className="hero-bar">
        <div className="wrap">
          <button className="primary" onClick={() => kmeans.run(aspect())}>
            Run k-means
          </button>
          <button onClick={() => kmeans.moveOnce(aspect())}>One move</button>
          <button onClick={kmeans.restart}>New random start</button>
          <output>
            {kmeans.points.length} points, k = 4. {describeProgress(kmeans)}
          </output>
        </div>
      </div>
    </>
  );
}
