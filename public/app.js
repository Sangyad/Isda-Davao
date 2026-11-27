/* Isda Davao — front-end */

const HABITATS = {
  'Coral Reef': { slug: 'reef', cls: 'h-reef', colors: ['#fcd34d', '#ea580c'] },
  'Coastal & Pelagic': { slug: 'pelagic', cls: 'h-pelagic', colors: ['#67e8f9', '#0369a1'] },
  'Estuary & Mangrove': { slug: 'estuary', cls: 'h-estuary', colors: ['#86efac', '#047857'] },
  'Freshwater': { slug: 'freshwater', cls: 'h-freshwater', colors: ['#bef264', '#4d7c0f'] },
  'Deep Sea': { slug: 'deep', cls: 'h-deep', colors: ['#a5b4fc', '#312e81'] },
};

const FALLBACK = { slug: 'unknown', cls: 'h-unknown', colors: ['#a7c7c0', '#3f6b63'] };

const IUCN_LABEL = {
  LC: 'Least concern', NT: 'Near threatened', VU: 'Vulnerable',
  EN: 'Endangered', CR: 'Critically endangered', EW: 'Extinct in the wild',
  EX: 'Extinct', DD: 'Data deficient', NE: 'Not evaluated',
};

const SHAPE_GROUPS = {
  fusiform: new Set(['Scombridae', 'Carangidae', 'Xiphiidae']),
  slender: new Set(['Clupeidae', 'Chanidae', 'Leiognathidae', 'Nemipteridae']),
  reef: new Set(['Serranidae', 'Lutjanidae', 'Siganidae', 'Scatophagidae', 'Cichlidae']),
  shark: new Set(['Carcharhinidae', 'Rhincodontidae']),
  eel: new Set(['Anguillidae', 'Channidae', 'Clariidae']),
};

const SHAPES = {
  fusiform: {
    body: 'M28 60 C42 34 78 24 112 30 C146 36 172 50 184 60 C172 70 146 84 112 90 C78 96 42 86 28 60 Z',
    tail: 'M28 60 C20 50 12 38 4 26 C12 40 18 50 18 60 C18 70 12 80 4 94 C12 82 20 70 28 60 Z',
    dorsal: 'M92 29 C100 16 118 12 134 20 C124 24 110 30 98 33 Z',
    pectoral: 'M104 72 C112 84 124 90 136 90 C124 80 116 74 108 70 Z',
    eye: [54, 52],
    mouth: 'M44 66 C49 69 54 69 58 67',
    gill: 'M66 42 C62 52 62 70 66 80',
  },
  reef: {
    body: 'M40 60 C52 34 80 22 112 24 C146 26 172 42 182 60 C172 78 146 94 112 96 C80 98 52 86 40 60 Z',
    tail: 'M40 60 C30 48 20 34 10 22 C18 36 24 48 24 60 C24 72 18 84 10 98 C20 86 30 72 40 60 Z',
    dorsal: 'M74 26 C84 10 112 6 134 16 C120 22 100 28 86 32 Z',
    pectoral: 'M104 68 C112 80 124 86 136 86 C124 76 114 70 106 66 Z',
    eye: [61, 52],
    mouth: 'M50 67 C55 70 60 70 64 67',
    gill: 'M72 42 C68 52 68 70 72 80',
  },
  slender: {
    body: 'M34 60 C46 42 80 34 118 37 C150 40 172 51 184 60 C172 69 150 80 118 83 C80 86 46 78 34 60 Z',
    tail: 'M34 60 C24 50 14 38 6 26 C14 40 20 50 20 60 C20 70 14 80 6 94 C14 82 24 70 34 60 Z',
    dorsal: 'M100 37 C108 27 122 24 134 28 C124 32 112 36 104 39 Z',
    pectoral: 'M110 68 C118 78 128 82 138 82 C128 74 120 70 114 66 Z',
    eye: [58, 55],
    mouth: 'M48 65 C52 68 56 68 60 66',
    gill: 'M68 45 C65 53 65 67 68 75',
  },
  shark: {
    body: 'M26 62 C50 42 96 34 138 42 C160 46 176 54 188 62 C176 70 160 78 138 82 C96 90 50 82 26 62 Z',
    tail: 'M26 62 C16 46 8 28 0 14 C10 32 16 48 16 62 C16 76 10 92 0 110 C8 96 16 78 26 62 Z',
    dorsal: 'M98 39 C106 18 120 10 134 12 C124 22 116 32 110 42 Z',
    pectoral: 'M106 74 C114 90 130 100 148 100 C132 88 120 80 112 72 Z',
    eye: [49, 54],
    mouth: 'M34 70 C40 73 47 73 52 70',
    gill: 'M60 44 C57 54 57 68 60 78',
  },
  sword: {
    body: 'M28 60 C42 35 78 26 110 31 C142 36 164 49 176 60 C164 71 142 84 110 89 C78 94 42 85 28 60 Z',
    tail: 'M28 60 C20 50 12 38 4 26 C12 40 18 50 18 60 C18 70 12 80 4 94 C12 82 20 70 28 60 Z',
    dorsal: 'M96 30 C104 19 120 16 134 23 C124 27 110 32 100 34 Z',
    pectoral: 'M108 72 C116 84 128 90 140 90 C128 80 120 74 112 70 Z',
    eye: [52, 52],
    mouth: 'M42 66 C47 69 52 69 56 67',
    gill: 'M64 42 C60 52 60 70 64 80',
    bill: 'M176 58.5 L198 56.5 L198 60 L198 63.5 L176 61.5 Z',
  },
};

