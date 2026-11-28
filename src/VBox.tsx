import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V3 = [number, number, number];

type Props = {
  size: V3;
  color: string;
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
  radius?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

/** A soft-edged box: the building block of the whole voxel look. */
export const VBox: React.FC<Props> = ({
  size,
  color,
  position,
  rotation,
  scale = 1,
  radius = 0.025,
  roughness = 0.68,
  emissive = '#000000',
  emissiveIntensity = 0,
}) => {
  const geometry = useMemo(() => {
    const r = Math.min(radius, Math.min(size[0], size[1], size[2]) / 2 - 0.001);
    return new RoundedBoxGeometry(size[0], size[1], size[2], 2, Math.max(r, 0.002));
  }, [size[0], size[1], size[2], radius]);

  return (
    <mesh geometry={geometry} position={position} rotation={rotation} scale={scale}>
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={0}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};
