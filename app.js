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

  const joinParty = $('join-party');
  const liftStage = document.querySelector('.crew-lift');
  const joinButton = $('rsvp');
  const actors = [...document.querySelectorAll('.scroll-actor')];
  const timeline = window.CrewTimeline;
  let crewFrame = 0, crewDirty = true, crewMetrics, crewPaths;
  const actorParts = actors.map(actor => ({actor,size:actor.querySelector('.crew-size'),turn:actor.querySelector('.crew-turn'),facing:actor.querySelector('.crew-facing'),white:actor.querySelector('.crew-white'),black:actor.querySelector('.crew-black'),spark:actor.querySelector('.wardrobe-spark')}));
  function measureCrew() {
    const mainRect=main.getBoundingClientRect();
    const top=mainRect.top+window.scrollY;
    // Exclude reveal animation transforms from measured content coordinates.
    function box(el) {
      let x=0,y=0,node=el;
      while(node && node!==main){x+=node.offsetLeft||0;y+=node.offsetTop||0;node=node.offsetParent;}
      return {x,y,w:el.offsetWidth,h:el.offsetHeight};
    }
    const yachtRect=document.querySelector('.yacht').getBoundingClientRect();
    const yacht={x:yachtRect.left-mainRect.left,y:yachtRect.top-mainRect.top,w:yachtRect.width,h:yachtRect.height};
    const svgScale=Math.min(yacht.w/560,yacht.h/280);
    const lift=box(liftStage);
    crewMetrics={width:mainRect.width,top,size:Math.min(82,mainRect.width*.18),viewport:window.innerHeight,
      yacht,svgScale,svgInsetX:(yacht.w-560*svgScale)/2,svgInsetY:(yacht.h-280*svgScale)/2,
      heroDate:box(document.querySelector('.hero-date')),letterBody:box(document.querySelector('.letter-body')),
      signature:box(document.querySelector('.signature')),date:box(document.querySelector('.date-block')),
      calendar:box($('calendar')),map:box($('map-link')),dressTitle:box(document.querySelector('.dress-frame h2')),
      photo:box(document.querySelector('.outfit-guide img')),closing:box(document.querySelector('.closing')),
      countdown:box($('countdown-wrap')),liftY:lift.y,liftX:lift.x,liftWidth:lift.w,
      end:Math.max(1,document.documentElement.scrollHeight-window.innerHeight)};
    actors.forEach(actor=>actor.style.width=`${crewMetrics.size}px`);
    crewPaths=actors.map((_,i)=>timeline.build(crewMetrics,i));
    crewDirty=false;
  }
  function renderCrew() {
    crewFrame=0;
    if(!document.body.classList.contains('opened')||document.hidden)return;
    if(crewDirty)measureCrew();
    const scroll=window.scrollY;
    const lift=reduceMotion.matches?1:timeline.ease(timeline.clamp((scroll-(crewMetrics.end-145))/145));
    joinButton.style.transform=`translateY(${(1-lift)*62}px)`;
    joinParty.style.setProperty('--lift-progress',lift);
    actorParts.forEach((parts,i)=>{
      const state=timeline.sample(crewPaths[i],reduceMotion.matches?crewMetrics.end:scroll,i);
      parts.actor.style.transform=`translate3d(${state.x}px,${state.y}px,0)`;
      parts.size.style.transform=`scale(${state.scale})`;
      parts.turn.style.transform=`rotate(${state.angle}deg)`;
      parts.facing.style.transform=`scaleX(${state.mirror*state.turn})`;
      parts.white.dataset.sheet=state.pose.sheet;
      parts.white.style.backgroundPositionY=`${state.pose.row/(state.pose.sheet==='white'?3:2)*100}%`;
      parts.white.style.opacity=1-state.black;
      parts.black.style.backgroundPositionY=`${state.blackRow*50}%`;
      parts.black.style.opacity=state.black;
      parts.spark.style.opacity=state.spark;
      parts.actor.dataset.action=state.mode;
      parts.actor.dataset.pose=`${state.pose.sheet}-${state.pose.row}`;
      parts.actor.dataset.outfit=state.black>.95?'black':state.black<.05?'white':'changing';
    });
  }
  function scheduleCrew() { if (!crewFrame) crewFrame = requestAnimationFrame(renderCrew); }
  function invalidateCrew() { crewDirty = true; scheduleCrew(); }
  window.addEventListener('scroll', scheduleCrew, { passive: true });
  window.addEventListener('resize', invalidateCrew);
  document.addEventListener('visibilitychange', scheduleCrew);
  reduceMotion.addEventListener('change', invalidateCrew);
  if ('ResizeObserver' in window) new ResizeObserver(invalidateCrew).observe(main);
  document.fonts?.ready.then(invalidateCrew);
  window.addEventListener('load', invalidateCrew);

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
    invalidateCrew();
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
