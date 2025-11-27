import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/Scene';
import { Interface } from './components/Interface';
import { SECTIONS } from './constants';
import { Loader } from '@react-three/drei';
import { Vector3 } from 'three';

const App: React.FC = () => {
  const [currentSectionId, setCurrentSectionId] = useState<string | null>('home');
  const [isTraveling, setIsTraveling] = useState(false);
  const [robotPosition, setRobotPosition] = useState<Vector3>(new Vector3(0,0,0));

  const handleTravelStart = (id: string) => {
    setIsTraveling(true);
    setCurrentSectionId(id);
  };

  const handleReachDestination = () => {
    setIsTraveling(false);
  };

  return (
    <div className="w-full h-screen bg-slate-950 overflow-hidden relative selection:bg-blue-500 selection:text-white">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene 
                currentSectionId={currentSectionId} 
                onTravelStart={handleTravelStart}
                onReachDestination={handleReachDestination}
                setRobotPosition={setRobotPosition}
            />
          </Suspense>
        </Canvas>
      </div>
      
      {/* Loading Overlay from Drei */}
      <Loader 
        containerStyles={{ background: '#020617' }} 
        innerStyles={{ width: '300px', height: '10px', background: '#1e293b' }}
        barStyles={{ height: '10px', background: '#3b82f6' }}
        dataStyles={{ fontSize: '12px', fontFamily: 'monospace', color: '#94a3b8' }}
      />

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Interface 
            currentSectionId={currentSectionId} 
            isTraveling={isTraveling} 
            robotPosition={robotPosition}
        />
      </div>
    </div>
  );
};

export default App;