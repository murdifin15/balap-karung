// Letak tiap tempat di lapangan, dalam meter dari garis start.
import { PANJANG_KARUNG } from "../aturan/estafet.ts";
import { SEPEDA } from "../aturan/sepeda.ts";

export const GARIS_KARUNG = PANJANG_KARUNG;
/** Cukup jauh dari garis karung, sehingga pelari tidak menghalangi kamera sepeda. */
export const START_SEPEDA = 31;
export const FINIS_SEPEDA = START_SEPEDA + SEPEDA.panjang;
/** Tempat pemakan berdiri, dan kerupuk tergantung sedikit di depannya. */
export const POS_KERUPUK = FINIS_SEPEDA + 2.5;
/** Jarak antarposisi sepeda di dalam satu jalur. */
export const POSISI = 0.5;
