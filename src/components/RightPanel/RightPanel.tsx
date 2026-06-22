import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Move3d,
  Settings,
  Zap,
  Gauge,
  Activity,
} from 'lucide-react';
import { useTrackStore } from '@/store/useTrackStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useUIStore } from '@/store/useUIStore';

export function RightPanel() {
  const { rightPanelOpen } = useUIStore();
  const { trackData, selectedPointId, updateControlPoint, setClosed, setSubdivision } =
    useTrackStore();
  const { initialSpeed, gravity, speedMultiplier, setInitialSpeed, setGravity, setSpeedMultiplier } =
    usePlaybackStore();

  const [pointSettingsOpen, setPointSettingsOpen] = useState(true);
  const [trackSettingsOpen, setTrackSettingsOpen] = useState(true);
  const [physicsOpen, setPhysicsOpen] = useState(true);

  const selectedPoint = trackData.controlPoints.find((p) => p.id === selectedPointId);

  const handlePositionChange = (axis: 'x' | 'y' | 'z', value: number) => {
    if (!selectedPoint) return;
    updateControlPoint(selectedPoint.id, {
      ...selectedPoint.position,
      [axis]: value,
    });
  };

  if (!rightPanelOpen) return null;

  return (
    <div className="w-72 bg-slate-900/90 backdrop-blur-sm border-l border-cyan-500/20 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-slate-700/50">
        <h2 className="text-cyan-400 font-semibold text-sm tracking-wider">
          属性面板
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-2 border-b border-slate-700/30">
          <button
            onClick={() => setPointSettingsOpen(!pointSettingsOpen)}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            {pointSettingsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
            <Move3d className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-slate-300 font-medium">控制点</span>
          </button>

          {pointSettingsOpen && (
            <div className="mt-2 space-y-3 px-2">
              {selectedPoint ? (
                <>
                  <div className="text-xs text-slate-500 mb-2">
                    选中点 #{trackData.controlPoints.findIndex((p) => p.id === selectedPointId) + 1}
                  </div>

                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <div key={axis} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 uppercase">{axis}</span>
                        <span className="text-cyan-400 font-mono">
                          {selectedPoint.position[axis].toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={axis === 'y' ? -20 : -100}
                        max={axis === 'y' ? 80 : 100}
                        step={0.5}
                        value={selectedPoint.position[axis]}
                        onChange={(e) =>
                          handlePositionChange(axis, parseFloat(e.target.value))
                        }
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                      />
                      <input
                        type="number"
                        value={selectedPoint.position[axis]}
                        onChange={(e) =>
                          handlePositionChange(axis, parseFloat(e.target.value) || 0)
                        }
                        className="w-full px-2 py-1 bg-slate-800 border border-slate-600 rounded text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-xs text-slate-500 text-center py-4">
                  点击选择一个控制点
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-2 border-b border-slate-700/30">
          <button
            onClick={() => setTrackSettingsOpen(!trackSettingsOpen)}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            {trackSettingsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
            <Settings className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-slate-300 font-medium">轨道设置</span>
          </button>

          {trackSettingsOpen && (
            <div className="mt-2 space-y-3 px-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">闭合轨道</span>
                <button
                  onClick={() => setClosed(!trackData.closed)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    trackData.closed ? 'bg-cyan-500' : 'bg-slate-600'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-transform ${
                      trackData.closed ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">细分精度</span>
                  <span className="text-cyan-400 font-mono">
                    {trackData.subdivision}
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={500}
                  step={10}
                  value={trackData.subdivision}
                  onChange={(e) => setSubdivision(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-2">
          <button
            onClick={() => setPhysicsOpen(!physicsOpen)}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            {physicsOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-slate-300 font-medium">物理参数</span>
          </button>

          {physicsOpen && (
            <div className="mt-2 space-y-3 px-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    初始速度
                  </span>
                  <span className="text-cyan-400 font-mono">
                    {initialSpeed.toFixed(1)} m/s
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={initialSpeed}
                  onChange={(e) => {
                    setInitialSpeed(parseFloat(e.target.value));
                    useTrackStore.getState().updateTrackPoints();
                  }}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Gauge className="w-3 h-3" />
                    重力加速度
                  </span>
                  <span className="text-cyan-400 font-mono">
                    {gravity.toFixed(1)} m/s²
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={0.5}
                  value={gravity}
                  onChange={(e) => {
                    setGravity(parseFloat(e.target.value));
                    useTrackStore.getState().updateTrackPoints();
                  }}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">播放速度</span>
                  <span className="text-cyan-400 font-mono">
                    {speedMultiplier.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={speedMultiplier}
                  onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
