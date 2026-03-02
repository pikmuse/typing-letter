// Typing Letter — Interactive behavior
// - Wrapped in DOMContentLoaded
// - All logic kept inside scoped functions (no globals)
// - Typewriter effect with WebAudio click sound
// - Background music start on user gesture
// - Canvas confetti after typing completes

document.addEventListener('DOMContentLoaded', () => {

  // ===== Cached DOM elements =====
  const startBtn = document.getElementById('start-btn');
  const nameInput = document.getElementById('user-name');
  const letterContainer = document.getElementById('letter-container');
  const letterContent = document.getElementById('letter-content');
  const cursor = document.getElementById('cursor');
  const bgMusic = document.getElementById('bg-music');

  const TYPING_SPEED = 45;
  const CONFETTI_DURATION = 3500;

  startBtn.addEventListener('click', startSequence);
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  // ===== Sound generator (short click) =====
  function playClick() {
    
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  }

  async function startSequence() {

    const name = (nameInput.value || '').trim() || 'Beloved';

    startBtn.disabled = true;
    nameInput.disabled = true;

    letterContainer.removeAttribute('hidden');
    letterContainer.setAttribute('aria-hidden', 'false');

    let typedSpan = document.getElementById('typed-text');
    if (!typedSpan) {
      typedSpan = document.createElement('span');
      typedSpan.id = 'typed-text';
      letterContent.insertBefore(typedSpan, cursor);
    }

    typedSpan.innerHTML = '';

    const letterText = buildLetter(name);

    try { await bgMusic.play(); } catch (err) {}

    await typeWriter(letterText, typedSpan, TYPING_SPEED);

    launchConfetti(CONFETTI_DURATION);

    startBtn.disabled = false;
    nameInput.disabled = false;
  }

  function buildLetter(name) {
    return `Dear ${name},\n\n` +
      `When I think of you, the ordinary becomes golden — quiet mornings bloom into small celebrations, and every gentle word you whisper echoes like music. ` +
      `I find home in the curve of your smile and courage in your presence.\n\n` +
      `May this little letter remind you that you are cherished beyond measure.\n\n` +
      `Always yours,\n` +
      `Someone who adores you.`;
  }

  function typeWriter(text, targetSpan, speed) {
    return new Promise((resolve) => {
      let i = 0;

      function step() {
        if (i >= text.length) {
          resolve();
          return;
        }

        const ch = text[i++];

        if (ch === '\n') {
          targetSpan.appendChild(document.createElement('br'));
        } else {
          targetSpan.appendChild(document.createTextNode(ch));
        }

        playClick();

        setTimeout(step, speed);
      }

      step();
    });
  }

  function launchConfetti(duration = 3000) {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = 9999;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    function resize() {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const colors = ['#f6c3b6', '#ffd6e0', '#f3e0c6', '#d86d8b', '#ffe9d1'];
    const particles = [];
    const count = Math.round(Math.min(window.innerWidth / 10, 140));

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1 + Math.random() * 3.6,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        ttl: 3000 + Math.random() * 2000
      });
    }

    let start = performance.now();

    function draw(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let p of particles) {
        p.life += 16;
        p.x += p.vx;
        p.y += p.vy;

        const alpha = 1 - (p.life / p.ttl);
        if (alpha <= 0) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      }

      ctx.globalAlpha = 1;

      if (elapsed < duration) {
        requestAnimationFrame(draw);
      } else {
        document.body.removeChild(canvas);
      }
    }

    requestAnimationFrame(draw);
  }

});