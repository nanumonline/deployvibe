import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface BodyModel3DProps {
  highlightedPart: string | null;
  errorPart?: string | null;
}

function BodyPart({ 
  position, 
  scale, 
  isHighlighted,
  isError
}: { 
  position: [number, number, number]; 
  scale: [number, number, number]; 
  isHighlighted: boolean;
  isError: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      if (isError) {
        // Aggressive flash effect for errors
        const flash = Math.sin(state.clock.elapsedTime * 8) * 0.15 + 1.1;
        meshRef.current.scale.setScalar(flash);
      } else if (isHighlighted) {
        // Subtle pulsing effect when highlighted
        const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.05 + 1;
        meshRef.current.scale.setScalar(pulse);
      } else {
        meshRef.current.scale.set(1, 1, 1);
      }
    }
  });

  const material = useMemo(() => {
    if (isError) {
      return (
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1.2}
          metalness={0.5}
          roughness={0.3}
        />
      );
    }
    if (isHighlighted) {
      return (
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#fbbf24"
          emissiveIntensity={0.8}
          metalness={0.3}
          roughness={0.4}
        />
      );
    }
    return (
      <meshStandardMaterial
        color="#334155"
        emissive="#1e293b"
        emissiveIntensity={0.2}
        metalness={0.2}
        roughness={0.8}
      />
    );
  }, [isHighlighted, isError]);

  return (
    <mesh ref={meshRef} position={position} scale={scale} castShadow receiveShadow>
      <boxGeometry />
      {material}
    </mesh>
  );
}

function HumanBody({ highlightedPart, errorPart }: { highlightedPart: string | null; errorPart?: string | null }) {
  const groupRef = useRef<THREE.Group>(null);

  // Subtle auto-rotation when no part is highlighted
  useFrame(() => {
    if (groupRef.current && !highlightedPart) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Head */}
      <BodyPart
        position={[0, 1.6, 0]}
        scale={[0.3, 0.35, 0.25]}
        isHighlighted={highlightedPart === 'neck'}
        isError={errorPart === 'neck'}
      />

      {/* Neck */}
      <BodyPart
        position={[0, 1.3, 0]}
        scale={[0.15, 0.15, 0.15]}
        isHighlighted={highlightedPart === 'neck'}
        isError={errorPart === 'neck'}
      />

      {/* Shoulders */}
      <BodyPart
        position={[0, 1.15, 0]}
        scale={[0.8, 0.15, 0.3]}
        isHighlighted={highlightedPart === 'shoulder'}
        isError={errorPart === 'shoulder'}
      />

      {/* Chest/Torso Upper */}
      <BodyPart
        position={[0, 0.8, 0]}
        scale={[0.5, 0.4, 0.25]}
        isHighlighted={highlightedPart === 'chest'}
        isError={errorPart === 'chest'}
      />

      {/* Waist/Torso Middle */}
      <BodyPart
        position={[0, 0.4, 0]}
        scale={[0.45, 0.3, 0.25]}
        isHighlighted={highlightedPart === 'waist'}
        isError={errorPart === 'waist'}
      />

      {/* Hip/Torso Lower */}
      <BodyPart
        position={[0, 0.05, 0]}
        scale={[0.5, 0.25, 0.3]}
        isHighlighted={highlightedPart === 'hip'}
        isError={errorPart === 'hip'}
      />

      {/* Left Arm Upper */}
      <BodyPart
        position={[-0.5, 0.9, 0]}
        scale={[0.12, 0.4, 0.12]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
      />

      {/* Left Arm Lower */}
      <BodyPart
        position={[-0.5, 0.4, 0]}
        scale={[0.1, 0.4, 0.1]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
      />

      {/* Right Arm Upper */}
      <BodyPart
        position={[0.5, 0.9, 0]}
        scale={[0.12, 0.4, 0.12]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
      />

      {/* Right Arm Lower */}
      <BodyPart
        position={[0.5, 0.4, 0]}
        scale={[0.1, 0.4, 0.1]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
      />

      {/* Left Leg Upper */}
      <BodyPart
        position={[-0.15, -0.4, 0]}
        scale={[0.15, 0.5, 0.15]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
      />

      {/* Left Leg Lower */}
      <BodyPart
        position={[-0.15, -1, 0]}
        scale={[0.13, 0.5, 0.13]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
      />

      {/* Right Leg Upper */}
      <BodyPart
        position={[0.15, -0.4, 0]}
        scale={[0.15, 0.5, 0.15]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
      />

      {/* Right Leg Lower */}
      <BodyPart
        position={[0.15, -1, 0]}
        scale={[0.13, 0.5, 0.13]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
      />

      {/* Full body highlight for weight */}
      {highlightedPart === 'weight' && (
        <mesh position={[0, 0.3, 0]} scale={[0.7, 1.8, 0.4]}>
          <boxGeometry />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={0.3}
            transparent
            opacity={0.3}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
      )}
    </group>
  );
}

export default function BodyModel3D({ highlightedPart, errorPart }: BodyModel3DProps) {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-b from-card/50 to-background/50 border border-border/30">
      <Canvas
        camera={{ position: [2, 0.5, 3], fov: 50 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        {/* Lighting Setup */}
        <ambientLight intensity={0.3} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={0.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.3} color="#fbbf24" />
        
        {/* Rim Light for Edge Definition */}
        <pointLight position={[0, 0, -5]} intensity={0.5} color="#60a5fa" />

        {/* 3D Body Model */}
        <HumanBody highlightedPart={highlightedPart} errorPart={errorPart} />

        {/* Environment Reflection */}
        <Environment preset="city" />

        {/* Camera Controls */}
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={2}
          maxDistance={6}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.5}
          autoRotate={false}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
