import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh } from 'three';
import { Float, Trail } from '@react-three/drei';

interface RobotProps {
  isMoving: boolean;
}

export const Robot = React.forwardRef<Group, RobotProps>(({ isMoving }, ref) => {
  const bodyRef = useRef<Group>(null);
  const leftArmRef = useRef<Mesh>(null);
  const rightArmRef = useRef<Mesh>(null);
  const lightRef = useRef<Mesh>(null);

  useFrame((state) => {
    if (bodyRef.current) {
      // Idle animation
      bodyRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1;
      
      // Flying tilt
      if (isMoving) {
        bodyRef.current.rotation.x = 0.5; // Lean forward
      } else {
        bodyRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 2) * 0.05;
      }
    }
    
    // Blinking light
    if (lightRef.current) {
        const intensity = (Math.sin(state.clock.elapsedTime * 10) + 1) / 2;
        (lightRef.current.material as any).emissiveIntensity = 0.5 + intensity;
    }
  });

  return (
    <group ref={ref}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <group ref={bodyRef}>
            {/* Local Lights to illuminate the robot in space */}
            <pointLight position={[1, 1, 2]} intensity={1.5} distance={3} color="#ffffff" />
            <pointLight position={[-1, -0.5, 0]} intensity={1} distance={3} color="#60a5fa" />

            {/* Trail effect when moving */}
            {isMoving && (
                <Trail width={1} length={8} color="#00ffff" attenuation={(t) => t * t}>
                     <mesh position={[0, -0.5, 0]}>
                        <sphereGeometry args={[0.1, 16, 16]} />
                        <meshBasicMaterial color="#00ffff" transparent opacity={0} />
                    </mesh>
                </Trail>
            )}

          {/* Head */}
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.8, 0.6, 0.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.6} />
          </mesh>

          {/* Eyes */}
          <mesh position={[-0.2, 0.8, 0.41]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#000" />
          </mesh>
          <mesh position={[0.2, 0.8, 0.41]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#000" />
          </mesh>

          {/* Antenna */}
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.4]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh ref={lightRef} position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.1]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
          </mesh>

          {/* Body */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.4, 1.2, 16]} />
            <meshStandardMaterial 
                color="#60a5fa" 
                emissive="#2563eb"
                emissiveIntensity={0.3}
                roughness={0.3} 
                metalness={0.6} 
            />
          </mesh>

          {/* Jetpack */}
          <mesh position={[0, 0, -0.4]} rotation={[0.2,0,0]}>
             <boxGeometry args={[0.6, 0.8, 0.3]} />
             <meshStandardMaterial color="#94a3b8" />
          </mesh>

          {/* Arms */}
          <mesh ref={leftArmRef} position={[-0.6, 0.2, 0]} rotation={[0, 0, 0.2]}>
             <capsuleGeometry args={[0.15, 0.6]} />
             <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh ref={rightArmRef} position={[0.6, 0.2, 0]} rotation={[0, 0, -0.2]}>
             <capsuleGeometry args={[0.15, 0.6]} />
             <meshStandardMaterial color="#f8fafc" />
          </mesh>

          {/* Thruster Flame (Visual only) */}
           <mesh position={[0, -0.7, 0]} rotation={[3.14, 0, 0]}>
             <coneGeometry args={[0.3, 0.6, 16]} />
             <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} transparent opacity={0.6} />
           </mesh>
        </group>
      </Float>
    </group>
  );
});