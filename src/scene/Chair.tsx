import { Html, RoundedBox } from "@react-three/drei";
import { useState } from "react";
import type { PlaceModel, Seat } from "../places/model";

type ChairProps = {
  seat: Seat;
  place: PlaceModel;
  selected: boolean;
  blocked: boolean;
  onPick: (id: string) => void;
};

export function Chair({ seat, place, selected, blocked, onPick }: ChairProps) {
  const [hot, setHot] = useState(false);
  const quiet = seat.taken || blocked;
  const color = quiet ? place.seatTaken : selected ? place.accent : seat.color;
  const glow = selected ? place.accent : hot ? place.accent : "#000000";

  return (
    <group
      position={[seat.x, seat.y, seat.z]}
      rotation={[0, seat.yaw, 0]}
      onClick={(event) => {
        event.stopPropagation();
        if (!quiet) onPick(seat.id);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (quiet) return;
        setHot(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHot(false);
        document.body.style.cursor = "";
      }}
    >
      <group scale={place.id === "stadium" ? 0.72 : 1}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.34, 0.16, 0.34]} />
        <meshStandardMaterial color={color} roughness={0.72} metalness={0.04} />
      </mesh>
      <RoundedBox args={[0.46, 0.1, 0.44]} radius={0.04} smoothness={2} position={[0, 0.22, 0.02]} castShadow receiveShadow>
        <meshStandardMaterial color={color} emissive={glow} emissiveIntensity={selected ? 0.28 : 0.08} roughness={0.46} metalness={0.06} />
      </RoundedBox>
      <RoundedBox args={[0.46, 0.42, 0.08]} radius={0.035} smoothness={2} position={[0, 0.46, -0.16]} castShadow>
        <meshStandardMaterial color={color} emissive={glow} emissiveIntensity={selected ? 0.22 : 0.04} roughness={0.5} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, 0.7, -0.15]} castShadow>
        <boxGeometry args={[0.28, 0.1, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, 0.32, 0.02]} castShadow>
          <boxGeometry args={[0.045, 0.12, 0.32]} />
          <meshStandardMaterial color={quiet ? place.seatTaken : place.seat} roughness={0.35} metalness={0.2} />
        </mesh>
      ))}
      {hot && !selected ? (
        <Html position={[0, 0.92, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
          <span className="seat-tag">{seat.id}</span>
        </Html>
      ) : null}
      </group>
    </group>
  );
}
