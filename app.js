(() => {
  'use strict';
  const config = window.INVITATION;
  const $ = id => document.getElementById(id);
  const envelope = $('envelope');
  const main = $('invitation');
  const openButton = $('open-invitation');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let opening = false;
  let timers = [];
  let toastTimer;
  let observer;
  const hero = $('home');
  let heroVisible = false;
  function syncAmbientMotion() {
    hero.classList.toggle('motion-active', heroVisible && document.body.classList.contains('opened') && !document.hidden && !reduceMotion.matches);
  }
  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting;
      syncAmbientMotion();
    });
    heroObserver.observe(hero);
  }
  document.addEventListener('visibilitychange', syncAmbientMotion);
  reduceMotion.addEventListener('change', syncAmbientMotion);

  const crewDock = $('birthday-crew');
  const crewMessage = $('crew-message');
  const joinParty = $('join-party');
  const crewPeople = [...crewDock.querySelectorAll('.crew-person')];
  const scenes = [
    { el: hero, name: 'hello', message: '嗨！三位壽星來接你了' },
    { el: $('letter'), name: 'dance', message: '生日快樂！先跳一支舞' },
    { el: $('details'), name: 'walk', message: '跟著我們，到碼頭集合' },
    { el: $('dresscode'), name: 'style', message: '穿上全白，一起亮相' },
    { el: document.querySelector('.closing'), name: 'cheer', message: '快到囉！一起加入派對' }
  ];
  let crewFrame = 0;
  function renderCrew() {
    crewFrame = 0;
    if (!document.body.classList.contains('opened') || document.hidden) return;
    const viewport = window.innerHeight;
    const finaleRect = joinParty.getBoundingClientRect();
    const atFinale = finaleRect.top < viewport * .88 && finaleRect.bottom > 0;
    crewDock.classList.toggle('at-finale', atFinale);
    joinParty.classList.toggle('in-view', atFinale);
    let current = scenes[0];
    for (const scene of scenes) {
      if (scene.el.getBoundingClientRect().top <= viewport * .5) current = scene;
    }
    if (crewDock.dataset.scene !== current.name) {
      crewDock.dataset.scene = current.name;
      crewMessage.textContent = current.message;
    }
    if (reduceMotion.matches || atFinale) return;
    const phase = window.scrollY / 110;
    crewPeople.forEach((person, i) => {
      person.style.setProperty('--travel-y', `${Math.sin(phase + i * 1.5) * 5}px`);
      person.style.setProperty('--travel-angle', `${Math.cos(phase + i) * 3}deg`);
    });
  }
  function scheduleCrew() {
    if (!crewFrame) crewFrame = requestAnimationFrame(renderCrew);
  }
  window.addEventListener('scroll', scheduleCrew, { passive: true });
  window.addEventListener('resize', scheduleCrew);
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('page-away', document.hidden);
    scheduleCrew();
  });
  reduceMotion.addEventListener('change', scheduleCrew);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleCrew).observe(main);

  document.querySelectorAll('[data-text]').forEach(el => {
    const value = config[el.dataset.text];
    if (typeof value === 'string') el.textContent = value;
  });
  const eventDate = new Date(config.start);
  if (!Number.isNaN(eventDate.getTime())) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(eventDate).map(part => [part.type, part.value]));
    const format = options => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', ...options }).format(eventDate).toUpperCase();
    $('cover-date').textContent = parts.day + ' ' + format({ month: 'long' }) + ' ' + parts.year;
    $('hero-month').textContent = format({ month: 'short' });
    $('hero-day').textContent = parts.day;
    $('hero-year').textContent = $('detail-year').textContent = parts.year;
    $('hero-weekday').textContent = $('detail-weekday').textContent = format({ weekday: 'long' });
    $('detail-date').textContent = parts.month + '.' + parts.day;
    const hour = Number(parts.hour);
    $('detail-time').textContent = (hour >= 18 ? '晚上 ' : hour >= 12 ? '下午 ' : '上午 ') + (hour % 12 || 12) + ':' + parts.minute;
    document.querySelector('.footer-date').textContent = parts.day + ' ' + format({ month: 'short' }) + ' ' + parts.year + ' · ' + config.venue;
    document.title = 'A Night on the Water｜' + config.title;
  }
  $('map-link').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.venue);
  if (config.rsvpUrl) {
    try {
      const url = new URL(config.rsvpUrl);
      if (url.protocol === 'https:') { $('rsvp').href = url.href; $('rsvp').hidden = false; }
    } catch { /* Invalid or empty links stay hidden. */ }
  }

  function observeReveals() {
    if (!('IntersectionObserver' in window) || reduceMotion.matches) return;
    main.classList.add('js-reveal');
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.10 });
    main.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  function showInvitation() {
    envelope.classList.add('dismissed');
    envelope.setAttribute('inert', '');
    envelope.setAttribute('aria-hidden', 'true');
    main.removeAttribute('inert');
    main.removeAttribute('aria-hidden');
    document.body.classList.add('opened');
    scheduleCrew();
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
    $('replay').focus({ preventScroll: true });
    syncAmbientMotion();
    opening = false;
  }

  openButton.addEventListener('click', () => {
    if (opening) return;
    timers.forEach(clearTimeout);
    timers = [];
    opening = true;
    openButton.disabled = true;
    if (reduceMotion.matches) { showInvitation(); return; }
    envelope.classList.add('unsealing');
    timers.push(setTimeout(() => envelope.classList.add('unfolding'), 120));
    timers.push(setTimeout(() => envelope.classList.add('releasing'), 500));
    timers.push(setTimeout(showInvitation, 1100));
  });

  $('replay').addEventListener('click', () => {
    timers.forEach(clearTimeout);
    timers = [];
    observer?.disconnect();
    main.classList.remove('js-reveal');
    main.querySelectorAll('.visible').forEach(el => el.classList.remove('visible'));
    envelope.className = 'envelope';
    envelope.removeAttribute('inert');
    envelope.removeAttribute('aria-hidden');
    main.setAttribute('inert', '');
    main.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('opened');
    joinParty.classList.remove('in-view');
    syncAmbientMotion();
    window.scrollTo({ top: 0, behavior: 'instant' });
    openButton.disabled = false;
    opening = false;
    openButton.focus({ preventScroll: true });
  });

  function toast(message) {
    clearTimeout(toastTimer);
    $('toast').textContent = message;
    $('toast').classList.add('show');
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 4200);
  }

  // A timed event with no invented end time. RFC 5545 escaping and UTF-8 line folding.
  const icsEscape = value => String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const utcStamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  function foldLine(line) {
    let length = 0, output = '';
    const encoder = new TextEncoder();
    for (const character of line) {
      const bytes = encoder.encode(character).length;
      if (length + bytes > 75) { output += '\r\n '; length = 1; }
      output += character; length += bytes;
    }
    return output;
  }
  function downloadFile(name, contents, mime) {
    const url = URL.createObjectURL(new Blob([contents], { type: mime }));
    const link = document.createElement('a');
    link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  $('calendar').addEventListener('click', () => {
    const start = new Date(config.start);
    if (Number.isNaN(start.getTime())) { toast('活動日期尚未設定完成。'); return; }
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YDJ//Birthday Invitation//ZH-TW', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:ydj-' + utcStamp(start) + '@invitation.local', 'DTSTAMP:' + utcStamp(new Date()), 'DTSTART:' + utcStamp(start), 'SUMMARY:' + icsEscape(config.hosts + '｜' + config.title), 'LOCATION:' + icsEscape(config.venue), 'DESCRIPTION:' + icsEscape(config.description), 'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR'];
    downloadFile('yacht-birthday-2027.ics', lines.map(foldLine).join('\r\n') + '\r\n', 'text/calendar;charset=utf-8');
    toast('行事曆檔已準備好，請開啟並儲存活動。');
  });

  $('share').addEventListener('click', async () => {
    if (!/^https?:$/.test(location.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      toast('網站上線後，就能分享這份邀請函連結。'); return;
    }
    const url = new URL(location.pathname, location.origin);
    // A new share URL lets preview services fetch the corrected host names.
    url.searchParams.set('share', '20261128');
    const data = { title: config.title, text: config.hosts + ' 邀請你一起上船！', url: url.href };
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url.href); toast('邀請函連結已複製。'); }
      else toast('請從瀏覽器網址列複製邀請函連結。');
    } catch (error) { if (error.name !== 'AbortError') toast('請從瀏覽器選單分享這份邀請函。'); }
  });

  function updateCountdown() {
    const remaining = new Date(config.start).getTime() - Date.now();
    if (!Number.isFinite(remaining)) { $('countdown-wrap').hidden = true; return; }
    if (remaining <= 0) {
      $('countdown-label').textContent = '這個夜晚，因你而精彩。';
      $('countdown').hidden = true;
      return;
    }
    const totalMinutes = Math.floor(remaining / 60000);
    $('days').textContent = String(Math.floor(totalMinutes / 1440)).padStart(2, '0');
    $('hours').textContent = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
    $('minutes').textContent = String(totalMinutes % 60).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCountdown(); });
})();
