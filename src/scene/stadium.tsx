import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { netMap, pitchMap } from "./paint";

const home = [
  [-6.1, 0],
  [-4.3, -2.4],
  [-4.5, -0.8],
  [-4.5, 0.9],
  [-4.3, 2.5],
  [-1.5, -2.7],
  [-1.2, -0.9],
  [-1.2, 1.0],
  [-1.5, 2.7],
  [1.5, -0.55],
  [1.9, 0.7],
];

const away = [
  [6.1, 0.1],
  [4.4, -2.4],
  [4.6, -0.8],
  [4.6, 0.9],
  [4.4, 2.5],
  [1.7, -2.6],
  [2.0, -0.7],
  [2.0, 1.2],
  [1.7, 2.6],
  [-0.4, -0.35],
  [0.55, 1.15],
];

function Player({
  x,
  z,
  shirt,
  shorts,
  phase,
}: {
  x: number;
  z: number;
  shirt: string;
  shorts: string;
  phase: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const t = clock.elapsedTime;
    group.position.y = Math.sin(t * 1.6 + phase) * 0.025;
    group.position.x = x + Math.sin(t * 0.35 + phase) * 0.12;
    group.rotation.y = Math.sin(t * 0.4 + phase) * 0.4;
  });
  return (
    <group ref={ref} position={[x, 0, z]}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.28, 6]} />
        <meshStandardMaterial color={shorts} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.26, 4, 8]} />
        <meshStandardMaterial color={shirt} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#e0b08a" />
      </mesh>
    </group>
  );
}

function Goal({ x, facing }: { x: number; facing: 1 | -1 }) {
  const net = useMemo(() => netMap(), []);
  const post = "#f4f7f2";
  return (
    <group position={[x, 0, 0]}>
      {[-1.15, 1.15].map((z) => (
        <mesh key={z} position={[0, 0.48, z]}>
          <cylinderGeometry args={[0.035, 0.035, 0.96, 8]} />
          <meshStandardMaterial color={post} metalness={0.35} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.96, 0]}>
        <boxGeometry args={[0.07, 0.05, 2.38]} />
        <meshStandardMaterial color={post} metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[facing * 0.55, 0.48, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.3, 0.96]} />
        <meshBasicMaterial map={net} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function FarStand() {
  const cushions = useRef<THREE.InstancedMesh>(null);
  const backs = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const cushion = cushions.current;
    const back = backs.current;
    if (!cushion || !back) return;
    const dummy = new THREE.Object3D();
    let index = 0;
    for (let row = 0; row < 9; row += 1) {
      for (let col = 0; col < 26; col += 1) {
        const x = (col - 12.5) * 0.46;
        const y = 0.28 + row * 0.3;
        const z = -6.55 - row * 0.68;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        cushion.setMatrixAt(index, dummy.matrix);
        dummy.position.set(x, y + 0.16, z - 0.14);
        dummy.updateMatrix();
        back.setMatrixAt(index, dummy.matrix);
        index += 1;
      }
    }
    cushion.instanceMatrix.needsUpdate = true;
    back.instanceMatrix.needsUpdate = true;
  }, []);
  const count = 9 * 26;
  return (
    <group>
      <instancedMesh ref={cushions} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.32, 0.1, 0.32]} />
        <meshStandardMaterial color="#1a3a66" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={backs} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.32, 0.28, 0.06]} />
        <meshStandardMaterial color="#163458" roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function Tower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 6.2, 8]} />
        <meshStandardMaterial color="#d5dde6" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh position={[0, 6.35, 0]}>
        <boxGeometry args={[1.35, 0.12, 0.7]} />
        <meshStandardMaterial color="#ece7dc" emissive="#ffe6bf" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      {[-0.4, 0, 0.4].map((x) => (
        <mesh key={x} position={[x, 6.22, 0.2]}>
          <boxGeometry args={[0.22, 0.08, 0.16]} />
          <meshStandardMaterial color="#fff6e4" emissive="#fff1d0" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function StadiumShell() {
  const pitch = useMemo(() => pitchMap(), []);
  const ball = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const mesh = ball.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    mesh.position.x = 0.7 + Math.sin(t * 0.45) * 0.9;
    mesh.position.z = Math.cos(t * 0.33) * 0.55;
    mesh.rotation.z = t * 0.8;
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 1]} receiveShadow>
        <circleGeometry args={[22, 64]} />
        <meshStandardMaterial color="#10161e" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[16, 10]} />
        <meshStandardMaterial map={pitch} roughness={0.9} />
      </mesh>
      <Goal x={-7.55} facing={-1} />
      <Goal x={7.55} facing={1} />
      {home.map(([x, z], index) => (
        <Player key={`h-${index}`} x={x ?? 0} z={z ?? 0} shirt="#f4f7f2" shorts="#1d4e86" phase={index} />
      ))}
      {away.map(([x, z], index) => (
        <Player key={`a-${index}`} x={x ?? 0} z={z ?? 0} shirt="#6a2432" shorts="#1c140f" phase={index + 3} />
      ))}
      <Player x={1.1} z={1.6} shirt="#f2c14e" shorts="#1c140f" phase={2.2} />
      <mesh ref={ball} position={[0.7, 0.08, 0]} castShadow>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#f7f7f4" roughness={0.45} />
      </mesh>
      {[
        [-8.15, 0, 0.35, 10.2],
        [8.15, 0, 0.35, 10.2],
        [0, 5.15, 16.3, 0.28],
        [0, -5.15, 16.3, 0.28],
      ].map(([x, z, w, d], index) => (
        <mesh key={index} position={[x ?? 0, 0.16, z ?? 0]}>
          <boxGeometry args={[w, 0.32, d]} />
          <meshStandardMaterial color={index % 2 === 0 ? "#c23b3b" : "#f4f7f2"} />
        </mesh>
      ))}
      <FarStand />
      <mesh position={[0, 1.15, -9.6]}>
        <boxGeometry args={[14, 2.6, 0.35]} />
        <meshStandardMaterial color="#121820" />
      </mesh>
      {[-9.4, 9.4].map((x) => (
        <mesh key={x} position={[x, 1.05, 0]}>
          <boxGeometry args={[1.1, 2.1, 8.4]} />
          <meshStandardMaterial color="#162033" />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((row) => (
        <mesh key={row} position={[0, 0.08 + row * 0.36, 6.7 + row * 0.82]} receiveShadow>
          <boxGeometry args={[10.2, 0.1, 0.7]} />
          <meshStandardMaterial color="#1a212b" />
        </mesh>
      ))}
      <Tower position={[-9.2, 0, 6.2]} />
      <Tower position={[9.2, 0, 6.2]} />
      <Tower position={[-9.2, 0, -6.2]} />
      <Tower position={[9.2, 0, -6.2]} />
      {[
        [-9.2, 6.2, 6.2],
        [9.2, 6.2, 6.2],
        [-9.2, 6.2, -6.2],
        [9.2, 6.2, -6.2],
      ].map(([x, y, z]) => (
        <spotLight
          key={`${x}-${z}`}
          position={[x ?? 0, y ?? 0, z ?? 0]}
          angle={0.55}
          penumbra={0.45}
          intensity={90}
          distance={28}
          decay={2}
          color="#fff3d6"
        />
      ))}
    </group>
  );
}
