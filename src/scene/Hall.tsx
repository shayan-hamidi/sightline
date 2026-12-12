import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useSpring } from "@react-spring/three";
import { useMemo } from "react";
import type { PlaceModel, Vec3 } from "../places/model";
import { eyeFromSeat } from "../places/model";
import { Chair } from "./Chair";
import { CinemaShell, StadiumShell } from "./shells";

type HallProps = {
  place: PlaceModel;
  selectedIds: string[];
  blocked: (id: string) => boolean;
  onPick: (id: string) => void;
};

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function CameraRig({ position, target }: { position: Vec3; target: Vec3 }) {
  const spring = useSpring({
    px: position[0],
    py: position[1],
    pz: position[2],
    tx: target[0],
    ty: target[1],
    tz: target[2],
    config: calm ? { duration: 0 } : { mass: 1.2, tension: 78, friction: 20 },
  });

  useFrame((state) => {
    state.camera.position.set(spring.px.get(), spring.py.get(), spring.pz.get());
    state.camera.lookAt(spring.tx.get(), spring.ty.get(), spring.tz.get());
  });

  return null;
}

export function Hall({ place, selectedIds, blocked, onPick }: HallProps) {
  const selected = place.seats.find((seat) => seat.id === selectedIds[0]) ?? null;
  const chosen = useMemo(() => new Set(selectedIds), [selectedIds]);
  const view = selected ? eyeFromSeat(selected, place.stage) : place.overview;

  return (
    <>
      <color attach="background" args={[place.background]} />
      <fog attach="fog" args={[place.fog, selected ? 22 : 16, selected ? 64 : 46]} />
      <hemisphereLight args={["#d7e6f5", "#1a120c", 0.55]} />
      <ambientLight intensity={0.38} />
      <directionalLight
        position={[5, 9, 7]}
        intensity={Math.PI * 0.85}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {place.id === "cinema" ? <pointLight position={place.stage} intensity={6} distance={14} color="#f0d7a2" decay={2} /> : null}
      <CameraRig position={view.position} target={view.target} />
      {place.id === "stadium" ? <StadiumShell /> : <CinemaShell />}
      {place.seats.map((seat) => (
        <Chair
          key={seat.id}
          seat={seat}
          place={place}
          selected={chosen.has(seat.id)}
          blocked={blocked(seat.id)}
          onPick={onPick}
        />
      ))}
      <EffectComposer>
        <Bloom luminanceThreshold={0.85} mipmapBlur intensity={0.65} />
        <Vignette eskil={false} offset={0.22} darkness={0.42} />
      </EffectComposer>
    </>
  );
}
