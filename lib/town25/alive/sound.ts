// The sounds of each place, all made here from noise and simple tones: no recordings, so no licences.
import type { Water } from "./water";
import type { Cry } from "./animals";
import type { Pass } from "./traffic";

/** Lasting sounds, mixed by where Tama stands. */
type Bed = "waves" | "stream" | "wind" | "city" | "crowd";
type Box = [x0: number, y0: number, x1: number, y1: number];

const SNOW: Box = [3800, 0, 5000, 1320];
const CITY: Box[] = [[1215, 486, 2000, 880], [2600, 0, 3200, 230]];
const MARKETS: Box[] = [[0, 880, 2000, 1060], [2600, 236, 3200, 480], [5600, 640, 6200, 1000], [6800, 0, 7400, 236]];
/** Old quarters, with a temple bell and wind chimes. */
const OLD_PLACES: Box[] = [[0, 0, 930, 486], [3200, 0, 3800, 480], [5000, 0, 6200, 640]];
const BIRDS: Box[] = [[930, 0, 2000, 486], [0, 0, 930, 486], [3200, 0, 3800, 900], [5000, 0, 6200, 640], [6200, 0, 7400, 900], [2000, 0, 2600, 1000]];
const SEAS: Box[] = [[0, 1090, 2000, 1320], [3200, 1040, 3800, 1320], [6200, 1090, 7400, 1320], [6200, 0, 7400, 80]];

/** How much of a place is heard from here: all of it inside, fading out over `soft` pixels. */
const within = (boxes: Box[], x: number, y: number, soft = 140) =>
  Math.max(0, ...boxes.map(([x0, y0, x1, y1]) => 1 - Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)) / soft));

