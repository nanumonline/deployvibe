import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface BodyModel3DProps {
  highlightedPart: string | null;
  errorPart?: string | null;
  measurements?: {
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    shoulder?: number;
    armLength?: number;
    legLength?: number;
  };
  guideMode?: boolean;
  onPartClick?: (part: string) => void;
}

function BodyPart({ 
  position, 
  scale, 
  isHighlighted,
  isError,
  isGuideMode,
  partName,
  onPartClick
}: { 
  position: [number, number, number]; 
  scale: [number, number, number]; 
  isHighlighted: boolean;
  isError: boolean;
  isGuideMode: boolean;
  partName: string;
  onPartClick?: (part: string) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = React.useState(false);

  React.useEffect(() => {
    document.body.style.cursor = hovered && isGuideMode ? 'pointer' : 'auto';
  }, [hovered, isGuideMode]);

  useFrame((state) => {
    if (meshRef.current) {
      if (isError) {
        // Aggressive flash effect for errors
        const flash = Math.sin(state.clock.elapsedTime * 8) * 0.15 + 1.1;
        meshRef.current.scale.setScalar(flash);
      } else if (isHighlighted || (hovered && isGuideMode)) {
        // Subtle pulsing effect when highlighted or hovered in guide mode
        const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.05 + 1;
        meshRef.current.scale.setScalar(pulse);
      } else {
        meshRef.current.scale.set(1, 1, 1);
      }
    }
  });

  const material = React.useMemo(() => {
    if (isError) {
      return (
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1.2}
          metalness={0.4}
          roughness={0.5}
        />
      );
    }
    if (isHighlighted || (hovered && isGuideMode)) {
      return (
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#fbbf24"
          emissiveIntensity={hovered && isGuideMode ? 1.0 : 0.8}
          metalness={0.2}
          roughness={0.6}
        />
      );
    }
    return (
      <meshStandardMaterial
        color="#475569"
        emissive="#1e293b"
        emissiveIntensity={0.15}
        metalness={0.1}
        roughness={0.9}
      />
    );
  }, [isHighlighted, isError, hovered, isGuideMode]);

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale} 
      castShadow 
      receiveShadow
      onClick={() => isGuideMode && onPartClick?.(partName)}
      onPointerOver={() => isGuideMode && setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <capsuleGeometry args={[0.5, 1, 16, 32]} />
      {material}
    </mesh>
  );
}

// Import React for useState
import * as React from 'react';

