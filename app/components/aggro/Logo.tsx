import type { Mesh } from 'three';

// The logo is split into one mesh per color (yellow, black, white), each with its own material.
export default function Logo({ meshes }: { meshes: Mesh[] }) {
  return (
    <group dispose={null} position={[-0.257, 0.197, -0.033]} rotation={[0, -1.57, 0]}>
      {meshes.map(mesh => (
        <mesh
          key={mesh.uuid}
          castShadow
          receiveShadow
          geometry={mesh.geometry}
          material={mesh.material}
        />
      ))}
    </group>
  );
}
