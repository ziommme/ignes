// Ignis Audio Engine — Plays real extracted MP3 chimes, brand voice greetings,
// name greetings, airline boarding greetings, goodbye chime, and optional ambient
// music demo track driven by Web Audio for live visualizer bounce.

window.IgnisAudio = (() => {
  let activeAudios = [];
  let audioCtx = null;
  let synthTimer = null;
  let synthEnergy = { bass: 0.12, mid: 0.1, high: 0.08 };
  let isSynthPlaying = false;
  let masterVol = 0.72;

  function ensureCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopAll() {
    for (const a of activeAudios) {
      try { a.pause(); a.currentTime = 0; } catch {}
    }
    activeAudios = [];
  }

  function playFile(url, vol = 0.9) {
    return new Promise((resolve) => {
      const a = new Audio(url);
      a.volume = Math.max(0, Math.min(1, vol * masterVol));
      activeAudios.push(a);
      const done = () => {
        activeAudios = activeAudios.filter((x) => x !== a);
        resolve();
      };
      a.onended = done;
      a.onerror = done;
      a.play().catch(done);
    });
  }

  async function playWelcome({ kind, chime, brand, name, chimeUnder }) {
    stopAll();
    if (kind === "chime") {
      await playFile(`assets/raw/chime_${chime || "rise"}.mp3`, 0.95);
    } else if (kind === "voice") {
      if (chimeUnder) {
        playFile(`assets/raw/chime_${chime || "rise"}.mp3`, 0.35);
      }
      const b = brand || "honda";
      const file = name ? `assets/welcome/${b}_c.mp3` : `assets/welcome/${b}.mp3`;
      await playFile(file, 0.95);
      if (name) {
        await playFile(`assets/welcome/names/${name}.mp3`, 0.95);
      }
    } else if (kind === "airline") {
      const b = brand || "honda";
      playFile("assets/welcome/airline/music.mp3", 0.32);
      await playFile(`assets/welcome/airline/${b}.mp3`, 0.95);
      await playFile("assets/welcome/airline/tail.mp3", 0.9);
    }
  }

  function playBye() {
    stopAll();
    playFile("assets/raw/bye.mp3", 0.92);
  }

  // Gentle automotive night-drive ambient chord pulse when user presses Play
  function startMusicDemo(bpm = 104) {
    stopMusicDemo();
    isSynthPlaying = true;
    const ctx = ensureCtx();
    let step = 0;
    const chords = [
      [110.0, 164.8, 220.0, 261.6], // Am
      [87.3,  130.8, 174.6, 220.0], // F
      [130.8, 196.0, 261.6, 329.6], // C
      [98.0,  146.8, 196.0, 246.9], // G
    ];
    const beatMs = (60 / bpm) * 500;

    function tick() {
      if (!isSynthPlaying) return;
      const isKick = step % 2 === 0;
      const isChord = step % 8 === 0;
      synthEnergy.bass = isKick ? 0.95 : 0.32;
      synthEnergy.mid = isChord ? 0.85 : 0.38;
      synthEnergy.high = (step % 2 === 1) ? 0.72 : 0.25;

      if (ctx && ctx.state === "running") {
        const now = ctx.currentTime;
        // Soft sub kick
        if (isKick) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(118, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
          gain.gain.setValueAtTime(0.14 * masterVol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.19);
        }
        // Lush pad chord
        if (isChord) {
          const freqs = chords[Math.floor(step / 8) % chords.length];
          for (const f of freqs) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.022 * masterVol, now + 0.22);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 2.0);
          }
        }
      }
      step++;
    }

    tick();
    synthTimer = setInterval(tick, beatMs);
  }

  function stopMusicDemo() {
    isSynthPlaying = false;
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
  }

  function getMusicEnergy(t, playing) {
    if (playing) {
      // Smooth decay for lush wave animation
      synthEnergy.bass = Math.max(0.28, synthEnergy.bass * 0.94 + Math.sin(t * 3.4) * 0.04);
      synthEnergy.mid = Math.max(0.22, synthEnergy.mid * 0.94 + Math.cos(t * 2.1) * 0.03);
      synthEnergy.high = Math.max(0.16, synthEnergy.high * 0.92 + Math.abs(Math.sin(t * 5.7)) * 0.05);
      return {
        bass: synthEnergy.bass,
        mid: synthEnergy.mid,
        high: synthEnergy.high,
        hue: t * 0.065,
        playing: true,
      };
    }
    return { bass: 0.12, mid: 0.09, high: 0.06, hue: t * 0.03, playing: false };
  }

  function setVolume(v) {
    masterVol = Math.max(0, Math.min(1, v));
  }

  return {
    playFile,
    playWelcome,
    playBye,
    stopAll,
    startMusicDemo,
    stopMusicDemo,
    getMusicEnergy,
    setVolume,
    getVolume: () => masterVol,
  };
})();
