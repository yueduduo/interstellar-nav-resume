import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Html, Outlines } from '@react-three/drei';
import { Mesh, Vector3 } from 'three';
import { SectionData } from '../types';

interface PlanetProps {
  data: SectionData;
  isActive: boolean;
  onClick: (id: string, position: Vector3) => void;
}

export const Planet: React.FC<PlanetProps> = ({ data, isActive, onClick }) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const vec = new Vector3(...data.position);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
      // Pulse scale when active or hovered
      const targetScale = isActive || hovered ? 1.2 : 1;
      const currentScale = meshRef.current.scale.x;
      const smoothScale = currentScale + (targetScale - currentScale) * delta * 5;
      meshRef.current.scale.setScalar(smoothScale);
    }
  });

  return (
    <group position={vec}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick(data.id, vec);
        }}
        onPointerOver={() => {
            document.body.style.cursor = 'pointer';
            setHovered(true);
        }}
        onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setHovered(false);
        }}
      >
        <dodecahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial 
            color={data.color} 
            emissive={data.color} 
            emissiveIntensity={hovered || isActive ? 0.8 : 0.2}
            roughness={0.2} 
            metalness={0.8}
            wireframe={false}
        />
        <Outlines thickness={0.05} color="white" />
      </mesh>

      {/* Rings for style */}
      <mesh rotation={[Math.PI / 3, 0, 0]}>
         <torusGeometry args={[2.2, 0.05, 16, 100]} />
         <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>

      {/* Floating Label */}
      <Text
        position={[0, 2.5, 0]}
        fontSize={0.8}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.05}
        outlineColor="black"
      >
        {data.title}
      </Text>
      
    </group>
  );
};
