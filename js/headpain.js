(() => {
  'use strict';
  const section = document.getElementById('headpain-studio');
  const video = document.getElementById('hp-video');
  const watch = document.getElementById('hp-watch');
  if (!section || !video || !watch) return;

  // Only the public Reasonance Lab feature is measured. No studio or case data.
  const id = section.dataset.ga4Id || '';
  const enabled = /^G-[A-Z0-9]{6,15}$/.test(id);
  const preference = 'reasonance-headpain-analytics-v1';
  const blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let permission = '';
  let initialized = false;
  let shown = false;
  let counted = false;
  try { permission = localStorage.getItem(preference) || ''; } catch {}
  const allowed = () => enabled && !blocked && permission === 'yes';
  const location = 'https://reasonance.az/#headpain-studio';
  const gtag = function () { window.dataLayer.push(arguments); };

  function track(name, params = {}) {
    if (!allowed()) return;
    if (!initialized) {
      initialized = true;
      window.dataLayer = window.dataLayer || [];
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      gtag('js', new Date());
      gtag('config', id, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: location, page_referrer: '', page_title: 'Reasonance Lab | HeadPain Studio'
      });
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(tag);
    }
    gtag('event', name, { send_to: id, project: 'headpain_studio', ...params });
  }

  function countView() {
    if (!shown || counted || document.hidden || !allowed()) return;
    counted = true;
    track('headpain_view');
  }

  if (enabled && !blocked) {
    const choice = section.querySelector('.hp-privacy');
    const prompt = choice.querySelector('.hp-prompt');
    const edit = choice.querySelector('.hp-edit');
    function renderChoice() {
      prompt.hidden = ['yes', 'no'].includes(permission);
      edit.hidden = !prompt.hidden;
      edit.textContent = (allowed() ? 'Analytics on' : 'Analytics off') + ' · Change';
    }
    renderChoice();
    choice.hidden = false;
    edit.addEventListener('click', () => {
      edit.hidden = true;
      prompt.hidden = false;
      prompt.querySelector('button').focus({preventScroll: true});
    });
    prompt.addEventListener('click', e => {
      const target = e.target.closest('[data-choice]');
      if (!target) return;
      permission = target.dataset.choice;
      try { localStorage.setItem(preference, permission); } catch {}
      window['ga-disable-' + id] = !allowed();
      if (initialized) gtag('consent', 'update', {analytics_storage: allowed() ? 'granted' : 'denied'});
      renderChoice();
      edit.focus({preventScroll: true});
      countView();
    });
    document.addEventListener('visibilitychange', countView);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        shown = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.3;
        countView();
        if (counted) observer.disconnect();
      }, {threshold: [0, 0.3]});
      observer.observe(section);
    }
    document.querySelectorAll('[data-hp]').forEach(link => {
      const name = {app: 'headpain_open', code: 'headpain_code', tour: 'headpain_tour_link'}[link.dataset.hp];
      if (name) link.addEventListener('click', () => track(name, {placement: link.dataset.position}));
    });
  }

  // Keep the MP4 as a working link without JavaScript. Request it only on play.
  const error = section.querySelector('.hp-error');
  watch.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    watch.hidden = true;
    error.hidden = true;
    video.hidden = false;
    video.poster = watch.querySelector('img').src;
    video.src = watch.href;
    video.focus({preventScroll: true});
    video.play().catch(() => { /* Native controls remain available. */ });
  });
  video.addEventListener('error', () => {
    video.hidden = true;
    watch.hidden = false;
    error.hidden = false;
  });

  // The media element retains played ranges across replays. Count each
  // playback milestone once per page so replaying can't inflate completion.
  let started = false;
  let completed = false;
  let milestone = 25;
  video.addEventListener('playing', () => {
    if (started) return;
    started = true;
    track('headpain_video_start');
  });
  video.addEventListener('timeupdate', () => {
    if (!started || video.seeking || !Number.isFinite(video.duration) || video.duration <= 0) return;
    let seconds = 0;
    for (let i = 0; i < video.played.length; i++) seconds += video.played.end(i) - video.played.start(i);
    while (milestone <= 75 && 100 * seconds / video.duration >= milestone) {
      track('headpain_video_progress', {video_percent: milestone});
      milestone += 25;
    }
  });
  video.addEventListener('ended', () => {
    if (completed || !started) return;
    completed = true;
    track('headpain_video_complete');
  });
})();