function HumanBody({ 
  highlightedPart, 
  errorPart,
  measurements,
  guideMode,
  onPartClick
}: { 
  highlightedPart: string | null; 
  errorPart?: string | null;
  measurements?: {
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    shoulder?: number;
    armLength?: number;
    legLength?: number;
  };
  guideMode?: boolean;
  onPartClick?: (part: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  // Calculate body proportions based on measurements
  const bodyScale = useMemo(() => {
    // Base proportions (average adult male)
    const baseHeight = 175; // cm
    const baseWeight = 70; // kg
    const baseChest = 95; // cm
    const baseWaist = 80; // cm
    const baseHip = 95; // cm
    const baseShoulder = 45; // cm
    const baseArmLength = 60; // cm
    const baseLegLength = 95; // cm

    // Calculate scale factors (normalized to prevent extreme scaling)
    const heightScale = measurements?.height 
      ? Math.max(0.85, Math.min(1.15, measurements.height / baseHeight))
      : 1;
    
    const weightScale = measurements?.weight
      ? Math.max(0.85, Math.min(1.25, measurements.weight / baseWeight))
      : 1;
    
    const chestScale = measurements?.chest
      ? Math.max(0.8, Math.min(1.3, measurements.chest / baseChest))
      : 1;
    
    const waistScale = measurements?.waist
      ? Math.max(0.75, Math.min(1.35, measurements.waist / baseWaist))
      : 1;
    
    const hipScale = measurements?.hip
      ? Math.max(0.8, Math.min(1.3, measurements.hip / baseHip))
      : 1;
    
    const shoulderScale = measurements?.shoulder
      ? Math.max(0.85, Math.min(1.2, measurements.shoulder / baseShoulder))
      : 1;
    
    const armLengthScale = measurements?.armLength
      ? Math.max(0.85, Math.min(1.15, measurements.armLength / baseArmLength))
      : 1;
    
    const legLengthScale = measurements?.legLength
      ? Math.max(0.85, Math.min(1.15, measurements.legLength / baseLegLength))
      : heightScale; // Default to height proportion

    // Calculate torso depth from weight/chest ratio
    const torsoDepthScale = Math.sqrt(weightScale * chestScale) / 1.2;

    return {
      height: heightScale,
      weight: weightScale,
      chest: chestScale,
      waist: waistScale,
      hip: hipScale,
      shoulder: shoulderScale,
      armLength: armLengthScale,
      legLength: legLengthScale,
      torsoDepth: Math.max(0.9, Math.min(1.2, torsoDepthScale)),
    };
  }, [measurements]);

  // Subtle auto-rotation when no part is highlighted
  useFrame(() => {
    if (groupRef.current && !highlightedPart) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Head - realistic sphere shape */}
      <mesh 
        position={[0, 1.65 * bodyScale.height, 0]}
        scale={[
          0.32 * bodyScale.weight * 0.95,
          0.35 * bodyScale.height * 0.95,
          0.3 * bodyScale.torsoDepth * 0.95
        ]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color={highlightedPart === 'neck' ? "#fbbf24" : "#475569"}
          emissive={highlightedPart === 'neck' ? "#fbbf24" : "#1e293b"}
          emissiveIntensity={highlightedPart === 'neck' ? 0.8 : 0.15}
          metalness={0.1}
          roughness={0.9}
        />
      </mesh>

      {/* Neck - smooth cylinder */}
      <BodyPart
        position={[0, 1.35 * bodyScale.height, 0]}
        scale={[
          0.18 * bodyScale.weight,
          0.2 * bodyScale.height * 0.8,
          0.18 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'neck'}
        isError={errorPart === 'neck'}
        isGuideMode={!!guideMode}
        partName="neck"
        onPartClick={onPartClick}
      />

      {/* Shoulders - rounded capsule for realistic shoulder line */}
      <BodyPart
        position={[0, 1.18 * bodyScale.height, 0]}
        scale={[
          0.9 * bodyScale.shoulder,
          0.18 * bodyScale.height * 0.9,
          0.35 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'shoulder'}
        isError={errorPart === 'shoulder'}
        isGuideMode={!!guideMode}
        partName="shoulder"
        onPartClick={onPartClick}
      />

      {/* Chest/Torso Upper - wider capsule for chest */}
      <BodyPart
        position={[0, 0.85 * bodyScale.height, 0]}
        scale={[
          0.55 * bodyScale.chest,
          0.45 * bodyScale.height * 0.9,
          0.3 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'chest'}
        isError={errorPart === 'chest'}
        isGuideMode={!!guideMode}
        partName="chest"
        onPartClick={onPartClick}
      />

      {/* Waist/Torso Middle - narrower for waist definition */}
      <BodyPart
        position={[0, 0.48 * bodyScale.height, 0]}
        scale={[
          0.48 * bodyScale.waist,
          0.35 * bodyScale.height * 0.9,
          0.28 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'waist'}
        isError={errorPart === 'waist'}
        isGuideMode={!!guideMode}
        partName="waist"
        onPartClick={onPartClick}
      />

      {/* Hip/Torso Lower - rounded for hip shape */}
      <BodyPart
        position={[0, 0.15 * bodyScale.height, 0]}
        scale={[
          0.52 * bodyScale.hip,
          0.3 * bodyScale.height * 0.9,
          0.32 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'hip'}
        isError={errorPart === 'hip'}
        isGuideMode={!!guideMode}
        partName="hip"
        onPartClick={onPartClick}
      />

      {/* Left Arm Upper - muscular upper arm */}
      <BodyPart
        position={[-0.52 * bodyScale.shoulder, 0.95 * bodyScale.height, 0]}
        scale={[
          0.14 * bodyScale.weight * 0.95,
          0.42 * bodyScale.armLength,
          0.14 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
      />

      {/* Left Arm Lower - tapered forearm */}
      <BodyPart
        position={[-0.52 * bodyScale.shoulder, 0.48 * bodyScale.height, 0]}
        scale={[
          0.11 * bodyScale.weight * 0.9,
          0.42 * bodyScale.armLength,
          0.11 * bodyScale.torsoDepth * 0.9
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
      />

      {/* Right Arm Upper - muscular upper arm */}
      <BodyPart
        position={[0.52 * bodyScale.shoulder, 0.95 * bodyScale.height, 0]}
        scale={[
          0.14 * bodyScale.weight * 0.95,
          0.42 * bodyScale.armLength,
          0.14 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
      />

      {/* Right Arm Lower - tapered forearm */}
      <BodyPart
        position={[0.52 * bodyScale.shoulder, 0.48 * bodyScale.height, 0]}
        scale={[
          0.11 * bodyScale.weight * 0.9,
          0.42 * bodyScale.armLength,
          0.11 * bodyScale.torsoDepth * 0.9
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
      />

      {/* Left Leg Upper - thick thigh */}
      <BodyPart
        position={[-0.17 * bodyScale.hip, -0.35 * bodyScale.legLength, 0]}
        scale={[
          0.17 * bodyScale.weight * 0.95,
          0.52 * bodyScale.legLength,
          0.17 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="legLength"
        onPartClick={onPartClick}
      />

      {/* Left Leg Lower - tapered calf */}
      <BodyPart
        position={[-0.17 * bodyScale.hip, -0.95 * bodyScale.legLength, 0]}
        scale={[
          0.14 * bodyScale.weight * 0.9,
          0.52 * bodyScale.legLength,
          0.14 * bodyScale.torsoDepth * 0.9
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="legLength"
        onPartClick={onPartClick}
      />

      {/* Right Leg Upper - thick thigh */}
      <BodyPart
        position={[0.17 * bodyScale.hip, -0.35 * bodyScale.legLength, 0]}
        scale={[
          0.17 * bodyScale.weight * 0.95,
          0.52 * bodyScale.legLength,
          0.17 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="height"
        onPartClick={onPartClick}
      />

      {/* Right Leg Lower - tapered calf */}
      <BodyPart
        position={[0.17 * bodyScale.hip, -0.95 * bodyScale.legLength, 0]}
        scale={[
          0.14 * bodyScale.weight * 0.9,
          0.52 * bodyScale.legLength,
          0.14 * bodyScale.torsoDepth * 0.9
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="height"
        onPartClick={onPartClick}
      />

      {/* Full body highlight for weight */}
      {highlightedPart === 'weight' && (
        <mesh position={[0, 0.3, 0]} scale={[0.7, 1.8, 0.4]}>
          <capsuleGeometry args={[0.5, 1.5, 8, 16]} />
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

export default function BodyModel3D({ highlightedPart, errorPart, measurements, guideMode, onPartClick }: BodyModel3DProps) {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-b from-card/50 to-background/50 border border-border/30">
      <Canvas
        camera={{ position: [2, 0.5, 3], fov: 50 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        {/* Lighting Setup - Enhanced for better depth */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={0.7}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight
          position={[-3, 3, 3]}
          intensity={0.3}
          color="#60a5fa"
        />
        <pointLight position={[-5, 5, -5]} intensity={0.4} color="#fbbf24" />
        
        {/* Rim Light for Edge Definition */}
        <pointLight position={[0, 0, -5]} intensity={0.6} color="#60a5fa" />
        <pointLight position={[0, -2, 3]} intensity={0.3} color="#fbbf24" />

        {/* 3D Body Model */}
        <HumanBody 
          highlightedPart={highlightedPart} 
          errorPart={errorPart}
          measurements={measurements}
          guideMode={guideMode}
          onPartClick={onPartClick}
        />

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
