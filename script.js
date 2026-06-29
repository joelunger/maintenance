/* ============================
   Particle System
   ============================ */
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouseX = 0;
let mouseY = 0;
let animationId;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = (Math.random() - 0.5) * 0.5;
    this.speedY = (Math.random() - 0.5) * 0.5;
    this.opacity = Math.random() * 0.5 + 0.1;
    this.color = Math.random() > 0.7 ? 'rgba(234, 179, 8,' : 'rgba(37, 99, 235,';
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Mouse interaction
    const dx = mouseX - this.x;
    const dy = mouseY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 150) {
      const force = (150 - dist) / 150;
      this.x -= dx * force * 0.01;
      this.y -= dy * force * 0.01;
    }

    // Wrap around
    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color + this.opacity + ')';
    ctx.fill();
  }
}

function initParticles() {
  const count = Math.min(Math.floor((canvas.width * canvas.height) / 8000), 150);
  particles = [];
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 120) {
        const opacity = (1 - dist / 120) * 0.15;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  particles.forEach(p => {
    p.update();
    p.draw();
  });

  drawConnections();
  animationId = requestAnimationFrame(animateParticles);
}

// Initialize
resizeCanvas();
initParticles();
animateParticles();

window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles();
});

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  // Update cursor glow
  const glow = document.getElementById('cursorGlow');
  if (glow) {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  }
});


/* ============================
   Interactive BALD Letters
   ============================ */
