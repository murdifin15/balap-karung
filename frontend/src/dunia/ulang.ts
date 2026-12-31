// Lapangan tak berujung: benda yang tertinggal di belakang dipindahkan lagi ke depan.
export const BELAKANG = 6;

/** Letak z benda yang berulang tiap `putaran` meter, mulai dari meter `dasar`. */
export const ulang = (dasar: number, putaran: number, jarak: number): number =>
  -(dasar + putaran * Math.ceil((jarak - BELAKANG - dasar) / putaran));
