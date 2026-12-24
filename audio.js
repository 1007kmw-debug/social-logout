let ctx,
  out,
  muted = false;
const clips = {},
  sources = new Set();
for (let key of ["crinkle", "cough", "ice", "excuse_me"]) {
  fetch("/audio/" + key + ".mp3")
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then(async (data) => {
      if (!data) return;
      clips[key] = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(
        data,
      );
    })
    .catch(() => {});
}
export function toggle() {
  muted = !muted;
  if (out) out.gain.value = +!muted;
  return muted;
}
export function play(key, delay = 0, duration = 2) {
  if (key === "stop") {
    for (let s of sources) s.stop();
    sources.clear();
    return;
  }
  if (muted || (!ctx && navigator.userActivation?.hasBeenActive === false))
    return;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
  }
  ctx.resume();
  function send(src, time, duration) {
    sources.add(src);
    src.onended = () => sources.delete(src);
    src.start(time);
    src.stop(time + duration);
  }
  let start = ctx.currentTime + delay;
  const clip = clips[key === "sigh" ? "excuse_me" : key];
  if (clip) {
    let s = ctx.createBufferSource();
    s.buffer = clip;
    s.connect(out);
    send(s, start, s.buffer.duration);
    return;
  }
  function burst(at, len, hz, vol, tone = false) {
    let t = start + at,
      g = ctx.createGain(),
      s;
    if (tone) {
      s = ctx.createOscillator();
      s.type = "triangle";
      s.frequency.setValueAtTime(hz, t);
      s.frequency.exponentialRampToValueAtTime(90, t + len);
      s.connect(g);
    } else {
      s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(
        1,
        Math.ceil(ctx.sampleRate * len),
        ctx.sampleRate,
      );
      let d = s.buffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      let f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = hz;
      s.connect(f).connect(g);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + len * 0.13);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out);
    send(s, t, len);
  }
  switch (key) {
    case "unlock":
      return;
    case "pen":
      for (const t of [0, 0.085]) {
        burst(t, 0.042, 3950, 0.27);
        burst(t, 0.035, 830, 0.08, true);
      }
      return;
    case "straw":
      for (let i = 0; i < 12; i++)
        burst(
          i * 0.042,
          0.13,
          720 + Math.random() * 1400,
          0.11 + Math.random() * 0.13,
        );
      return;
    case "keys":
      for (let t = 0; t < duration; t += 0.065 + Math.random() * 0.12) {
        burst(t, 0.09, 1800, 0.28);
        burst(t, 0.07, 350, 0.12, true);
      }
      return;
    case "door":
      burst(0, 0.19, 1300, 0.14, true);
      burst(0.21, 0.21, 1480, 0.14, true);
      burst(0.42, duration - 0.42, 800, 0.42);
      burst(duration - 0.17, 0.17, 450, 0.9);
      return;
    case "fan":
    case "bike": {
      let motor = key === "bike";
      for (let t = 0; t < duration; t += 0.08) {
        let amp = Math.sin((Math.PI * t) / duration);
        burst(t, 0.27, motor ? 260 : 740, motor ? 0.32 : 0.19);
        burst(
          t,
          0.18,
          motor ? 95 + amp * 110 : 102,
          motor ? 0.17 * amp : 0.04,
          true,
        );
      }
      return;
    }
    case "step":
      burst(0, 0.2, 230, 0.38);
      burst(0.03, 0.14, 131, 0.09, true);
      return;
    case "chair":
      for (let i = 0; i < 10; i++)
        burst(i * 0.06, 0.15, 280 + i * 17, 0.16, true);
      return;
    case "ice":
    case "cup":
      for (let i = 0; i < 3; i++) {
        burst(i * 0.16, 0.3, 2500, 0.52);
        burst(i * 0.16, 0.25, 890, 0.17, true);
      }
      return;
    case "stamp":
      burst(0, 0.25, 160, 0.48, true);
      burst(0, 0.18, 580, 0.91);
      return;
    case "ping":
      burst(0, 0.19, 980, 0.08, true);
      return;
    case "crinkle":
      for (let i = 0; i < 52; i++)
        burst(
          i * 0.009,
          0.018 + Math.random() * 0.052,
          2100 + Math.random() * 5500,
          0.42,
        );
      return;
    case "cough":
      for (let t of [0, 0.245]) {
        burst(t, 0.32, 1250, 1);
        burst(t, 0.29, 480, 0.85);
        burst(t + 0.025, 0.22, 196, 0.19, true);
      }
      return;
    default:
      for (let i = 0; i < 6; i++) burst(i * 0.047, 1.3, 520 + i * 108, 0.26);
  }
}
export function pauseAudio(paused) {
  if (ctx && !muted) paused ? ctx.suspend() : ctx.resume();
}
