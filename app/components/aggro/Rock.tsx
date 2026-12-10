import type { BufferGeometry, MeshStandardMaterial, Vector3 } from 'three';

import { useMemo } from 'react';
import { MeshBasicMaterial } from 'three';

// The rock glows through the canvas's Bloom pass, which only picks up pixels brighter
// than its luminance threshold (1.1). So it's drawn unlit, in the file's glow color,
// pushed just past that threshold. Lighting is skipped on purpose: a lit, glossy surface
// adds moving highlights that bloom into blobs as the trophy turns.
const GLOW_LUMINANCE = 1.12;

export default function Rock({ geometry, material, position }: { geometry: BufferGeometry; material: MeshStandardMaterial; position: Vector3 }) {
  const glowing = useMemo(() => {
    const color = material.emissive.clone();
    const luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;

    return new MeshBasicMaterial({ color: color.multiplyScalar(GLOW_LUMINANCE / luminance) });
  }, [material]);

  return (
    <group dispose={null}>
      <mesh
        castShadow
        geometry={geometry}
        material={glowing}
        position={position}
      />
    </group>
  );
}
