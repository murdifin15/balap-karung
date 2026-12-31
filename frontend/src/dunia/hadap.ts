/** Putaran badan (sumbu tegak) supaya sisi depan, yaitu arah -z, menuju titik sasaran. */
export const hadap = (x: number, z: number, sasaranX: number, sasaranZ: number): number =>
  Math.atan2(x - sasaranX, z - sasaranZ);
