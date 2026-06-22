import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import type { TrackPoint, DisplayMode } from '@/types';
import {
  gForceToColor,
  speedToColor,
  curvatureToColor,
} from '@/engine/gforce/gforce';

interface TrackProps {
  trackPoints: TrackPoint[];
  displayMode: DisplayMode;
  tubeRadius?: number;
}

export function Track({
  trackPoints,
  displayMode,
  tubeRadius = 0.3,
}: TrackProps) {

  const { tubeGeometry, linePoints, pointColors } = useMemo(() => {
    if (trackPoints.length < 2) {
      return {
        tubeGeometry: new THREE.BufferGeometry(),
        linePoints: [] as THREE.Vector3[],
        pointColors: [] as string[],
      };
    }

    const positions = trackPoints.map((p) => p.position.clone());
    const curve = new THREE.CatmullRomCurve3(positions, false, 'catmullrom', 0.5);

    const tubeGeo = new THREE.TubeGeometry(curve, trackPoints.length * 2, tubeRadius, 8, false);

    const colors: number[] = [];
    const colorArray = new Float32Array(tubeGeo.attributes.position.count * 3);

    const maxSpeed = Math.max(...trackPoints.map((p) => p.speed));
    const pointColors: string[] = [];

    for (let i = 0; i < trackPoints.length; i++) {
      const point = trackPoints[i];
      let color: THREE.Color;

      switch (displayMode) {
        case 'gforce':
          color = gForceToColor(point.gForce);
          break;
        case 'speed':
          color = speedToColor(point.speed, maxSpeed || 1);
          break;
        case 'curvature':
          color = curvatureToColor(point.curvature);
          break;
        default:
          color = new THREE.Color(0x00f0ff);
      }

      colors.push(color.r, color.g, color.b);
      pointColors.push('#' + color.getHexString());
    }

    const segments = trackPoints.length - 1;
    const radialSegments = 8;

    for (let i = 0; i <= segments; i++) {
      const colorIndex = Math.min(i, trackPoints.length - 1);
      const r = colors[colorIndex * 3];
      const g = colors[colorIndex * 3 + 1];
      const b = colors[colorIndex * 3 + 2];

      for (let j = 0; j <= radialSegments; j++) {
        const vertexIndex = i * (radialSegments + 1) + j;
        if (vertexIndex * 3 < colorArray.length) {
          colorArray[vertexIndex * 3] = r;
          colorArray[vertexIndex * 3 + 1] = g;
          colorArray[vertexIndex * 3 + 2] = b;
        }
      }
    }

    tubeGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    return {
      tubeGeometry: tubeGeo,
      linePoints: positions,
      pointColors,
    };
  }, [trackPoints, displayMode, tubeRadius]);

  if (trackPoints.length < 2) return null;

  return (
    <group>
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          vertexColors
          metalness={0.3}
          roughness={0.4}
          emissive={new THREE.Color(0x001122)}
          emissiveIntensity={0.2}
        />
      </mesh>

      <Line
        points={linePoints}
        color="#00f0ff"
        lineWidth={2}
        transparent
        opacity={0.8}
      />
    </group>
  );
}
