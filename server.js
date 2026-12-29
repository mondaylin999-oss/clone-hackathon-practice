#!/usr/bin/env node
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT) || 3015;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const SEED_PATH = path.join(ROOT, 'data', 'seed.json');
const STATE_PATH = path.join(ROOT, 'data', 'state.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function ensureState() {
  if (!fs.existsSync(STATE_PATH)) fs.copyFileSync(SEED_PATH, STATE_PATH);
}

function readState() {
  ensureState();
  return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
}

function writeState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function text(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type || 'text/plain; charset=utf-8' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function safePublicPath(urlPath) {
  const decoded = decodeURIComponent((urlPath || '/').split('?')[0]);
  const relative = decoded === '/' ? '/index.html' : decoded;
  const resolved = path.normalize(path.join(PUBLIC, relative));
  if (!resolved.startsWith(PUBLIC)) return null;
  return resolved;
}

async function handleApi(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/health') {
    json(res, 200, { ok: true, app: 'cardwell-practice', practice: true });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/state') {
    json(res, 200, readState());
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/reset') {
    fs.copyFileSync(SEED_PATH, STATE_PATH);
    json(res, 200, readState());
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/cards') {
    const body = await readBody(req);
    const title = String(body.title || '').trim();
    const drawerId = String(body.drawerId || '').trim();
    if (!title || !drawerId) {
      json(res, 400, { error: 'drawerId and title are required' });
      return;
    }
    const state = readState();
    if (!state.drawers.some((drawer) => drawer.id === drawerId)) {
      json(res, 404, { error: 'Drawer not found' });
      return;
    }
    const card = {
      id: 'card-' + Date.now(),
      drawerId,
      title,
      body: String(body.body || ''),
      updatedAt: new Date().toISOString(),
    };
    state.cards.unshift(card);
    writeState(state);
    json(res, 201, { state, card });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/cards/save') {
    const body = await readBody(req);
    const state = readState();
    const card = state.cards.find((entry) => entry.id === body.id);
    if (!card) {
      json(res, 404, { error: 'Card not found' });
      return;
    }
    const title = String(body.title || '').trim();
    if (!title) {
      json(res, 400, { error: 'Title is required' });
      return;
    }
    card.title = title;
    card.body = String(body.body || '');
    card.updatedAt = new Date().toISOString();
    writeState(state);
    json(res, 200, { state, card });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/cards/delete') {
    const body = await readBody(req);
    const state = readState();
    const before = state.cards.length;
    state.cards = state.cards.filter((entry) => entry.id !== body.id);
    if (state.cards.length === before) {
      json(res, 404, { error: 'Card not found' });
      return;
    }
    writeState(state);
    json(res, 200, { state });
    return;
  }
  json(res, 404, { error: 'Unknown API route' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    if (url.pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
      return;
    }
    if (url.pathname === '/docs/replication-plan.md') {
      const planPath = path.join(ROOT, 'docs', 'replication-plan.md');
      text(res, 200, fs.readFileSync(planPath, 'utf8'), 'text/markdown; charset=utf-8');
      return;
    }
    const filePath = safePublicPath(url.pathname);
    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      text(res, 404, 'Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(fs.readFileSync(filePath));
  } catch (err) {
    json(res, 500, { error: String(err.message || err) });
  }
});

ensureState();
server.listen(PORT, HOST, () => {
  console.log('PRACTICE BUILD, NOT A SUBMISSION');
  console.log('Cardwell practice replica running at http://' + HOST + ':' + PORT);
});
