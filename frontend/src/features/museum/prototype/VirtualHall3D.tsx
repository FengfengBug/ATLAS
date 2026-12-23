import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import type { MuseumStagePalette } from './museumStagePalette';
import { readMuseumStagePalette } from './museumStagePalette';
import type { MuseumThemeId, VirtualPavilionWork } from './museumPrototypeData';
import { createMuseumArtTexture } from './museumArtTexture';
import {
  resolveMuseumSpaceQuality,
  resolvePixelRatioCap,
  type MuseumSpaceQuality,
} from './usePavilionSpace';
import styles from './VirtualHall3D.module.css';

export interface HallCameraHandle {
  move: (direction: 'forward' | 'back' | 'left' | 'right') => void;
  reset: () => void;
}

interface VirtualHall3DProps {
  theme: MuseumThemeId;
  works: VirtualPavilionWork[];
  selectedWorkId: string | null;
  resetSignal: number;
  autoTour: boolean;
  onSelectWork: (workId: string) => void;
  onAutoTourAdvance: (workId: string) => void;
  onUserInterrupt: () => void;
  onContextLost: () => void;
}

interface WorkPlacement {
  groupPosition: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  anchor: [number, number, number];
}

const WORK_PLACEMENTS: WorkPlacement[] = [
  { groupPosition: [-3.25, 2.3, -4.86], rotationY: 0, width: 1.6, height: 2.0, anchor: [-3.25, 2.3, -4.68] },
  { groupPosition: [0, 2.45, -4.86], rotationY: 0, width: 1.95, height: 2.44, anchor: [0, 2.45, -4.68] },
  { groupPosition: [3.25, 2.3, -4.86], rotationY: 0, width: 1.6, height: 2.0, anchor: [3.25, 2.3, -4.68] },
  { groupPosition: [-5.96, 2.3, -1.0], rotationY: Math.PI / 2, width: 1.6, height: 2.0, anchor: [-5.78, 2.3, -1.0] },
  { groupPosition: [5.96, 2.3, -1.2], rotationY: -Math.PI / 2, width: 1.6, height: 2.0, anchor: [5.78, 2.3, -1.2] },
];

interface CameraStop {
  position: [number, number, number];
  lookAt: [number, number, number];
}

const ENTRANCE_STOP: CameraStop = { position: [0, 1.65, 5.05], lookAt: [0, 1.85, -4.6] };

const WORK_STOPS: CameraStop[] = [
  { position: [-1.5, 1.65, 0.55], lookAt: [-3.2, 2.25, -4.86] },
  { position: [0, 1.65, 0.85], lookAt: [0, 2.35, -4.86] },
  { position: [1.5, 1.65, 0.55], lookAt: [3.2, 2.25, -4.86] },
  { position: [-1.15, 1.65, -0.85], lookAt: [-5.96, 2.25, -1.0] },
  { position: [1.15, 1.65, -1.05], lookAt: [5.96, 2.25, -1.2] },
];

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const CAMERA_EYE_HEIGHT = 1.65;
const TOUR_INTERVAL_SECONDS = 4.8;

