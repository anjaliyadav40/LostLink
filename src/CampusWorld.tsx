import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Text } from "@react-three/drei";

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, .72, 0]} castShadow><cylinderGeometry args={[.12, .2, 1.44, 7]} /><meshStandardMaterial color="#765039" /></mesh>
    <mesh position={[0, 1.75, 0]} castShadow><icosahedronGeometry args={[.85, 1]} /><meshStandardMaterial color="#477b45" roughness={1} /></mesh>
    <mesh position={[-.42, 1.48, .1]} castShadow><icosahedronGeometry args={[.48, 1]} /><meshStandardMaterial color="#5d914e" roughness={1} /></mesh>
    <mesh position={[.4, 1.52, -.12]} castShadow><icosahedronGeometry args={[.5, 1]} /><meshStandardMaterial color="#376b40" roughness={1} /></mesh>
  </group>;
}

function Building({ position, size, label, color = "#c9bda4" }: { position: [number, number, number]; size: [number, number, number]; label: string; color?: string }) {
  const [w, h, d] = size;
  const cols = Math.max(5, Math.floor(w / .48));
  const rows = Math.max(4, Math.floor(h / .55));
  return <group position={position}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={color} roughness={.86} /></mesh>
    <mesh position={[0, h + .09, 0]} castShadow><boxGeometry args={[w + .18, .18, d + .18]} /><meshStandardMaterial color="#898477" roughness={.9} /></mesh>
    {Array.from({ length: rows * cols }, (_, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      const x = -w / 2 + .35 + col * ((w - .7) / (cols - 1));
      const y = .48 + row * ((h - .9) / (rows - 1));
      return <group key={i}>
        <mesh position={[x, y, d / 2 + .012]}><boxGeometry args={[.27, .32, .035]} /><meshStandardMaterial color="#49616b" metalness={.18} roughness={.32} /></mesh>
        <mesh position={[x, y, d / 2 + .035]}><boxGeometry args={[.31, .035, .025]} /><meshStandardMaterial color="#e2d6bd" /></mesh>
      </group>;
    })}
    <mesh position={[0, Math.min(h - .42, 1.05), d / 2 + .06]}><boxGeometry args={[Math.min(w * .82, 4.8), .38, .08]} /><meshStandardMaterial color="#eee4cf" /></mesh>
    <Text position={[0, Math.min(h - .42, 1.05), d / 2 + .11]} fontSize={.18} maxWidth={w * .8} color="#79372e" anchorX="center" anchorY="middle">{label}</Text>
    <mesh position={[0, .18, d / 2 + .07]}><boxGeometry args={[1.15, .36, .12]} /><meshStandardMaterial color="#a58e70" /></mesh>
  </group>;
}

function CampusScene() {
  return <>
    <color attach="background" args={["#a9cfe2"]} />
    <fog attach="fog" args={["#a9cfe2", 48, 95]} />
    <ambientLight intensity={1.0} />
    <directionalLight position={[14, 25, 12]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} />
    <group>
      {/* Raised model base and continuous green campus lawn */}
      <mesh position={[0, -.25, 0]} receiveShadow><boxGeometry args={[35, .42, 28]} /><meshStandardMaterial color="#c8b99d" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.032, 0]} receiveShadow><planeGeometry args={[34.6, 27.6]} /><meshStandardMaterial color="#4e8950" roughness={1} /></mesh>
      {/* Central courtyard grass and landscaped quadrants */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.012, 1.1]}><planeGeometry args={[15.5, 13.2]} /><meshStandardMaterial color="#579653" roughness={1} /></mesh>
      {/* Main cross-campus roads and pale pedestrian paths */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .002, 0]}><planeGeometry args={[3.1, 26.5]} /><meshStandardMaterial color="#aaa99f" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .006, 1.5]}><planeGeometry args={[32.8, 2.5]} /><meshStandardMaterial color="#aaa99f" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.2, .012, 1]}><planeGeometry args={[1.25, 19]} /><meshStandardMaterial color="#d8d0bd" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.2, .012, 1]}><planeGeometry args={[1.25, 19]} /><meshStandardMaterial color="#d8d0bd" /></mesh>
      {/* Academic buildings arranged around the central green, following the supplied model photo */}
      <Building position={[-11.1, 0, -5.3]} size={[7.1, 6.6, 4.1]} label="GALGOTIAS UNIVERSITY" />
      <Building position={[10.8, 0, -5.4]} size={[7.2, 6.1, 4.4]} label="ACADEMIC BLOCK" color="#c6b99e" />
      <Building position={[-4.6, 0, -10.2]} size={[4.7, 4.6, 3.5]} label="ACADEMIC BLOCK" color="#bcae91" />
      <Building position={[3.6, 0, -10.5]} size={[5.1, 4.9, 3.7]} label="CAMPUS BLOCK" color="#d0c3aa" />
      {/* Mixed-height trees around paths and lawn edges */}
      {Array.from({ length: 10 }, (_, i) => <Tree key={"front"+i} position={[-14 + i * 3.1, 0, 10.5]} scale={.72 + (i % 3) * .13} />)}
      {Array.from({ length: 7 }, (_, i) => <Tree key={"left"+i} position={[-15, 0, -7 + i * 2.7]} scale={.7 + (i % 2) * .15} />)}
      {Array.from({ length: 7 }, (_, i) => <Tree key={"right"+i} position={[15, 0, -7 + i * 2.7]} scale={.68 + (i % 3) * .1} />)}
      <Tree position={[-3.8, 0, 3.3]} scale={.85} /><Tree position={[4.1, 0, 4.5]} scale={.72} />
      {/* Entrance-side parking bays */}
      <mesh position={[0, .04, 12.4]}><boxGeometry args={[10, .08, 2.6]} /><meshStandardMaterial color="#999b96" /></mesh>
      {Array.from({ length: 8 }, (_, i) => <group key={i} position={[-4.1 + i * 1.17, .22, 12.4]} rotation={[0, (i % 2 ? .04 : -.04), 0]}>
        <mesh castShadow><boxGeometry args={[.72, .38, 1.25]} /><meshStandardMaterial color={["#e8e5dc", "#87949b", "#9b5143", "#263b4b"][i % 4]} /></mesh>
        <mesh position={[0, .22, 0]}><boxGeometry args={[.48, .12, .68]} /><meshStandardMaterial color="#a9c4d0" /></mesh>
      </group>)}
    </group>
    <ContactShadows position={[0, -.01, 0]} opacity={.3} scale={42} blur={2.4} far={14} />
    <Environment preset="park" />
    <OrbitControls makeDefault minDistance={22} maxDistance={55} maxPolarAngle={Math.PI / 2.08} minPolarAngle={.42} target={[0, 1.4, -1]} />
  </>;
}

export default function CampusWorld() {
  return <div className="campus-world"><Canvas shadows camera={{ position: [25, 21, 29], fov: 39 }} dpr={[1, 1.5]}><CampusScene /></Canvas><div className="campus-world-label"><span /> 3D CAMPUS PREVIEW <small>Drag to rotate · Scroll to zoom</small></div></div>;
}
