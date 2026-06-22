import * as THREE from 'three';
import type { TrackData, ControlPoint, Vec3 } from '@/types';

export function createCatmullRomSpline(
  controlPoints: Vec3[],
  closed: boolean,
  segments: number
): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const n = controlPoints.length;

  if (n < 2) return [];

  const cp = controlPoints.map(
    (p) => new THREE.Vector3(p.x, p.y, p.z)
  );

  const totalSegments = segments;

  for (let i = 0; i <= totalSegments; i++) {
    const t = i / totalSegments;
    const point = catmullRomPoint(cp, t, closed);
    points.push(point);
  }

  return points;
}

export function catmullRomPoint(
  points: THREE.Vector3[],
  t: number,
  closed: boolean
): THREE.Vector3 {
  const n = points.length;

  if (n < 2) return points[0]?.clone() || new THREE.Vector3();
  if (n === 2) {
    return new THREE.Vector3().lerpVectors(points[0], points[1], t);
  }

  const segments = closed ? n : n - 1;
  const totalT = t * segments;
  const segmentIndex = Math.min(Math.floor(totalT), segments - 1);
  const localT = totalT - segmentIndex;

  let p0: THREE.Vector3;
  let p1: THREE.Vector3;
  let p2: THREE.Vector3;
  let p3: THREE.Vector3;

  if (closed) {
    p0 = points[(segmentIndex - 1 + n) % n];
    p1 = points[segmentIndex % n];
    p2 = points[(segmentIndex + 1) % n];
    p3 = points[(segmentIndex + 2) % n];
  } else {
    p0 = points[Math.max(0, segmentIndex - 1)];
    p1 = points[segmentIndex];
    p2 = points[Math.min(n - 1, segmentIndex + 1)];
    p3 = points[Math.min(n - 1, segmentIndex + 2)];
  }

  return catmullRom(p0, p1, p2, p3, localT);
}

function catmullRom(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number
): THREE.Vector3 {
  const t2 = t * t;
  const t3 = t2 * t;

  const v0 = new THREE.Vector3()
    .subVectors(p2, p0)
    .multiplyScalar(0.5);
  const v1 = new THREE.Vector3()
    .subVectors(p3, p1)
    .multiplyScalar(0.5);

  const result = new THREE.Vector3();

  result.x = (2 * p1.x - 2 * p2.x + v0.x + v1.x) * t3 +
    (-3 * p1.x + 3 * p2.x - 2 * v0.x - v1.x) * t2 +
    v0.x * t + p1.x;

  result.y = (2 * p1.y - 2 * p2.y + v0.y + v1.y) * t3 +
    (-3 * p1.y + 3 * p2.y - 2 * v0.y - v1.y) * t2 +
    v0.y * t + p1.y;

  result.z = (2 * p1.z - 2 * p2.z + v0.z + v1.z) * t3 +
    (-3 * p1.z + 3 * p2.z - 2 * v0.z - v1.z) * t2 +
    v0.z * t + p1.z;

  return result;
}

export function computeTangents(
  points: THREE.Vector3[],
  closed: boolean
): THREE.Vector3[] {
  const n = points.length;
  const tangents: THREE.Vector3[] = [];

  for (let i = 0; i < n; i++) {
    let tangent: THREE.Vector3;

    if (i === 0) {
      if (closed) {
        tangent = new THREE.Vector3()
          .subVectors(points[1], points[n - 1])
          .normalize();
      } else {
        tangent = new THREE.Vector3()
          .subVectors(points[1], points[0])
          .normalize();
      }
    } else if (i === n - 1) {
      if (closed) {
        tangent = new THREE.Vector3()
          .subVectors(points[0], points[n - 2])
          .normalize();
      } else {
        tangent = new THREE.Vector3()
          .subVectors(points[n - 1], points[n - 2])
          .normalize();
      }
    } else {
      tangent = new THREE.Vector3()
        .subVectors(points[i + 1], points[i - 1])
        .normalize();
    }

    tangents.push(tangent);
  }

  return tangents;
}

export function getPointAtProgress(
  points: THREE.Vector3[],
  progress: number,
  closed: boolean
): THREE.Vector3 {
  const n = points.length;
  if (n === 0) return new THREE.Vector3();

  if (closed) {
    progress = progress % 1;
    if (progress < 0) progress += 1;
  } else {
    progress = Math.max(0, Math.min(1, progress));
  }

  const index = progress * (n - 1);
  const i = Math.floor(index);
  const t = index - i;

  if (i >= n - 1) return points[n - 1].clone();

  return new THREE.Vector3().lerpVectors(points[i], points[i + 1], t);
}

export function getTangentAtProgress(
  tangents: THREE.Vector3[],
  progress: number,
  closed: boolean
): THREE.Vector3 {
  const n = tangents.length;
  if (n === 0) return new THREE.Vector3(0, 0, -1);

  if (closed) {
    progress = progress % 1;
    if (progress < 0) progress += 1;
  } else {
    progress = Math.max(0, Math.min(1, progress));
  }

  const index = progress * (n - 1);
  const i = Math.floor(index);
  const t = index - i;

  if (i >= n - 1) return tangents[n - 1].clone();

  return new THREE.Vector3().lerpVectors(tangents[i], tangents[i + 1], t).normalize();
}
