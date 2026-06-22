import * as THREE from 'three';
import type { TrackData, TrackPoint } from '@/types';
import { createCatmullRomSpline, computeTangents } from './spline';
import {
  computeCurvature,
  computeNormalsAndBinormals,
} from './curvature';
import { computeSpeeds } from '../kinematics/velocity';
import { computeAccelerations } from '../kinematics/acceleration';
import { computeGForces } from '../gforce/gforce';

export function generateTrackPath(trackData: TrackData): TrackPoint[] {
  const { controlPoints, closed, subdivision } = trackData;

  if (controlPoints.length < 2) return [];

  const positions = createCatmullRomSpline(
    controlPoints.map((cp) => cp.position),
    closed,
    subdivision
  );

  const tangents = computeTangents(positions, closed);
  const curvatures = computeCurvature(positions, tangents);
  const { normals, binormals } = computeNormalsAndBinormals(positions, tangents);

  const distances = computeCumulativeDistances(positions);
  const speeds = computeSpeeds(positions, 15, 9.8);
  const accelerations = computeAccelerations(positions, speeds);
  const gForces = computeGForces(curvatures, speeds, normals, 9.8);

  const trackPoints: TrackPoint[] = [];

  for (let i = 0; i < positions.length; i++) {
    trackPoints.push({
      position: positions[i],
      tangent: tangents[i],
      normal: normals[i],
      binormal: binormals[i],
      curvature: curvatures[i],
      speed: speeds[i],
      acceleration: accelerations[i],
      gForce: gForces[i],
      distance: distances[i],
    });
  }

  return trackPoints;
}

export function computeCumulativeDistances(
  points: THREE.Vector3[]
): number[] {
  const distances: number[] = [0];
  let total = 0;

  for (let i = 1; i < points.length; i++) {
    total += points[i].distanceTo(points[i - 1]);
    distances.push(total);
  }

  return distances;
}

export function getTrackPointAtProgress(
  trackPoints: TrackPoint[],
  progress: number,
  closed: boolean
): TrackPoint {
  const n = trackPoints.length;
  if (n === 0) {
    return {
      position: new THREE.Vector3(),
      tangent: new THREE.Vector3(0, 0, -1),
      normal: new THREE.Vector3(0, 1, 0),
      binormal: new THREE.Vector3(1, 0, 0),
      curvature: 0,
      speed: 0,
      acceleration: 0,
      gForce: 1,
      distance: 0,
    };
  }

  if (closed) {
    progress = progress % 1;
    if (progress < 0) progress += 1;
  } else {
    progress = Math.max(0, Math.min(1, progress));
  }

  const index = progress * (n - 1);
  const i = Math.floor(index);
  const t = index - i;

  if (i >= n - 1) {
    return { ...trackPoints[n - 1] };
  }

  const p0 = trackPoints[i];
  const p1 = trackPoints[i + 1];

  return {
    position: new THREE.Vector3().lerpVectors(p0.position, p1.position, t),
    tangent: new THREE.Vector3().lerpVectors(p0.tangent, p1.tangent, t).normalize(),
    normal: new THREE.Vector3().lerpVectors(p0.normal, p1.normal, t).normalize(),
    binormal: new THREE.Vector3().lerpVectors(p0.binormal, p1.binormal, t).normalize(),
    curvature: p0.curvature + (p1.curvature - p0.curvature) * t,
    speed: p0.speed + (p1.speed - p0.speed) * t,
    acceleration: p0.acceleration + (p1.acceleration - p0.acceleration) * t,
    gForce: p0.gForce + (p1.gForce - p0.gForce) * t,
    distance: p0.distance + (p1.distance - p0.distance) * t,
  };
}
