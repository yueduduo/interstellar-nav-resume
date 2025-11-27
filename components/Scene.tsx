import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars, PerspectiveCamera, OrbitControls } from '@react-three/drei';
import { Vector3, Group, MathUtils, MOUSE } from 'three';
import { Robot } from './Robot';
import { Planet } from './Planet';
import { SECTIONS } from '../constants';

interface SceneProps {
  currentSectionId: string | null;
  onReachDestination: () => void;
  onTravelStart: (id: string) => void;
  setRobotPosition: (pos: Vector3) => void;
}

export const Scene: React.FC<SceneProps> = ({ currentSectionId, onReachDestination, onTravelStart, setRobotPosition }) => {
  const robotRef = useRef<Group>(null);
  const controlsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  
  // Internal state for smooth animation
  const [targetPos, setTargetPos] = useState<Vector3>(new Vector3(0, 0, 5)); // Start slightly offset from center
  const [isTraveling, setIsTraveling] = useState(false);
  
  // Keyboard state
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.code]: true }));
    const handleKeyUp = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.code]: false }));
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const isManualMoving = Object.values(keys).some(k => k);

  useEffect(() => {
    // Initialize target based on currentSectionId
    // We calculate a "Parking Spot" relative to the planet so we don't crash into it
    const section = SECTIONS.find(s => s.id === currentSectionId);
    if (section) {
        const planetPos = new Vector3(...section.position);
        // Offset: 4 units in front (Z) and slightly up (Y)
        const offset = new Vector3(0, 2, 5); 
        setTargetPos(planetPos.add(offset));
    }
  }, [currentSectionId]);

  const handlePlanetClick = (id: string, planetPosition: Vector3) => {
    if (id === currentSectionId) return;
    
    // Calculate new parking spot
    const parkingSpot = planetPosition.clone().add(new Vector3(0, 2, 5));
    
    setTargetPos(parkingSpot);
    setIsTraveling(true);
    onTravelStart(id);
  };

  useFrame((state, delta) => {
    if (!robotRef.current) return;
    const robotPos = robotRef.current.position;

    // --- 1. Manual Movement Logic (WASD) ---
    // Only allow manual movement if not currently auto-traveling
    if (!isTraveling && cameraRef.current) {
        const speed = 15 * delta; // Manual flight speed
        const direction = new Vector3();
        
        // Get camera direction (flattened to XZ plane for easier "map" navigation)
        const front = new Vector3();
        cameraRef.current.getWorldDirection(front);
        front.y = 0;
        front.normalize();
        
        const right = new Vector3();
        right.crossVectors(front, new Vector3(0, 1, 0)).normalize();

        if (keys['KeyW'] || keys['ArrowUp']) direction.add(front);
        if (keys['KeyS'] || keys['ArrowDown']) direction.sub(front);
        if (keys['KeyA'] || keys['ArrowLeft']) direction.sub(right);
        if (keys['KeyD'] || keys['ArrowRight']) direction.add(right);

        if (direction.length() > 0) {
            direction.normalize().multiplyScalar(speed);
            robotPos.add(direction);
            
            // Sync targetPos to current position so autopilot doesn't snap back
            setTargetPos(robotPos.clone());
            
            // Face movement direction
            const lookTarget = robotPos.clone().add(direction);
            robotRef.current.lookAt(lookTarget);
        }
    }

    // --- 2. Auto Movement Logic (Click Travel) ---
    const dist = robotPos.distanceTo(targetPos);
    
    // Speed increases with distance for a "warp" feel, slows down near target
    // Note: If manually moving, dist is ~0 because we sync targetPos, so this block is skipped.
    
    if (isTraveling && dist > 0.1) {
      // Look at target
      const lookTarget = targetPos.clone();
      robotRef.current.lookAt(lookTarget);
      
      // Move forward
      robotPos.lerp(targetPos, delta * 2); 
    } else {
      if (isTraveling) {
        setIsTraveling(false);
        onReachDestination();
      }
      
      // Idle rotation correction: face the camera/user nicely when stopped and NOT moving manually
      if (!isManualMoving) {
          robotRef.current.rotation.z = MathUtils.lerp(robotRef.current.rotation.z, 0, delta * 2);
          robotRef.current.rotation.x = MathUtils.lerp(robotRef.current.rotation.x, 0, delta * 2);
          robotRef.current.rotation.y = MathUtils.lerp(robotRef.current.rotation.y, 0, delta * 2);
      }
    }
    
    // Update global state for Minimap
    setRobotPosition(robotPos.clone());

    // --- 3. Camera & Controls Logic ---
    if (controlsRef.current) {
        // Always keep the orbit controls centered on the robot
        controlsRef.current.target.lerp(robotPos, delta * 5);
        controlsRef.current.update();
    }

    if (isTraveling && cameraRef.current) {
        // CINEMATIC MODE: Locked camera following the robot
        // Position: Behind and above the robot
        const cameraOffset = new Vector3(0, 4, 12);
        const idealCameraPos = robotPos.clone().add(cameraOffset);
        
        cameraRef.current.position.lerp(idealCameraPos, delta * 3);
        cameraRef.current.lookAt(robotPos);
    } 
  });

  return (
    <>
      <PerspectiveCamera makeDefault ref={cameraRef} position={[0, 4, 15]} fov={50} />
      
      {/* Controls: 
          - Left Click: Rotate (Orbit)
          - Middle Click: Pan (Drag view)
          - Right Click: Zoom (Dolly)
      */}
      <OrbitControls 
        ref={controlsRef}
        enablePan={true}
        enableZoom={true}
        minDistance={5}
        maxDistance={50}
        enabled={!isTraveling} 
        mouseButtons={{
            LEFT: MOUSE.ROTATE,
            MIDDLE: MOUSE.PAN,
            RIGHT: MOUSE.DOLLY
        }}
      />
      
      {/* Environment */}
      <color attach="background" args={['#020617']} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4c1d95" />

      {/* Interactive Elements */}
      {SECTIONS.map((section) => (
        <Planet
          key={section.id}
          data={section}
          isActive={currentSectionId === section.id}
          onClick={handlePlanetClick}
        />
      ))}

      {/* The Character */}
      <Robot ref={robotRef} isMoving={isTraveling || isManualMoving} />
      
      {/* Destination Marker Light */}
      <pointLight position={targetPos} intensity={isTraveling ? 1 : 0} distance={5} color="#00ffff" />
    </>
  );
};