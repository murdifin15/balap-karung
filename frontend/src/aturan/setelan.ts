// Semua angka yang bisa disetel saat game dicoba. Waktu dalam detik, jarak dalam meter.
export interface Setelan {
  pas: number; // paling jauh dari saat mendarat untuk "Pas"
  lumayan: number; // paling jauh dari saat mendarat untuk "Lumayan"
  lamaLompat: number; // lama di udara saat irama nol
  percepatanPerIrama: number; // lompatan lebih singkat tiap naik satu irama
  iramaPenuh: number;
  jarakPendek: number;
  jarakBiasa: number;
  jarakPas: number; // jarak "Pas" pada irama pertama
  tambahPerIrama: number;
  lamaJatuh: number;
  jedaKetukan: number; // ketukan yang terlalu rapat dianggap satu
}

export const SETELAN_AWAL: Readonly<Setelan> = {
  pas: 0.08,
  lumayan: 0.18,
  lamaLompat: 0.6,
  percepatanPerIrama: 0.015,
  iramaPenuh: 4,
  jarakPendek: 0.6,
  jarakBiasa: 1.0,
  jarakPas: 1.3,
  tambahPerIrama: 0.1,
  lamaJatuh: 1.2,
  jedaKetukan: 0.12,
};
