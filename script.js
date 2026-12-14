/* ==========================================================
   DANII — UI Controls, Navigation & Scroll Reveal
   ========================================================== */

const RELEASE_URL = 'https://ditto.fm/unorthodox-danii';

const menuToggle = document.getElementById('menuToggle');
const mobileDrawer = document.getElementById('mobileDrawer');
const shareReleaseBtn = document.getElementById('shareReleaseBtn');
const toastEl = document.getElementById('toast');

let toastTimer = null;

/* ---------- Toast Notification ---------- */
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 3200);
}

/* ---------- Navigation Drawer ---------- */
function setMobileDrawerOpen(isOpen) {
  if (!menuToggle || !mobileDrawer) return;
  mobileDrawer.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
}

if (menuToggle && mobileDrawer) {
  menuToggle.addEventListener('click', () => {
    const isOpen = !mobileDrawer.classList.contains('is-open');
    setMobileDrawerOpen(isOpen);
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setMobileDrawerOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
      setMobileDrawerOpen(false);
      menuToggle.focus();
    }
  });
}

/* ---------- Copy Release Link ---------- */
if (shareReleaseBtn) {
  shareReleaseBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(RELEASE_URL);
      showToast('Copied Unorthodox – EP link');
    } catch (_) {
      showToast(RELEASE_URL);
    }
  });
}

/* ---------- Scroll Reveal Animations ---------- */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Embedded Streaming Player (Spotify & Apple Music) ---------- */
const playerDock = document.getElementById('musicPlayerDock');
const playerKicker = document.getElementById('playerKicker');
const playerTitle = document.getElementById('playerTitle');
const playerStatus = document.getElementById('playerStatus');
const playerFrameWrap = document.getElementById('playerFrameWrap');
const playerDirectLinks = document.getElementById('playerDirectLinks');
const platformButtons = document.querySelectorAll('.platform-switch-btn');
const playTriggers = document.querySelectorAll('.track-play-trigger');

const DEFAULT_CATALOGUE_ITEM = {
  title: 'Unorthodox — Full EP',
  context: 'Unorthodox · EP (2026)',
  kind: 'album',
  spotifyId: '473f4w8ZJTtQn3VvPDmy2e',
  spotifyUrl: 'https://open.spotify.com/album/473f4w8ZJTtQn3VvPDmy2e',
  appleUrl: 'https://music.apple.com/au/album/unorthodox-ep/6840006149',
  appleEmbed: 'https://embed.music.apple.com/au/album/unorthodox-ep/6840006149?theme=dark',
  appleNote: ''
};

let activePlatform = 'spotify';
let activeItem = { ...DEFAULT_CATALOGUE_ITEM };
let isPlayerLoaded = false;

function buildDirectLink(href, label) {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'platform-pill';
  link.textContent = label;
  return link;
}

function updateDirectLinks() {
  if (!playerDirectLinks) return;
  playerDirectLinks.replaceChildren();
  if (activeItem.spotifyUrl) {
    playerDirectLinks.appendChild(buildDirectLink(activeItem.spotifyUrl, 'Open on Spotify ↗'));
  }
  if (activeItem.appleUrl) {
    const appleLabel = activeItem.appleNote ? 'Open EP on Apple Music ↗' : 'Open on Apple Music ↗';
    playerDirectLinks.appendChild(buildDirectLink(activeItem.appleUrl, appleLabel));
  }
}

function renderPlayerPlaceholder() {
  if (!playerFrameWrap) return;
  const box = document.createElement('div');
  box.className = 'player-placeholder';

  const text = document.createElement('p');
  text.className = 'player-placeholder-text';
  text.textContent = 'Player loads only when requested to keep the page fast.';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary btn-sm';
  btn.id = 'loadPlayerBtn';
  btn.textContent = activePlatform === 'spotify' ? 'Load Spotify Player' : 'Load Apple Music Player';
  btn.addEventListener('click', () => {
    const matchingTrigger = Array.from(playTriggers).find(
      (trigger) =>
        trigger.dataset.kind === activeItem.kind &&
        trigger.dataset.spotifyId === activeItem.spotifyId
    );
    syncActiveReleaseIndicators(matchingTrigger || null);
    isPlayerLoaded = true;
    renderPlayer();
  });

  box.append(text, btn);
  playerFrameWrap.replaceChildren(box);
}

function renderPlayerUnavailable(message) {
  if (!playerFrameWrap) return;
  const box = document.createElement('div');
  box.className = 'player-unavailable';

  const text = document.createElement('p');
  text.className = 'player-placeholder-text';
  text.textContent = message;

  box.appendChild(text);

  if (activeItem.spotifyId) {
    const switchBtn = document.createElement('button');
    switchBtn.type = 'button';
    switchBtn.className = 'btn btn-primary btn-sm';
    switchBtn.textContent = 'Switch to Spotify Player';
    switchBtn.addEventListener('click', () => {
      setActivePlatform('spotify');
    });
    box.appendChild(switchBtn);
  }

  playerFrameWrap.replaceChildren(box);
}

