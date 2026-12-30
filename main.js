/* =========================================================
   BLUE HOUR FILMS — Phase 3 Main JS
   3-video WebM hero carousel, 3D scroll-spinning reel SVG,
   1 -> 2 -> 3 YouTube-ready work grid, dynamic nocookie
   lightbox player, reveals & crisp custom cursor.
   ========================================================= */

/**
 * Hero carousel .webm reels (exact filenames from `ls`).
 */
const MEDIA_CONFIG = {
  heroSlides: [
    {
      label: 'Colgate AI Ad',
      src: 'assets/Videos/new%20hero%20videos/Colgate%20ai%20ad%2010sec.webm',
      type: 'video/webm',
      fallbackDurationMs: 10000,
    },
    {
      label: 'VI John Ad',
      src: 'assets/Videos/new%20hero%20videos/Vjhon%2010sec%20ad.webm',
      type: 'video/webm',
      fallbackDurationMs: 10000,
    },
    {
      label: 'Supply6 360 Ad',
      src: 'assets/Videos/new%20hero%20videos/supply6%20360%2010sec%20ad.webm',
      type: 'video/webm',
      fallbackDurationMs: 10000,
    },
  ],
};

/**
 * Selected Work Grid (1 -> 2 -> 3).
 * Paste each 11-character YouTube video ID into `youtubeId`.
 * Example: youtubeId: 'dQw4w9WgXcQ'
 * Optional `poster`: path to a local poster image if desired.
 */
const projects = [
  {
    id: 'colgate-ai-assessment',
    index: '01',
    title: 'Colgate AI Assessment',
    category: 'Ad Film',
    filterGroup: 'Ad Films',
    aspect: 'landscape',
    rowGroup: 'row-1-wide',
    youtubeId: '_vkwKYgNlss',
    poster: '',
  },
  {
    id: 'vi-john-shaving-cream',
    index: '02',
    title: 'VI John Shaving Cream',
    category: 'Ad Film',
    filterGroup: 'Ad Films',
    aspect: 'landscape',
    rowGroup: 'row-2-landscape',
    youtubeId: 'S-Ln4uHk_eA',
    poster: 'assets/photo/Vjohn%20thumbnail.jpg',
  },
  {
    id: 'supply-360-film',
    index: '03',
    title: 'Supply 360 Film',
    category: 'Ad Film',
    filterGroup: 'Ad Films',
    aspect: 'landscape',
    rowGroup: 'row-2-landscape',
    youtubeId: '5lyXJr6BA5k',
    poster: '',
  },
  {
    id: 'vestria',
    index: '04',
    title: 'Vestria',
    category: 'Brand Film',
    filterGroup: 'Brand & Fashion',
    aspect: 'portrait',
    rowGroup: 'row-3-portrait',
    youtubeId: 'mqu5uoVG9so',
    poster: '',
  },
  {
    id: 'jewellery-ad',
    index: '05',
    title: 'Jewellery Ad',
    category: 'Commercial',
    filterGroup: 'Commercial',
    aspect: 'portrait',
    rowGroup: 'row-3-portrait',
    youtubeId: 'B80MRVQXIro',
    poster: '',
  },
  {
    id: 'clothing-ad',
    index: '06',
    title: 'Clothing Ad',
    category: 'Fashion Film',
    filterGroup: 'Brand & Fashion',
    aspect: 'portrait',
    rowGroup: 'row-3-portrait',
    youtubeId: 'RHXUnsuGB_o',
    poster: '',
  },
];

function isValidYouTubeId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(id.trim());
}

/**
 * Loads YouTube maxresdefault.jpg first and safely falls back to hqdefault.jpg
 * on either network error OR YouTube's 120x90 gray placeholder image.
 */
function attachYouTubeThumbnailFallback(img, youtubeId) {
  if (!img || !youtubeId) return;
  const fallbackSrc = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;

  const applyFallback = () => {
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = fallbackSrc;
  };

  img.addEventListener('error', applyFallback);
  img.addEventListener('load', () => {
    if (img.naturalWidth <= 120) {
      applyFallback();
    }
  });
}

