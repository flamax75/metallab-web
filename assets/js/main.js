(() => {
  'use strict';

  const body = document.body;
  const intro = document.querySelector('#intro');
  const video = document.querySelector('#intro-video');
  const introStatus = document.querySelector('#intro-status');
  const skipIntro = document.querySelector('#intro-skip');
  const menuButton = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#main-nav');
  const header = document.querySelector('#site-header');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const introBackground = [document.querySelector('.site-header'), document.querySelector('main'), document.querySelector('.site-footer')].filter(Boolean);
  const menuBackground = [document.querySelector('main'), document.querySelector('.site-footer'), document.querySelector('.floating-actions'), document.querySelector('.install-prompt')].filter(Boolean);
  let assembleVisibleTitles = () => {};

  if (body.classList.contains('intro-active')) introBackground.forEach((element) => { element.inert = true; });

  const safelyGet = (key) => {
    try { return sessionStorage.getItem(key); } catch { return null; }
  };
  const safelySet = (key, value) => {
    try { sessionStorage.setItem(key, value); } catch { /* Storage can be disabled. */ }
  };

  function finishIntro() {
    if (!intro || intro.classList.contains('is-leaving')) return;
    safelySet('metallab-intro-seen', '1');
    intro.classList.add('is-leaving');
    body.classList.remove('intro-active');
    introBackground.forEach((element) => { element.inert = false; });
    window.setTimeout(assembleVisibleTitles, 80);
    window.setTimeout(() => {
      intro.hidden = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }, reducedMotion ? 20 : 850);
    if (deferredInstallPrompt || isIos) window.setTimeout(showInstallPrompt, 1400);
  }

  function selectVideoSource() {
    const portrait = window.matchMedia('(orientation: portrait)').matches;
    const compact = window.matchMedia('(max-width: 767px)').matches;
    return portrait || compact ? 'assets/video/intro-mobile.mp4' : 'assets/video/intro-desktop.mp4';
  }

  async function startIntro() {
    if (!intro || !video || safelyGet('metallab-intro-seen') === '1' || reducedMotion) {
      if (intro) intro.hidden = true;
      body.classList.remove('intro-active');
      introBackground.forEach((element) => { element.inert = false; });
      return;
    }

    video.src = selectVideoSource();
    video.addEventListener('ended', finishIntro, { once: true });
    video.addEventListener('error', finishIntro, { once: true });
    video.addEventListener('playing', () => { introStatus.textContent = ''; }, { once: true });
    const playbackGuard = window.setTimeout(finishIntro, 5000);
    video.addEventListener('playing', () => window.clearTimeout(playbackGuard), { once: true });
    try {
      await video.play();
    } catch {
      finishIntro();
    }
  }

  skipIntro?.addEventListener('click', finishIntro);
  startIntro();

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    menuBackground.forEach((element) => { element.inert = open; });
    if (open) nav.querySelector('a')?.focus();
  }

  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      menuButton.focus();
    }
    if (event.key === 'Tab' && body.classList.contains('menu-open')) {
      const focusable = [menuButton, ...[...nav.querySelectorAll('a')].filter((link) => !link.closest('[hidden]'))];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const assemblyTitles = [...document.querySelectorAll('.assembly-title')];
  const scatterPattern = [
    [-34, -26, -8], [22, 38, 6], [42, -18, 9], [-18, 46, -5],
    [30, 24, 7], [-42, 12, -9], [14, -42, 5], [-28, 30, 8]
  ];

  function splitTitleIntoLetters(title) {
    const accessibleClone = title.cloneNode(true);
    accessibleClone.querySelectorAll('br').forEach((lineBreak) => lineBreak.replaceWith(' '));
    const accessibleText = accessibleClone.textContent.replace(/\s+/g, ' ').trim();
    let letterIndex = 0;

    function processNode(node) {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const fragment = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.append(document.createTextNode(' '));
              return;
            }
            const word = document.createElement('span');
            word.className = 'title-word';
            word.setAttribute('aria-hidden', 'true');
            [...part].forEach((character) => {
              const letter = document.createElement('span');
              const [x, y, rotation] = scatterPattern[letterIndex % scatterPattern.length];
              letter.className = 'title-letter';
              letter.style.setProperty('--letter-index', letterIndex);
              letter.style.setProperty('--scatter-x', `${x}px`);
              letter.style.setProperty('--scatter-y', `${y}px`);
              letter.style.setProperty('--scatter-r', `${rotation}deg`);
              letter.textContent = character;
              word.append(letter);
              letterIndex += 1;
            });
            fragment.append(word);
          });
          child.replaceWith(fragment);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          processNode(child);
        }
      });
    }

    title.setAttribute('aria-label', accessibleText);
    processNode(title);
  }

  assemblyTitles.forEach(splitTitleIntoLetters);

  if ('IntersectionObserver' in window && !reducedMotion) {
    const titleObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.18 && !body.classList.contains('intro-active')) {
          entry.target.classList.add('is-assembled');
        } else if (!entry.isIntersecting) {
          entry.target.classList.remove('is-assembled');
        }
      });
    }, { threshold: [0, 0.18, 0.55], rootMargin: '-3% 0px -3% 0px' });
    assemblyTitles.forEach((title) => titleObserver.observe(title));
    assembleVisibleTitles = () => {
      assemblyTitles.forEach((title) => {
        const bounds = title.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) title.classList.add('is-assembled');
      });
    };
  } else {
    assemblyTitles.forEach((title) => title.classList.add('is-assembled'));
  }

  const words = [...document.querySelectorAll('.rotating-word')];
  words.forEach((word) => {
    const text = word.textContent;
    word.textContent = '';
    [...text].forEach((character, index) => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.style.setProperty('--i', index);
      const [x, y, rotation] = scatterPattern[index % scatterPattern.length];
      span.style.setProperty('--scatter-x', `${x * .7}px`);
      span.style.setProperty('--scatter-y', `${y * .7}px`);
      span.style.setProperty('--scatter-r', `${rotation}deg`);
      span.textContent = character === ' ' ? '\u00a0' : character;
      word.append(span);
    });
  });
  if (words.length > 1 && !reducedMotion) {
    let activeWord = 0;
    window.setInterval(() => {
      words[activeWord].classList.remove('is-active');
      activeWord = (activeWord + 1) % words.length;
      words[activeWord].classList.add('is-active');
    }, 2500);
  }

  document.querySelector('#current-year').textContent = String(new Date().getFullYear());

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
  }

  const installPrompt = document.querySelector('#install-prompt');
  const installButton = document.querySelector('#install-button');
  const installHelp = document.querySelector('#install-help');
  const installLater = document.querySelector('#install-later');
  const installClose = document.querySelector('#install-close');
  let deferredInstallPrompt = null;

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const dismissedInstall = (() => {
    try { return localStorage.getItem('metallab-install-dismissed') === '1'; } catch { return false; }
  })();

  function showInstallPrompt() {
    if (!installPrompt || isStandalone || dismissedInstall || body.classList.contains('intro-active')) return;
    installPrompt.hidden = false;
    body.classList.add('install-visible');
  }

  function hideInstallPrompt(remember = false) {
    if (!installPrompt) return;
    installPrompt.hidden = true;
    body.classList.remove('install-visible');
    if (remember) {
      try { localStorage.setItem('metallab-install-dismissed', '1'); } catch { /* Optional preference. */ }
    }
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    window.setTimeout(showInstallPrompt, 1200);
  });

  if (isIos && !isStandalone && !dismissedInstall) {
    installHelp.textContent = 'En Safari, pulsa Compartir y después “Añadir a pantalla de inicio”.';
    installButton.textContent = 'Ver instrucciones';
    window.setTimeout(showInstallPrompt, 1800);
  }

  installButton?.addEventListener('click', async () => {
    if (isIos && !deferredInstallPrompt) {
      installHelp.textContent = 'Pulsa el icono Compartir de Safari y selecciona “Añadir a pantalla de inicio”.';
      return;
    }
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    hideInstallPrompt();
  });
  installLater?.addEventListener('click', () => hideInstallPrompt(true));
  installClose?.addEventListener('click', () => hideInstallPrompt(true));
  window.addEventListener('appinstalled', () => hideInstallPrompt());
})();