function renderPlayer() {
  if (!playerDock || !playerFrameWrap) return;

  if (playerKicker) {
    playerKicker.textContent = `In-Page Streamer · ${activeItem.context}`;
  }
  if (playerTitle) {
    playerTitle.textContent = activeItem.title;
  }

  updateDirectLinks();

  if (!isPlayerLoaded) {
    if (playerStatus) {
      playerStatus.textContent =
        'Select Spotify or Apple Music, or click any track or single below to load the official player.';
    }
    renderPlayerPlaceholder();
    return;
  }

  if (activePlatform === 'spotify') {
    if (!activeItem.spotifyId) {
      if (playerStatus) playerStatus.textContent = 'Spotify embed unavailable for this release.';
      renderPlayerUnavailable('Spotify embed could not be verified for this release.');
      return;
    }

    const embedType = activeItem.kind === 'album' ? 'album' : 'track';
    const iframe = document.createElement('iframe');
    iframe.className = 'player-iframe';
    iframe.src = `https://open.spotify.com/embed/${embedType}/${activeItem.spotifyId}?utm_source=generator&theme=0`;
    iframe.height = embedType === 'album' ? '352' : '152';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.loading = 'lazy';
    iframe.title = `Spotify player for ${activeItem.title}`;

    if (playerStatus) {
      playerStatus.textContent = `Streaming via official Spotify Embed Player (${activeItem.context}).`;
    }
    playerFrameWrap.replaceChildren(iframe);
    return;
  }

  if (!activeItem.appleEmbed) {
    const unavailableMsg =
      activeItem.appleNote || 'This release could not be verified on Apple Music.';
    if (playerStatus) {
      playerStatus.textContent = unavailableMsg;
    }
    renderPlayerUnavailable(unavailableMsg);
    return;
  }

  const isEpEmbed = activeItem.kind === 'album' || Boolean(activeItem.appleNote);
  const iframe = document.createElement('iframe');
  iframe.className = 'player-iframe';
  iframe.src = activeItem.appleEmbed;
  iframe.height = isEpEmbed ? '450' : '175';
  iframe.allow = 'autoplay *; encrypted-media *; fullscreen *; clipboard-write';
  iframe.setAttribute(
    'sandbox',
    'allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'
  );
  iframe.loading = 'lazy';
  iframe.title = `Apple Music player for ${activeItem.title}`;

  if (playerStatus) {
    playerStatus.textContent =
      activeItem.appleNote || `Streaming via official Apple Music Embed Player (${activeItem.context}).`;
  }
  playerFrameWrap.replaceChildren(iframe);
}

function setActivePlatform(platform) {
  activePlatform = platform === 'apple' ? 'apple' : 'spotify';
  platformButtons.forEach((btn) => {
    const isMatch = btn.dataset.platform === activePlatform;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
  });
  renderPlayer();
}

function scrollDockIntoViewIfNeeded() {
  if (!playerDock) return;
  const rect = playerDock.getBoundingClientRect();
  const isOutOfView = rect.top < 88 || rect.bottom > window.innerHeight;
  if (isOutOfView) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    playerDock.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest'
    });
  }
}

platformButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setActivePlatform(btn.dataset.platform);
  });
});

function clearActiveIndicators() {
  document.querySelectorAll('.track-row.is-active').forEach((row) => {
    row.classList.remove('is-active');
    const pill = row.querySelector('.track-play-pill');
    if (pill) pill.textContent = 'Play';
  });
  document.querySelectorAll('.release-card.is-active').forEach((card) => {
    card.classList.remove('is-active');
  });
  document.querySelectorAll('.featured-release.is-playing').forEach((ep) => {
    ep.classList.remove('is-playing');
  });
}

function syncActiveReleaseIndicators(trigger) {
  clearActiveIndicators();
  if (!trigger) return;

  const parentRow = trigger.closest('.track-row');
  if (parentRow) {
    parentRow.classList.add('is-active');
    const pill = parentRow.querySelector('.track-play-pill');
    if (pill) pill.textContent = 'Playing';
  }

  const parentSingle = trigger.closest('.release-card');
  if (parentSingle) {
    parentSingle.classList.add('is-active');
  }

  const parentEp = trigger.closest('.featured-release');
  if (parentEp) {
    parentEp.classList.add('is-playing');
  }
}

playTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => {
    activeItem = {
      title: trigger.dataset.title || DEFAULT_CATALOGUE_ITEM.title,
      context: trigger.dataset.context || DEFAULT_CATALOGUE_ITEM.context,
      kind: trigger.dataset.kind || 'track',
      spotifyId: trigger.dataset.spotifyId || '',
      spotifyUrl: trigger.dataset.spotifyUrl || '',
      appleUrl: trigger.dataset.appleUrl || '',
      appleEmbed: trigger.dataset.appleEmbed || '',
      appleNote: trigger.dataset.appleNote || ''
    };

    syncActiveReleaseIndicators(trigger);

    isPlayerLoaded = true;
    renderPlayer();
    scrollDockIntoViewIfNeeded();
  });
});

renderPlayer();
