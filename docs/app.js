const view = {
  data: null,
  drawerId: 'kitchen',
  cardId: null,
  query: '',
};

async function api(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed');
  return body;
}

function visibleCards() {
  const query = view.query.trim().toLowerCase();
  return view.data.cards.filter((card) => {
    if (card.drawerId !== view.drawerId) return false;
    if (!query) return true;
    return (card.title + ' ' + card.body).toLowerCase().includes(query);
  });
}

function selectedCard() {
  return view.data.cards.find((card) => card.id === view.cardId) || null;
}

function formatSavedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function renderDrawers() {
  document.getElementById('drawer-nav').innerHTML = view.data.drawers.map((drawer) => {
    const active = drawer.id === view.drawerId ? ' active' : '';
    const count = view.data.cards.filter((card) => card.drawerId === drawer.id).length;
    return '<button class="drawer-btn' + active + '" data-id="' + drawer.id + '"><span class="drawer-name">' + escapeHtml(drawer.name) + '</span><span class="drawer-count">' + count + '</span></button>';
  }).join('');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderList() {
  const cards = visibleCards();
  if (!cards.length) {
    view.cardId = null;
    document.getElementById('card-list').innerHTML = '<div class="empty">No cards match this drawer and search. Press n to add one.</div>';
    return;
  }
  if (!cards.some((card) => card.id === view.cardId)) view.cardId = cards[0].id;
  document.getElementById('card-list').innerHTML = cards.map((card) => {
    const active = card.id === view.cardId ? ' active' : '';
    const preview = card.body.length > 72 ? card.body.slice(0, 72) + '…' : card.body;
    return '<button class="card-btn' + active + '" data-id="' + card.id + '"><span class="card-kicker">Index card</span><strong>' + escapeHtml(card.title) + '</strong><span class="muted">' + escapeHtml(preview) + '</span></button>';
  }).join('');
}

function renderEditor() {
  const cards = visibleCards();
  const card = selectedCard();
  const pane = document.getElementById('editor-pane');
  if (!cards.length || !card || card.drawerId !== view.drawerId || !cards.some((entry) => entry.id === card.id)) {
    pane.innerHTML = '<div class="empty">Select a card, or create one. Empty drawers stay usable.</div>';
    return;
  }
  pane.innerHTML =
    '<form id="edit-form" class="editor-card">' +
    '<p class="editor-kicker">Editing card</p>' +
    '<label class="field"><span>Title</span><input name="title" value="' + escapeHtml(card.title) + '" /></label>' +
    '<label class="field"><span>Notes</span><textarea name="body" rows="12">' + escapeHtml(card.body) + '</textarea></label>' +
    '<div class="row"><button type="submit">Save card</button><button type="button" id="delete-btn">Delete card</button></div>' +
    '<p class="saved-at">Last saved ' + escapeHtml(formatSavedAt(card.updatedAt)) + '</p>' +
    '</form>';
}

function render() {
  renderDrawers();
  renderList();
  renderEditor();
}

async function load() {
  view.data = await api('/api/state');
  const first = visibleCards()[0];
  view.cardId = first ? first.id : null;
  render();
}

async function createCard() {
  const result = await api('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ drawerId: view.drawerId, title: 'Untitled card', body: '' }),
  });
  view.data = result.state;
  view.cardId = result.card.id;
  view.query = '';
  document.getElementById('search').value = '';
  render();
}

document.addEventListener('click', async (event) => {
  const drawerBtn = event.target.closest('.drawer-btn');
  if (drawerBtn) {
    view.drawerId = drawerBtn.dataset.id;
    const first = visibleCards()[0];
    view.cardId = first ? first.id : null;
    render();
    return;
  }
  const cardBtn = event.target.closest('.card-btn');
  if (cardBtn) {
    view.cardId = cardBtn.dataset.id;
    render();
    return;
  }
  if (event.target.id === 'delete-btn') {
    const result = await api('/api/cards/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: view.cardId }),
    });
    view.data = result.state;
    const first = visibleCards()[0];
    view.cardId = first ? first.id : null;
    render();
  }
});

document.addEventListener('submit', async (event) => {
  if (event.target.id !== 'edit-form') return;
  event.preventDefault();
  const form = event.target;
  const result = await api('/api/cards/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: view.cardId,
      title: form.title.value,
      body: form.body.value,
    }),
  });
  view.data = result.state;
  render();
});

document.getElementById('search').addEventListener('input', (event) => {
  view.query = event.target.value;
  render();
});

document.getElementById('new-btn').addEventListener('click', createCard);

document.getElementById('reset-btn').addEventListener('click', async () => {
  view.data = await api('/api/reset', { method: 'POST' });
  view.drawerId = 'kitchen';
  view.query = '';
  document.getElementById('search').value = '';
  const first = visibleCards()[0];
  view.cardId = first ? first.id : null;
  render();
});

document.addEventListener('keydown', async (event) => {
  const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
  if (event.key === '/' && !typing) {
    event.preventDefault();
    document.getElementById('search').focus();
  }
  if (event.key === 'Escape') {
    view.query = '';
    document.getElementById('search').value = '';
    document.getElementById('search').blur();
    render();
  }
  if ((event.key === 'n' || event.key === 'N') && !typing) {
    event.preventDefault();
    await createCard();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    const form = document.getElementById('edit-form');
    if (form) form.requestSubmit();
  }
});

load().catch((err) => {
  document.getElementById('editor-pane').textContent = err.message;
});
