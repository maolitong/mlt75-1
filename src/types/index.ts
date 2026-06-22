import * as THREE from 'three';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ControlPoint {
  id: string;
  position: Vec3;
}

export interface TrackData {
  id: string;
  name: string;
  controlPoints: ControlPoint[];
  closed: boolean;
  subdivision: number;
}

export interface TrackPoint {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  binormal: THREE.Vector3;
  curvature: number;
  speed: number;
  acceleration: number;
  gForce: number;
  distance: number;
}

export type CameraMode = 'orbit' | 'firstPerson';

export type DisplayMode = 'normal' | 'gforce' | 'speed' | 'curvature';

export interface PlaybackState {
  isPlaying: boolean;
  currentProgress: number;
  speedMultiplier: number;
  cameraMode: CameraMode;
  displayMode: DisplayMode;
}

export interface UIState {
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  dataPanelOpen: boolean;
  selectedPointId: string | null;
  showControlPoints: boolean;
  showGrid: boolean;
}

export type TemplateType = 'loop' | 'helix' | 'hill' | 'camelback' | 'sCurve';

export interface TrackTemplate {
  type: TemplateType;
  name: string;
  description: string;
  generateControlPoints: (startPos: Vec3, scale?: number) => ControlPoint[];
}
