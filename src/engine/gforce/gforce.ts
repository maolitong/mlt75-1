import * as THREE from 'three';

export function computeGForces(
  curvatures: number[],
  speeds: number[],
  normals: THREE.Vector3[],
  gravity: number = 9.8
): number[] {
  const n = curvatures.length;
  const gForces: number[] = [];

  const gravityVector = new THREE.Vector3(0, -1, 0);

  for (let i = 0; i < n; i++) {
    const curvature = curvatures[i];
    const speed = speeds[i];
    const normal = normals[i];

    const centripetalAcceleration = curvature > 0.001
      ? speed * speed * curvature
      : 0;

    const centripetalVector = normal.clone().multiplyScalar(centripetalAcceleration);

    const totalAcceleration = centripetalVector.clone().sub(
      gravityVector.clone().multiplyScalar(gravity)
    );

    const gForce = totalAcceleration.length() / gravity;

    gForces.push(gForce);
  }

  return gForces;
}

export function gForceToColor(gForce: number): THREE.Color {
  const clampedG = Math.max(0, Math.min(6, gForce));
  const t = clampedG / 6;

  const color = new THREE.Color();

  if (t < 0.3) {
    const localT = t / 0.3;
    color.setHSL(0.4, 1, 0.3 + localT * 0.2);
  } else if (t < 0.6) {
    const localT = (t - 0.3) / 0.3;
    color.setHSL(0.4 - localT * 0.4, 1, 0.5);
  } else {
    const localT = (t - 0.6) / 0.4;
    color.setHSL(0 - localT * 0.1, 1, 0.4 + localT * 0.1);
  }

  return color;
}

export function gForceToHex(gForce: number): string {
  const color = gForceToColor(gForce);
  return '#' + color.getHexString();
}

export function speedToColor(speed: number, maxSpeed: number): THREE.Color {
  const t = Math.min(1, Math.max(0, speed / maxSpeed));
  const color = new THREE.Color();

  if (t < 0.5) {
    const localT = t / 0.5;
    color.setRGB(0, localT, 1 - localT * 0.5);
  } else {
    const localT = (t - 0.5) / 0.5;
    color.setRGB(localT, 1 - localT * 0.5, 0);
  }

  return color;
}

export function curvatureToColor(curvature: number): THREE.Color {
  const t = Math.min(1, curvature * 5);
  const color = new THREE.Color();

  if (t < 0.5) {
    const localT = t / 0.5;
    color.setRGB(0, localT, 1);
  } else {
    const localT = (t - 0.5) / 0.5;
    color.setRGB(localT, 1 - localT, 0);
  }

  return color;
}
