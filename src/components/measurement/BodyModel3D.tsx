import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { Camera, Eye, User } from 'lucide-react';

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
  onPartDoubleClick?: (part: string) => void;
  modelColor?: string;
}

function BodyPart({ 
  position, 
  args,
  isHighlighted,
  isError,
  isGuideMode,
  partName,
  onPartClick,
  onPartDoubleClick,
  baseColor
}: { 
  position: [number, number, number]; 
  args: [number, number, number];
  isHighlighted: boolean;
  isError: boolean;
  isGuideMode: boolean;
  partName: string;
  onPartClick?: (part: string) => void;
  onPartDoubleClick?: (part: string) => void;
  baseColor: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Smooth color and scale transitions with lerp
  useFrame(() => {
    if (!meshRef.current) return;
    
    // Determine target color based on state
    let targetColor: THREE.Color;
    if (isError) {
      targetColor = new THREE.Color("#ef4444");
    } else if (isHighlighted || (hovered && isGuideMode)) {
      targetColor = new THREE.Color("#fbbf24"); // Matte gold
    } else {
      targetColor = new THREE.Color(baseColor);
    }
    
    // Smooth color transition
    (meshRef.current.material as THREE.MeshStandardMaterial).color.lerp(targetColor, 0.1);
    
    // Smooth scale transition
    const targetScale = (isHighlighted || (hovered && isGuideMode)) ? 1.08 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      castShadow 
      receiveShadow
      onClick={() => isGuideMode && onPartClick?.(partName)}
      onDoubleClick={() => !isGuideMode && onPartDoubleClick?.(partName)}
      onPointerOver={() => isGuideMode && setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={args} />
      <meshStandardMaterial
        color={baseColor}
        emissive={isError ? "#dc2626" : isHighlighted ? "#fbbf24" : "#1e293b"}
        emissiveIntensity={isError ? 1.2 : isHighlighted ? 0.8 : 0.15}
        metalness={0.6}
        roughness={0.4}
      />
    </mesh>
  );
}


function HumanBody({ 
  highlightedPart, 
  errorPart,
  measurements,
  guideMode,
  onPartClick,
  onPartDoubleClick,
  baseColor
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
  onPartDoubleClick?: (part: string) => void;
  baseColor: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const previousScaleRef = useRef({
    height: 1,
    weight: 1,
    chest: 1,
    waist: 1,
    hip: 1,
    shoulder: 1,
    armLength: 1,
    legLength: 1,
    torsoDepth: 1,
  });
  const currentScaleRef = useRef({
    height: 1,
    weight: 1,
    chest: 1,
    waist: 1,
    hip: 1,
    shoulder: 1,
    armLength: 1,
    legLength: 1,
    torsoDepth: 1,
  });
  const lerpFactorRef = useRef(0);

  // Calculate body proportions based on measurements
  const targetBodyScale = useMemo(() => {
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

  // Update current scale when target changes, triggering smooth animation
  useEffect(() => {
    previousScaleRef.current = { ...currentScaleRef.current };
    lerpFactorRef.current = 0;
  }, [targetBodyScale]);

  // Smooth scale animation with lerp
  const [bodyScale, setBodyScale] = useState(targetBodyScale);

  useFrame(() => {
    // Smooth transition to target scale
    if (lerpFactorRef.current < 1) {
      lerpFactorRef.current = Math.min(lerpFactorRef.current + 0.02, 1);
      
      const newScale = {
        height: THREE.MathUtils.lerp(previousScaleRef.current.height, targetBodyScale.height, lerpFactorRef.current),
        weight: THREE.MathUtils.lerp(previousScaleRef.current.weight, targetBodyScale.weight, lerpFactorRef.current),
        chest: THREE.MathUtils.lerp(previousScaleRef.current.chest, targetBodyScale.chest, lerpFactorRef.current),
        waist: THREE.MathUtils.lerp(previousScaleRef.current.waist, targetBodyScale.waist, lerpFactorRef.current),
        hip: THREE.MathUtils.lerp(previousScaleRef.current.hip, targetBodyScale.hip, lerpFactorRef.current),
        shoulder: THREE.MathUtils.lerp(previousScaleRef.current.shoulder, targetBodyScale.shoulder, lerpFactorRef.current),
        armLength: THREE.MathUtils.lerp(previousScaleRef.current.armLength, targetBodyScale.armLength, lerpFactorRef.current),
        legLength: THREE.MathUtils.lerp(previousScaleRef.current.legLength, targetBodyScale.legLength, lerpFactorRef.current),
        torsoDepth: THREE.MathUtils.lerp(previousScaleRef.current.torsoDepth, targetBodyScale.torsoDepth, lerpFactorRef.current),
      };
      
      currentScaleRef.current = newScale;
      setBodyScale(newScale);
    }

    // Subtle auto-rotation when no part is highlighted
    if (groupRef.current && !highlightedPart) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {/* Head */}
      <mesh 
        position={[0, 2.8 * bodyScale.height, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[
          0.5 * bodyScale.weight * 0.95, 
          0.6 * bodyScale.height * 0.95, 
          0.5 * bodyScale.torsoDepth * 0.95
        ]} />
        <meshStandardMaterial
          color={baseColor}
          emissive="#1e293b"
          emissiveIntensity={0.15}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Neck */}
      <BodyPart
        position={[0, 2.3 * bodyScale.height, 0]}
        args={[
          0.2 * bodyScale.weight,
          0.3 * bodyScale.height * 0.8,
          0.2 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'neck'}
        isError={errorPart === 'neck'}
        isGuideMode={!!guideMode}
        partName="neck"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Chest/Torso Upper */}
      <BodyPart
        position={[0, 1.6 * bodyScale.height, 0]}
        args={[
          0.9 * bodyScale.chest,
          1.0 * bodyScale.height * 0.9,
          0.5 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'chest'}
        isError={errorPart === 'chest'}
        isGuideMode={!!guideMode}
        partName="chest"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Waist/Torso Middle */}
      <BodyPart
        position={[0, 0.8 * bodyScale.height, 0]}
        args={[
          0.8 * bodyScale.waist,
          0.6 * bodyScale.height * 0.9,
          0.45 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'waist'}
        isError={errorPart === 'waist'}
        isGuideMode={!!guideMode}
        partName="waist"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Hip */}
      <BodyPart
        position={[0, 0.3 * bodyScale.height, 0]}
        args={[
          0.85 * bodyScale.hip,
          0.5 * bodyScale.height * 0.9,
          0.48 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'hip'}
        isError={errorPart === 'hip'}
        isGuideMode={!!guideMode}
        partName="hip"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Shoulders - Left */}
      <BodyPart
        position={[-0.6 * bodyScale.shoulder, 1.9 * bodyScale.height, 0]}
        args={[
          0.3 * bodyScale.weight,
          0.2 * bodyScale.height,
          0.3 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'shoulder'}
        isError={errorPart === 'shoulder'}
        isGuideMode={!!guideMode}
        partName="shoulder"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Shoulders - Right */}
      <BodyPart
        position={[0.6 * bodyScale.shoulder, 1.9 * bodyScale.height, 0]}
        args={[
          0.3 * bodyScale.weight,
          0.2 * bodyScale.height,
          0.3 * bodyScale.torsoDepth
        ]}
        isHighlighted={highlightedPart === 'shoulder'}
        isError={errorPart === 'shoulder'}
        isGuideMode={!!guideMode}
        partName="shoulder"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Left Arm */}
      <BodyPart
        position={[-0.7 * bodyScale.shoulder, 1.0 * bodyScale.height, 0]}
        args={[
          0.25 * bodyScale.weight * 0.95,
          1.5 * bodyScale.armLength,
          0.25 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Right Arm */}
      <BodyPart
        position={[0.7 * bodyScale.shoulder, 1.0 * bodyScale.height, 0]}
        args={[
          0.25 * bodyScale.weight * 0.95,
          1.5 * bodyScale.armLength,
          0.25 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'armLength'}
        isError={errorPart === 'armLength'}
        isGuideMode={!!guideMode}
        partName="armLength"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Left Leg */}
      <BodyPart
        position={[-0.3 * bodyScale.hip, -0.5 * bodyScale.legLength, 0]}
        args={[
          0.35 * bodyScale.weight * 0.95,
          1.8 * bodyScale.legLength,
          0.35 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="legLength"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Right Leg */}
      <BodyPart
        position={[0.3 * bodyScale.hip, -0.5 * bodyScale.legLength, 0]}
        args={[
          0.35 * bodyScale.weight * 0.95,
          1.8 * bodyScale.legLength,
          0.35 * bodyScale.torsoDepth * 0.95
        ]}
        isHighlighted={highlightedPart === 'legLength' || highlightedPart === 'height'}
        isError={errorPart === 'legLength' || errorPart === 'height'}
        isGuideMode={!!guideMode}
        partName="height"
        onPartClick={onPartClick}
        onPartDoubleClick={onPartDoubleClick}
        baseColor={baseColor}
      />

      {/* Left Hand */}
      <mesh
        position={[-0.7 * bodyScale.shoulder, 0.15 * bodyScale.height, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[
          0.15 * bodyScale.weight * 0.9,
          0.25 * bodyScale.armLength * 0.5,
          0.08 * bodyScale.torsoDepth * 0.9
        ]} />
        <meshStandardMaterial
          color={baseColor}
          emissive="#1e293b"
          emissiveIntensity={0.15}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Right Hand */}
      <mesh
        position={[0.7 * bodyScale.shoulder, 0.15 * bodyScale.height, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[
          0.15 * bodyScale.weight * 0.9,
          0.25 * bodyScale.armLength * 0.5,
          0.08 * bodyScale.torsoDepth * 0.9
        ]} />
        <meshStandardMaterial
          color={baseColor}
          emissive="#1e293b"
          emissiveIntensity={0.15}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Left Foot */}
      <mesh
        position={[-0.3 * bodyScale.hip, -1.45 * bodyScale.legLength, 0.15 * bodyScale.torsoDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[
          0.28 * bodyScale.weight * 0.9,
          0.15 * bodyScale.legLength * 0.5,
          0.45 * bodyScale.torsoDepth * 0.9
        ]} />
        <meshStandardMaterial
          color={baseColor}
          emissive="#1e293b"
          emissiveIntensity={0.15}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Right Foot */}
      <mesh
        position={[0.3 * bodyScale.hip, -1.45 * bodyScale.legLength, 0.15 * bodyScale.torsoDepth]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[
          0.28 * bodyScale.weight * 0.9,
          0.15 * bodyScale.legLength * 0.5,
          0.45 * bodyScale.torsoDepth * 0.9
        ]} />
        <meshStandardMaterial
          color={baseColor}
          emissive="#1e293b"
          emissiveIntensity={0.15}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

export default function BodyModel3D({ highlightedPart, errorPart, measurements, guideMode, onPartClick, onPartDoubleClick, modelColor = "#475569" }: BodyModel3DProps) {
  const controlsRef = useRef<any>(null);
  const [currentView, setCurrentView] = useState<'front' | 'side' | 'back'>('front');

  // Camera preset positions - 모델 중심(0, -1, 0)을 기준으로 정확한 뷰 설정
  const setCameraView = (view: 'front' | 'side' | 'back') => {
    if (!controlsRef.current) return;

    const camera = controlsRef.current.object;
    // 모델의 중심점 (HumanBody가 position={[0, -1, 0]}에 있음)
    // 얼굴이 잘리지 않도록 약간 위쪽을 타겟으로 설정
    const modelCenter = new THREE.Vector3(0, 0, 0); // Y축을 0으로 조정하여 얼굴 포함
    const distance = 7; // 카메라 거리 증가 (얼굴이 잘리지 않도록)
    
    let newPosition: THREE.Vector3;
    let targetPosition: THREE.Vector3;
    
    switch (view) {
      case 'front':
        // 정면: Z축 음의 방향에서 모델을 바라봄 (Three.js 좌표계 기준)
        newPosition = new THREE.Vector3(0, 0, -distance);
        targetPosition = modelCenter.clone();
        break;
      case 'side':
        // 측면: X축 양의 방향(오른쪽)에서 모델을 바라봄
        newPosition = new THREE.Vector3(distance, 0, 0);
        targetPosition = modelCenter.clone();
        break;
      case 'back':
        // 후면: Z축 양의 방향에서 모델을 바라봄
        newPosition = new THREE.Vector3(0, 0, distance);
        targetPosition = modelCenter.clone();
        break;
    }

    // 카메라 제약 조건 일시 해제
    const originalMinPolar = controlsRef.current.minPolarAngle;
    const originalMaxPolar = controlsRef.current.maxPolarAngle;
    
    // 뷰 전환 중에는 제약 해제
    controlsRef.current.minPolarAngle = 0;
    controlsRef.current.maxPolarAngle = Math.PI;

    // Smooth camera transition
    const startPosition = camera.position.clone();
    const startTarget = controlsRef.current.target.clone();
    const duration = 1000;
    const startTime = Date.now();

    const animateCamera = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-in-out-cubic)
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      // 카메라 위치 보간
      camera.position.lerpVectors(startPosition, newPosition, eased);
      
      // 타겟(모델 중심) 보간
      const currentTarget = startTarget.clone().lerp(targetPosition, eased);
      controlsRef.current.target.copy(currentTarget);
      
      // 카메라가 타겟을 바라보도록 설정
      camera.lookAt(currentTarget);
      
      controlsRef.current.update();

      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      } else {
        // 애니메이션 완료 후 제약 조건 복원 (단, 정면 뷰는 유지)
        if (view === 'front') {
          controlsRef.current.minPolarAngle = Math.PI / 2.5;
          controlsRef.current.maxPolarAngle = Math.PI / 2;
        } else {
          // 측면/후면은 제약을 완화
          controlsRef.current.minPolarAngle = 0;
          controlsRef.current.maxPolarAngle = Math.PI;
        }
        setCurrentView(view);
      }
    };

    animateCamera();
  };

  return (
    <div className="w-full h-full rounded-lg overflow-hidden bg-slate-900 border border-border/30 relative">
      <Canvas
        camera={{ position: [0, 0, -7], fov: 45 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        {/* Midnight Command Lighting Setup */}
        <ambientLight intensity={0.5} />
        <spotLight 
          position={[10, 10, 10]} 
          angle={0.15} 
          penumbra={1} 
          intensity={1} 
          castShadow 
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#fbbf24" />
        
        {/* Rim lights for edge definition */}
        <pointLight position={[0, 0, -5]} intensity={0.6} color="#60a5fa" />
        <pointLight position={[0, -2, 3]} intensity={0.3} color="#fbbf24" />

        {/* 3D Body Model */}
        <HumanBody 
          highlightedPart={highlightedPart} 
          errorPart={errorPart}
          measurements={measurements}
          guideMode={guideMode}
          onPartClick={onPartClick}
          onPartDoubleClick={onPartDoubleClick}
          baseColor={modelColor}
        />

        {/* Contact shadows for realism */}
        <ContactShadows 
          resolution={1024} 
          scale={10} 
          blur={2} 
          opacity={0.5} 
          far={10} 
          color="#000000" 
        />

        {/* Environment Reflection */}
        <Environment preset="city" />

        {/* Camera Controls */}
        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          enablePan={false}
          minDistance={5}
          maxDistance={12}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          autoRotate={false}
          target={[0, 0, 0]} // 모델 중심을 타겟으로 설정 (얼굴 포함)
        />
      </Canvas>
      
      {/* Camera Preset Buttons */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <Button
          size="sm"
          variant="secondary"
          className={`backdrop-blur-sm border transition-all ${
            currentView === 'front'
              ? 'bg-primary/90 text-primary-foreground border-primary shadow-lg scale-105'
              : 'bg-slate-800/80 hover:bg-slate-700/80 border-border/50'
          }`}
          onClick={() => setCameraView('front')}
        >
          <User className="w-4 h-4 mr-1" />
          정면
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className={`backdrop-blur-sm border transition-all ${
            currentView === 'side'
              ? 'bg-primary/90 text-primary-foreground border-primary shadow-lg scale-105'
              : 'bg-slate-800/80 hover:bg-slate-700/80 border-border/50'
          }`}
          onClick={() => setCameraView('side')}
        >
          <Eye className="w-4 h-4 mr-1" />
          측면
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className={`backdrop-blur-sm border transition-all ${
            currentView === 'back'
              ? 'bg-primary/90 text-primary-foreground border-primary shadow-lg scale-105'
              : 'bg-slate-800/80 hover:bg-slate-700/80 border-border/50'
          }`}
          onClick={() => setCameraView('back')}
        >
          <Camera className="w-4 h-4 mr-1" />
          후면
        </Button>
      </div>

      {/* Overlay UI */}
      <div className="absolute bottom-4 left-4 text-slate-500 text-xs font-mono">
        INTERACTIVE MEASUREMENT GUIDE v1.0
      </div>
    </div>
  );
}
