(function () {
  const I = {
    usecase: '<svg viewBox="0 0 24 24"><circle cx="5" cy="6" r="2"/><path d="M5 8v4M2.5 10h5M5 12l-2 4M5 12l2 4"/><ellipse cx="16" cy="12" rx="6" ry="4"/><path d="M8 10l4-.5"/></svg>',
    sequence: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="4" rx="1"/><rect x="14" y="3" width="7" height="4" rx="1"/><path d="M6.5 7v14M17.5 7v14M6.5 11h11M17.5 16h-11"/><path d="M15 9.5l2.5 1.5-2.5 1.5M9 14.5L6.5 16 9 17.5"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><circle cx="12" cy="3.5" r="1.5"/><rect x="8" y="7" width="8" height="4" rx="1.5"/><path d="M12 5v2M12 11v2"/><path d="M12 13l4 3-4 3-4-3z"/><path d="M8 16H5v-5"/></svg>',
    class: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16"/></svg>',
    object: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9"/></svg>',
    misuse: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 9l6 6M15 9l-6 6"/></svg>'
  };
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const DIAGRAMS = [
    { id: 'use-case',   name: 'Use Case Diagram',    icon: I.usecase,  img: 'images/use-case.png',   desc: 'Actors and the system functions they can perform.' },
    { id: 'sequence',   name: 'Sequence Diagram',    icon: I.sequence, img: 'images/sequence.png',   desc: 'Time-ordered messages exchanged between components.' },
    { id: 'activity',   name: 'Activity Diagram',    icon: I.activity, img: 'images/activity.png',   desc: 'The step-by-step booking workflow and its decisions.' },
    { id: 'class',      name: 'Class Diagram',       icon: I.class,    img: 'images/class.png',      desc: 'Classes, attributes, operations and relationships.' },
    { id: 'object',     name: 'Object Diagram',      icon: I.object,   img: 'images/object.png',     desc: 'A snapshot of real object instances and their links.' },
    { id: 'misuse',     name: 'Misuse Case Diagram', icon: I.misuse,   img: 'images/misuse-case.png',desc: 'Security threats and the mitigations against them.' }
  ];

  const $ = id => document.getElementById(id);
  const nav = $('nav'), cards = $('cards'), home = $('home'), viewer = $('viewer');
  const canvas = $('canvas'), paper = $('paper'), img = $('diagram');
  let current = -1, zoom = 1;

  // build nav + cards
  DIAGRAMS.forEach((d, i) => {
    const n = document.createElement('button');
    n.className = 'nav-item'; n.title = d.name;
    n.innerHTML = '<span class="ic">' + d.icon + '</span><span class="lbl">' + d.name + '</span>';
    n.onclick = () => openDiagram(i);
    nav.appendChild(n);

    const c = document.createElement('button');
    c.className = 'card glass';
    c.innerHTML = '<span class="ic">' + d.icon + '</span><h4>' + d.name + '</h4><p>' + d.desc + '</p><span class="open">Open diagram ' + ARROW + '</span>';
    c.onclick = () => openDiagram(i);
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    cards.appendChild(c);
  });

  function setActive() {
    [...nav.children].forEach((el, i) => el.classList.toggle('active', i === current));
  }

  function baseWidth() {
    const availW = canvas.clientWidth - 44, availH = canvas.clientHeight - 44;
    const ratio = img.naturalWidth / img.naturalHeight;
    // fit the ENTIRE diagram inside the viewer (never above native pixel size)
    return Math.max(160, Math.min(availW, availH * ratio, img.naturalWidth));
  }
  function applyZoom() {
    if (!img.naturalWidth) return;
    img.style.width = Math.round(baseWidth() * zoom) + 'px';
    $('zoomLevel').textContent = Math.round(img.naturalWidth ? (baseWidth() * zoom / img.naturalWidth) * 100 : 100) + '%';
  }
  function setZoom(z, ax, ay) {
    const old = zoom;
    const maxZ = Math.max(1, 3 * img.naturalWidth / baseWidth()); // up to 300% of native pixels
    zoom = Math.min(maxZ, Math.max(0.5, Math.round(z * 100) / 100));
    if (zoom === old) return;
    const r = canvas.getBoundingClientRect();
    const px = ax === undefined ? r.width / 2 : ax - r.left;
    const py = ay === undefined ? r.height / 2 : ay - r.top;
    const cx = canvas.scrollLeft + px, cy = canvas.scrollTop + py;
    applyZoom();
    const k = zoom / old;
    canvas.scrollLeft = cx * k - px;
    canvas.scrollTop = cy * k - py;
  }

  function openDiagram(i) {
    const d = DIAGRAMS[i];
    const first = viewer.hidden;
    current = i; setActive();
    home.hidden = true;
    if (first) { viewer.hidden = false; }
    $('vName').textContent = d.name;
    $('vSub').textContent = 'Diagram ' + (i + 1) + ' of ' + DIAGRAMS.length;
    $('vIcon').innerHTML = d.icon;
    paper.classList.add('out');
    const show = () => {
      zoom = 1; applyZoom();
      canvas.scrollTo(0, 0);
      paper.classList.remove('out');
    };
    setTimeout(() => {
      img.onload = show;
      img.onerror = () => { paper.classList.remove('out'); alert('Could not load ' + d.img); };
      img.alt = d.name;
      img.src = d.img;
      if (img.complete && img.naturalWidth) show();
    }, first ? 0 : 280);
  }

  function goHome() {
    current = -1; setActive();
    viewer.hidden = true; home.hidden = false;
  }
  const step = n => { if (current >= 0) openDiagram((current + n + DIAGRAMS.length) % DIAGRAMS.length); };

  $('backBtn').onclick = goHome;
  $('brandHome').onclick = e => { e.preventDefault(); goHome(); };
  $('startBtn').onclick = () => openDiagram(0);
  $('zoomIn').onclick = () => setZoom(zoom * 1.25);
  $('zoomOut').onclick = () => setZoom(zoom / 1.25);
  $('zoomReset').onclick = () => { zoom = 1; applyZoom(); canvas.scrollTo(0, 0); };
  img.addEventListener('dblclick', e => setZoom(zoom < 2 ? zoom * 2 : 1, e.clientX, e.clientY));
  $('prevBtn').onclick = () => step(-1);
  $('nextBtn').onclick = () => step(1);

  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom(zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
  }, { passive: false });

  // drag to pan
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    drag = { x: e.clientX, y: e.clientY, sl: canvas.scrollLeft, st: canvas.scrollTop };
    canvas.classList.add('drag');
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    canvas.scrollLeft = drag.sl - (e.clientX - drag.x);
    canvas.scrollTop = drag.st - (e.clientY - drag.y);
  });
  window.addEventListener('pointerup', () => { drag = null; canvas.classList.remove('drag'); });

  document.addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape') goHome();
    else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.25);
    else if (e.key === '-') setZoom(zoom / 1.25);
  });
  window.addEventListener('resize', applyZoom);
})();
