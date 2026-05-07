// Web Audio sons leves
let ctx: AudioContext | null = null;
let enabled = typeof window !== "undefined" ? localStorage.getItem("rr_sound") !== "0" : true;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return ctx;
}

function tone(freq: number, dur = 0.12, type: OscillatorType = "sine", vol = 0.08) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const a = ac();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + dur);
  } catch { /* ignore */ }
}

export const sound = {
  click: () => tone(520, 0.05, "square", 0.04),
  success: () => { tone(660, 0.1); setTimeout(() => tone(880, 0.12), 70); },
  error: () => tone(180, 0.18, "sawtooth", 0.06),
  coin: () => { tone(880, 0.06); setTimeout(() => tone(1320, 0.08), 50); },
  levelUp: () => { tone(523, 0.1); setTimeout(() => tone(659, 0.1), 90); setTimeout(() => tone(784, 0.18), 180); },
  isEnabled: () => enabled,
  toggle: (v?: boolean) => {
    enabled = v ?? !enabled;
    try { localStorage.setItem("rr_sound", enabled ? "1" : "0"); } catch { /* ignore */ }
    return enabled;
  },
};
