// Icon browser: search, switch set/weight, click to copy a snippet.
import { createIcon, toast } from '/dist/facade.js';

const PAGE = 240;
const grid = document.querySelector('[data-pg-icon-grid]');
const q = document.querySelector('[data-pg-icon-q]');
const setSelect = document.querySelector('[data-pg-icon-set]');
const format = document.querySelector('[data-pg-icon-format]');
const count = document.querySelector('[data-pg-icon-count]');
const more = document.querySelector('[data-pg-icon-more]');

const index = await (await fetch('/dist/icons/index.json')).json();
let matches = [];
let shown = 0;

function snippet(name) {
  switch (format.value) {
    case 'blade':
      return `<x-gs::icon name="${name}" />`;
    case 'name':
      return name;
    case 'node':
      return `icon('${name}')`;
    default:
      return `<i data-gs-icon="${name}"></i>`;
  }
}

function search() {
  const set = setSelect.value;
  const term = q.value.trim().toLowerCase();
  const icons = index.sets[set].icons;
  matches = term
    ? icons.filter((n) => n.includes(term) || (index.tags[n] ?? []).some((t) => t.includes(term)))
    : icons;
  shown = 0;
  grid.replaceChildren();
  renderMore();
}

function renderMore() {
  const set = setSelect.value;
  const next = matches.slice(shown, shown + PAGE);
  for (const name of next) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pg-icon-tile';
    btn.dataset.name = `${set}:${name}`;
    btn.append(createIcon(`${set}:${name}`, { class: 'gs-icon--lg' }));
    const label = document.createElement('span');
    label.textContent = name;
    btn.append(label);
    li.append(btn);
    grid.append(li);
  }
  shown += next.length;
  more.hidden = shown >= matches.length;
  count.textContent = `${matches.length} of ${index.sets[set].count} ${index.sets[set].label} icons${
    shown < matches.length ? ` · showing ${shown}` : ''
  }`;
}

grid.addEventListener('click', async (event) => {
  const tile = event.target.closest('.pg-icon-tile');
  if (!tile) return;
  const text = snippet(tile.dataset.name);
  try {
    await navigator.clipboard.writeText(text);
    toast(text, { title: 'Copied', variant: 'success', duration: 2500 });
  } catch {
    toast(text, { title: 'Copy this snippet', variant: 'info' });
  }
});

let timer;
q.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(search, 120);
});
setSelect.addEventListener('change', search);
more.addEventListener('click', renderMore);
document.querySelector('[data-pg-icon-form]').addEventListener('submit', (e) => e.preventDefault());

// Deep links: /playground/icons.html?q=arrow&set=ph-bold
const params = new URLSearchParams(location.search);
if (params.get('q')) q.value = params.get('q');
if (params.get('set') && index.sets[params.get('set')]) setSelect.value = params.get('set');
search();
