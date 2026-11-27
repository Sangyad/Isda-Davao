import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(root, 'data');
mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(
  process.env.DB_PATH || path.join(dataDir, 'fishes.db'),
);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS habitats (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS fish (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    common_name      TEXT NOT NULL,
    local_name       TEXT NOT NULL DEFAULT '',
    scientific_name  TEXT NOT NULL,
    family           TEXT NOT NULL DEFAULT '',
    habitat_id       INTEGER REFERENCES habitats(id) ON DELETE SET NULL,
    habitat_note     TEXT NOT NULL DEFAULT '',
    max_length_cm    REAL,
    depth_min_m      INTEGER,
    depth_max_m      INTEGER,
    diet             TEXT NOT NULL DEFAULT '',
    iucn_status      TEXT NOT NULL DEFAULT 'LC',
    edible           INTEGER NOT NULL DEFAULT 1,
    description      TEXT NOT NULL DEFAULT '',
    image_url        TEXT,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const HABITATS = [
  ['Coral Reef', 'Coral heads, reef flats and drop-offs around Samal, Talikud and the gulf’s fringing reefs.'],
  ['Coastal & Pelagic', 'Open gulf water and the coastline, from the surface down to the shelf edge.'],
  ['Estuary & Mangrove', 'River mouths, brackish creeks and mangrove forests lining the gulf coast.'],
  ['Freshwater', 'Rivers, streams, ponds and rice paddies in and around Davao City.'],
  ['Deep Sea', 'Cold, deep water beyond the gulf shelf, fished by longliners and handliners.'],
];

const insertHabitat = db.prepare(
  'INSERT OR IGNORE INTO habitats (name, description) VALUES (?, ?)',
);
for (const [name, description] of HABITATS) insertHabitat.run(name, description);

const SEED = [
  {
    common: 'Milkfish', local: 'Bangus', sci: 'Chanos chanos', family: 'Chanidae',
    habitat: 'Estuary & Mangrove', len: 180, depth: [0, 30],
    diet: 'Algae, plankton, small invertebrates', iucn: 'LC', edible: 1,
    note: 'Grown in brackish ponds around the gulf; wild fry are gathered along mangrove shores.',
    desc: 'The Philippines’ national fish, prized for its sweet, fatty flesh. In Davao, bangus is farmed in brackish ponds along the coast while wild fry are collected from mangrove-lined shores.',
    image_url: '/images/chanos_chanos.jpg',
  },
  {
    common: 'Frigate tuna', local: 'Tulingan', sci: 'Auxis thazard', family: 'Scombridae',
    habitat: 'Coastal & Pelagic', len: 65, depth: [0, 200],
    diet: 'Small fish, squid, crustaceans', iucn: 'LC', edible: 1,
    note: 'Caught year-round in the gulf; a fixture of Bankerohan and Agdao markets.',
    desc: 'A small, fast-swimming tuna that schools near the surface and is a staple of Davao’s wet markets. Often cooked in coconut milk, or dried and smoked as tulingan flakes.',
    image_url: '/images/auxis_thazard.jpg',
  },
  {
    common: 'Bali sardinella', local: 'Tamban', sci: 'Sardinella lemuru', family: 'Clupeidae',
    habitat: 'Coastal & Pelagic', len: 23, depth: [0, 50],
    diet: 'Plankton (filter feeder)', iucn: 'NT', edible: 1,
    note: 'Schools along the Davao coastline, especially during the northeast monsoon.',
    desc: 'A slender sardine that forms huge schools in coastal waters and feeds on plankton. It supports local bait fisheries and is sold fresh, salted, or canned.',
    image_url: '/images/sardinella_inat_1.jpg',
  },
  {
    common: 'Shortfin scad', local: 'Galunggong', sci: 'Decapterus macrosoma', family: 'Carangidae',
    habitat: 'Coastal & Pelagic', len: 35, depth: [0, 300],
    diet: 'Zooplankton, small crustaceans', iucn: 'LC', edible: 1,
    note: 'One of the top landings in Davao City’s public markets.',
    desc: 'A small scad with a silvery body and a row of hard scutes along its tail. One of the most affordable fish in Davao markets, usually fried or cooked into sinigang.',
  },
  {
    common: 'Indian mackerel', local: 'Alumahan', sci: 'Rastrelliger kanagurta', family: 'Scombridae',
    habitat: 'Coastal & Pelagic', len: 42, depth: [0, 150],
    diet: 'Plankton, small fish', iucn: 'LC', edible: 1,
    note: 'Common in open-water catches and at local grill stalls.',
    desc: 'A mackerel with wavy dark stripes along its back, common in the gulf’s open water. Its rich, oily flesh makes it a favourite for grilling and paksiw.',
  },
  {
    common: 'Orange-spotted grouper', local: 'Lapu-lapu', sci: 'Epinephelus coioides', family: 'Serranidae',
    habitat: 'Coral Reef', len: 120, depth: [1, 100],
    diet: 'Fish, crustaceans, cephalopods', iucn: 'NT', edible: 1,
    note: 'Reefs around Samal, Talikud and the gulf’s fringing reefs.',
    desc: 'A large, territorial grouper that ambushes prey around coral heads and rocky ledges. Highly valued in Davao restaurants and often sold live; its slow growth makes it vulnerable to overfishing.',
  },
  {
    common: 'Button snapper', local: 'Maya-maya', sci: 'Lutjanus boutton', family: 'Lutjanidae',
    habitat: 'Coral Reef', len: 35, depth: [10, 50],
    diet: 'Small fish, crustaceans', iucn: 'LC', edible: 1,
    note: 'Reef slopes and coral heads near Samal Island.',
    desc: 'A small snapper with a pinkish body and a dark blotch near the base of the tail. Caught on reef slopes and sold fresh in Davao’s public markets.',
  },
  {
    common: 'Giant trevally', local: 'Talakitok', sci: 'Caranx ignobilis', family: 'Carangidae',
    habitat: 'Coastal & Pelagic', len: 170, depth: [10, 188],
    diet: 'Fish, crustaceans, squid', iucn: 'LC', edible: 1,
    note: 'Reef edges and drop-offs; also a target for sport-fishing charters.',
    desc: 'The giant trevally, a powerful predator that patrols reef edges and drop-offs. Popular with sport anglers and valued as a firm-fleshed food fish.',
  },
  {
    common: 'Goldspotted rabbitfish', local: 'Kitong', sci: 'Siganus guttatus', family: 'Siganidae',
    habitat: 'Coral Reef', len: 42, depth: [0, 20],
    diet: 'Algae and seagrass', iucn: 'LC', edible: 1,
    note: 'Seagrass beds and reef flats around the Island Garden City of Samal.',
    desc: 'A rabbitfish with a gold-spotted body and venomous dorsal spines. It grazes on algae in shallow reef flats and seagrass beds around Samal and Talikud.',
  },
  {
    common: 'Forktail rabbitfish', local: 'Danggit', sci: 'Siganus argenteus', family: 'Siganidae',
    habitat: 'Coral Reef', len: 40, depth: [0, 40],
    diet: 'Algae and seagrass', iucn: 'LC', edible: 1,
    note: 'Reef flats and seagrass meadows; dried in coastal villages.',
    desc: 'A fork-tailed rabbitfish, often dried and sold as danggit. In Davao it is caught around seagrass meadows and reef flats, especially near the gulf’s islands.',
  },
  {
    common: 'Swordfish', local: 'Malasugi', sci: 'Xiphias gladius', family: 'Xiphiidae',
    habitat: 'Deep Sea', len: 455, depth: [0, 800],
    diet: 'Fish, squid', iucn: 'LC', edible: 1,
    note: 'Deep water beyond the gulf shelf; landed at Davao’s fish ports.',
    desc: 'A billfish with a long, flattened sword and a warm-blooded body that lets it hunt in deep, cold water. Targeted by Davao’s artisanal and commercial longline fleets.',
  },
  {
    common: 'Yellowfin tuna', local: 'Bariles', sci: 'Thunnus albacares', family: 'Scombridae',
    habitat: 'Coastal & Pelagic', len: 239, depth: [0, 250],
    diet: 'Fish, squid, crustaceans', iucn: 'LC', edible: 1,
    note: 'A key species for Davao’s tuna handline and longline fishers.',
    desc: 'A fast, warm-bodied tuna with bright yellow fins and a long, sickle-shaped second dorsal fin. A major catch for Davao Gulf fishers and the backbone of the region’s tuna trade.',
  },
  {
    common: 'Whale shark', local: 'Butanding', sci: 'Rhincodon typus', family: 'Rhincodontidae',
    habitat: 'Coastal & Pelagic', len: 1800, depth: [0, 700],
    diet: 'Plankton and small fish', iucn: 'EN', edible: 0,
    note: 'Seasonal sightings in the gulf, especially near plankton blooms. Protected nationwide.',
    desc: 'The world’s largest fish, a filter-feeding shark that visits the Davao Gulf to feed on plankton and small fish. Protected nationwide; sightings are a highlight for local tourism.',
  },
  {
    common: 'Blacktip reef shark', local: 'Pating', sci: 'Carcharhinus melanopterus', family: 'Carcharhinidae',
    habitat: 'Coral Reef', len: 200, depth: [0, 75],
    diet: 'Fish, crustaceans', iucn: 'VU', edible: 1,
    note: 'Shallow reef flats around Samal and Talikud.',
    desc: 'A small reef shark with black-tipped fins that patrols shallow reef flats. Like most sharks, it grows slowly and is vulnerable to fishing pressure.',
  },
  {
    common: 'Striped snakehead', local: 'Dalag', sci: 'Channa striata', family: 'Channidae',
    habitat: 'Freshwater', len: 100, depth: [1, 10],
    diet: 'Fish, frogs, crustaceans', iucn: 'LC', edible: 1,
    note: 'Rivers, canals and rice paddies in Davao’s inland barangays.',
    desc: 'A hardy freshwater snakehead that can breathe air and survive in stagnant water. Found in rivers, canals and rice paddies around Davao City.',
  },
  {
    common: 'Nile tilapia', local: 'Tilapia', sci: 'Oreochromis niloticus', family: 'Cichlidae',
    habitat: 'Freshwater', len: 60, depth: [0, 20],
    diet: 'Plankton, algae, detritus', iucn: 'LC', edible: 1,
    note: 'Farmed in ponds and cages in Davao del Sur and nearby provinces.',
    desc: 'An introduced cichlid farmed in ponds and cages across Mindanao. It tolerates warm, low-oxygen water and is one of the most common freshwater fish in Davao markets.',
  },
  {
    common: 'Walking catfish', local: 'Hito', sci: 'Clarias batrachus', family: 'Clariidae',
    habitat: 'Freshwater', len: 47, depth: [0, 5],
    diet: 'Fish, insects, crustaceans', iucn: 'LC', edible: 1,
    note: 'Muddy ponds and slow-moving waterways around the city.',
    desc: 'A walking catfish with accessory breathing organs that let it cross wet ground. Common in muddy ponds and slow rivers; usually cooked in sinigang or adobo.',
  },
  {
    common: 'Common ponyfish', local: 'Sapsap', sci: 'Leiognathus equulus', family: 'Leiognathidae',
    habitat: 'Estuary & Mangrove', len: 28, depth: [0, 40],
    diet: 'Small invertebrates', iucn: 'LC', edible: 1,
    note: 'Estuaries and river mouths along the gulf coast.',
    desc: 'A small, silvery ponyfish with a deeply forked tail and a light-producing organ under its throat. Abundant in estuaries and shallow coastal waters.',
  },
  {
    common: 'Spotted scat', local: 'Kitang', sci: 'Scatophagus argus', family: 'Scatophagidae',
    habitat: 'Estuary & Mangrove', len: 38, depth: [0, 5],
    diet: 'Algae, detritus, small invertebrates', iucn: 'LC', edible: 1,
    note: 'Mangrove creeks and river mouths, especially as juveniles.',
    desc: 'A spotted scat that enters mangroves and river mouths, especially as a juvenile. Its name comes from the spots that cover its body; it is a common brackish-water food fish.',
  },
  {
    common: 'Giant mottled eel', local: 'Kasili', sci: 'Anguilla marmorata', family: 'Anguillidae',
    habitat: 'Freshwater', len: 200, depth: [0, 500],
    diet: 'Fish, crustaceans', iucn: 'LC', edible: 1,
    note: 'Upland streams and rivers draining into the gulf.',
    desc: 'A giant mottled eel that migrates from Davao’s rivers to the ocean to spawn. Valued as food and caught in freshwater streams around the city’s uplands.',
  },
  {
    common: 'Japanese threadfin bream', local: 'Bisugo', sci: 'Nemipterus japonicus', family: 'Nemipteridae',
    habitat: 'Coastal & Pelagic', len: 34, depth: [10, 80],
    diet: 'Small fish, crustaceans', iucn: 'LC', edible: 1,
    note: 'Sandy and muddy bottoms of the gulf, landed by trawlers.',
    desc: 'A threadfin bream with a pinkish body and a long filament on its dorsal fin. Trawled and handlined on the sandy and muddy bottoms of the gulf.',
  },
  {
    common: 'Narrow-barred Spanish mackerel', local: 'Tanguige (Mamsa)', sci: 'Scomberomorus commerson', family: 'Scombridae',
    habitat: 'Coastal & Pelagic', len: 240, depth: [10, 70],
    diet: 'Fish, squid', iucn: 'NT', edible: 1,
    note: 'Open gulf water; a prized catch for local handline fishers.',
    desc: 'A long, silver Spanish mackerel with vertical bars and a mouth full of sharp teeth. A fast predator prized for steaks and kinilaw.',
  },
];

const habitatId = new Map(
  db.prepare('SELECT id, name FROM habitats').all().map((h) => [h.name, h.id]),
);

const count = db.prepare('SELECT COUNT(*) AS n FROM fish').get().n;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO fish (
      common_name, local_name, scientific_name, family, habitat_id, habitat_note,
      max_length_cm, depth_min_m, depth_max_m, diet, iucn_status, edible, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of SEED) {
    insert.run(
      f.common, f.local, f.sci, f.family, habitatId.get(f.habitat) ?? null, f.note,
      f.len, f.depth[0], f.depth[1], f.diet, f.iucn, f.edible, f.desc,
    );
  }
}

const FISH_SELECT = `
  SELECT f.*, h.name AS habitat
  FROM fish f
  LEFT JOIN habitats h ON h.id = f.habitat_id
`;

export function listFish({ search = '', habitat = '', sort = 'name' } = {}) {
  const where = [];
  const params = [];

  if (search) {
    where.push(`(
      f.common_name LIKE ? OR f.local_name LIKE ? OR
      f.scientific_name LIKE ? OR f.family LIKE ?
    )`);
    const q = `%${search}%`;
    params.push(q, q, q, q);
  }
  if (habitat) {
    where.push('h.name = ?');
    params.push(habitat);
  }

  const order = {
    name: 'f.local_name COLLATE NOCASE ASC',
    largest: 'f.max_length_cm DESC',
    smallest: 'f.max_length_cm ASC',
    newest: 'f.id DESC',
  }[sort] ?? 'f.local_name COLLATE NOCASE ASC';

  const sql = `${FISH_SELECT}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${order}`;

  return db.prepare(sql).all(...params).map((row) => ({ ...row }));
}

export function getFish(id) {
  const row = db.prepare(`${FISH_SELECT} WHERE f.id = ?`).get(id);
  return row ? { ...row } : null;
}

export function createFish(input) {
  const info = db.prepare(`
    INSERT INTO fish (
      common_name, local_name, scientific_name, family, habitat_id, habitat_note,
      max_length_cm, depth_min_m, depth_max_m, diet, iucn_status, edible, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    input.common_name,
    input.local_name ?? '',
    input.scientific_name,
    input.family ?? '',
    input.habitat_id ?? null,
    input.habitat_note ?? '',
    input.max_length_cm ?? null,
    input.depth_min_m ?? null,
    input.depth_max_m ?? null,
    input.diet ?? '',
    input.iucn_status ?? 'LC',
    input.edible ? 1 : 0,
    input.description ?? '',
  );
  return getFish(Number(info.lastInsertRowid));
}

export function updateFish(id, input) {
  const info = db.prepare(`
    UPDATE fish SET
      common_name = ?, local_name = ?, scientific_name = ?, family = ?,
      habitat_id = ?, habitat_note = ?, max_length_cm = ?, depth_min_m = ?,
      depth_max_m = ?, diet = ?, iucn_status = ?, edible = ?, description = ?
    WHERE id = ?
  `).run(
    input.common_name,
    input.local_name ?? '',
    input.scientific_name,
    input.family ?? '',
    input.habitat_id ?? null,
    input.habitat_note ?? '',
    input.max_length_cm ?? null,
    input.depth_min_m ?? null,
    input.depth_max_m ?? null,
    input.diet ?? '',
    input.iucn_status ?? 'LC',
    input.edible ? 1 : 0,
    input.description ?? '',
    id,
  );
  return info.changes ? getFish(id) : null;
}

export function deleteFish(id) {
  return db.prepare('DELETE FROM fish WHERE id = ?').run(id).changes > 0;
}

export function listHabitats() {
  return db.prepare(`
    SELECT h.id, h.name, h.description, COUNT(f.id) AS fish_count
    FROM habitats h
    LEFT JOIN fish f ON f.habitat_id = h.id
    GROUP BY h.id
    ORDER BY h.id
  `).all().map((row) => ({ ...row }));
}

export function habitatExists(id) {
  return Boolean(db.prepare('SELECT 1 AS ok FROM habitats WHERE id = ?').get(id));
}

export function getStats() {
  const row = db.prepare(`
    SELECT
      COUNT(*) AS species,
      SUM(edible) AS edible,
      COUNT(DISTINCT habitat_id) AS habitats,
      COUNT(DISTINCT family) AS families
    FROM fish
  `).get();
  return { ...row };
}