/* --- 1. 3-Video WebM Hero Carousel + Synced Progress Indicator --- */
function initHeroCarousel() {
  const carouselEl = document.getElementById('heroCarousel');
  const progressEl = document.getElementById('heroProgress');
  const slides = MEDIA_CONFIG.heroSlides;
  if (!carouselEl || !progressEl || !slides.length) return;

  const videoEls = [];
  const segmentEls = [];
  const fillEls = [];

  slides.forEach((slide, idx) => {
    const video = document.createElement('video');
    video.className = `hero__video${idx === 0 ? ' is-active' : ''}`;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('muted', '');
    video.setAttribute('loop', '');
    video.setAttribute('playsinline', '');
    if (idx === 0) {
      video.autoplay = true;
      video.setAttribute('autoplay', '');
    }
    video.setAttribute('aria-label', `${slide.label} — Blue Hour Films`);

    const source = document.createElement('source');
    source.src = slide.src;
    source.type = slide.type;
    video.appendChild(source);
    carouselEl.appendChild(video);
    videoEls.push(video);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hero__progress-segment${idx === 0 ? ' is-active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.setAttribute('aria-label', `Switch to reel ${idx + 1}: ${slide.label}`);
    btn.setAttribute('data-cursor', 'VIEW');

    const track = document.createElement('span');
    track.className = 'hero__progress-track';

    const fill = document.createElement('span');
    fill.className = 'hero__progress-fill';

    track.appendChild(fill);
    btn.appendChild(track);
    progressEl.appendChild(btn);

    segmentEls.push(btn);
    fillEls.push(fill);
  });

  let activeIndex = 0;
  let slideStartedAt = performance.now();
  let lastProgress = 0;

  function playSafe(video) {
    if (!video) return;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }

  function goToSlide(nextIndex) {
    const normalized = (nextIndex + slides.length) % slides.length;
    activeIndex = normalized;
    slideStartedAt = performance.now();
    lastProgress = 0;

    videoEls.forEach((vid, i) => {
      const isCurrent = i === activeIndex;
      vid.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
        playSafe(vid);
      } else {
        vid.pause();
      }
    });

    segmentEls.forEach((seg, i) => {
      seg.classList.toggle('is-active', i === activeIndex);
      seg.classList.toggle('is-complete', i < activeIndex);
      seg.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
      if (i < activeIndex) {
        fillEls[i].style.transform = 'scaleX(1)';
      } else {
        fillEls[i].style.transform = 'scaleX(0)';
      }
    });
  }

  segmentEls.forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(idx);
    });
  });

  playSafe(videoEls[0]);

  function tick(now) {
    const activeVideo = videoEls[activeIndex];
    const activeFill = fillEls[activeIndex];
    const slideConfig = slides[activeIndex];

    let ratio = 0;
    const hasDuration =
      activeVideo &&
      Number.isFinite(activeVideo.duration) &&
      activeVideo.duration > 0.5;

    if (hasDuration && !activeVideo.paused) {
      ratio = activeVideo.currentTime / activeVideo.duration;
      if (lastProgress > 0.85 && ratio < 0.15) {
        goToSlide(activeIndex + 1);
        window.requestAnimationFrame(tick);
        return;
      }
    } else {
      ratio = (now - slideStartedAt) / (slideConfig.fallbackDurationMs || 10000);
    }

    const clamped = Math.max(0, Math.min(1, ratio));
    lastProgress = clamped;

    if (activeFill) {
      activeFill.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }

    if (clamped >= 0.996) {
      goToSlide(activeIndex + 1);
    }

    window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
}

