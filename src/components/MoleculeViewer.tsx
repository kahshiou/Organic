import React, { useEffect, useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

interface Atom {
  id: number;
  x: number;
  y: number;
  z: number;
  element: string;
}

interface Bond {
  source: number;
  target: number;
  order: number;
}

interface MoleculeData {
  atoms: Atom[];
  bonds: Bond[];
}

const ELEMENT_COLORS: Record<string, string> = {
  C: '#333333',
  H: '#ffffff',
  O: '#ef4444',
  N: '#3b82f6',
};

const ELEMENT_RADII: Record<string, number> = {
  C: 0.4,
  H: 0.25,
  O: 0.4,
  N: 0.4,
};

// Simple memory cache to prevent re-fetching SDF data when toggling compounds
const sdfCache: Record<number, string> = {};

function parseSDF(sdf: string): MoleculeData | null {
  try {
    const lines = sdf.split('\n');
    const countsLine = lines[3];
    if (!countsLine) return null;

    const countsParts = countsLine.trim().split(/\s+/);
    const numAtoms = parseInt(countsParts[0]);
    const numBonds = parseInt(countsParts[1]);

    const atoms: Atom[] = [];
    for (let i = 0; i < numAtoms; i++) {
      const line = lines[4 + i];
      const parts = line.trim().split(/\s+/);
      atoms.push({
        id: i + 1,
        x: parseFloat(parts[0]),
        y: parseFloat(parts[1]),
        z: parseFloat(parts[2]),
        element: parts[3],
      });
    }

    const bonds: Bond[] = [];
    for (let i = 0; i < numBonds; i++) {
      const line = lines[4 + numAtoms + i];
      const parts = line.trim().split(/\s+/);
      bonds.push({
        source: parseInt(parts[0]),
        target: parseInt(parts[1]),
        order: parseInt(parts[2]),
      });
    }

    return { atoms, bonds };
  } catch (e) {
    console.error('Failed to parse SDF', e);
    return null;
  }
}

function BondMesh({ start, end, order }: { start: Atom; end: Atom; order: number }) {
  const vecStart = useMemo(() => new THREE.Vector3(start.x, start.y, start.z), [start]);
  const vecEnd = useMemo(() => new THREE.Vector3(end.x, end.y, end.z), [end]);
  const distance = vecStart.distanceTo(vecEnd);
  const position = vecStart.clone().lerp(vecEnd, 0.5);
  const direction = vecEnd.clone().sub(vecStart).normalize();
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

  if (order === 2) {
    let up = new THREE.Vector3(0, 1, 0);
    if (Math.abs(direction.y) > 0.9) up = new THREE.Vector3(1, 0, 0);
    const perp = new THREE.Vector3().crossVectors(direction, up).normalize().multiplyScalar(0.12);

    const pos1 = position.clone().add(perp);
    const pos2 = position.clone().sub(perp);

    return (
      <group>
        <mesh position={pos1} quaternion={quaternion}>
          <cylinderGeometry args={[0.06, 0.06, distance, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>
        <mesh position={pos2} quaternion={quaternion}>
          <cylinderGeometry args={[0.06, 0.06, distance, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.1, 0.1, distance, 16]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
    </mesh>
  );
}

export default function MoleculeViewer({ cid }: { cid: number }) {
  const [data, setData] = useState<MoleculeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    if (sdfCache[cid]) {
      setData(parseSDF(sdfCache[cid]));
      setLoading(false);
      return;
    }

    fetch(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/record/SDF/?record_type=3d`)
      .then((res) => res.text())
      .then((text) => {
        if (mounted) {
          sdfCache[cid] = text;
          setData(parseSDF(text));
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [cid]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 font-medium">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
          載入 3D 模型中...
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="w-full h-full flex items-center justify-center text-red-400 font-medium">
        無法載入模型
      </div>
    );
  }

  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} />
      <directionalLight position={[-10, -10, -10]} intensity={0.5} />
      <Environment preset="city" />
      <Center>
        <group>
          {data.bonds.map((bond, i) => {
            const start = data.atoms.find((a) => a.id === bond.source);
            const end = data.atoms.find((a) => a.id === bond.target);
            if (!start || !end) return null;
            return <BondMesh key={`bond-${i}`} start={start} end={end} order={bond.order} />;
          })}
          {data.atoms.map((atom) => (
            <mesh key={`atom-${atom.id}`} position={[atom.x, atom.y, atom.z]}>
              <sphereGeometry args={[ELEMENT_RADII[atom.element] || 0.3, 32, 32]} />
              <meshStandardMaterial
                color={ELEMENT_COLORS[atom.element] || '#cccccc'}
                roughness={0.2}
                metalness={0.1}
                envMapIntensity={1.2}
              />
            </mesh>
          ))}
        </group>
      </Center>
      <ContactShadows position={[0, -2.5, 0]} opacity={0.6} scale={15} blur={2.5} far={4} color="#000000" />
      <OrbitControls autoRotate autoRotateSpeed={1.5} enablePan={false} minDistance={3} maxDistance={15} />
    </Canvas>
  );
}