let artSeq = 0;

function habitatMeta(name) {
  return HABITATS[name] ?? FALLBACK;
}

function shapeFor(family) {
  if (family === 'Xiphiidae') return { ...SHAPES.sword, kind: 'sword' };
  for (const [kind, families] of Object.entries(SHAPE_GROUPS)) {
    if (families.has(family)) return { ...SHAPES[kind], kind };
  }
  return { ...SHAPES.fusiform, kind: 'fusiform' };
}

function patternMarkup(kind, id) {
  if (kind === 'stripes') {
    let out = '';
    for (let i = 0; i < 8; i++) {
      out += `<rect x="${54 + i * 15}" y="-10" width="5" height="140" rx="2.5" fill="rgba(255,255,255,.20)" transform="rotate(7 100 60)"/>`;
    }
    return out;
  }
  if (kind === 'spots') {
    let seed = (Number(id) || 3) * 9301 + 49297;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    let out = '';
    for (let i = 0; i < 15; i++) {
      out += `<circle cx="${44 + rnd() * 132}" cy="${26 + rnd() * 68}" r="${1.8 + rnd() * 3}" fill="rgba(255,255,255,.26)"/>`;
    }
    return out;
  }
  return '';
}

function fishArt(fish) {
  const meta = habitatMeta(fish.habitat);
  const [c1, c2] = meta.colors;
  const shape = shapeFor(fish.family);
  const uid = `fa${++artSeq}`;
  const hue = (((Number(fish.id) || 1) * 47) % 60) - 30;
  const pattern = ['stripes', 'spots', 'plain', 'stripes'][(Number(fish.id) || 0) % 4];

  if (shape.kind === 'eel') {
    return `
      <svg viewBox="0 0 200 120" aria-hidden="true" style="filter:hue-rotate(${hue}deg)">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
          </linearGradient>
        </defs>
        <path d="M16 74 L3 58 L7 74 L3 90 Z" fill="${c2}" opacity=".9"/>
        <path d="M16 74 C42 36 68 96 94 62 C120 28 148 86 176 54"
              fill="none" stroke="url(#${uid})" stroke-width="17" stroke-linecap="round"/>
        <path d="M16 74 C42 36 68 96 94 62 C120 28 148 86 176 54"
              fill="none" stroke="rgba(255,255,255,.16)" stroke-width="5" stroke-linecap="round"/>
        <circle cx="180" cy="51" r="4.4" fill="#fff"/>
        <circle cx="180.7" cy="51" r="2.2" fill="#0b2830"/>
        <path d="M186 59 C189 58 191 57 193 55" fill="none" stroke="rgba(6,30,36,.45)" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`;
  }

  return `
    <svg viewBox="0 0 200 120" aria-hidden="true" style="filter:hue-rotate(${hue}deg)">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
        </linearGradient>
        <clipPath id="${uid}-clip"><path d="${shape.body}"/></clipPath>
      </defs>
      <path d="${shape.tail}" fill="${c2}" opacity=".92"/>
      <path d="${shape.body}" fill="url(#${uid})"/>
      <g clip-path="url(#${uid}-clip)">
        <ellipse cx="108" cy="36" rx="74" ry="15" fill="rgba(255,255,255,.18)"/>
        ${patternMarkup(pattern, fish.id)}
      </g>
      <path d="${shape.dorsal}" fill="${c2}" opacity=".9"/>
      <path d="${shape.pectoral}" fill="${c2}" opacity=".72"/>
      ${shape.bill ? `<path d="${shape.bill}" fill="${c2}"/>` : ''}
      <path d="${shape.body}" fill="none" stroke="rgba(6,30,36,.16)" stroke-width="1.2"/>
      ${shape.gill ? `<path d="${shape.gill}" fill="none" stroke="rgba(6,30,36,.16)" stroke-width="1.2"/>` : ''}
      <circle cx="${shape.eye[0]}" cy="${shape.eye[1]}" r="4.4" fill="#fff"/>
      <circle cx="${shape.eye[0] + 0.7}" cy="${shape.eye[1]}" r="2.2" fill="#0b2830"/>
      ${shape.mouth ? `<path d="${shape.mouth}" fill="none" stroke="rgba(6,30,36,.42)" stroke-width="1.4" stroke-linecap="round"/>` : ''}
    </svg>`;
}

