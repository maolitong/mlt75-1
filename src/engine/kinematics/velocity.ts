import * as THREE from 'three';

export function computeSpeeds(
  points: THREE.Vector3[],
  initialSpeed: number,
  gravity: number = 9.8
): number[] {
  const n = points.length;
  if (n === 0) return [];

  const speeds: number[] = [];
  const initialHeight = points[0].y;
  const initialEnergy = 0.5 * initialSpeed * initialSpeed + gravity * initialHeight;

  for (let i = 0; i < n; i++) {
    const height = points[i].y;
    const potentialEnergy = gravity * height;
    const kineticEnergy = initialEnergy - potentialEnergy;

    if (kineticEnergy <= 0) {
      speeds.push(0.1);
    } else {
      const speed = Math.sqrt(2 * kineticEnergy);
      speeds.push(speed);
    }
  }

  return speeds;
}

export function computeTotalTime(
  points: THREE.Vector3[],
  speeds: number[]
): number {
  let totalTime = 0;

  for (let i = 1; i < points.length; i++) {
    const distance = points[i].distanceTo(points[i - 1]);
    const avgSpeed = (speeds[i] + speeds[i - 1]) / 2;
    if (avgSpeed > 0) {
      totalTime += distance / avgSpeed;
    }
  }

  return totalTime;
}

export function getSpeedAtProgress(
  speeds: number[],
  progress: number,
  closed: boolean
): number {
  const n = speeds.length;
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

  if (i >= n - 1) return speeds[n - 1];

  return speeds[i] + (speeds[i + 1] - speeds[i]) * t;
}
