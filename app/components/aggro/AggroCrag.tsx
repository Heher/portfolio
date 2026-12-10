import type { Group, Mesh } from 'three';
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
const MODEL_URL = '/gltf/aggro2/aggro.glb';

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
    <group ref={ref} scale={scale} rotation={[0, Math.PI / 2, 0.15, 'ZXY']} position-y={-0.44}>
      <Base geometry={nodes.Base.geometry} />
      <Rock geometry={nodes.Rock.geometry} />
      <Logo meshes={logoMeshes} />
    </group>
  );
}