/* --- 2. Minimal Silky Preloader (plays on EVERY load & refresh) --- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const barFill = document.getElementById('preloaderBar');
  const percentEl = document.getElementById('preloaderPercent');

  const revealHero = () => {
    document.body.classList.remove('is-preloading');
    document.body.classList.add('is-ready');
  };

  if (!preloader) {
    revealHero();
    return;
  }

  requestAnimationFrame(() => {
    preloader.classList.add('is-playing');
  });

  const duration = 1250;
  const startTime = performance.now();
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function tick(now) {
    const rawProgress = Math.min((now - startTime) / duration, 1);
    const eased = easeOutCubic(rawProgress);
    const pct = Math.round(eased * 100);

    if (barFill) {
      barFill.style.transform = `scaleX(${eased.toFixed(4)})`;
    }
    if (percentEl) {
      percentEl.textContent = `${pct}%`;
    }

    if (rawProgress < 1) {
      window.requestAnimationFrame(tick);
      return;
    }

    window.setTimeout(() => {
      preloader.classList.add('is-leaving');
      revealHero();

      window.setTimeout(() => {
        preloader.classList.add('is-skipped');
      }, 900);
    }, 100);
  }

  window.requestAnimationFrame(tick);
}

/* --- Shared Card Builder --- */
function createProjectCard(project, openLightbox, options = {}) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = `project-card project-card--${project.aspect}`;
  card.setAttribute('data-cursor', 'PLAY');
  if (options.reveal) {
    card.setAttribute('data-reveal', '');
  }
  card.setAttribute('aria-label', `Play ${project.title} — ${project.category}`);

  const hasYouTube = isValidYouTubeId(project.youtubeId);
  const ytId = hasYouTube ? project.youtubeId.trim() : '';
  const posterSrc = project.poster
    ? project.poster
    : hasYouTube
      ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`
      : '';

  const mediaMarkup = posterSrc
    ? `<img src="${posterSrc}" alt="${project.title} — ${project.category}" class="project-card__media" loading="lazy">`
    : `<div class="project-card__poster" aria-hidden="true">
         <span class="project-card__play-mark">
           <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
             <polygon points="3.5,2 11.5,7 3.5,12"/>
           </svg>
         </span>
         <span class="project-card__poster-label">${project.category}</span>
       </div>`;

  card.innerHTML = `
    <div class="project-card__frame">
      <span class="project-card__index" aria-hidden="true">${project.index}</span>
      ${mediaMarkup}
    </div>
    <div class="project-card__info">
      <span class="project-card__title">${project.title}</span>
      <span class="project-card__meta">
        <span>${project.category}</span>
        <span class="coral-dot" aria-hidden="true">·</span>
        <span>${project.aspect === 'portrait' ? '9:16' : '16:9'}</span>
      </span>
    </div>
  `;

  if (hasYouTube && !project.poster) {
    const img = card.querySelector('.project-card__media');
    attachYouTubeThumbnailFallback(img, ytId);
  }

  card.addEventListener('click', () => {
    openLightbox(project);
  });

  return card;
}

/* --- 3. Selected Work 1 -> 2 -> 3 Grid (Home Page) --- */
function initWorkGrid(openLightbox) {
  const container = document.getElementById('workRows');
  const countEl = document.getElementById('workCount');
  if (!container) return;

  if (countEl && projects.length > 0) {
    countEl.textContent = `${projects[0].index} — ${projects[projects.length - 1].index}`;
  }

  const rowOrder = [];
  const rowMap = new Map();

  projects.forEach((project) => {
    if (!rowMap.has(project.rowGroup)) {
      rowMap.set(project.rowGroup, []);
      rowOrder.push(project.rowGroup);
    }
    rowMap.get(project.rowGroup).push(project);
  });

  rowOrder.forEach((rowKey) => {
    const items = rowMap.get(rowKey);
    const rowEl = document.createElement('div');
    const isPortrait = items[0].aspect === 'portrait';

    if (items.length === 1) {
      rowEl.className = 'work-row work-row--wide';
    } else if (items.length === 3 && isPortrait) {
      rowEl.className = 'work-row work-row--trio-portrait';
    } else {
      rowEl.className = 'work-row work-row--pair-landscape';
    }

    items.forEach((project) => {
      const card = createProjectCard(project, openLightbox, { reveal: true });
      rowEl.appendChild(card);
    });

    container.appendChild(rowEl);
  });
}

/* --- 3b. Filterable Portfolio Archive Grid (portfolio.html) --- */
function initPortfolioPage(openLightbox) {
  const grid = document.getElementById('portfolioGrid');
  const filtersEl = document.getElementById('portfolioFilters');
  const countEl = document.getElementById('portfolioCount');
  if (!grid || !filtersEl) return;

  function render(filter) {
    const list =
      filter === 'All'
        ? projects
        : projects.filter((p) => p.filterGroup === filter);

    grid.innerHTML = '';

    list.forEach((project, idx) => {
      const card = createProjectCard(project, openLightbox, { reveal: false });
      card.style.animationDelay = `${(idx * 0.06).toFixed(2)}s`;
      grid.appendChild(card);
    });

    if (countEl) {
      const num = String(list.length).padStart(2, '0');
      countEl.textContent = `${num} ${list.length === 1 ? 'FILM' : 'FILMS'}`;
    }
  }

  const buttons = filtersEl.querySelectorAll('.portfolio__filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'All';
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      render(filter);
    });
  });

  render('All');
}

/* --- 4. Full-Screen YouTube Lightbox Player --- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const playerWrap = document.getElementById('lightboxPlayerWrap');
  const embedEl = document.getElementById('lightboxEmbed');
  const indexEl = document.getElementById('lightboxIndex');
  const titleEl = document.getElementById('lightboxTitle');
  const categoryEl = document.getElementById('lightboxCategory');

  if (!lightbox || !embedEl) {
    return { open: () => {}, close: () => {} };
  }

  let isOpen = false;

  function open(project) {
    isOpen = true;
    document.body.classList.add('is-lightbox-open');
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');

    if (playerWrap) {
      playerWrap.classList.toggle('lightbox__player-wrap--portrait', project.aspect === 'portrait');
    }

    if (indexEl) indexEl.textContent = project.index;
    if (titleEl) titleEl.textContent = project.title;
    if (categoryEl) categoryEl.textContent = project.category;

    embedEl.innerHTML = '';

    if (isValidYouTubeId(project.youtubeId)) {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${project.youtubeId.trim()}?autoplay=1&rel=0&modestbranding=1`;
      iframe.title = `${project.title} — Blue Hour Films`;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      embedEl.appendChild(iframe);
    } else {
      embedEl.innerHTML = `
        <div class="lightbox__placeholder">
          <span class="lightbox__placeholder-kicker">YouTube Embed Ready</span>
          <p class="lightbox__placeholder-text">
            Paste the 11-character YouTube video ID for <strong>${project.title}</strong> into <code>projects</code> in <code>main.js</code> to play it here.
          </p>
        </div>
      `;
    }
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-lightbox-open');
    // Destroy iframe immediately so audio stops cleanly
    embedEl.innerHTML = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);

  window.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') {
      close();
    }
  });

  return { open, close };
}