function visual(fish, cls = '') {
  if (fish.image_url) {
    return `<img class="${cls}" src="${escAttr(fish.image_url)}" alt="" loading="lazy" />`;
  }
  return fishArt(fish);
}

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
const escAttr = esc;

function titleOf(fish) {
  return fish.local_name || fish.common_name;
}

function fmtLength(value) {
  if (value === null || value === undefined || value === '') return '—';
  return `${Number(value).toLocaleString('en-US')} cm`;
}

function fmtDepth(min, max) {
  if ((min === null || min === undefined) && (max === null || max === undefined)) return '—';
  const lo = min ?? 0;
  const hi = max ?? '?';
  return `${lo}–${hi} m`;
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/* ---------- State ---------- */
const state = {
  fish: [],
  habitats: [],
  stats: null,
  search: '',
  habitat: '',
  sort: 'name',
  editingId: null,
};

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.details = data?.details;
    error.status = res.status;
    throw error;
  }
  return data;
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Data loading ---------- */
async function loadFish() {
  const params = new URLSearchParams();
  if (state.search) params.set('search', state.search);
  if (state.habitat) params.set('habitat', state.habitat);
  params.set('sort', state.sort);

  try {
    state.fish = await api(`/api/fish?${params}`);
    renderGrid();
  } catch (error) {
    toast(error.message);
  }
}

async function loadStats() {
  try {
    const stats = await api('/api/stats');
    state.stats = stats;
    $('statSpecies').textContent = stats.species ?? 0;
    $('statHabitats').textContent = stats.habitats ?? 0;
    $('statFamilies').textContent = stats.families ?? 0;
    $('statEdible').textContent = stats.edible ?? 0;
    renderChips();
  } catch {
    /* non-critical */
  }
}

async function loadHabitats() {
  try {
    state.habitats = await api('/api/habitats');
    renderChips();
    renderHabitatOptions();
  } catch (error) {
    toast(error.message);
  }
}

/* ---------- Rendering ---------- */
function renderChips() {
  const total = state.stats?.species
    ?? state.habitats.reduce((sum, h) => sum + h.fish_count, 0);
  const chips = [
    `<button class="chip ${state.habitat === '' ? 'is-active' : ''}" data-habitat="">
       <span class="chip-dot" style="background:var(--teal)"></span> All fish
       <span class="chip-count">${total}</span>
     </button>`,
    ...state.habitats.map((h) => {
      const meta = habitatMeta(h.name);
      return `<button class="chip ${state.habitat === h.name ? 'is-active' : ''}" data-habitat="${escAttr(h.name)}" title="${escAttr(h.description)}">
        <span class="chip-dot ${meta.cls}" style="background:currentColor"></span>
        ${esc(h.name)}
        <span class="chip-count">${h.fish_count}</span>
      </button>`;
    }),
  ];
  $('chips').innerHTML = chips.join('');
}

function renderHabitatOptions() {
  const select = $('habitatSelect');
  select.innerHTML = '<option value="">— Not specified —</option>' + state.habitats
    .map((h) => `<option value="${h.id}">${esc(h.name)}</option>`)
    .join('');
}

