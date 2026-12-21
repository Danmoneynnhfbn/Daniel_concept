(() => {
  const canvas = document.getElementById("fireworks");
  const ctx = canvas.getContext("2d", { alpha: true });
  let width = 0, height = 0, dpr = 1;
  const rockets = [], sparks = [], rings = [];
  const hues = [0, 28, 46, 202, 226, 268, 338];
  let frameId = 0, launchTimer = 0, audioContext = null, birthdayPlaying = false, noteTimer = 0;
  let wizkidStarted = false;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.7);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas, { passive: true });
  resizeCanvas();

  function launchRocket() {
    const x = width * (0.08 + Math.random() * 0.84);
    const targetY = height * (0.12 + Math.random() * 0.43);
    const hue = hues[Math.floor(Math.random() * hues.length)];
    const speed = 7.2 + Math.random() * 2.6;
    rockets.push({ x, y: height + 12, vx: (Math.random() - .5) * 1.1, vy: -speed, targetY, hue, trail: [], twinkle: Math.random() });
  }

  function explode(rocket) {
    const count = (width < 700 ? 65 : 100) + Math.floor(Math.random() * (width < 700 ? 25 : 35));
    const baseSpeed = 2.3 + Math.random() * 3.0;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + (Math.random() - .5) * .035;
      const velocity = baseSpeed * (.48 + Math.random() * 1.2);
      const life = 62 + Math.random() * 58;
      sparks.push({
        x: rocket.x, y: rocket.y,
        px: rocket.x, py: rocket.y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        hue: rocket.hue + (Math.random() - .5) * 23,
        life, maxLife: life,
        size: 1.15 + Math.random() * 2.0,
        glitter: Math.random() > .56,
        gravity: .026 + Math.random() * .028,
        drag: .986 + Math.random() * .009
      });
    }
    rings.push({ x: rocket.x, y: rocket.y, radius: 2, alpha: .75, hue: rocket.hue });
    if (Math.random() > .78) {
      const secondary = { x: rocket.x, y: rocket.y, hue: rocket.hue + 25 };
      setTimeout(() => {
        const n = 24;
        for (let i = 0; i < n; i++) {
          const a = Math.PI * 2 * i / n, v = 1.2 + Math.random() * 1.4;
          const life = 42 + Math.random() * 25;
          sparks.push({ x: secondary.x, y: secondary.y, px: secondary.x, py: secondary.y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, hue: secondary.hue, life, maxLife: life, size: .9+Math.random(), glitter: true, gravity: .035, drag: .985 });
        }
      }, 160);
    }
  }

  function drawRocket(r) {
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 7) r.trail.shift();
    for (let i = 0; i < r.trail.length; i++) {
      const p = r.trail[i], a = (i + 1) / r.trail.length;
      ctx.beginPath(); ctx.fillStyle = `hsla(${r.hue},100%,${65 + a*20}%,${a*.55})`;
      ctx.arc(p.x, p.y, 1.1 + a*1.6, 0, Math.PI*2); ctx.fill();
    }
    ctx.save(); ctx.shadowBlur = 15; ctx.shadowColor = `hsl(${r.hue},100%,65%)`;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(r.x, r.y, 2.3, 0, Math.PI*2); ctx.fill(); ctx.restore();
  }

  function drawSpark(p) {
    const fade = Math.max(0, p.life / p.maxLife);
    p.px = p.x; p.py = p.y;
    p.x += p.vx; p.y += p.vy; p.vy += p.gravity;
    p.vx *= p.drag; p.vy *= p.drag; p.life--;
    const flicker = p.glitter ? (.45 + Math.random() * .55) : 1;
    ctx.save();
    ctx.globalAlpha = Math.pow(fade, .72) * flicker;
    ctx.strokeStyle = `hsl(${p.hue},100%,${43 + Math.random()*12}%)`;
    ctx.lineWidth = Math.max(.55, p.size * fade);
    ctx.shadowBlur = p.glitter ? 15 : 11;
    ctx.shadowColor = `hsl(${p.hue},100%,68%)`;
    ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.35,p.size*.48), 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function animateFireworks() {
    ctx.clearRect(0, 0, width, height);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy += .045;
      drawRocket(r);
      if (r.y <= r.targetY || r.vy >= -.1) { explode(r); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      drawSpark(sparks[i]);
      if (sparks[i].life <= 0) sparks.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i]; ring.radius += 2.4; ring.alpha *= .91;
      ctx.save(); ctx.globalAlpha = ring.alpha; ctx.strokeStyle = `hsl(${ring.hue},100%,65%)`;
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI*2); ctx.stroke(); ctx.restore();
      if (ring.alpha < .035) rings.splice(i,1);
    }
    frameId = requestAnimationFrame(animateFireworks);
  }

  // Fireworks begin as soon as the page loads; the envelope is only for the letter.
  for (let i = 0; i < 9; i++) setTimeout(launchRocket, i * 260);
  launchTimer = window.setInterval(() => {
    launchRocket();
    if (Math.random() > .35) window.setTimeout(launchRocket, 240);
  }, 930);
  frameId = requestAnimationFrame(animateFireworks);

  const birthdayNotes = [
    [293.66,.36],[293.66,.36],[329.63,.72],[293.66,.72],[392.00,.72],[369.99,1.05],
    [293.66,.36],[293.66,.36],[329.63,.72],[293.66,.72],[440.00,.72],[392.00,1.05],
    [293.66,.36],[293.66,.36],[587.33,.72],[493.88,.72],[392.00,.72],[369.99,.72],[329.63,1.05],
    [523.25,.36],[523.25,.36],[493.88,.72],[392.00,.72],[440.00,.72],[392.00,1.1]
  ];

  function playBirthdayNote(index = 0) {
    if (!birthdayPlaying || !audioContext) return;
    const [frequency, duration] = birthdayNotes[index % birthdayNotes.length];
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.035, now + .035);
    gain.gain.setTargetAtTime(.0001, now + Math.max(.08, duration - .08), .07);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(now); oscillator.stop(now + duration + .08);
    noteTimer = window.setTimeout(() => playBirthdayNote(index + 1), duration * 1000 + 55);
  }

  async function startBirthdayMelody() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioContext) audioContext = new AudioCtx();
    await audioContext.resume();
    if (!birthdayPlaying) { birthdayPlaying = true; playBirthdayNote(0); }
    updateSoundButton();
  }

  function stopBirthdayMelody() {
    birthdayPlaying = false;
    window.clearTimeout(noteTimer);
    updateSoundButton();
  }

  function updateSoundButton() {
    const button = document.getElementById("birthdaySoundToggle");
    if (!button) return;
    button.textContent = birthdayPlaying ? "PAUSE" : "PLAY";
    button.setAttribute("aria-pressed", String(birthdayPlaying));
  }

  function playApplause() {
    if (!audioContext) return;
    const length = Math.floor(audioContext.sampleRate * 1.15);
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const envelope = Math.pow(1 - i / length, 2) * (.3 + Math.random() * .7);
      data[i] = (Math.random() * 2 - 1) * envelope;
    }
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    filter.type = "highpass"; filter.frequency.value = 850;
    gain.gain.value = .018;
    source.buffer = buffer; source.connect(filter); filter.connect(gain); gain.connect(audioContext.destination);
    source.start();
  }

  const envelopeButton = document.getElementById("envelopeButton");
  const letter = document.getElementById("birthdayLetter");
  const soundtrack = document.getElementById("soundtrack");
  const player = document.getElementById("wizkidPlayer");

  envelopeButton.addEventListener("click", async () => {
    const opening = !envelopeButton.classList.contains("is-open");
    if (!opening) return;
    envelopeButton.classList.add("is-open");
    envelopeButton.setAttribute("aria-expanded", "true");
    envelopeButton.querySelector(".envelope-cta").innerHTML = "YOUR LETTER IS OPEN <b>♥</b>";
    letter.hidden = false;
    soundtrack.hidden = false;
    for (let i = 0; i < 8; i++) setTimeout(launchRocket, i * 180);
    await startBirthdayMelody();
    playApplause();
    // The tap on the envelope is the user gesture that lets the browser start the music.
    if (!wizkidStarted) {
      player.src = "https://www.youtube-nocookie.com/embed/3S4S-2sMS5w?autoplay=1&controls=1&playsinline=1&rel=0";
      wizkidStarted = true;
    }
    window.setTimeout(() => letter.scrollIntoView({ behavior: "smooth", block: "center" }), 280);
  });

  document.getElementById("birthdaySoundToggle").addEventListener("click", async () => {
    if (birthdayPlaying) stopBirthdayMelody();
    else await startBirthdayMelody();
  });
})();