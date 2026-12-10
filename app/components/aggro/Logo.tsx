import type { Mesh, Vector3 } from 'three';

// The logo is split into one mesh per color (yellow, black, white, orange), each with its own material.
export default function Logo({ meshes, position }: { meshes: Mesh[]; position: Vector3 }) {
  return (
    <group dispose={null} position={position}>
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
