(() => {
  'use strict';
  const $ = (selector, base = document) => base.querySelector(selector);
  const all = (selector, base = document) => Array.from(base.querySelectorAll(selector));
  const mast = $('.ar-mast'), burger = $('.ar-burger'), nav = $('.ar-nav'), drop = $('.ar-drop');
  function toggle(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    if (!open) drop.open = false;
  }
  burger.addEventListener('click', () => toggle(!nav.classList.contains('is-open')));
  document.addEventListener('click', event => {
    if (!mast.contains(event.target) || event.target.closest('a')) toggle(false);
    if (!drop.contains(event.target)) drop.open = false;
  });
  mast.addEventListener('focusout', e => {
    if (e.relatedTarget && !mast.contains(e.relatedTarget)) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (drop.open) { drop.open = false; $('summary', drop).focus(); }
    else if (nav.classList.contains('is-open')) { toggle(false); burger.focus(); }
  });

  const film = $('[data-cinema]');
  if (film) {
    const frames = all('.ar-frame'), tracks = all('.ar-tracks button'), play = $('.ar-play');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const labels = ['Discovery', 'Recommendation', 'Action'];
    const times = [12000, 8400, 8400];
    let paused = reduced.matches, seen = true, index = 0, elapsed = 0, last = 0, raf;
    function paint() {
      tracks[index].style.setProperty('--progress', reduced.matches && paused ? 1 : Math.min(1, Math.max(.08, elapsed/times[index])));
    }
    function select(i) {
      index = i; elapsed = 0;
      frames.forEach((f,n) => f.classList.toggle('is-visible', n === i));
      tracks.forEach((t,n) => t.setAttribute('aria-pressed', String(n === i)));
      $('.ar-chapter').textContent = labels[i];
      paint();
    }
    function tick(now) {
      if (now - last > 33) {
        elapsed += now - last; last = now;
        if (elapsed >= times[index]) select((index + 1) % frames.length);
        else paint();
      }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(raf);
      const running = !paused && seen && !document.hidden;
      film.classList.toggle('is-running', running);
      play.toggleAttribute('data-paused', paused);
      play.setAttribute('aria-label', paused ? '背景を再生' : '背景を一時停止');
      paint();
      if (running) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    tracks.forEach((t,n) => t.addEventListener('click', () => select(n)));
    play.addEventListener('click', () => { paused = !paused; sync(); });
    reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; sync();
    }).observe(film);
    sync();
  }
  const panels = all('.ar-choices button');
  if (panels.length) {
    const stills = all('.ar-dra-art img');
    function show(index) {
      panels.forEach((button,n) => {
        button.setAttribute('aria-expanded', String(n === index));
        document.getElementById(button.getAttribute('aria-controls')).hidden = n !== index;
        stills[n].hidden = n !== index;
      });
    }
    panels.forEach((button,n) => button.addEventListener('click', () => show(n)));
    show(0);
  }
  const library = $('.ar-library');
  if (library) {
    const stories = all('.ar-story', library);
    const field = $('.ar-search input'), filters = all('.ar-filters button');
    const more = $('[data-more]'), reset = $('[data-reset]');
    const normalize = s => s.normalize('NFKC').toLowerCase().trim();
    const titles = stories.map(s => normalize($('h3', s).textContent + ' ' + s.dataset.topic));
    let limit = 12, topic = '';
    function render() {
      const terms = normalize(field.value).split(/\s+/);
      let hits = 0;
      stories.forEach((card,n) => {
        const match = (!topic || topic === card.dataset.topic) && terms.every(q => titles[n].includes(q));
        if (match) hits++;
        card.hidden = !match || hits > limit;
      });
      filters.forEach((button,n) => button.setAttribute('aria-pressed', String((n ? button.textContent : '') === topic)));
      $('.ar-results').textContent = hits ? hits+'件中 '+Math.min(limit,hits)+'件を表示' : '該当する記事はありません。別のキーワードをお試しください。';
      more.hidden = hits <= limit;
      reset.hidden = hits !== 0;
    }
    function update() { limit = 12; render(); }
    filters.forEach((b,n) => b.addEventListener('click', () => { topic = n ? b.textContent : ''; update(); }));
    field.addEventListener('input', update);
    more.addEventListener('click', () => {
      const before = stories.filter(s => !s.hidden);
      limit += 12; render();
      stories.find(s => !s.hidden && !before.includes(s))?.focus({preventScroll:true});
    });
    reset.addEventListener('click', () => { field.value=''; topic = ''; update(); field.focus(); });
    $('.ar-search').hidden = false;
    render();
  }
})();
