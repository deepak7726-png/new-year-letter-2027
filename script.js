document.addEventListener('DOMContentLoaded', () => {
  const particlesContainer = document.getElementById('particles-container');
  const envelopeStage = document.getElementById('envelope-stage');
  const envelope = document.getElementById('envelope');
  const letterCardOuter = document.getElementById('letter-card-outer');
  const letterScrollArea = document.getElementById('letter-scroll-area');
  const resealBtn = document.getElementById('reseal-btn');
  const paragraphs = Array.from(document.querySelectorAll('.letter-para'));
  const letterClosing = document.getElementById('letter-closing');

  const pageTabs = Array.from(document.querySelectorAll('.page-tab'));
  const cardPages = Array.from(document.querySelectorAll('.card-page'));
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const pageIndicator = document.getElementById('page-indicator');

  const celebrateBtn = document.getElementById('celebrate-btn');
  const celebrateStatus = document.getElementById('celebrate-status');
  const fireworksCanvas = document.getElementById('fireworks-canvas');
  const fwCtx = fireworksCanvas.getContext('2d');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const polaroids = document.querySelectorAll('.polaroid');

  let isOpened = false;
  let currentPage = 0;
  let revealTimers = [];

  /* 1. Ambient Golden Sparkles */
  function createSparkles(count = 36) {
    for (let i = 0; i < count; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'golden-sparkle';
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.top = `${Math.random() * 100}%`;
      const size = 3 + Math.random() * 4;
      sparkle.style.width = `${size}px`;
      sparkle.style.height = `${size}px`;
      sparkle.style.animationDuration = `${2.2 + Math.random() * 3.5}s`;
      sparkle.style.animationDelay = `${Math.random() * 4}s`;
      particlesContainer.appendChild(sparkle);
    }
  }

  /* 2. Floating Hearts */
  const heartGlyphs = ['❤️', '💗', '💖', '💕', '🩷', '✨'];
  function spawnFloatingHeart() {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = heartGlyphs[Math.floor(Math.random() * heartGlyphs.length)];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${13 + Math.random() * 16}px`;
    const duration = 7 + Math.random() * 6;
    heart.style.animationDuration = `${duration}s`;
    heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
    heart.style.setProperty('--rot', `${(Math.random() - 0.5) * 45}deg`);
    particlesContainer.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, duration * 1000);
  }

  createSparkles();
  for (let i = 0; i < 8; i++) {
    setTimeout(spawnFloatingHeart, i * 450);
  }
  setInterval(spawnFloatingHeart, 950);

  /* 3. Subtle 3D Tilt on Envelope Hover */
  envelope.addEventListener('mousemove', (e) => {
    if (isOpened) return;
    const rect = envelope.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    envelope.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
  });

  envelope.addEventListener('mouseleave', () => {
    if (isOpened) return;
    envelope.style.transform = 'rotateY(0deg) rotateX(0deg) translateY(0px)';
  });

  /* 4. Burst of Hearts When Seal Breaks */
  function burstHearts() {
    for (let i = 0; i < 12; i++) {
      setTimeout(spawnFloatingHeart, i * 70);
    }
  }

  /* 5. Clickable Page Layer Navigation */
  function goToPage(index) {
    if (index < 0 || index >= cardPages.length) return;
    currentPage = index;

    cardPages.forEach((page, i) => {
      page.classList.toggle('is-active', i === currentPage);
    });
    pageTabs.forEach((tab, i) => {
      tab.classList.toggle('is-active', i === currentPage);
    });

    prevPageBtn.disabled = currentPage === 0;
    nextPageBtn.disabled = currentPage === cardPages.length - 1;
    nextPageBtn.textContent = currentPage === cardPages.length - 1 ? 'Happy 2027 🎊' : 'Next Wish →';
    pageIndicator.textContent = `Page ${currentPage + 1} of ${cardPages.length}`;
    letterScrollArea.scrollTop = 0;

    if (currentPage > 0) {
      launchFireworkShow(3);
      spawnFloatingHeart();
    }
  }

  pageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      goToPage(Number(tab.dataset.page));
    });
  });

  prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
  nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));

  /* 6. Smooth Staggered Letter Reveal */
  function clearRevealTimers() {
    revealTimers.forEach((t) => clearTimeout(t));
    revealTimers = [];
  }

  function revealLetterContent() {
    clearRevealTimers();
    paragraphs.forEach((p, idx) => {
      const timer = setTimeout(() => {
        p.classList.add('is-shown');
      }, 220 + idx * 260);
      revealTimers.push(timer);
    });

    const closingDelay = 220 + paragraphs.length * 260 + 180;
    revealTimers.push(
      setTimeout(() => {
        letterClosing.classList.add('is-shown');
      }, closingDelay)
    );
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;
    envelope.style.transform = '';
    envelope.classList.add('is-opening');
    burstHearts();
    launchFireworkShow(5);

    setTimeout(() => {
      envelopeStage.classList.add('is-hidden');
      letterCardOuter.classList.add('is-visible');
      letterCardOuter.setAttribute('aria-hidden', 'false');
      goToPage(0);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          letterCardOuter.classList.add('is-revealed');
          letterScrollArea.scrollTop = 0;
          revealLetterContent();
        });
      });
    }, 1050);
  }

  function closeEnvelope() {
    if (!isOpened) return;
    isOpened = false;
    clearRevealTimers();

    letterCardOuter.classList.remove('is-revealed');
    setTimeout(() => {
      letterCardOuter.classList.remove('is-visible');
      letterCardOuter.setAttribute('aria-hidden', 'true');
      paragraphs.forEach((p) => p.classList.remove('is-shown'));
      letterClosing.classList.remove('is-shown');
      goToPage(0);

      envelopeStage.classList.remove('is-hidden');
      setTimeout(() => {
        envelope.classList.remove('is-opening');
      }, 150);
    }, 500);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });
  resealBtn.addEventListener('click', closeEnvelope);

  /* 7. Polaroid Lightbox */
  polaroids.forEach((card) => {
    card.addEventListener('click', () => {
      const src = card.getAttribute('data-src');
      if (!src) return;
      lightboxImg.src = src;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  /* 8. New Year 2027 Fireworks */
  const fwParticles = [];
  const fwColors = ['#ff6fa5', '#fde68a', '#d8b4fe', '#fb7185', '#f472b6', '#ffffff'];

  function resizeFireworks() {
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;
  }
  resizeFireworks();
  window.addEventListener('resize', resizeFireworks);

  function createFireworkBurst(x, y) {
    const count = 34;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = 1.8 + Math.random() * 4.2;
      fwParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        color: fwColors[Math.floor(Math.random() * fwColors.length)],
        size: 2 + Math.random() * 2.5
      });
    }
  }

  function launchFireworkShow(bursts = 6) {
    for (let i = 0; i < bursts; i++) {
      setTimeout(() => {
        const x = window.innerWidth * (0.15 + Math.random() * 0.7);
        const y = window.innerHeight * (0.15 + Math.random() * 0.45);
        createFireworkBurst(x, y);
      }, i * 260);
    }
  }

  function animateFireworks() {
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }
      fwCtx.save();
      fwCtx.globalAlpha = p.alpha;
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();
    }
    requestAnimationFrame(animateFireworks);
  }
  animateFireworks();

  setTimeout(() => launchFireworkShow(3), 700);
  setInterval(() => {
    const x = window.innerWidth * (0.12 + Math.random() * 0.76);
    const y = window.innerHeight * (0.1 + Math.random() * 0.45);
    createFireworkBurst(x, y);
  }, 2800);

  const wishMessages = [
    'Happy New Year 2027, Munnaaa! All 3 wishes sealed with endless love! 🎆❤️♾️',
    'May 2027 bring you nonstop smiles, hugs, and magic together! ✨🥰',
    'Cheers to 2027 with me by your side forever! 🎊🫂💖'
  ];
  let wishMsgIdx = 0;

  celebrateBtn.addEventListener('click', () => {
    launchFireworkShow(8);
    burstHearts();
    celebrateStatus.textContent = wishMessages[wishMsgIdx % wishMessages.length];
    wishMsgIdx++;
  });
});
