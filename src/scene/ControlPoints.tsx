import { useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ControlPoint } from '@/types';

interface ControlPointsProps {
  points: ControlPoint[];
  selectedId: string | null;
  showPoints: boolean;
  onSelect: (id: string | null) => void;
  onDrag: (id: string, position: { x: number; y: number; z: number }) => void;
}

export function ControlPoints({
  points,
  selectedId,
  showPoints,
  onSelect,
  onDrag,
}: ControlPointsProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          const pulse = Math.sin(Date.now() * 0.003 + i) * 0.2 + 0.8;
          mesh.material.emissiveIntensity = pulse * 0.5;
        }
      });
    }
  });

  if (!showPoints) return null;

  const handlePointerDown = (
    e: ThreeEvent<PointerEvent>,
    point: ControlPoint
  ) => {
    e.stopPropagation();
    onSelect(point.id);
  };

  return (
    <group ref={groupRef}>
      {points.map((point) => {
        const isSelected = point.id === selectedId;
        const scale = isSelected ? 1.5 : 1;

        return (
          <group key={point.id} position={[point.position.x, point.position.y, point.position.z]}>
            <mesh
              scale={scale}
              onPointerDown={(e) => handlePointerDown(e, point)}
              onPointerMove={(e) => {
                if (e.buttons === 1) {
                  e.stopPropagation();
                }
              }}
            >
              <sphereGeometry args={[0.4, 16, 16]} />
              <meshStandardMaterial
                color={isSelected ? 0x00ff88 : 0x00f0ff}
                emissive={isSelected ? 0x00ff88 : 0x00f0ff}
                emissiveIntensity={0.5}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>

            {isSelected && (
              <mesh scale={2}>
                <ringGeometry args={[0.45, 0.55, 32]} />
                <meshBasicMaterial
                  color={0x00ff88}
                  transparent
                  opacity={0.8}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {points.length > 1 && (
        <line>
          <bufferGeometry
            ref={(geo) => {
              if (geo) {
                geo.setFromPoints(
                  points.map(
                    (p) => new THREE.Vector3(p.position.x, p.position.y, p.position.z)
                  )
                );
              }
            }}
          />
          <lineDashedMaterial
            color={0x00f0ff}
            dashSize={0.5}
            gapSize={0.3}
            transparent
            opacity={0.3}
          />
        </line>
      )}
    </group>
  );
}