function initBaldSection() {
  const baldSection = document.getElementById('baldSection');
  const letters = document.querySelectorAll('.bald-letter');
  const trailCanvas = document.getElementById('trailCanvas');
  const trailCtx = trailCanvas.getContext('2d');
  
  // Trail particles
  let trails = [];
  
  function resizeTrailCanvas() {
    const rect = baldSection.getBoundingClientRect();
    trailCanvas.width = rect.width * 1.5;
    trailCanvas.height = rect.height * 2;
  }
  resizeTrailCanvas();
  window.addEventListener('resize', resizeTrailCanvas);

  // Magnetic letter effect - letters are attracted/repelled by cursor
  baldSection.addEventListener('mousemove', (e) => {
    const sectionRect = baldSection.getBoundingClientRect();
    const localX = e.clientX - sectionRect.left;
    const localY = e.clientY - sectionRect.top;

    letters.forEach((letter) => {
      const rect = letter.getBoundingClientRect();
      const letterCenterX = rect.left + rect.width / 2 - sectionRect.left;
      const letterCenterY = rect.top + rect.height / 2 - sectionRect.top;
      
      const dx = localX - letterCenterX;
      const dy = localY - letterCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 250;

      if (dist < maxDist) {
        const force = (1 - dist / maxDist);
        const moveX = dx * force * 0.15;
        const moveY = dy * force * 0.1;
        const rotate = dx * force * 0.05;
        const scale = 1 + force * 0.08;
        
        letter.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${rotate}deg) scale(${scale})`;
        letter.style.filter = `brightness(${1 + force * 0.3})`;
      } else {
        letter.style.transform = 'translate(0, 0) rotate(0deg) scale(1)';
        letter.style.filter = 'brightness(1)';
      }
    });

    // Spawn trail particles
    const canvasRect = trailCanvas.getBoundingClientRect();
    const cx = e.clientX - canvasRect.left;
    const cy = e.clientY - canvasRect.top;
    
    for (let i = 0; i < 2; i++) {
      trails.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 10,
        size: Math.random() * 3 + 1,
        life: 1,
        decay: Math.random() * 0.02 + 0.015,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        color: Math.random() > 0.5 ? '234, 179, 8' : '37, 99, 235',
      });
    }
  });

  baldSection.addEventListener('mouseleave', () => {
    letters.forEach((letter) => {
      letter.style.transform = 'translate(0, 0) rotate(0deg) scale(1)';
      letter.style.filter = 'brightness(1)';
    });
  });

  // Click ripple effect on letters
  letters.forEach((letter) => {
    letter.addEventListener('click', (e) => {
      // Spawn burst of particles
      const rect = letter.getBoundingClientRect();
      const canvasRect = trailCanvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2 - canvasRect.left;
      const cy = rect.top + rect.height / 2 - canvasRect.top;

      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.5;
        const speed = Math.random() * 5 + 2;
        trails.push({
          x: cx,
          y: cy,
          size: Math.random() * 4 + 2,
          life: 1,
          decay: Math.random() * 0.015 + 0.008,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: Math.random() > 0.3 ? '234, 179, 8' : '255, 255, 255',
        });
      }

      // Bounce animation
      letter.style.animation = 'none';
      letter.offsetHeight; // Reflow
      letter.style.animation = 'letterBounce 0.5s var(--ease-spring)';
    });
  });

  // Animate trail particles
  function animateTrails() {
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

    trails = trails.filter(t => t.life > 0);

    trails.forEach(t => {
      t.x += t.vx;
      t.y += t.vy;
      t.vx *= 0.98;
      t.vy *= 0.98;
      t.life -= t.decay;

      trailCtx.beginPath();
      trailCtx.arc(t.x, t.y, t.size * t.life, 0, Math.PI * 2);
      trailCtx.fillStyle = `rgba(${t.color}, ${t.life * 0.6})`;
      trailCtx.fill();
    });

    requestAnimationFrame(animateTrails);
  }
  animateTrails();
}

initBaldSection();


/* ============================
   Progress Bar Animation
   ============================ */
function initProgress() {
  const progressBar = document.getElementById('progressBar');
  const progressPercent = document.getElementById('progressPercent');
  const targetProgress = 42; // Current maintenance progress

  let currentProgress = 0;

  function animateProgress() {
    if (currentProgress < targetProgress) {
      currentProgress += 0.5;
      progressBar.style.width = currentProgress + '%';
      progressPercent.textContent = Math.round(currentProgress) + '%';
      requestAnimationFrame(animateProgress);
    }
  }

  // Start after a delay for the entrance animation
  setTimeout(() => {
    animateProgress();
  }, 2000);
}

initProgress();


/* ============================
   Terminal Animation
   ============================ */
function initTerminal() {
  const terminalBody = document.getElementById('terminalBody');
  
  const lines = [
    { text: 'Initialisiere Systemprüfung...', type: 'cmd', delay: 800 },
    { text: '[OK] Datenbank-Migration abgeschlossen', type: 'success', delay: 1200 },
    { text: '[OK] SSL-Zertifikate erneuert', type: 'success', delay: 800 },
    { text: '[>>] Cache wird geleert...', type: 'warning', delay: 1500 },
    { text: '[OK] Cache erfolgreich geleert (2.4 GB)', type: 'success', delay: 600 },
    { text: '[>>] Sicherheits-Patches werden installiert...', type: 'warning', delay: 2000 },
    { text: '[OK] 14 Patches erfolgreich installiert', type: 'success', delay: 800 },
    { text: '[INFO] Server-Neustart geplant für 02:00 UTC', type: 'info', delay: 1000 },
    { text: '[>>] Konfiguration wird validiert...', type: 'warning', delay: 1800 },
    { text: '[OK] Alle Services operativ', type: 'success', delay: 600 },
    { text: '──────────────────────────────────', type: 'dim', delay: 400 },
    { text: 'Systemstatus: Wartung läuft ⚡', type: 'warning', delay: 500 },
  ];

  let lineIndex = 0;
  let totalDelay = 2500; // Initial delay

  function addLine(text, type) {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.style.setProperty('--d', '0');

    if (type === 'cmd') {
      line.innerHTML = `<span class="t-prompt">$</span> <span class="t-cmd">${text}</span>`;
    } else {
      line.innerHTML = `<span class="t-${type}">${text}</span>`;
    }

    terminalBody.appendChild(line);
    terminalBody.scrollTop = terminalBody.scrollHeight;

    // Trigger animation
    requestAnimationFrame(() => {
      line.style.animation = 'termLineIn 0.3s var(--ease-out) forwards';
    });
  }

  lines.forEach((lineData, i) => {
    totalDelay += lineData.delay;
    setTimeout(() => {
      addLine(lineData.text, lineData.type);
    }, totalDelay);
  });

  // Loop terminal after all lines
  setTimeout(() => {
    setInterval(() => {
      const timestamps = [
        `[${new Date().toLocaleTimeString('de-DE')}] Heartbeat: System online ✓`,
        `[${new Date().toLocaleTimeString('de-DE')}] CPU: ${(Math.random() * 30 + 10).toFixed(1)}% | RAM: ${(Math.random() * 20 + 40).toFixed(1)}%`,
        `[${new Date().toLocaleTimeString('de-DE')}] Aktive Verbindungen: ${Math.floor(Math.random() * 50 + 100)}`,
      ];
      const randomLine = timestamps[Math.floor(Math.random() * timestamps.length)];
      addLine(randomLine, 'dim');
    }, 5000);
  }, totalDelay + 2000);
}

initTerminal();




/* ============================
   Parallax on Scroll
   ============================ */
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  
  document.querySelectorAll('.orb').forEach((orb, i) => {
    const speed = (i + 1) * 0.05;
    orb.style.transform = `translateY(${scrollY * speed}px)`;
  });
});


/* ============================
   Status Badge Click Easter Egg
   ============================ */
let clickCount = 0;
const statusBadge = document.getElementById('statusBadge');

statusBadge.addEventListener('click', () => {
  clickCount++;
  
  if (clickCount >= 5) {
    clickCount = 0;
    const statusText = statusBadge.querySelector('.status-text');
    statusText.textContent = '🎉 Du hast das Easter Egg gefunden!';
    statusBadge.style.borderColor = 'var(--gold-400)';
    
    // Create confetti
    for (let i = 0; i < 30; i++) {
      createConfetti();
    }
    
    setTimeout(() => {
      statusText.textContent = 'Wartungsmodus aktiv';
      statusBadge.style.borderColor = '';
    }, 3000);
  }
});

function createConfetti() {
  const confetti = document.createElement('div');
  const colors = ['#eab308', '#2563eb', '#ffffff', '#facc15', '#22c55e'];
  
  confetti.style.cssText = `
    position: fixed;
    width: ${Math.random() * 8 + 4}px;
    height: ${Math.random() * 8 + 4}px;
    background: ${colors[Math.floor(Math.random() * colors.length)]};
    left: ${Math.random() * 100}vw;
    top: -10px;
    z-index: 9999;
    border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    pointer-events: none;
    animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
  `;
  
  document.body.appendChild(confetti);
  
  setTimeout(() => confetti.remove(), 4000);
}

// Add confetti animation
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
  @keyframes confettiFall {
    0% { 
      transform: translateY(0) rotate(0deg); 
      opacity: 1; 
    }
    100% { 
      transform: translateY(100vh) rotate(${Math.random() * 720}deg); 
      opacity: 0; 
    }
  }
`;
document.head.appendChild(confettiStyle);