/* --- 5. Scroll Reveals (IntersectionObserver) --- */
function initScrollReveals() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  targets.forEach((el) => observer.observe(el));
}

/* --- 6. Crisp Custom Cursor (Desktop Only) --- */
function initCustomCursor() {
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isNoHover = window.matchMedia('(hover: none)').matches;
  if (isCoarsePointer || isNoHover) return;

  const cursor = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const label = document.getElementById('cursorLabel');
  if (!cursor || !dot || !ring || !label) return;

  document.body.classList.add('has-custom-cursor');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let isVisible = false;

  const ringLerp = 0.45;

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      if (!isVisible) {
        isVisible = true;
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        cursor.classList.add('is-visible');
      }

      const target = e.target.closest('[data-cursor]');
      if (target) {
        const text = target.getAttribute('data-cursor') || '';
        if (label.textContent !== text) label.textContent = text;
        cursor.classList.toggle('is-active', text.length > 0);
      } else {
        cursor.classList.remove('is-active');
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    isVisible = false;
    cursor.classList.remove('is-visible');
  });

  function animateRing() {
    ringX += (mouseX - ringX) * ringLerp;
    ringY += (mouseY - ringY) * ringLerp;
    ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
    window.requestAnimationFrame(animateRing);
  }

  window.requestAnimationFrame(animateRing);
}

