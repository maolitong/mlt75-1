import { Toolbar } from '@/components/Toolbar/Toolbar';
import { LeftPanel } from '@/components/LeftPanel/LeftPanel';
import { RightPanel } from '@/components/RightPanel/RightPanel';
import { DataPanel } from '@/components/DataPanel/DataPanel';
import { SceneCanvas } from '@/scene/SceneCanvas';

function App() {
  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
      <Toolbar />

      <div className="flex-1 flex overflow-hidden">
        <LeftPanel />

        <div className="flex-1 relative">
          <SceneCanvas />

          <div className="absolute bottom-4 left-4 text-xs text-cyan-400/60 font-mono">
            <div>Coaster Lab v1.0</div>
          </div>
        </div>

        <RightPanel />
      </div>

      <DataPanel />
    </div>
  );
}

export default App;
