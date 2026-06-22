import * as THREE from 'three';

export function computeAccelerations(
  points: THREE.Vector3[],
  speeds: number[]
): number[] {
  const n = points.length;
  if (n < 2) return new Array(n).fill(0);

  const accelerations: number[] = [];

  for (let i = 0; i < n; i++) {
    let acceleration: number;

    if (i === 0) {
      const dv = speeds[1] - speeds[0];
      const dt = getTimeStep(points[0], points[1], speeds[0], speeds[1]);
      acceleration = dt > 0 ? dv / dt : 0;
    } else if (i === n - 1) {
      const dv = speeds[n - 1] - speeds[n - 2];
      const dt = getTimeStep(points[n - 2], points[n - 1], speeds[n - 2], speeds[n - 1]);
      acceleration = dt > 0 ? dv / dt : 0;
    } else {
      const dv = speeds[i + 1] - speeds[i - 1];
      const distance1 = points[i].distanceTo(points[i - 1]);
      const distance2 = points[i + 1].distanceTo(points[i]);
      const avgSpeed1 = (speeds[i] + speeds[i - 1]) / 2;
      const avgSpeed2 = (speeds[i + 1] + speeds[i]) / 2;
      const dt = (avgSpeed1 > 0 ? distance1 / avgSpeed1 : 0) +
        (avgSpeed2 > 0 ? distance2 / avgSpeed2 : 0);
      acceleration = dt > 0 ? dv / dt : 0;
    }

    accelerations.push(acceleration);
  }

  return accelerations;
}

function getTimeStep(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  v1: number,
  v2: number
): number {
  const distance = p1.distanceTo(p2);
  const avgSpeed = (v1 + v2) / 2;
  return avgSpeed > 0 ? distance / avgSpeed : 0;
}

export function getAccelerationAtProgress(
  accelerations: number[],
  progress: number,
  closed: boolean
): number {
  const n = accelerations.length;
  if (n === 0) return 0;

  if (closed) {
    progress = progress % 1;
    if (progress < 0) progress += 1;
  } else {
    progress = Math.max(0, Math.min(1, progress));
  }

  const index = progress * (n - 1);
  const i = Math.floor(index);
  const t = index - i;

  if (i >= n - 1) return accelerations[n - 1];

  return accelerations[i] + (accelerations[i + 1] - accelerations[i]) * t;
}