/* --- 7. Navbar Scrim, Hero Fade, Twin-Reel Spin & Clapperboard Tilt --- */
function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  const hero = document.getElementById('hero');
  const heroContent = document.getElementById('heroContent');
  const reelLeft = document.getElementById('cameraReelLeft');
  const reelRight = document.getElementById('cameraReelRight');
  const aboutSection = document.getElementById('about');
  const clapperArm = document.getElementById('clapperArm');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentScroll = window.scrollY || 0;
  let targetScroll = currentScroll;
  let rafId = null;

  function syncNavbar(scrollY) {
    if (!navbar) return;
    const threshold = hero ? Math.max(80, hero.offsetHeight - 120) : 40;
    navbar.classList.toggle('is-scrolled', scrollY > threshold);
  }

  function applyReelRotation(scrollY) {
    if (!reelLeft && !reelRight) return;
    const angle = scrollY * 0.22;
    const transform = `rotate(${angle.toFixed(2)}deg)`;
    if (reelLeft) reelLeft.style.transform = transform;
    if (reelRight) reelRight.style.transform = transform;
  }

  function applyClapperTilt() {
    if (!aboutSection || !clapperArm) return;
    const rect = aboutSection.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    // Stay wide open (-30deg) until rect.top hits 45% of viewport height,
    // then clap smoothly closed (0deg) as it reaches the top edge (0).
    const raw = (vh * 0.45 - rect.top) / (vh * 0.45);
    const progress = Math.max(0, Math.min(1, raw));
    const eased = 1 - Math.pow(1 - progress, 2.5);
    const tilt = -30 + eased * 30;
    clapperArm.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
  }

  function update() {
    const vwH = window.innerHeight || 800;
    currentScroll += (targetScroll - currentScroll) * 0.16;

    syncNavbar(targetScroll);

    if (!prefersReducedMotion) {
      if (hero && heroContent) {
        const heroHeight = hero.offsetHeight || vwH;
        const clamped = Math.max(0, Math.min(currentScroll, heroHeight));
        const progress = clamped / heroHeight;

        const textY = -(clamped * 0.12);
        const textOpacity = Math.max(0, 1 - progress * 1.35);
        heroContent.style.transform = `translate3d(0, ${textY.toFixed(2)}px, 0)`;
        heroContent.style.opacity = textOpacity.toFixed(3);
      }

      // Spin both twin camera reels smoothly clockwise down / counter-clockwise up
      applyReelRotation(currentScroll);

      // Gentle hinged tilt on Dhruv section clapperboard arm
      applyClapperTilt();
    }

    if (Math.abs(targetScroll - currentScroll) > 0.25) {
      rafId = window.requestAnimationFrame(update);
    } else {
      rafId = null;
    }
  }

  function onScroll() {
    targetScroll = window.scrollY || 0;
    syncNavbar(targetScroll);
    if (!rafId) {
      rafId = window.requestAnimationFrame(update);
    }
  }

  syncNavbar(targetScroll);
  if (!prefersReducedMotion) {
    applyReelRotation(currentScroll);
    applyClapperTilt();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

/* --- Boot --- */
document.addEventListener('DOMContentLoaded', () => {
  initHeroCarousel();
  initPreloader();
  const lightbox = initLightbox();
  initWorkGrid(lightbox.open);
  initPortfolioPage(lightbox.open);
  initScrollReveals();
  initCustomCursor();
  initScrollEffects();
});