function renderGrid() {
  const grid = $('grid');
  const empty = $('empty');

  if (!state.fish.length) {
    grid.innerHTML = '';
    empty.hidden = false;
  } else {
    empty.hidden = true;
    grid.innerHTML = state.fish.map((fish, index) => {
      const meta = habitatMeta(fish.habitat);
      const kicker = fish.local_name ? fish.common_name : fish.family || 'Unclassified';
      return `
        <button type="button" class="card" data-id="${fish.id}" style="--i:${Math.min(index, 14)}">
          <div class="card-media media-${meta.slug}">${visual(fish)}</div>
          <div class="card-body">
            <span class="card-kicker">${esc(kicker)}</span>
            <span class="card-title">${esc(titleOf(fish))}</span>
            <span class="card-sci">${esc(fish.scientific_name)}</span>
            <span class="card-meta">
              <span class="habitat-tag ${meta.cls}"><i></i><span>${esc(fish.habitat ?? 'Unclassified')}</span></span>
              <span class="size-tag">${fish.max_length_cm ? `up to ${Number(fish.max_length_cm).toLocaleString('en-US')} cm` : ''}</span>
            </span>
          </div>
        </button>`;
    }).join('');
  }

  const count = state.fish.length;
  const where = state.habitat ? ` in ${state.habitat}` : '';
  $('resultCount').textContent = count === 1
    ? `1 species${where}`
    : `${count} species${where}`;
}

/* ---------- Detail ---------- */
function openDetail(id) {
  const fish = state.fish.find((f) => f.id === id);
  if (!fish) return;

  const meta = habitatMeta(fish.habitat);
  const status = fish.iucn_status || 'NE';

  $('detailContent').innerHTML = `
    <div class="detail-hero media-${meta.slug}">
      <button class="icon-btn detail-close" type="button" data-action="close" aria-label="Close">✕</button>
      ${visual(fish)}
    </div>
    <div class="detail-body">
      <div class="detail-heading">
        <div>
          <p class="detail-kicker">${esc(fish.common_name)}${fish.family ? ` · ${esc(fish.family)}` : ''}</p>
          <h2>${esc(titleOf(fish))}</h2>
          <p class="detail-sci">${esc(fish.scientific_name)}</p>
        </div>
      </div>

      <div class="badges">
        <span class="badge"><span class="habitat-tag ${meta.cls}"><i></i>${esc(fish.habitat ?? 'Unclassified')}</span></span>
        <span class="badge badge-iucn" data-status="${esc(status)}">${esc(status)} · ${esc(IUCN_LABEL[status] ?? 'Unknown')}</span>
        <span class="badge">${fish.edible ? 'Commonly eaten' : 'Not commonly eaten'}</span>
      </div>

      <dl class="facts">
        <div><dt>Max length</dt><dd>${fmtLength(fish.max_length_cm)}</dd></div>
        <div><dt>Depth range</dt><dd>${fmtDepth(fish.depth_min_m, fish.depth_max_m)}</dd></div>
        <div><dt>Diet</dt><dd>${esc(fish.diet || '—')}</dd></div>
      </dl>

      ${fish.description ? `
        <section class="detail-section">
          <h3>About this fish</h3>
          <p>${esc(fish.description)}</p>
        </section>` : ''}

      ${fish.habitat_note ? `
        <div class="detail-note"><span class="note-pin">Davao</span><p>${esc(fish.habitat_note)}</p></div>` : ''}

      <div class="detail-actions">
        <button class="btn btn-danger" type="button" data-action="delete" data-id="${fish.id}">Delete record</button>
        <div class="foot-actions">
          <button class="btn btn-ghost" type="button" data-action="close">Close</button>
          <button class="btn btn-primary" type="button" data-action="edit" data-id="${fish.id}">Edit fish</button>
        </div>
      </div>
    </div>`;

  $('detailDialog').showModal();
}

/* ---------- Editor ---------- */
function openEditor(fish = null) {
  state.editingId = fish?.id ?? null;
  const form = $('fishForm');
  form.reset();

  $('formTitle').textContent = fish ? 'Edit fish' : 'Add a fish';
  $('formEyebrow').textContent = fish ? `Editing record #${fish.id}` : 'New record';
  $('formStatus').textContent = '';
  $('saveBtn').textContent = fish ? 'Save changes' : 'Save fish';

  form.querySelectorAll('.field').forEach((field) => field.classList.remove('has-error'));
  form.querySelectorAll('[data-error]').forEach((el) => { el.textContent = ''; });

  if (fish) {
    const set = (name, value) => {
      const field = form.elements.namedItem(name);
      if (field) field.value = value ?? '';
    };
    set('local_name', fish.local_name);
    set('common_name', fish.common_name);
    set('scientific_name', fish.scientific_name);
    set('family', fish.family);
    set('habitat_id', fish.habitat_id ?? '');
    set('iucn_status', fish.iucn_status || 'LC');
    set('max_length_cm', fish.max_length_cm);
    set('depth_min_m', fish.depth_min_m);
    set('depth_max_m', fish.depth_max_m);
    set('diet', fish.diet);
    set('habitat_note', fish.habitat_note);
    set('description', fish.description);
    form.elements.namedItem('edible').checked = Boolean(fish.edible);
  } else {
    form.elements.namedItem('edible').checked = true;
  }

  if ($('detailDialog').open) $('detailDialog').close();
  $('editorDialog').showModal();
  setTimeout(() => form.elements.namedItem('local_name')?.focus(), 60);
}

