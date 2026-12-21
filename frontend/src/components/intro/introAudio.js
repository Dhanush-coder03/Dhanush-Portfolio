// =====================================================================
// Original sound design for the opening titles, synthesised live with the
// Web Audio API (no audio files, nothing to license or download).
// If the browser blocks audio the context stays suspended and every cue is
// simply skipped: the picture never depends on the sound.
// =====================================================================

const SILENT = {
  tension() {},
  impact() {},
  whoosh() {},
  atmosphere() {},
  fadeOut() {},
  resume() {},
  close() {},
};

export function createIntroAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return SILENT;

  let ctx;
  try {
    ctx = new AudioCtx();
  } catch {
    return SILENT;
  }

  const master = ctx.createGain();
  master.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);

  // 2 s of white noise, looped by the noise-based cues
  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const resume = () => {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  };
  resume();

  const ready = () => ctx.state === 'running';
  const gain = (value, dest = master) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(dest);
    return g;
  };
  const osc = (type, freq, dest, start, stop) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.connect(dest);
    o.start(start);
    o.stop(stop);
    return o;
  };
  const noise = (dest, start, stop) => {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    n.loop = true;
    n.connect(dest);
    n.start(start, Math.random());
    n.stop(stop);
    return n;
  };

  return {
    resume,

    // Rising tension under the beam
    tension(dur = 1) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const out = gain(0);
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.22, t + dur);
      out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 4;
      lp.frequency.setValueAtTime(110, t);
      lp.frequency.exponentialRampToValueAtTime(1500, t + dur);
      lp.connect(out);
      const a = osc('sawtooth', 48, lp, t, t + dur + 0.3);
      const b = osc('sawtooth', 48.6, lp, t, t + dur + 0.3);
      [a, b].forEach((o) => o.frequency.exponentialRampToValueAtTime(64, t + dur));
      const air = gain(0.12, out);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2;
      bp.frequency.setValueAtTime(500, t);
      bp.frequency.exponentialRampToValueAtTime(3200, t + dur);
      bp.connect(air);
      noise(bp, t, t + dur + 0.3);
    },

    // Deep cinematic hit; strength 0..1
    impact(strength = 1) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const body = gain(0);
      body.gain.setValueAtTime(0.0001, t);
      body.gain.exponentialRampToValueAtTime(0.95 * strength, t + 0.012);
      body.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
      const sub = osc('sine', 92, body, t, t + 2);
      sub.frequency.exponentialRampToValueAtTime(29, t + 0.55);
      const tri = gain(0.35, body);
      const low = osc('triangle', 58, tri, t, t + 2);
      low.frequency.exponentialRampToValueAtTime(36, t + 0.8);

      const crack = gain(0);
      crack.gain.setValueAtTime(0.5 * strength, t);
      crack.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, t);
      lp.frequency.exponentialRampToValueAtTime(120, t + 0.35);
      lp.connect(crack);
      noise(lp, t, t + 0.4);
    },

    // Light streak passing the camera
    whoosh(dur = 1, pan = 0, level = 0.5) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const out = gain(0);
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(level, t + dur * 0.55);
      out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let dest = out;
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(-pan, t);
        p.pan.linearRampToValueAtTime(pan, t + dur);
        p.connect(out);
        dest = p;
      }
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(220, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.6);
      bp.frequency.exponentialRampToValueAtTime(320, t + dur);
      bp.connect(dest);
      noise(bp, t, t + dur + 0.05);
    },

    // Warm minor pad under the series title
    atmosphere(dur = 2.6) {
      if (!ready()) return;
      const t = ctx.currentTime;
      const out = gain(0);
      out.gain.setValueAtTime(0.0001, t);
      out.gain.linearRampToValueAtTime(0.2, t + 0.9);
      out.gain.setValueAtTime(0.2, t + dur - 0.6);
      out.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(500, t);
      lp.frequency.linearRampToValueAtTime(1700, t + dur);
      lp.connect(out);
      [55, 110, 164.81, 220, 261.63, 329.63].forEach((f, i) => {
        const g = gain(i === 0 ? 0.5 : 0.26, lp);
        const o = osc(i % 2 ? 'triangle' : 'sine', f, g, t, t + dur + 0.7);
        o.detune.value = (i % 2 ? 1 : -1) * 5;
      });
      const shimmer = gain(0.025, out);
      osc('sine', 880, shimmer, t, t + dur + 0.7);
      osc('sine', 1318.5, shimmer, t + 0.4, t + dur + 0.7);
    },

    fadeOut(seconds = 1) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0, t, seconds / 4);
    },

    close() {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    },
  };
}
