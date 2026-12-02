/* Hero showreel: muted looping autoplay, custom controls, "watch with sound" mode, graceful fallback. */
(function () {
  const { $, fmtTime, site } = window.KJ;

  KJ.initHero = function () {
    const hero = $('#hero'), video = $('#reel-video'), fallback = $('#reel-fallback');
    const playBtn = $('#reel-play'), soundBtn = $('#reel-sound'), fullBtn = $('#reel-full');
    const scrub = $('#reel-scrub'), tc = $('#reel-tc'), watchBtn = $('#reel-watch'), label = $('#hud-label');
    const cfg = site.showreel || {};
    let userPaused = false, scrubbing = false;

    if (label && cfg.label) label.textContent = cfg.label;

    const showFallback = (why) => {
      if (cfg.poster) fallback.style.backgroundImage = `url("${cfg.poster}")`;
      fallback.hidden = false;
      if (why) fallback.firstElementChild.textContent = why;
      [playBtn, soundBtn, fullBtn, watchBtn, scrub].forEach((b) => b && (b.disabled = true));
      watchBtn.hidden = true;
    };
    if (!cfg.src) return showFallback('Showreel unavailable — set it in content/site.config.js');

    if (cfg.poster) video.poster = cfg.poster;
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    video.preload = KJ.saveData ? 'metadata' : 'auto';
    video.src = cfg.src;
    video.addEventListener('error', () => showFallback(), { once: true });

    const syncPlay = () => { playBtn.classList.toggle('is-paused', video.paused); playBtn.setAttribute('aria-label', video.paused ? 'Play showreel' : 'Pause showreel'); };
    const syncSound = () => { const on = !video.muted; soundBtn.setAttribute('aria-pressed', String(on)); soundBtn.setAttribute('aria-label', on ? 'Mute showreel' : 'Unmute showreel'); };
    const syncTime = () => {
      const d = video.duration || 0;
      if (!scrubbing && d) { scrub.value = Math.round((video.currentTime / d) * 1000); scrub.style.setProperty('--p', (video.currentTime / d) * 100 + '%'); }
      tc.textContent = fmtTime(video.currentTime) + ' / ' + fmtTime(d);
    };

    video.addEventListener('play', syncPlay); video.addEventListener('pause', syncPlay);
    video.addEventListener('volumechange', syncSound);
    video.addEventListener('timeupdate', syncTime); video.addEventListener('loadedmetadata', syncTime);
    syncPlay(); syncSound();

    const play = () => video.play().catch(() => { syncPlay(); });

    // Respect reduced-motion: no ambient autoplay; the visitor can still press play.
    if (KJ.reduceMotion) { video.autoplay = false; video.pause(); userPaused = true; } else { play(); }

    playBtn.addEventListener('click', () => { if (video.paused) { userPaused = false; play(); } else { userPaused = true; video.pause(); } });
    soundBtn.addEventListener('click', () => { video.muted = !video.muted; if (!video.muted && video.paused) play(); });

    scrub.addEventListener('input', () => { scrubbing = true; const d = video.duration || 0; video.currentTime = (scrub.value / 1000) * d; scrub.style.setProperty('--p', scrub.value / 10 + '%'); });
    scrub.addEventListener('change', () => { scrubbing = false; });
    scrub.addEventListener('pointerup', () => { scrubbing = false; });

    fullBtn.addEventListener('click', () => {
      if (video.webkitEnterFullscreen && !video.requestFullscreen) return video.webkitEnterFullscreen(); // iOS
      (video.requestFullscreen || video.webkitRequestFullscreen).call(video);
    });

    // "Watch with sound": the text steps aside, the reel restarts with audio (user gesture → allowed).
    const setWatching = (on) => {
      hero.classList.toggle('is-watching', on);
      watchBtn.textContent = on ? 'Back to intro' : 'Watch with sound';
      watchBtn.setAttribute('aria-pressed', String(on));
      if (on) { video.currentTime = 0; video.muted = false; userPaused = false; play(); if (hero.getBoundingClientRect().top < -40) hero.scrollIntoView({ block: 'start', behavior: KJ.reduceMotion ? 'auto' : 'smooth' }); }
      else { video.muted = true; }
    };
    watchBtn.addEventListener('click', () => setWatching(!hero.classList.contains('is-watching')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hero.classList.contains('is-watching') && !document.querySelector('dialog[open]')) setWatching(false); });

    // Save battery/CPU: pause when scrolled away, resume if the visitor didn't pause it.
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) video.pause();
      else if (!userPaused) play();
    }, { threshold: 0.12 }).observe(hero);

    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else if (!userPaused && hero.getBoundingClientRect().bottom > 0) play(); });
  };
})();
