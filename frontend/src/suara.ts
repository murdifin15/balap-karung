// Semua bunyi dibuat lewat kode dengan Web Audio, tanpa file rekaman.

export interface Suara {
  /** Harus dipanggil dari ketukan atau klik; browser melarang bunyi sebelum itu. */
  buka(): void;
  nyala(ya: boolean): void;
  ketok(nada: number, keras?: number, nanti?: number): void;
  /** Gedebuk `dalam` detik lagi. Mengembalikan fungsi untuk membatalkannya. */
  gedebuk(berat: boolean, dalam?: number): () => void;
  sorak(): void;
  /** Satu kayuhan pedal. */
  kayuh(): void;
  bel(): void;
  cipratan(): void;
  /** Bunyi gigitan kerupuk. */
  kriuk(besar: boolean): void;
}

export function buatSuara(): Suara {
  let ctx: AudioContext | null = null;
  let utama: GainNode | null = null;
  let desis: AudioBuffer | null = null;
  let hidup = true;

  const selubung = (mulai: number, keras: number, panjang: number): GainNode => {
    const g = ctx!.createGain();
    g.gain.setValueAtTime(0.0001, mulai);
    g.gain.exponentialRampToValueAtTime(keras, mulai + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, mulai + panjang);
    g.connect(utama!);
    return g;
  };
  const nada = (jenis: OscillatorType, dari: number, ke: number, mulai: number, keras: number, panjang: number) => {
    const o = ctx!.createOscillator();
    o.type = jenis;
    o.frequency.setValueAtTime(dari, mulai);
    o.frequency.exponentialRampToValueAtTime(ke, mulai + panjang);
    o.connect(selubung(mulai, keras, panjang));
    o.start(mulai);
    o.stop(mulai + panjang + 0.02);
    return o;
  };

  /** Potongan desis yang disaring: dasar bunyi air dan kerupuk. */
  const desisan = (jenis: BiquadFilterType, dari: number, ke: number, mulai: number, keras: number, panjang: number) => {
    const sumber = ctx!.createBufferSource();
    sumber.buffer = desis;
    const saring = ctx!.createBiquadFilter();
    saring.type = jenis;
    saring.frequency.setValueAtTime(dari, mulai);
    saring.frequency.exponentialRampToValueAtTime(ke, mulai + panjang);
    sumber.connect(saring).connect(selubung(mulai, keras, panjang));
    sumber.start(mulai, Math.random() * 0.5);
    sumber.stop(mulai + panjang + 0.02);
  };

  return {
    buka() {
      if (!ctx) {
        if (typeof AudioContext === "undefined") return;
        ctx = new AudioContext({ latencyHint: "interactive" });
        utama = ctx.createGain();
        utama.gain.value = hidup ? 0.8 : 0;
        utama.connect(ctx.destination);
        desis = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const isi = desis.getChannelData(0);
        for (let i = 0; i < isi.length; i++) isi[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== "running") void ctx.resume();
    },
    nyala(ya) {
      hidup = ya;
      if (utama) utama.gain.value = ya ? 0.8 : 0;
    },
    // Kentongan bambu: dua nada kayu yang cepat padam.
    ketok(tinggi, keras = 0.5, nanti = 0) {
      if (!ctx) return;
      const t = ctx.currentTime + nanti;
      nada("triangle", tinggi, tinggi * 0.92, t, keras, 0.11);
      nada("sine", tinggi * 2.7, tinggi * 2.5, t, keras * 0.35, 0.05);
    },
    gedebuk(berat, dalam = 0) {
      if (!ctx) return () => undefined;
      // Pengeras suara HP sering telat puluhan milidetik. Bunyinya dijadwalkan lebih awal
      // sebesar itu, supaya terdengar tepat saat karung tampak menyentuh tanah.
      const telat = (ctx.outputLatency || 0) + (ctx.baseLatency || 0);
      const t = ctx.currentTime + Math.max(dalam - telat, 0);
      const o = nada("sine", berat ? 110 : 150, berat ? 38 : 60, t, berat ? 0.9 : 0.45, berat ? 0.35 : 0.12);
      return () => {
        o.disconnect();
      };
    },
    kayuh() {
      if (ctx) nada("triangle", 190, 140, ctx.currentTime, 0.16, 0.06);
    },
    bel() {
      if (!ctx) return;
      for (const nanti of [0, 0.16]) {
        nada("sine", 1980, 1960, ctx.currentTime + nanti, 0.3, 0.3);
        nada("sine", 2630, 2600, ctx.currentTime + nanti, 0.18, 0.2);
      }
    },
    cipratan() {
      if (!ctx || !desis) return;
      desisan("bandpass", 1800, 350, ctx.currentTime, 0.9, 0.4);
    },
    kriuk(besar) {
      if (!ctx || !desis) return;
      // Beberapa letupan pendek yang tidak sama jaraknya, seperti remah patah.
      for (const [i, nanti] of [0, 0.028, 0.049, 0.085].slice(0, besar ? 4 : 2).entries()) {
        desisan("highpass", 2600 + i * 500, 2200, ctx.currentTime + nanti, 0.8, 0.035);
      }
    },
    sorak() {
      if (!ctx || !desis) return;
      const t = ctx.currentTime;
      // Banyak orang berteriak: desis yang disaring di beberapa tinggi nada, naik turun tak serentak.
      for (const [i, tinggi] of [520, 850, 1300, 1900].entries()) {
        const sumber = ctx.createBufferSource();
        sumber.buffer = desis;
        sumber.loop = true;
        const saring = ctx.createBiquadFilter();
        saring.type = "bandpass";
        saring.frequency.setValueAtTime(tinggi * 0.85, t);
        saring.frequency.linearRampToValueAtTime(tinggi * 1.15, t + 0.5);
        saring.Q.value = 5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.35, t + 0.12 + i * 0.05);
        g.gain.setValueAtTime(0.35, t + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7 - i * 0.1);
        sumber.connect(saring).connect(g).connect(utama!);
        sumber.start(t, i * 0.2);
        sumber.stop(t + 1.8);
      }
    },
  };
}
