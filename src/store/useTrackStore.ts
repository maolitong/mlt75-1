import { create } from 'zustand';
import type { ControlPoint, TrackData, TrackPoint, Vec3 } from '@/types';
import { generateTrackPath } from '@/engine/path/trackPath';

interface TrackState {
  trackData: TrackData;
  trackPoints: TrackPoint[];
  selectedPointId: string | null;
  
  setControlPoints: (points: ControlPoint[]) => void;
  addControlPoint: (point: ControlPoint) => void;
  removeControlPoint: (id: string) => void;
  updateControlPoint: (id: string, position: Vec3) => void;
  selectPoint: (id: string | null) => void;
  setClosed: (closed: boolean) => void;
  setSubdivision: (subdivision: number) => void;
  loadTrack: (trackData: TrackData) => void;
  updateTrackPoints: () => void;
}

const generateId = (): string => Math.random().toString(36).substring(2, 9);

const defaultControlPoints: ControlPoint[] = [
  { id: generateId(), position: { x: -30, y: 5, z: 0 } },
  { id: generateId(), position: { x: -15, y: 15, z: 10 } },
  { id: generateId(), position: { x: 0, y: 25, z: 0 } },
  { id: generateId(), position: { x: 15, y: 15, z: -10 } },
  { id: generateId(), position: { x: 30, y: 5, z: 0 } },
  { id: generateId(), position: { x: 20, y: 8, z: 15 } },
  { id: generateId(), position: { x: 0, y: 12, z: 20 } },
  { id: generateId(), position: { x: -20, y: 8, z: 15 } },
];

export const useTrackStore = create<TrackState>((set, get) => ({
  trackData: {
    id: 'default',
    name: '默认轨道',
    controlPoints: defaultControlPoints,
    closed: false,
    subdivision: 200,
  },
  trackPoints: [],
  selectedPointId: null,

  setControlPoints: (points) => {
    set((state) => ({
      trackData: { ...state.trackData, controlPoints: points },
    }));
    get().updateTrackPoints();
  },

  addControlPoint: (point) => {
    set((state) => ({
      trackData: {
        ...state.trackData,
        controlPoints: [...state.trackData.controlPoints, point],
      },
    }));
    get().updateTrackPoints();
  },

  removeControlPoint: (id) => {
    set((state) => ({
      trackData: {
        ...state.trackData,
        controlPoints: state.trackData.controlPoints.filter((p) => p.id !== id),
      },
      selectedPointId: state.selectedPointId === id ? null : state.selectedPointId,
    }));
    get().updateTrackPoints();
  },

  updateControlPoint: (id, position) => {
    set((state) => ({
      trackData: {
        ...state.trackData,
        controlPoints: state.trackData.controlPoints.map((p) =>
          p.id === id ? { ...p, position } : p
        ),
      },
    }));
    get().updateTrackPoints();
  },

  selectPoint: (id) => {
    set({ selectedPointId: id });
  },

  setClosed: (closed) => {
    set((state) => ({
      trackData: { ...state.trackData, closed },
    }));
    get().updateTrackPoints();
  },

  setSubdivision: (subdivision) => {
    set((state) => ({
      trackData: { ...state.trackData, subdivision },
    }));
    get().updateTrackPoints();
  },

  loadTrack: (trackData) => {
    set({ trackData, selectedPointId: null });
    get().updateTrackPoints();
  },

  updateTrackPoints: () => {
    const { trackData } = get();
    const points = generateTrackPath(trackData);
    set({ trackPoints: points });
  },
}));