interface HallControl {
  move: (direction: 'forward' | 'back' | 'left' | 'right') => void;
  look: (dx: number, dy: number) => void;
  reset: () => void;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

interface HallSceneProps {
  palette: MuseumStagePalette;
  works: VirtualPavilionWork[];
  textures: THREE.CanvasTexture[];
  selectedWorkId: string | null;
  resetSignal: number;
  autoTour: boolean;
  onAutoTourAdvance: (workId: string) => void;
  controlRef: MutableRefObject<HallControl | null>;
  hotspotElementsRef: MutableRefObject<Array<HTMLDivElement | null>>;
}

function HallScene({
  palette,
  works,
  textures,
  selectedWorkId,
  resetSignal,
  autoTour,
  onAutoTourAdvance,
  controlRef,
  hotspotElementsRef,
}: HallSceneProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const selectedIndex = works.findIndex((work) => work.id === selectedWorkId);

  const currentPos = useRef(new THREE.Vector3(0, CAMERA_EYE_HEIGHT, 6.5));
  const currentDir = useRef(new THREE.Vector3(0, 0.08, -4.6).normalize());
  const targetPos = useRef(new THREE.Vector3(...ENTRANCE_STOP.position));
  const targetDir = useRef(new THREE.Vector3(0, 0.08, -4.6).normalize());
  const followStop = useRef(true);
  const yawTarget = useRef(0);
  const pitchTarget = useRef(0);
  const yawCurrent = useRef(0);
  const pitchCurrent = useRef(0);
  const tourElapsed = useRef(0);
  const selectedIndexRef = useRef(selectedIndex);
  const onAutoTourAdvanceRef = useRef(onAutoTourAdvance);
  const autoTourRef = useRef(autoTour);
  const projection = useRef(new THREE.Vector3());

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    onAutoTourAdvanceRef.current = onAutoTourAdvance;
  }, [onAutoTourAdvance]);

  useEffect(() => {
    autoTourRef.current = autoTour;
  }, [autoTour]);

  const applyStop = useCallback((stop: CameraStop) => {
    targetPos.current.set(...stop.position);
    targetDir.current.set(
      stop.lookAt[0] - stop.position[0],
      stop.lookAt[1] - stop.position[1],
      stop.lookAt[2] - stop.position[2],
    );
    targetDir.current.normalize();
    yawTarget.current = 0;
    pitchTarget.current = 0;
    followStop.current = true;
  }, []);

  useEffect(() => {
    applyStop(selectedIndex >= 0 ? WORK_STOPS[selectedIndex] ?? ENTRANCE_STOP : ENTRANCE_STOP);
    tourElapsed.current = 0;
  }, [applyStop, resetSignal, selectedIndex]);

  useEffect(() => {
    tourElapsed.current = 0;
  }, [autoTour]);

  const moveCamera = useCallback((direction: 'forward' | 'back' | 'left' | 'right') => {
    followStop.current = false;
    targetPos.current.copy(currentPos.current);
    const forward = currentDir.current.clone().setY(0);
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, WORLD_UP).normalize();
    const stepVector = new THREE.Vector3();
    if (direction === 'forward') stepVector.copy(forward).multiplyScalar(0.72);
    else if (direction === 'back') stepVector.copy(forward).multiplyScalar(-0.72);
    else if (direction === 'right') stepVector.copy(right).multiplyScalar(0.72);
    else stepVector.copy(right).multiplyScalar(-0.72);
    currentPos.current.add(stepVector);
    currentPos.current.x = clamp(currentPos.current.x, -4.8, 4.8);
    currentPos.current.z = clamp(currentPos.current.z, -2.6, 5.7);
    currentPos.current.y = CAMERA_EYE_HEIGHT;
  }, []);

  const lookCamera = useCallback((dx: number, dy: number) => {
    followStop.current = false;
    targetPos.current.copy(currentPos.current);
    yawTarget.current = clamp(yawTarget.current - dx * 0.0032, -0.82, 0.82);
    pitchTarget.current = clamp(pitchTarget.current - dy * 0.0022, -0.34, 0.34);
  }, []);

  useEffect(() => {
    controlRef.current = {
      move: moveCamera,
      look: lookCamera,
      reset: () => applyStop(ENTRANCE_STOP),
    };
    return () => {
      controlRef.current = null;
    };
  }, [applyStop, controlRef, lookCamera, moveCamera]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (followStop.current) {
      currentPos.current.lerp(targetPos.current, 1 - Math.exp(-4.2 * dt));
    }
    currentDir.current.lerp(targetDir.current, 1 - Math.exp(-4.8 * dt));
    if (currentDir.current.lengthSq() < 0.0001) currentDir.current.copy(targetDir.current);
    currentDir.current.normalize();

    yawCurrent.current += (yawTarget.current - yawCurrent.current) * (1 - Math.exp(-10 * dt));
    pitchCurrent.current += (pitchTarget.current - pitchCurrent.current) * (1 - Math.exp(-10 * dt));

    const direction = currentDir.current.clone().applyAxisAngle(WORLD_UP, yawCurrent.current);
    const right = new THREE.Vector3().crossVectors(direction, WORLD_UP);
    if (right.lengthSq() > 0.0001) {
      right.normalize();
      direction.applyAxisAngle(right, pitchCurrent.current);
    }
    camera.position.copy(currentPos.current);
    camera.lookAt(currentPos.current.clone().add(direction));

    if (autoTourRef.current && works.length > 0) {
      tourElapsed.current += dt;
      if (tourElapsed.current >= TOUR_INTERVAL_SECONDS) {
        tourElapsed.current = 0;
        const nextIndex = (selectedIndexRef.current + 1 + works.length) % works.length;
        const nextWork = works[nextIndex];
        if (nextWork) onAutoTourAdvanceRef.current(nextWork.id);
      }
    }

    for (let index = 0; index < WORK_PLACEMENTS.length; index += 1) {
      const element = hotspotElementsRef.current[index];
      if (!element) continue;
      const anchor = WORK_PLACEMENTS[index].anchor;
      projection.current.set(anchor[0], anchor[1], anchor[2]).project(camera);
      const inFront = projection.current.z > -1 && projection.current.z < 1;
      const x = (projection.current.x * 0.5 + 0.5) * size.width;
      const y = (-projection.current.y * 0.5 + 0.5) * size.height;
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      element.style.opacity = inFront ? '1' : '0';
      element.style.visibility = inFront ? 'visible' : 'hidden';
    }
  });

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.background, 10, 24]} />
      <ambientLight intensity={0.85} color={palette.text} />
      <hemisphereLight args={[palette.ceiling, palette.floor, 0.7]} />
      <directionalLight position={[2.8, 5.5, 5]} intensity={2.1} color={palette.text} />
      <directionalLight position={[-4.5, 3.6, 1.5]} intensity={1.1} color={palette.accent} />
      <spotLight
        position={[0, 4.15, -0.8]}
        angle={0.95}
        penumbra={0.8}
        intensity={24}
        distance={12}
        color={palette.accent}
      />

      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.9]}>
          <planeGeometry args={[12, 11.6]} />
          <meshStandardMaterial color={palette.floor} roughness={0.68} metalness={0.08} />
        </mesh>
        <mesh position={[0, 2.2, -4.9]}>
          <planeGeometry args={[12, 4.4]} />
          <meshStandardMaterial color={palette.wall} roughness={0.9} />
        </mesh>
        <mesh position={[-6, 2.2, 0.9]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[11.6, 4.4]} />
          <meshStandardMaterial color={palette.wallAlt} roughness={0.9} />
        </mesh>
        <mesh position={[6, 2.2, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[11.6, 4.4]} />
          <meshStandardMaterial color={palette.wallAlt} roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.4, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 11.6]} />
          <meshStandardMaterial color={palette.ceiling} roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.2, 6.7]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[12, 4.4]} />
          <meshStandardMaterial color={palette.background} roughness={0.95} />
        </mesh>

        <mesh position={[0, 0.08, -4.82]}>
          <boxGeometry args={[12, 0.16, 0.12]} />
          <meshStandardMaterial color={palette.surfaceRaised} roughness={0.7} />
        </mesh>
        <mesh position={[-5.93, 0.08, 0.9]}>
          <boxGeometry args={[0.12, 0.16, 11.5]} />
          <meshStandardMaterial color={palette.surfaceRaised} roughness={0.7} />
        </mesh>
        <mesh position={[5.93, 0.08, 0.9]}>
          <boxGeometry args={[0.12, 0.16, 11.5]} />
          <meshStandardMaterial color={palette.surfaceRaised} roughness={0.7} />
        </mesh>

        <mesh position={[0, 4.33, -2.4]}>
          <boxGeometry args={[7.2, 0.035, 0.1]} />
          <meshBasicMaterial color={palette.accent} toneMapped={false} />
        </mesh>
        <mesh position={[0, 4.33, 2.1]}>
          <boxGeometry args={[8.4, 0.035, 0.1]} />
          <meshBasicMaterial color={palette.accent} toneMapped={false} />
        </mesh>
        <mesh position={[-5.45, 2.2, -4.88]}>
          <boxGeometry args={[0.035, 3.4, 0.02]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.38} toneMapped={false} />
        </mesh>
        <mesh position={[5.45, 2.2, -4.88]}>
          <boxGeometry args={[0.035, 3.4, 0.02]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.38} toneMapped={false} />
        </mesh>

        <mesh position={[0, 0.22, 1.9]}>
          <boxGeometry args={[2.3, 0.44, 0.64]} />
          <meshStandardMaterial color={palette.surfaceRaised} roughness={0.66} metalness={0.04} />
        </mesh>
        <mesh position={[0, 0.455, 1.9]}>
          <boxGeometry args={[2.34, 0.035, 0.68]} />
          <meshStandardMaterial color={palette.wallAlt} roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.006, 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.04, 5.8]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.32} toneMapped={false} />
        </mesh>
      </group>

      {works.map((work, index) => {
        const placement = WORK_PLACEMENTS[index];
        const texture = textures[index];
        if (!placement || !texture) return null;
        const isSelected = work.id === selectedWorkId;
        return (
          <group
            key={work.id}
            position={placement.groupPosition}
            rotation={[0, placement.rotationY, 0]}
            scale={isSelected ? 1.015 : 1}
          >
            <mesh>
              <boxGeometry args={[placement.width + 0.3, placement.height + 0.3, 0.08]} />
              <meshStandardMaterial
                color={isSelected ? palette.accent : palette.frame}
                emissive={palette.accent}
                emissiveIntensity={isSelected ? 0.24 : 0}
                roughness={0.46}
                metalness={0.2}
              />
            </mesh>
            <mesh position={[0, 0, 0.046]}>
              <planeGeometry args={[placement.width + 0.1, placement.height + 0.1]} />
              <meshStandardMaterial color={palette.surface} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0, 0.053]}>
              <planeGeometry args={[placement.width, placement.height]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
            <mesh position={[0, -placement.height / 2 - 0.27, 0.053]}>
              <planeGeometry args={[0.46, 0.11]} />
              <meshBasicMaterial color={palette.surfaceRaised} toneMapped={false} />
            </mesh>
            {isSelected ? (
              <pointLight
                position={[0, placement.height / 2 + 0.35, 0.8]}
                intensity={7}
                distance={3.4}
                color={palette.accent}
              />
            ) : null}
          </group>
        );
      })}
    </>
  );
}

