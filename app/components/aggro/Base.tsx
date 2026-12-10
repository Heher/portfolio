import type { BufferGeometry, Material, Vector3 } from 'three';

export default function Base({ geometry, material, position }: { geometry: BufferGeometry; material: Material; position: Vector3 }) {
  return (
    <group dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={geometry}
        material={material}
        position={position}
      />
    </group>
  );
}
