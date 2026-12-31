// Jam permainan: berhenti saat dijeda, sehingga lompatan dan lawan ikut berhenti.
export interface Jam {
  /** Jam permainan untuk jam nyata `nyata` (detik). */
  main(nyata: number): number;
  jeda(nyata: number): void;
  lanjut(nyata: number): void;
  dijeda(): boolean;
}

export function buatJam(): Jam {
  let hilang = 0;
  let jedaSejak: number | null = null;
  return {
    main: (nyata) => (jedaSejak ?? nyata) - hilang,
    jeda(nyata) {
      jedaSejak ??= nyata;
    },
    lanjut(nyata) {
      if (jedaSejak === null) return;
      hilang += nyata - jedaSejak;
      jedaSejak = null;
    },
    dijeda: () => jedaSejak !== null,
  };
}
