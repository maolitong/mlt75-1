import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Gauge, Zap, Activity, TrendingUp } from 'lucide-react';
import { useTrackStore } from '@/store/useTrackStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useUIStore } from '@/store/useUIStore';

export function DataPanel() {
  const { dataPanelOpen } = useUIStore();
  const { trackPoints } = useTrackStore();
  const { currentProgress, displayMode } = usePlaybackStore();

  const chartData = useMemo(() => {
    if (trackPoints.length === 0) return [];

    const sampleRate = Math.max(1, Math.floor(trackPoints.length / 100));
    const data: {
      index: number;
      speed: number;
      gForce: number;
      acceleration: number;
      curvature: number;
    }[] = [];

    for (let i = 0; i < trackPoints.length; i += sampleRate) {
      const point = trackPoints[i];
      data.push({
        index: i,
        speed: parseFloat(point.speed.toFixed(2)),
        gForce: parseFloat(point.gForce.toFixed(2)),
        acceleration: parseFloat(point.acceleration.toFixed(2)),
        curvature: parseFloat(point.curvature.toFixed(4)),
      });
    }

    return data;
  }, [trackPoints]);

  const currentStats = useMemo(() => {
    if (trackPoints.length === 0) {
      return { speed: 0, gForce: 0, acceleration: 0, curvature: 0 };
    }

    const index = Math.floor(currentProgress * (trackPoints.length - 1));
    const clampedIndex = Math.max(0, Math.min(trackPoints.length - 1, index));
    const point = trackPoints[clampedIndex];

    return {
      speed: point?.speed || 0,
      gForce: point?.gForce || 0,
      acceleration: point?.acceleration || 0,
      curvature: point?.curvature || 0,
    };
  }, [trackPoints, currentProgress]);

  const maxSpeed = useMemo(() => {
    if (trackPoints.length === 0) return 0;
    return Math.max(...trackPoints.map((p) => p.speed));
  }, [trackPoints]);

  const maxGForce = useMemo(() => {
    if (trackPoints.length === 0) return 0;
    return Math.max(...trackPoints.map((p) => p.gForce));
  }, [trackPoints]);

  if (!dataPanelOpen) return null;

  const getGForceColor = (g: number) => {
    if (g < 2) return 'text-green-400';
    if (g < 4) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="h-48 bg-slate-900/90 backdrop-blur-sm border-t border-cyan-500/20 flex">
      <div className="w-48 p-3 border-r border-slate-700/50 flex flex-col gap-3">
        <h3 className="text-cyan-400 font-semibold text-xs tracking-wider">
          实时数据
        </h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-slate-400 flex-1">速度</span>
            <span className="text-sm font-mono text-cyan-400">
              {currentStats.speed.toFixed(1)}
              <span className="text-xs text-slate-500 ml-1">m/s</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-pink-400" />
            <span className="text-xs text-slate-400 flex-1">G力</span>
            <span className={`text-sm font-mono ${getGForceColor(currentStats.gForce)}`}>
              {currentStats.gForce.toFixed(2)}
              <span className="text-xs text-slate-500 ml-1">G</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-yellow-400" />
            <span className="text-xs text-slate-400 flex-1">加速度</span>
            <span className="text-sm font-mono text-yellow-400">
              {currentStats.acceleration.toFixed(2)}
              <span className="text-xs text-slate-500 ml-1">m/s²</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-xs text-slate-400 flex-1">曲率</span>
            <span className="text-sm font-mono text-green-400">
              {currentStats.curvature.toFixed(3)}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-2 border-t border-slate-700/50">
          <div className="text-xs text-slate-500">
            轨道长度：
            <span className="text-slate-300 font-mono ml-1">
              {trackPoints.length > 0
                ? trackPoints[trackPoints.length - 1].distance.toFixed(1)
                : 0}
              m
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            最高速度：
            <span className="text-cyan-400 font-mono ml-1">
              {maxSpeed.toFixed(1)} m/s
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            最大G力：
            <span className="text-pink-400 font-mono ml-1">
              {maxGForce.toFixed(2)} G
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 p-2 flex gap-2">
        <div className="flex-1 bg-slate-800/30 rounded-lg p-2">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <Zap className="w-3 h-3 text-cyan-400" />
            速度曲线
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="index" hide />
              <YAxis hide domain={[0, 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value: number) => [`${value.toFixed(2)} m/s`, '速度']}
              />
              <Area
                type="monotone"
                dataKey="speed"
                stroke="#00f0ff"
                strokeWidth={2}
                fill="url(#speedGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 bg-slate-800/30 rounded-lg p-2">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <Gauge className="w-3 h-3 text-pink-400" />
            G力曲线
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <XAxis dataKey="index" hide />
              <YAxis hide domain={[0, 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value: number) => [`${value.toFixed(2)} G`, 'G力']}
              />
              <Line
                type="monotone"
                dataKey="gForce"
                stroke="#ff3b6b"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 bg-slate-800/30 rounded-lg p-2">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <Activity className="w-3 h-3 text-yellow-400" />
            加速度曲线
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <XAxis dataKey="index" hide />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value: number) => [`${value.toFixed(2)} m/s²`, '加速度']}
              />
              <Line
                type="monotone"
                dataKey="acceleration"
                stroke="#ffcc00"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
