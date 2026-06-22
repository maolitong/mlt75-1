import { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Circle,
  Mountain,
  Waves,
  Squircle,
} from 'lucide-react';
import { useTrackStore } from '@/store/useTrackStore';
import { useUIStore } from '@/store/useUIStore';
import { templates, generateTemplate } from '@/engine/templates/templates';
import type { TemplateType } from '@/types';

const templateIcons: Record<TemplateType, typeof Circle> = {
  loop: CircleDot,
  helix: Squircle,
  hill: Mountain,
  camelback: Mountain,
  sCurve: Waves,
};

export function LeftPanel() {
  const { leftPanelOpen } = useUIStore();
  const {
    trackData,
    selectedPointId,
    selectPoint,
    addControlPoint,
    removeControlPoint,
  } = useTrackStore();

  const [templatesOpen, setTemplatesOpen] = useState(true);
  const [pointsOpen, setPointsOpen] = useState(true);

  const handleAddPoint = () => {
    const lastPoint = trackData.controlPoints[trackData.controlPoints.length - 1];
    const newPos = lastPoint
      ? { x: lastPoint.position.x + 5, y: lastPoint.position.y, z: lastPoint.position.z }
      : { x: 0, y: 10, z: 0 };

    addControlPoint({
      id: Math.random().toString(36).substring(2, 9),
      position: newPos,
    });
  };

  const handleInsertTemplate = (type: TemplateType) => {
    const startPos = trackData.controlPoints.length > 0
      ? trackData.controlPoints[trackData.controlPoints.length - 1].position
      : { x: 0, y: 10, z: 0 };

    const templatePoints = generateTemplate(type, startPos, 1);

    templatePoints.forEach((point, index) => {
      if (index > 0) {
        addControlPoint(point);
      }
    });
  };

  if (!leftPanelOpen) return null;

  return (
    <div className="w-72 bg-slate-900/90 backdrop-blur-sm border-r border-cyan-500/20 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-slate-700/50">
        <h2 className="text-cyan-400 font-semibold text-sm tracking-wider">
          轨道编辑器
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-2 border-b border-slate-700/30">
          <button
            onClick={() => setTemplatesOpen(!templatesOpen)}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            {templatesOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
            <span className="text-sm text-slate-300 font-medium">轨道模板</span>
            <span className="ml-auto text-xs text-slate-500">
              {templates.length}
            </span>
          </button>

          {templatesOpen && (
            <div className="grid grid-cols-2 gap-2 mt-2 px-1">
              {templates.map((template) => {
                const Icon = templateIcons[template.type] || Circle;
                return (
                  <button
                    key={template.type}
                    onClick={() => handleInsertTemplate(template.type)}
                    className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-cyan-500/50 hover:bg-slate-700/50 transition-all group"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
                        <Icon className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span className="text-xs text-slate-300">
                        {template.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-2">
          <div className="flex items-center justify-between p-2">
            <button
              onClick={() => setPointsOpen(!pointsOpen)}
              className="flex items-center gap-2 hover:bg-slate-800/50 rounded-lg p-1 -ml-1 transition-colors"
            >
              {pointsOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <span className="text-sm text-slate-300 font-medium">
                控制点
              </span>
            </button>
            <button
              onClick={handleAddPoint}
              className="p-1.5 rounded-md bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
              title="添加控制点"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {pointsOpen && (
            <div className="space-y-1 px-1">
              {trackData.controlPoints.map((point, index) => (
                <div
                  key={point.id}
                  onClick={() => selectPoint(point.id)}
                  className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                    selectedPointId === point.id
                      ? 'bg-cyan-500/20 border border-cyan-500/40'
                      : 'bg-slate-800/30 border border-transparent hover:bg-slate-700/50'
                  }`}
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      selectedPointId === point.id
                        ? 'bg-cyan-400 shadow-lg shadow-cyan-500/50'
                        : 'bg-slate-500'
                    }`}
                  />
                  <span className="text-xs text-slate-400 font-mono">
                    #{index + 1}
                  </span>
                  <div className="flex-1" />
                  <span className="text-xs text-slate-500 font-mono">
                    {point.position.y.toFixed(1)}m
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (trackData.controlPoints.length > 2) {
                        removeControlPoint(point.id);
                      }
                    }}
                    className="p-1 rounded opacity-0 hover:opacity-100 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    disabled={trackData.controlPoints.length <= 2}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-slate-700/50">
        <div className="text-xs text-slate-500">
          控制点数量：
          <span className="text-cyan-400 font-mono ml-1">
            {trackData.controlPoints.length}
          </span>
        </div>
      </div>
    </div>
  );
}
