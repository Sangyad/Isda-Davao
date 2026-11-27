# Isda Davao — Fishes of Davao City & the Davao Gulf

A working web app and SQLite database of fish species found in Davao City and the Davao Gulf.

## Quick start

### Without Docker (recommended for development)
```bash
cd ~/Projects/davao-fish-guide
npm start
```
Open **http://localhost:3000**.

### With Docker
```bash
cd ~/Projects/davao-fish-guide
docker compose up -d --build
```
Open **http://localhost:3000**. The container seeds the database on first start and keeps it in a Docker volume named `fishdata`.

## Features

- **22 species** from Davao City / the Davao Gulf — bangus, tulingan, lapu-lapu, talakitok, butanding, kasili, and more
- **SQLite database** with `fish` + `habitats` tables (local name, scientific name, family, habitat, size, depth, diet, IUCN status, Davao-specific notes)
- **Live search** across local, common, scientific and family names
- **Habitat filters** and sorting by name, size, or date added
- **Detail view** with taxonomy, facts, conservation badge and Davao-specific notes
- **Full CRUD** — add, edit and delete records from the browser, stored in SQLite
- **Real fish photographs** sourced from Wikipedia/Wikimedia Commons and iNaturalist, all under free licenses (CC BY-SA, CC BY, Public Domain, CC BY-NC)
- Responsive desktop/mobile layout, keyboard shortcut `/` to search, zero npm dependencies

## Project structure

```
davao-fish-guide/
├── server.js              # HTTP server, REST API, static files
├── db.js                 # SQLite schema + 22 seeded species
├── Dockerfile             # node:24-alpine image, non-root user, healthcheck
├── docker-compose.yml     # service + persistent "fishdata" volume
├── .dockerignore
├── package.json
├── README.md
└── public/
    ├── index.html         # the page
    ├── styles.css         # styling
    └── app.js             # UI, search/filter, CRUD, SVG art
└── data/                 # created on first run (git-ignore this)
```

## Docker commands

```bash
cd ~/Projects/davao-fish-guide

docker compose up -d           # start container
docker compose logs -f         # follow logs
docker compose ps              # status + health (Up + healthy)
docker compose down            # stop (preserves fishdata volume)
docker compose down -v         # stop and wipe the database
```

## API endpoints

| Method | Route               | Description                       |
|-------|---------------------|-----------------------------------|
| GET   | `/api/fish`         | List fish. `?search=&habitat=&sort=` |
| GET   | `/api/fish/:id`     | One fish                          |
| POST  | `/api/fish`         | Create (JSON body)                |
| PUT   | `/api/fish/:id`     | Replace a record                  |
| DELETE| `/api/fish/:id`     | Delete a record                   |
| GET   | `/api/habitats`     | Habitats with species counts      |
| GET   | `/api/stats`        | Species, habitat, family, edible  |
| GET   | `/api/health`       | Health check                      |

`sort` accepts `name`, `largest`, `smallest` or `newest`.

Example:
```bash
curl -X POST http://localhost:3000/api/fish \
  -H 'Content-Type: application/json' \
  -d '{"local_name":"Pugapo","common_name":"Coral grouper","scientific_name":"Cephalopholis miniata","family":"Serranidae","habitat_id":1,"max_length_cm":41,"depth_min_m":2,"depth_max_m":150,"diet":"Fish, crustaceans","iucn_status":"LC","edible":true,"description":"A small red grouper of Davao Gulf reefs."}'
```

## Image attribution

All 22 species have real photographs from Wikipedia/Wikimedia Commons and iNaturalist under free licenses. The `public/images/credits.json` file documents each photo's artist, license, and source page.

Species with **no attribution required** (Public domain / CC0):
- Swordfish (*Xiphias gladius*)
- Yellowfin tuna (*Thunnus albacares*)

Species with **CC BY-SA** (must share-alike):
- Milkfish, Frigate tuna, Orange-spotted grouper, Blacktip reef shark, Striped snakehead, Nile tilapia, Walking catfish, Common ponyfish, Spotted scat, Giant mottled eel, Japanese threadfin bream, Narrow-barred Spanish mackerel, Whale shark

Species with **CC BY** (attribution required):
- Indian mackerel, Goldspotted rabbitfish, Forktail rabbitfish

Species with **CC BY-NC** (non-commercial):
- Bali sardinella, Button snapper, Shortfin scad (iNaturalist variants)

## Local development

The app runs on Node 22.13+ (developed on Node 26). No npm install needed — Node's built-in `http`, `fs`, and `sqlite` modules are used exclusively.

To reset the local database:
```bash
rm -f data/fishes.db data/fishes.db-wal data/fishes.db-shm
npm start
```

## Notes

- Local fish names vary across Mindanao; entries are a starting point, not a taxonomic authority.
- Conservation statuses follow the IUCN Red List; sizes and depth ranges are typical maxima.
- The Docker volume `fishdata` persists across `docker compose down` (but not `docker compose down -v`).
- If Docker commands fail, check `docker context ls` — the CLI was previously pointed at a broken Docker Desktop socket.