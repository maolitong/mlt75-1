import { create } from 'zustand';
import type { CameraMode, DisplayMode } from '@/types';

interface PlaybackState {
  isPlaying: boolean;
  currentProgress: number;
  speedMultiplier: number;
  cameraMode: CameraMode;
  displayMode: DisplayMode;
  initialSpeed: number;
  gravity: number;

  setPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setProgress: (progress: number) => void;
  setSpeedMultiplier: (speed: number) => void;
  setCameraMode: (mode: CameraMode) => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setInitialSpeed: (speed: number) => void;
  setGravity: (gravity: number) => void;
  reset: () => void;
}

export const usePlaybackStore = create<PlaybackState>((set) => ({
  isPlaying: false,
  currentProgress: 0,
  speedMultiplier: 1,
  cameraMode: 'orbit',
  displayMode: 'gforce',
  initialSpeed: 15,
  gravity: 9.8,

  setPlaying: (playing) => set({ isPlaying: playing }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setProgress: (progress) => set({ currentProgress: progress }),
  setSpeedMultiplier: (speed) => set({ speedMultiplier: speed }),
  setCameraMode: (mode) => set({ cameraMode: mode }),
  setDisplayMode: (mode) => set({ displayMode: mode }),
  setInitialSpeed: (speed) => set({ initialSpeed: speed }),
  setGravity: (gravity) => set({ gravity }),
  reset: () => set({ currentProgress: 0, isPlaying: false }),
}));
