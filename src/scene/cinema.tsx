import { useVideoTexture } from "@react-three/drei";
import { Suspense, useEffect } from "react";
import * as THREE from "three";

function PlayingFilm() {
  const map = useVideoTexture("/sintel-trailer-720p.mp4", {
    muted: true,
    loop: true,
    playsInline: true,
    start: true,
  });
  useEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    const video = map.image;
    if (video instanceof HTMLVideoElement) void video.play();
  }, [map]);
  return (
    <mesh position={[0, 2.2, -6.32]}>
      <planeGeometry args={[7.2, 4.05]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

function DarkScreen() {
  return (
    <mesh position={[0, 2.2, -6.32]}>
      <planeGeometry args={[7.2, 4.05]} />
      <meshBasicMaterial color="#140c0e" />
    </mesh>
  );
}

export function CinemaShell() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 4.2]} receiveShadow>
        <planeGeometry args={[9.2, 12]} />
        <meshStandardMaterial color="#120c10" roughness={0.94} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((row) => (
        <mesh key={row} position={[0, row * 0.28 - 0.02, 0.85 + row * 0.78]} receiveShadow>
          <boxGeometry args={[7.6, 0.08, 0.78]} />
          <meshStandardMaterial color="#2a161c" />
        </mesh>
      ))}
      <pointLight position={[0, 4.8, 3.4]} intensity={14} distance={12} decay={2} color="#f3d7c4" />
      <mesh position={[-4.15, 2.2, 2]}>
        <boxGeometry args={[0.35, 4.4, 10]} />
        <meshStandardMaterial color="#2a1218" roughness={0.86} />
      </mesh>
      <mesh position={[4.15, 2.2, 2]}>
        <boxGeometry args={[0.35, 4.4, 10]} />
        <meshStandardMaterial color="#2a1218" roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.2, -6.46]}>
        <planeGeometry args={[7.7, 4.45]} />
        <meshStandardMaterial color="#0c0808" />
      </mesh>
      <Suspense fallback={<DarkScreen />}>
        <PlayingFilm />
      </Suspense>
    </group>
  );
}
