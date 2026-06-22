import * as THREE from 'three';

export function computeCurvature(
  points: THREE.Vector3[],
  tangents: THREE.Vector3[]
): number[] {
  const n = points.length;
  const curvatures: number[] = [];

  for (let i = 0; i < n; i++) {
    let curvature: number;

    if (i === 0) {
      curvature = computeSingleCurvature(
        points[0],
        points[1],
        points[2],
        tangents[0]
      );
    } else if (i === n - 1) {
      curvature = computeSingleCurvature(
        points[n - 3],
        points[n - 2],
        points[n - 1],
        tangents[n - 1]
      );
    } else {
      const prev = computeSingleCurvature(
        points[i - 1],
        points[i],
        points[i + 1],
        tangents[i]
      );
      curvature = prev;
    }

    curvatures.push(curvature);
  }

  return curvatures;
}

function computeSingleCurvature(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  tangent: THREE.Vector3
): number {
  const v1 = new THREE.Vector3().subVectors(p1, p0);
  const v2 = new THREE.Vector3().subVectors(p2, p1);

  const ds1 = v1.length();
  const ds2 = v2.length();
  const dsAvg = (ds1 + ds2) / 2;

  if (dsAvg === 0) return 0;

  const t1 = v1.clone().normalize();
  const t2 = v2.clone().normalize();

  const dt = new THREE.Vector3().subVectors(t2, t1);
  const dtMag = dt.length();

  const curvature = dtMag / dsAvg;

  return Math.min(curvature, 2);
}

export function curvatureToRadius(curvature: number): number {
  if (curvature < 0.001) return Infinity;
  return 1 / curvature;
}

export function computeNormalsAndBinormals(
  points: THREE.Vector3[],
  tangents: THREE.Vector3[],
  upVector: THREE.Vector3 = new THREE.Vector3(0, 1, 0)
): { normals: THREE.Vector3[]; binormals: THREE.Vector3[] } {
  const n = points.length;
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];

  if (n === 0) return { normals, binormals };

  let normal = new THREE.Vector3();
  let binormal = new THREE.Vector3();

  for (let i = 0; i < n; i++) {
    const tangent = tangents[i].clone().normalize();

    if (i === 0) {
      binormal = new THREE.Vector3().crossVectors(tangent, upVector).normalize();
      normal = new THREE.Vector3().crossVectors(binormal, tangent).normalize();
    } else {
      const prevBinormal = binormals[i - 1];
      const prevNormal = normals[i - 1];

      const rotAxis = new THREE.Vector3()
        .crossVectors(tangents[i - 1], tangent)
        .normalize();
      const rotAngle = tangents[i - 1].angleTo(tangent);

      if (rotAxis.lengthSq() > 0.0001) {
        normal = prevNormal.clone().applyAxisAngle(rotAxis, rotAngle);
        binormal = prevBinormal.clone().applyAxisAngle(rotAxis, rotAngle);
      } else {
        normal = prevNormal.clone();
        binormal = prevBinormal.clone();
      }

      binormal.crossVectors(tangent, normal).normalize();
      normal.crossVectors(binormal, tangent).normalize();
    }

    normals.push(normal.clone());
    binormals.push(binormal.clone());
  }

  return { normals, binormals };
}