export function createSound(water: Water) {
  let audio: AudioContext | null = null;
  let master: GainNode;
  let noise: AudioBuffer;
  const beds = {} as Record<Bed, GainNode>;
  let loud = 0;
  const next = { chirp: 1, gull: 3, bell: 12, chime: 6, cricket: 1, drip: 2, voice: 1, crossing: 8 };
  let clock = 0;
  const last: Record<string, number> = {};

  function source(type: BiquadFilterType, hz: number, q = 0.7) {
    const src = audio!.createBufferSource(), filter = audio!.createBiquadFilter(), gain = audio!.createGain();
    src.buffer = noise;
    src.loop = true;
    filter.type = type; filter.frequency.value = hz; filter.Q.value = q;
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(master);
    src.start(0, Math.random() * 3);
    return { gain, filter };
  }
  /** A slow rise and fall on top of a sound. */
  function sway(target: AudioParam, hz: number, by: number) {
    const lfo = audio!.createOscillator(), depth = audio!.createGain();
    lfo.frequency.value = hz; depth.gain.value = by;
    lfo.connect(depth).connect(target);
    lfo.start();
  }
  function start() {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
    const data = noise.getChannelData(0);
    // Soft, low-leaning noise.
    for (let i = 0, was = 0; i < data.length; i++) { was = was * 0.96 + (Math.random() * 2 - 1) * 0.2; data[i] = was + (Math.random() * 2 - 1) * 0.12; }
    const make = (name: Bed, type: BiquadFilterType, hz: number, q: number, swell?: [number, number], bend?: [number, number]) => {
      const bed = source(type, hz, q), level = audio!.createGain();
      // The swell sits after the bed's own level, so silence stays silent.
      bed.gain.disconnect();
      level.gain.value = 1;
      bed.gain.connect(level).connect(master);
      if (swell) sway(level.gain, swell[0], swell[1]);
      if (bend) sway(bed.filter.frequency, bend[0], bend[1]);
      beds[name] = bed.gain;
    };
    make("waves", "lowpass", 700, 0.5, [0.13, 0.75], [0.13, 320]);
    make("stream", "bandpass", 2200, 1.2, [3.1, 0.3], [5.3, 500]);
    make("wind", "bandpass", 480, 3, [0.09, 0.55], [0.05, 190]);
    make("city", "lowpass", 260, 0.7, [0.21, 0.25]);
    make("crowd", "bandpass", 620, 2.4, [4.3, 0.45], [2.7, 180]);
  }

  /** One tone that starts, perhaps slides, and dies away. */
  function tone(hz: number, to: number, long: number, level: number, type: OscillatorType = "sine", after = 0, rise = 0.01) {
    if (!audio || !loud) return;
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + after;
    o.type = type;
    o.frequency.setValueAtTime(hz, at);
    if (to !== hz) o.frequency.exponentialRampToValueAtTime(to, at + long);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, level), at + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + long + 0.05);
  }
  /** A short burst of noise. */
  function burst(type: BiquadFilterType, hz: number, long: number, level: number, after = 0, to = hz) {
    if (!audio || !loud) return;
    const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), at = audio.currentTime + after;
    src.buffer = noise;
    f.type = type; f.frequency.setValueAtTime(hz, at); f.frequency.exponentialRampToValueAtTime(to, at + long);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, level), at + long * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    src.connect(f).connect(g).connect(master);
    src.start(at, Math.random() * 3);
    src.stop(at + long + 0.05);
  }
  const chirp = () => { const base = 2600 + Math.random() * 1600; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) tone(base, base * (1.25 + Math.random() * 0.2), 0.07, 0.05, "sine", i * 0.11); };
  const gullCry = () => { for (let i = 0; i < 3; i++) tone(1350 - i * 90, 900 - i * 60, 0.22, 0.04, "triangle", i * 0.26, 0.05); };

  /** A sound from something in the town, not more than a few in a second of each kind. */
  function cry(kind: Cry | Pass) {
    if (!audio || !loud || clock - (last[kind] ?? -9) < (kind === "quack" || kind === "moo" ? 3 : 1.2)) return;
    last[kind] = clock;
    if (kind === "flutter") for (let i = 0; i < 7; i++) burst("bandpass", 1500, 0.05, 0.5, i * 0.055);
    else if (kind === "gull") gullCry();
    else if (kind === "quack") for (let i = 0; i < 2; i++) tone(420, 260, 0.13, 0.06, "sawtooth", i * 0.18);
    else if (kind === "bark") for (let i = 0; i < 2; i++) tone(520, 200, 0.11, 0.09, "square", i * 0.2);
    else if (kind === "splash") burst("highpass", 1400, 0.35, 0.4);
    else if (kind === "moo") tone(150, 115, 1.1, 0.12, "sawtooth", 0, 0.3);
    else if (kind === "car") burst("lowpass", 300, 1.4, 0.55, 0, 900);
    else if (kind === "bell") for (let i = 0; i < 2; i++) { tone(2350, 2350, 0.35, 0.05, "sine", i * 0.14); tone(3520, 3520, 0.25, 0.02, "sine", i * 0.14); }
    else if (kind === "train") { [659, 784, 988, 1319].forEach((hz, i) => tone(hz, hz, 0.5, 0.06, "triangle", i * 0.22)); for (let i = 0; i < 14; i++) burst("lowpass", 420, 0.12, 0.6 * (1 - i / 18), 0.9 + i * 0.36 * (1 + i / 30)); }
    else if (kind === "horn") { tone(392, 392, 0.8, 0.05, "square", 0, 0.05); tone(494, 494, 0.8, 0.04, "square", 0, 0.05); for (let i = 0; i < 12; i++) burst("lowpass", 420, 0.12, 0.3 + i * 0.02, 0.8 + i * 0.3 * (1 - i / 30)); }
  }

  /** `volume` is the Effects setting, 0 to 1; 0 also while away from the town. */
  function update(dt: number, volume: number, x: number, y: number, time: number) {
    clock += dt;
    loud = volume;
    if (!audio) { if (!volume) return; start(); }
    const a = audio!;
    if (!volume) { master.gain.value = 0; if (a.state === "running") a.suspend(); return; }
    if (a.state === "suspended") a.resume();
    master.gain.setTargetAtTime(volume * 0.5, a.currentTime, 0.2);
    const sea = within(SEAS, x, y);
    let wet = 0;
    for (let i = 0; i < 12; i++) if (water.at(x + Math.cos(i / 12 * 6.283) * 70, y + Math.sin(i / 12 * 6.283) * 50)) wet++;
    const snow = within([SNOW], x, y, 60), city = within(CITY, x, y), market = within(MARKETS, x, y, 90), night = time === 2;
    const set = (bed: Bed, to: number) => beds[bed].gain.setTargetAtTime(to, a.currentTime, 0.6);
    set("waves", sea * 0.55);
    set("stream", (1 - sea) * (1 - snow) * Math.min(1, wet / 5) * 0.1);
    set("wind", snow * 0.5 + 0.03);
    set("city", city * (night ? 0.25 : 0.55));
    set("crowd", market * (night ? 0.08 : 0.3));

    const due = (name: keyof typeof next, often: number) => { if (clock < next[name]) return false; next[name] = clock + often * (0.5 + Math.random()); return true; };
    if (!night && !snow && within(BIRDS, x, y) && due("chirp", 2.6)) chirp();
    if (!night && sea > 0.3 && due("gull", 9)) gullCry();
    if (night && !snow && due("cricket", 0.9)) for (let i = 0; i < 5; i++) tone(4300, 4300, 0.035, 0.012 * (1 - city), "sine", i * 0.055);
    if (within(OLD_PLACES, x, y, 60) === 1) {
      if (due("bell", 34)) for (const [hz, level] of [[132, 0.14], [265, 0.07], [354, 0.04], [529, 0.02]]) tone(hz, hz * 0.995, 4.5, level, "sine", 0, 0.02);
      if (due("chime", 11)) for (let i = 0; i < 4; i++) tone(2093 + Math.random() * 900, 2093, 0.9, 0.018, "sine", i * (0.1 + Math.random() * 0.2));
    }
    // A crossing's two-note call in the city, and bits of talk at the markets.
    if (city === 1 && !night && due("crossing", 16)) for (let i = 0; i < 4; i++) tone(i % 2 ? 988 : 1319, i % 2 ? 988 : 1319, 0.16, 0.022, "triangle", i * 0.42);
    if (market > 0.7 && !night && due("voice", 1.7)) tone(260 + Math.random() * 260, 240 + Math.random() * 300, 0.18, 0.018, "triangle", 0, 0.05);
    if (wet > 4 && !snow && due("drip", 7)) burst("highpass", 2000, 0.18, 0.12);
  }
  const quiet = () => { if (audio?.state === "running") audio.suspend(); };
  return { update, cry, quiet };
}
