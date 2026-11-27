import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listFish, getFish, createFish, updateFish, deleteFish,
  listHabitats, getStats, habitatExists,
} from './db.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function fail(res, status, message, details) {
  json(res, status, { error: message, ...(details ? { details } : {}) });
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) throw new Error('Request body too large');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('Invalid JSON body');
  }
}

const IUCN = new Set(['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX', 'DD', 'NE']);

function text(value, max = 400) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function number(value, min, max) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

function validateFish(body) {
  const errors = {};

  const common_name = text(body.common_name, 120);
  const scientific_name = text(body.scientific_name, 160);
  const local_name = text(body.local_name, 120);
  const family = text(body.family, 120);

  if (!common_name) errors.common_name = 'Common name is required.';
  if (!scientific_name) errors.scientific_name = 'Scientific name is required.';

  const rawHabitat = body.habitat_id;
  const habitat_id = rawHabitat === null || rawHabitat === undefined || rawHabitat === ''
    ? null
    : Number(rawHabitat);
  if (habitat_id !== null && (!Number.isInteger(habitat_id) || habitat_id < 1)) {
    errors.habitat_id = 'Choose a valid habitat.';
  } else if (habitat_id !== null && !habitatExists(habitat_id)) {
    errors.habitat_id = 'That habitat does not exist.';
  }

  const max_length_cm = number(body.max_length_cm, 0.1, 3000);
  const depth_min_m = number(body.depth_min_m, 0, 2000);
  const depth_max_m = number(body.depth_max_m, 0, 2000);
  if (depth_min_m !== null && depth_max_m !== null && depth_min_m > depth_max_m) {
    errors.depth_max_m = 'Max depth must be greater than min depth.';
  }

  const iucn_status = IUCN.has(body.iucn_status) ? body.iucn_status : 'LC';

  return {
    errors,
    value: {
      common_name,
      local_name,
      scientific_name,
      family,
      habitat_id,
      habitat_note: text(body.habitat_note, 600),
      max_length_cm,
      depth_min_m,
      depth_max_m,
      diet: text(body.diet, 240),
      iucn_status,
      edible: body.edible === true || body.edible === 1 || body.edible === '1' || body.edible === 'on',
      description: text(body.description, 2000),
    },
  };
}

async function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.resolve(publicDir, `.${relative}`);

  if (!filePath.startsWith(publicDir + path.sep)) {
    return fail(res, 403, 'Forbidden');
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) return fail(res, 404, 'Not found');

    const data = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': path.extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=300',
    });
    res.end(data);
  } catch {
    fail(res, 404, 'Not found');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
  const { pathname } = url;

  try {
    if (pathname === '/api/health') {
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/habitats' && req.method === 'GET') {
      return json(res, 200, listHabitats());
    }

    if (pathname === '/api/stats' && req.method === 'GET') {
      return json(res, 200, getStats());
    }

    if (pathname === '/api/fish' && req.method === 'GET') {
      const data = listFish({
        search: (url.searchParams.get('search') ?? '').trim().slice(0, 100),
        habitat: (url.searchParams.get('habitat') ?? '').trim().slice(0, 60),
        sort: url.searchParams.get('sort') ?? 'name',
      });
      return json(res, 200, data);
    }

    if (pathname === '/api/fish' && req.method === 'POST') {
      const body = await readJson(req);
      const { errors, value } = validateFish(body);
      if (Object.keys(errors).length) {
        return fail(res, 422, 'Please check the highlighted fields.', errors);
      }
      return json(res, 201, createFish(value));
    }

    const match = pathname.match(/^\/api\/fish\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);

      if (req.method === 'GET') {
        const fish = getFish(id);
        return fish ? json(res, 200, fish) : fail(res, 404, 'Fish not found');
      }

      if (req.method === 'PUT' || req.method === 'PATCH') {
        if (!getFish(id)) return fail(res, 404, 'Fish not found');
        const body = await readJson(req);
        const { errors, value } = validateFish(body);
        if (Object.keys(errors).length) {
          return fail(res, 422, 'Please check the highlighted fields.', errors);
        }
        return json(res, 200, updateFish(id, value));
      }

      if (req.method === 'DELETE') {
        return deleteFish(id)
          ? json(res, 200, { deleted: true })
          : fail(res, 404, 'Fish not found');
      }
    }

    if (pathname.startsWith('/api/')) {
      return fail(res, 404, 'Unknown API route');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return fail(res, 405, 'Method not allowed');
    }

    return serveStatic(req, res, pathname);
  } catch (error) {
    console.error(error);
    const message = error.message === 'Invalid JSON body' || error.message === 'Request body too large'
      ? error.message
      : 'Internal server error';
    return fail(res, message === 'Internal server error' ? 500 : 400, message);
  }
});

const basePort = Number(process.env.PORT) || 3000;

function listen(port, attemptsLeft = 5) {
  server.once('error', (error) => {
    if (error.code === 'EADDRINUSE' && attemptsLeft > 0) {
      console.log(`Port ${port} is busy, trying ${port + 1}…`);
      listen(port + 1, attemptsLeft - 1);
    } else {
      console.error(error);
      process.exit(1);
    }
  });

  server.listen(port, () => {
    console.log(`\n  Isda Davao is running at http://localhost:${port}\n`);
  });
}

listen(basePort);
