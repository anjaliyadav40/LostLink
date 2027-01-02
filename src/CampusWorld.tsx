import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[0.09, 0.14, 1.3, 8]} /><meshStandardMaterial color="#79553a" /></mesh>
      <mesh position={[0, 1.65, 0]} castShadow><sphereGeometry args={[0.75, 12, 10]} /><meshStandardMaterial color="#477d50" roughness={1} /></mesh>
      <mesh position={[-0.38, 1.45, 0.18]} castShadow><sphereGeometry args={[0.42, 10, 8]} /><meshStandardMaterial color="#568c5b" roughness={1} /></mesh>
      <mesh position={[0.35, 1.48, -0.18]} castShadow><sphereGeometry args={[0.46, 10, 8]} /><meshStandardMaterial color="#3e7049" roughness={1} /></mesh>
    </group>
  );
}

function Building({ position, size, label, accent = "#c9b99a" }: { position: [number, number, number]; size: [number, number, number]; label: string; accent?: string }) {
  const [w, h, d] = size;
  const rows = Math.max(2, Math.floor(h / 0.55));
  const cols = Math.max(3, Math.floor(w / 0.48));
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} /><meshStandardMaterial color={accent} roughness={0.82} />
      </mesh>
      <mesh position={[0, h + 0.06, 0]} castShadow><boxGeometry args={[w + 0.12, 0.14, d + 0.12]} /><meshStandardMaterial color="#8e8779" /></mesh>
      {Array.from({ length: rows * cols }, (_, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = -w / 2 + 0.28 + col * ((w - 0.56) / Math.max(1, cols - 1));
        const y = 0.42 + row * ((h - 0.75) / Math.max(1, rows - 1));
        return <mesh key={i} position={[x, y, d / 2 + 0.012]}><boxGeometry args={[0.23, 0.28, 0.025]} /><meshStandardMaterial color="#526a73" metalness={0.25} roughness={0.3} /></mesh>;
      })}
      <mesh position={[0, Math.min(h - 0.45, 1.15), d / 2 + 0.04]}>
        <boxGeometry args={[Math.min(w * 0.78, 4.5), 0.32, 0.07]} />
        <meshStandardMaterial color="#eee5d1" />
      </mesh>
      <Text position={[0, Math.min(h - 0.45, 1.15), d / 2 + 0.09]} fontSize={0.19} maxWidth={w * 0.8} color="#7b352d" anchorX="center" anchorY="middle">{label}</Text>
    </group>
  );
}

function CampusScene() {
  return (
    <>
      <color attach="background" args={["#b9d7e8"]} />
      <fog attach="fog" args={["#b9d7e8", 35, 75]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[12, 22, 10]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} />
      <group rotation={[-0.04, -0.18, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.24, 0]} receiveShadow>
          <planeGeometry args={[34, 27]} /><meshStandardMaterial color="#477d50" roughness={1} />
        </mesh>
        <mesh position={[0, -0.12, 0]}><boxGeometry args={[34.5, 0.35, 27.5]} /><meshStandardMaterial color="#d7c7a8" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.045, 0]}><planeGeometry args={[31.5, 24.5]} /><meshStandardMaterial color="#4e8954" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}><planeGeometry args={[5.2, 23]} /><meshStandardMaterial color="#b7b4a8" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[31, 2.8]} /><meshStandardMaterial color="#aaa99f" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}><planeGeometry args={[2.2, 23]} /><meshStandardMaterial color="#d8d0bd" /></mesh>
        <Building position={[-10, 0, -5.2]} size={[7.2, 6.3, 3.8]} label="GALgotias UNIVERSITY" />
        <Building position={[10.3, 0, -5.4]} size={[7.3, 5.8, 4.2]} label="ACADEMIC BLOCK" accent="#c7b99e" />
        <Building position={[-4.5, 0, -10.5]} size={[4.5, 4.6, 3.5]} label="BLOCK" accent="#b9aa8d" />
        <Building position={[3.5, 0, -10.2]} size={[5.2, 4.8, 3.6]} label="CAMPUS" accent="#d0c2a8" />
        <Building position={[0, 0, -13.4]} size={[4.5, 4.1, 2.7]} label="BLOCK" accent="#bcae94" />
        {Array.from({ length: 13 }, (_, i) => <Tree key={i} position={[-14 + i * 2.3, 0, 8.5]} scale={0.72 + (i % 3) * 0.12} />)}
        {Array.from({ length: 8 }, (_, i) => <Tree key={i} position={[-14 + i * 3.8, 0, -1.8]} scale={0.65} />)}
        {Array.from({ length: 7 }, (_, i) => <Tree key={i} position={[14, 0, -8 + i * 2.5]} scale={0.7} />)}
        <group position={[0, 0, 12.3]}>
          <mesh position={[0, 0.12, 0]}><boxGeometry args={[8, 0.24, 1.5]} /><meshStandardMaterial color="#b8b6ac" /></mesh>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-3.6 + i * 0.9, 0.3, 0]}><boxGeometry args={[0.55, 0.28, 0.95]} /><meshStandardMaterial color={["#f2f0e9", "#7c8790", "#a64c3d"][i % 3]} /></mesh>)}
        </group>
      </group>
      <ContactShadows position={[0, -0.02, 0]} opacity={0.35} scale={40} blur={2.5} far={12} />
      <Environment preset="city" />
      <OrbitControls makeDefault minDistance={20} maxDistance={52} maxPolarAngle={Math.PI / 2.08} minPolarAngle={0.45} target={[0, 1, -1]} />
    </>
  );
}

export default function CampusWorld() {
  return <div className="campus-world"><Canvas shadows camera={{ position: [23, 19, 27], fov: 38 }} dpr={[1, 1.6]}><CampusScene /></Canvas><div className="campus-world-label"><span /> INTERACTIVE CAMPUS MODEL <small>Drag to rotate · Scroll to zoom</small></div></div>;
}