export const VirtualHall3D = forwardRef<HallCameraHandle, VirtualHall3DProps>(function VirtualHall3D(
  {
    theme,
    works,
    selectedWorkId,
    resetSignal,
    autoTour,
    onSelectWork,
    onAutoTourAdvance,
    onUserInterrupt,
    onContextLost,
  },
  ref,
) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HallControl | null>(null);
  const hotspotElementsRef = useRef<Array<HTMLDivElement | null>>([]);
  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });
  const lostCleanupRef = useRef<(() => void) | null>(null);
  const onContextLostRef = useRef(onContextLost);
  const [palette, setPalette] = useState<MuseumStagePalette | null>(null);
  const [documentHidden, setDocumentHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );
  const [quality] = useState<MuseumSpaceQuality>(() => resolveMuseumSpaceQuality());

  useEffect(() => {
    onContextLostRef.current = onContextLost;
  }, [onContextLost]);

  useLayoutEffect(() => {
    setPalette(readMuseumStagePalette(wrapperRef.current));
  }, [theme]);

  useEffect(() => {
    const onVisibility = () => setDocumentHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(
    () => () => {
      lostCleanupRef.current?.();
    },
    [],
  );

  const textures = useMemo(() => {
    if (!palette) return [];
    return works.map((work) => createMuseumArtTexture(work.variant, palette, quality));
  }, [palette, quality, works]);

  useEffect(
    () => () => {
      textures.forEach((texture) => texture.dispose());
    },
    [textures],
  );

  useImperativeHandle(
    ref,
    () => ({
      move: (direction) => controlRef.current?.move(direction),
      reset: () => controlRef.current?.reset(),
    }),
    [],
  );

  const handleCreated = (state: RootState) => {
    const canvas = state.gl.domElement;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '潮线之间虚拟展馆空间原型：可拖拽环视、使用方向键移动');
    const onLost = (event: Event) => {
      event.preventDefault();
      onContextLostRef.current();
    };
    canvas.addEventListener('webglcontextlost', onLost, false);
    lostCleanupRef.current = () => canvas.removeEventListener('webglcontextlost', onLost, false);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    onUserInterrupt();
    controlRef.current?.look(0, 0);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 0) controlRef.current?.look(dx, dy);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current.active = false;
  };

  const dprCap = resolvePixelRatioCap(quality);

  return (
    <div
      ref={wrapperRef}
      className={styles.canvasWrap}
      data-testid="virtual-hall-3d"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {palette ? (
        <>
          <div className={styles.canvasMount}>
            <Canvas
              frameloop={documentHidden ? 'never' : 'always'}
              dpr={[1, dprCap]}
              gl={{
                antialias: quality === 'high',
                alpha: false,
                powerPreference: quality === 'lite' ? 'low-power' : 'default',
              }}
              camera={{ fov: 55, near: 0.1, far: 80, position: [0, CAMERA_EYE_HEIGHT, 6.5] }}
              onCreated={handleCreated}
            >
              <HallScene
                palette={palette}
                works={works}
                textures={textures}
                selectedWorkId={selectedWorkId}
                resetSignal={resetSignal}
                autoTour={autoTour}
                onAutoTourAdvance={onAutoTourAdvance}
                controlRef={controlRef}
                hotspotElementsRef={hotspotElementsRef}
              />
            </Canvas>
          </div>
          <div className={styles.hotspotLayer} aria-label="空间中的作品热点">
            {works.map((work, index) => (
              <div
                key={work.id}
                ref={(element) => {
                  hotspotElementsRef.current[index] = element;
                }}
                className={styles.hotspotAnchor}
                data-hotspot-index={index}
              >
                <button
                  type="button"
                  className={styles.hotspotButton}
                  aria-pressed={work.id === selectedWorkId}
                  aria-label={`在空间中查看第 ${work.order} 件作品 ${work.title}`}
                  onClick={() => onSelectWork(work.id)}
                >
                  {String(work.order).padStart(2, '0')}
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
});