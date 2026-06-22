import {
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  Grid3X3,
  Download,
  Upload,
  Zap,
  Gauge,
  CircleDot,
  Camera,
} from 'lucide-react';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useUIStore } from '@/store/useUIStore';
import { useTrackStore } from '@/store/useTrackStore';
import type { DisplayMode, CameraMode } from '@/types';

const displayModes: { value: DisplayMode; label: string; icon: typeof Zap }[] = [
  { value: 'normal', label: '普通', icon: CircleDot },
  { value: 'gforce', label: 'G力', icon: Gauge },
  { value: 'speed', label: '速度', icon: Zap },
  { value: 'curvature', label: '曲率', icon: CircleDot },
];

export function Toolbar() {
  const {
    isPlaying,
    togglePlay,
    reset,
    displayMode,
    setDisplayMode,
    cameraMode,
    setCameraMode,
  } = usePlaybackStore();

  const {
    showControlPoints,
    showGrid,
    setShowControlPoints,
    setShowGrid,
    toggleLeftPanel,
    toggleRightPanel,
    toggleDataPanel,
    leftPanelOpen,
    rightPanelOpen,
    dataPanelOpen,
  } = useUIStore();

  const { trackData } = useTrackStore();

  const handleExport = () => {
    const dataStr = JSON.stringify(trackData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'coaster-track.json';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            useTrackStore.getState().loadTrack(data);
          } catch (err) {
            console.error('Failed to import track:', err);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="h-14 bg-slate-900/90 backdrop-blur-sm border-b border-cyan-500/30 flex items-center px-4 gap-2">
      <div className="flex items-center gap-2 pr-4 border-r border-slate-700">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-pink-500 flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-cyan-400 font-bold text-lg tracking-wider">
          COASTER LAB
        </span>
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-slate-700">
        <button
          onClick={togglePlay}
          className={`p-2 rounded-lg transition-all ${
            isPlaying
              ? 'bg-pink-500/20 text-pink-400 hover:bg-pink-500/30'
              : 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30'
          }`}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <button
          onClick={reset}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-slate-700">
        <button
          onClick={() => setCameraMode(cameraMode === 'orbit' ? 'firstPerson' : 'orbit')}
          className={`p-2 rounded-lg transition-all ${
            cameraMode === 'firstPerson'
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="切换视角"
        >
          <Camera className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-slate-700">
        <span className="text-xs text-slate-500 mr-2">显示</span>
        {displayModes.map((mode) => {
          const Icon = mode.icon;
          return (
            <button
              key={mode.value}
              onClick={() => setDisplayMode(mode.value)}
              className={`p-2 rounded-lg transition-all ${
                displayMode === mode.value
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
              title={mode.label}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-slate-700">
        <button
          onClick={() => setShowControlPoints(!showControlPoints)}
          className={`p-2 rounded-lg transition-all ${
            showControlPoints
              ? 'bg-green-500/20 text-green-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="显示/隐藏控制点"
        >
          {showControlPoints ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={`p-2 rounded-lg transition-all ${
            showGrid
              ? 'bg-green-500/20 text-green-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="显示/隐藏网格"
        >
          <Grid3X3 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-1 px-3 border-l border-slate-700">
        <button
          onClick={toggleLeftPanel}
          className={`p-2 rounded-lg transition-all ${
            leftPanelOpen
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="左侧面板"
        >
          <div className="w-5 h-5 flex flex-col gap-0.5">
            <div className={`h-0.5 rounded-full ${leftPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
            <div className={`h-0.5 rounded-full ${leftPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
            <div className={`h-0.5 rounded-full ${leftPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
          </div>
        </button>
        <button
          onClick={toggleRightPanel}
          className={`p-2 rounded-lg transition-all ${
            rightPanelOpen
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="右侧面板"
        >
          <div className="w-5 h-5 flex flex-col gap-0.5 items-end">
            <div className={`h-0.5 w-4 rounded-full ${rightPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
            <div className={`h-0.5 w-4 rounded-full ${rightPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
            <div className={`h-0.5 w-4 rounded-full ${rightPanelOpen ? 'bg-current' : 'bg-current opacity-50'}`} />
          </div>
        </button>
        <button
          onClick={toggleDataPanel}
          className={`p-2 rounded-lg transition-all ${
            dataPanelOpen
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
          title="数据面板"
        >
          <Gauge className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 pl-3 border-l border-slate-700">
        <button
          onClick={handleImport}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all"
          title="导入轨道"
        >
          <Upload className="w-5 h-5" />
        </button>
        <button
          onClick={handleExport}
          className="p-2 rounded-lg text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all"
          title="导出轨道"
        >
          <Download className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
