import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { TrackPoint } from '@/types';

interface CartProps {
  trackPoints: TrackPoint[];
  progress: number;
  closed: boolean;
  visible?: boolean;
}

export function Cart({
  trackPoints,
  progress,
  closed,
  visible = true,
}: CartProps) {
  const groupRef = useRef<THREE.Group>(null);

  const cartGeometry = useMemo(() => {
    return new THREE.BoxGeometry(2, 1.2, 1.5);
  }, []);

  const seatGeometry = useMemo(() => {
    return new THREE.BoxGeometry(1.6, 0.3, 1.2);
  }, []);

  useFrame(() => {
    if (!groupRef.current || trackPoints.length < 2) return;

    const clampedProgress = closed
      ? progress % 1
      : Math.max(0, Math.min(1, progress));

    const n = trackPoints.length;
    const index = clampedProgress * (n - 1);
    const i = Math.floor(index);
    const t = index - i;

    const i0 = Math.min(i, n - 1);
    const i1 = Math.min(i + 1, n - 1);

    const p0 = trackPoints[i0];
    const p1 = trackPoints[i1];

    const position = new THREE.Vector3().lerpVectors(
      p0.position,
      p1.position,
      t
    );

    const tangent = new THREE.Vector3()
      .lerpVectors(p0.tangent, p1.tangent, t)
      .normalize();

    const normal = new THREE.Vector3()
      .lerpVectors(p0.normal, p1.normal, t)
      .normalize();

    const binormal = new THREE.Vector3()
      .lerpVectors(p0.binormal, p1.binormal, t)
      .normalize();

    groupRef.current.position.copy(position);

    const matrix = new THREE.Matrix4();
    matrix.makeBasis(binormal, normal, tangent);
    groupRef.current.quaternion.setFromRotationMatrix(matrix);

    groupRef.current.position.add(normal.clone().multiplyScalar(1));
  });

  if (!visible || trackPoints.length < 2) return null;

  return (
    <group ref={groupRef}>
      <mesh geometry={cartGeometry} position={[0, 0.6, 0]}>
        <meshStandardMaterial
          color={0xff3b6b}
          metalness={0.5}
          roughness={0.3}
          emissive={0x330011}
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh geometry={seatGeometry} position={[0, 0.15, 0]}>
        <meshStandardMaterial color={0x222222} metalness={0.3} roughness={0.7} />
      </mesh>

      <mesh position={[-0.6, 1.2, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color={0xffcc00}
          emissive={0x443300}
          emissiveIntensity={0.5}
        />
      </mesh>

      <mesh position={[0.6, 1.2, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color={0xffcc00}
          emissive={0x443300}
          emissiveIntensity={0.5}
        />
      </mesh>

      <pointLight color={0xff3b6b} intensity={0.5} distance={5} />
    </group>
  );
}
