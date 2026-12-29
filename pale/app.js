// Renders the cohort from data/cohort.js: the numbers, the state bars and the filterable list.
(function () {
  const list = document.getElementById('fellows');
  const q = document.getElementById('q');
  const stateSel = document.getElementById('state-filter');
  const count = document.getElementById('count');

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const initials = name => name.split(/\s+/).map(w => w[0]).slice(0, 3).join('').toUpperCase();

  // numbers
  const byState = {};
  COHORT.forEach(f => { if (f.state) byState[f.state] = (byState[f.state] || 0) + 1; });
  const states = Object.keys(byState).sort((a, b) => byState[b] - byState[a] || a.localeCompare(b));
  const figures = [
    ['n-fellows', COHORT.length],
    ['n-states', states.length],
    ['n-unis', new Set(COHORT.map(f => f.university)).size],
    ['n-women', COHORT.filter(f => f.gender === 'F').length]
  ];
  figures.forEach(([id, n]) => { document.getElementById(id).textContent = n; });

  const bars = document.getElementById('state-bars');
  const max = byState[states[0]];
  states.forEach(s => {
    const li = el('li');
    li.append(el('span', 'bar-label', s));
    const track = el('span', 'bar-track');
    const fill = el('span', 'bar-fill');
    fill.dataset.w = (byState[s] / max * 100) + '%';
    fill.style.width = fill.dataset.w;
    track.append(fill);
    li.append(track, el('span', 'bar-n', byState[s]));
    bars.append(li);
  });

  states.slice().sort().forEach(s => stateSel.append(new Option(s + ' (' + byState[s] + ')', s)));

  // cards
  function card(f) {
    const li = el('li', 'fellow');
    let photo;
    if (f.photo) {
      photo = el('img', 'photo');
      photo.src = '../' + f.photo; photo.alt = 'Photo of ' + f.name; photo.loading = 'lazy';
    } else {
      photo = el('div', 'photo');
      photo.setAttribute('role', 'img');
      photo.setAttribute('aria-label', 'Photo of ' + f.name + ' to be added');
      photo.append(el('span', null, initials(f.name)));
    }
    const body = el('div', 'fellow-body');
    body.append(
      el('h3', null, f.name),
      el('p', 'course', f.course),
      el('p', 'uni', f.university),
      el('p', 'meta', (f.state || 'State to be confirmed') + ' · First Class · CGPA ' + f.cgpa + '/' + f.scale)
    );
    li.append(photo, body);
    return li;
  }

  function render() {
    const term = q.value.trim().toLowerCase();
    const st = stateSel.value;
    const shown = COHORT.filter(f =>
      (!st || f.state === st) &&
      (!term || (f.name + ' ' + f.university + ' ' + f.course).toLowerCase().includes(term)));
    list.replaceChildren(...shown.map(card));
    count.textContent = shown.length === COHORT.length
      ? COHORT.length + ' fellows'
      : shown.length + ' of ' + COHORT.length + ' fellows';
  }
  q.addEventListener('input', render);
  stateSel.addEventListener('change', render);
  render();

  // Motion: sections rise into place, the figures count up and the bars grow, each once, when scrolled into view.
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    e.target.classList.add('in');
    if (!e.target.closest('.numbers')) return;
    bars.querySelectorAll('.bar-fill').forEach((f, i) => { f.style.transitionDelay = i * 40 + 'ms'; f.style.width = f.dataset.w; });
    const t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / 1100), ease = 1 - Math.pow(1 - k, 3);
      figures.forEach(([id, n]) => { document.getElementById(id).textContent = Math.round(n * ease); });
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }), { rootMargin: '0px 0px -12% 0px' }); // fires when the top of a section is well inside the window, however tall the section
  bars.querySelectorAll('.bar-fill').forEach(f => { f.style.width = '0'; });
  document.querySelectorAll('main > section:not(.hero) > .wrap').forEach(n => { n.classList.add('reveal'); seen.observe(n); });
})();
