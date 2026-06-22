import { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useTrackStore } from '@/store/useTrackStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useUIStore } from '@/store/useUIStore';
import { Track } from './Track';
import { Cart } from './Cart';
import { ControlPoints } from './ControlPoints';
import { Ground, Stars } from './Environment';

function SceneContent() {
  const { trackData, trackPoints, selectedPointId, selectPoint, updateControlPoint } =
    useTrackStore();
  const { currentProgress, isPlaying, speedMultiplier, cameraMode, displayMode } =
    usePlaybackStore();
  const { showControlPoints, showGrid } = useUIStore();
  const { camera } = useThree();
  const cartProgressRef = useRef(0);

  useFrame((_, delta) => {
    if (isPlaying && trackPoints.length > 1) {
      const totalDistance = trackPoints[trackPoints.length - 1].distance;
      const currentPoint = getTrackPointAtProgressRef(trackPoints, cartProgressRef.current, trackData.closed);
      const speed = currentPoint.speed * speedMultiplier;
      const progressDelta = (speed * delta) / totalDistance;

      cartProgressRef.current += progressDelta;

      if (cartProgressRef.current >= 1) {
        if (trackData.closed) {
          cartProgressRef.current -= 1;
        } else {
          cartProgressRef.current = 1;
          usePlaybackStore.getState().setPlaying(false);
        }
      }

      usePlaybackStore.getState().setProgress(cartProgressRef.current);
    }

    if (cameraMode === 'firstPerson' && trackPoints.length > 1) {
      const point = getTrackPointAtProgressRef(trackPoints, cartProgressRef.current, trackData.closed);
      const offset = point.normal.clone().multiplyScalar(2);
      const targetPos = point.position.clone().add(offset);

      const lookOffset = point.tangent.clone().multiplyScalar(10);
      const lookTarget = point.position.clone().add(lookOffset);

      camera.position.lerp(targetPos, 0.1);
      camera.lookAt(lookTarget);
    }
  });

  useEffect(() => {
    if (!isPlaying) {
      cartProgressRef.current = currentProgress;
    }
  }, [currentProgress, isPlaying]);

  const handleSelectPoint = (id: string | null) => {
    selectPoint(id);
  };

  const handleDragPoint = (id: string, position: { x: number; y: number; z: number }) => {
    updateControlPoint(id, position);
  };

  useEffect(() => {
    useTrackStore.getState().updateTrackPoints();
  }, []);

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[50, 100, 50]}
        intensity={0.8}
        castShadow
      />
      <pointLight position={[0, 50, 0]} intensity={0.3} color={0x00f0ff} />

      <Stars count={1500} />
      <Ground visible={showGrid} size={150} />

      <Track
        trackPoints={trackPoints}
        displayMode={displayMode}
        tubeRadius={0.4}
      />

      <Cart
        trackPoints={trackPoints}
        progress={cartProgressRef.current}
        closed={trackData.closed}
      />

      <ControlPoints
        points={trackData.controlPoints}
        selectedId={selectedPointId}
        showPoints={showControlPoints}
        onSelect={handleSelectPoint}
        onDrag={handleDragPoint}
      />

      {cameraMode === 'orbit' && (
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={5}
          maxDistance={200}
          makeDefault
        />
      )}

      <EffectComposer>
        <Bloom
          intensity={0.5}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

function getTrackPointAtProgressRef(
  trackPoints: any[],
  progress: number,
  closed: boolean
): any {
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
    return trackPoints[n - 1];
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

export function SceneCanvas() {
  return (
    <Canvas
      camera={{ position: [40, 30, 40], fov: 60, near: 0.1, far: 1000 }}
      gl={{ antialias: true, alpha: false }}
      style={{ background: '#0a1628' }}
    >
      <color attach="background" args={['#0a1628']} />
      <fog attach="fog" args={['#0a1628', 100, 300]} />
      <SceneContent />
    </Canvas>
  );
}
