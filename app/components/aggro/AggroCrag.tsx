import type { Group, Material, Mesh, MeshStandardMaterial } from 'three';
import type { GLTF } from 'three-stdlib';

import { useGLTF } from '@react-three/drei';
// import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
// import { MeshStandardMaterial } from 'three';
import { useRef } from 'react';

import Base from './Base';
import Logo from './Logo';
import Rock from './Rock';

type AggroCragProps = {
  scale?: number;
};

// Meshopt-compressed; drei's useGLTF decodes it with the bundled MeshoptDecoder.
// Modeled at real-world size (~50 cm tall) with the base's bottom-center at the origin,
// so each part's position comes from the file.
const MODEL_URL = '/gltf/aggro2/aggro.glb';

// Scales the real-world model up to the ~1.1 unit height the canvas camera is framed for.
const DISPLAY_SCALE = 2.2;

type AggroCragGLTF = GLTF & {
  nodes: {
    Base: Mesh;
    Rock: Mesh;
    // One child mesh per logo color.
    Logo: Group;
  };
};

export default function AggroCrag({ scale = 1 }: AggroCragProps) {
  const ref = useRef<Group | null>(null);
  const { nodes } = useGLTF(MODEL_URL) as unknown as AggroCragGLTF;
  const logoMeshes = nodes.Logo.children.filter((child): child is Mesh => (child as Mesh).isMesh);

  useFrame((state) => {
    if (!ref.current) {
      return;
    }

    ref.current.rotation.y = (Math.PI / 2) + Math.sin(state.clock.getElapsedTime() / 2) / 2;
  });

  return (
    <group ref={ref} scale={scale * DISPLAY_SCALE} rotation={[0, Math.PI / 2, 0.15, 'ZXY']} position-y={-0.436}>
      <Base geometry={nodes.Base.geometry} material={nodes.Base.material as Material} position={nodes.Base.position} />
      <Rock geometry={nodes.Rock.geometry} material={nodes.Rock.material as MeshStandardMaterial} position={nodes.Rock.position} />
      <Logo meshes={logoMeshes} position={nodes.Logo.position} />
    </group>
  );
}