function showFormErrors(details) {
  const form = $('fishForm');
  form.querySelectorAll('.field').forEach((field) => field.classList.remove('has-error'));
  form.querySelectorAll('[data-error]').forEach((el) => { el.textContent = ''; });

  for (const [name, message] of Object.entries(details ?? {})) {
    const input = form.elements.namedItem(name);
    if (!input) continue;
    input.closest('.field')?.classList.add('has-error');
    const slot = form.querySelector(`[data-error="${name}"]`);
    if (slot) slot.textContent = message;
  }
  const first = Object.keys(details ?? {})[0];
  form.elements.namedItem(first)?.focus();
}

async function submitForm(event) {
  event.preventDefault();
  const form = $('fishForm');
  const data = new FormData(form);

  const payload = {
    local_name: data.get('local_name') ?? '',
    common_name: data.get('common_name') ?? '',
    scientific_name: data.get('scientific_name') ?? '',
    family: data.get('family') ?? '',
    habitat_id: data.get('habitat_id') || null,
    iucn_status: data.get('iucn_status') || 'LC',
    max_length_cm: data.get('max_length_cm') || null,
    depth_min_m: data.get('depth_min_m') || null,
    depth_max_m: data.get('depth_max_m') || null,
    diet: data.get('diet') ?? '',
    habitat_note: data.get('habitat_note') ?? '',
    description: data.get('description') ?? '',
    edible: data.get('edible') === 'on',
  };

  const status = $('formStatus');
  const saveBtn = $('saveBtn');
  status.textContent = '';
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try {
    const editing = state.editingId;
    const saved = await api(editing ? `/api/fish/${editing}` : '/api/fish', {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    $('editorDialog').close();
    toast(editing ? `Updated ${titleOf(saved)}` : `Added ${titleOf(saved)}`);
    await Promise.all([loadFish(), loadStats(), loadHabitats()]);
  } catch (error) {
    if (error.status === 422) {
      showFormErrors(error.details);
      status.textContent = error.message;
    } else {
      status.textContent = error.message;
    }
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = state.editingId ? 'Save changes' : 'Save fish';
  }
}

async function removeFish(id) {
  const fish = state.fish.find((f) => f.id === id);
  if (!fish) return;
  if (!confirm(`Delete “${titleOf(fish)}” from the database?`)) return;

  try {
    await api(`/api/fish/${id}`, { method: 'DELETE' });
    if ($('detailDialog').open) $('detailDialog').close();
    toast(`Deleted ${titleOf(fish)}`);
    await Promise.all([loadFish(), loadStats(), loadHabitats()]);
  } catch (error) {
    toast(error.message);
  }
}

/* ---------- Events ---------- */
function wireEvents() {
  $('search').addEventListener('input', debounce((event) => {
    state.search = event.target.value.trim();
    loadFish();
  }, 180));

  $('sort').addEventListener('change', (event) => {
    state.sort = event.target.value;
    loadFish();
  });

  $('chips').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-habitat]');
    if (!chip) return;
    state.habitat = chip.dataset.habitat;
    renderChips();
    loadFish();
  });

  $('grid').addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (card) openDetail(Number(card.dataset.id));
  });

  $('addBtn').addEventListener('click', () => openEditor());
  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-action="add"]');
    if (add) openEditor();
  });

  $('detailContent').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'close') $('detailDialog').close();
    if (action === 'edit') {
      const fish = state.fish.find((f) => f.id === Number(button.dataset.id));
      if (fish) openEditor(fish);
    }
    if (action === 'delete') removeFish(Number(button.dataset.id));
  });

  $('fishForm').addEventListener('submit', submitForm);

  document.querySelectorAll('dialog [data-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    $('search').focus();
  });

  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Init ---------- */
async function init() {
  wireEvents();
  await Promise.all([loadHabitats(), loadStats()]);
  await loadFish();
}

init();
