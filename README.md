# Cardwell practice replica

**PRACTICE BUILD, NOT A SUBMISSION.**

Clone Hackathon practice kit for Monday Lin Paing Kee. Local demo only.

The product to clone is revealed at kickoff on 3 January 2027. This zip does **not** clone a branded commercial product. It contains:

1. A replication-plan document for Round 1 thinking
2. A small clean-room practice replica of **Cardwell**, an original sample index-card desk invented for this kit

Use this kit to rehearse layout, workflows, persistence, keyboard shortcuts, and empty states. Do not submit it as the Clone Hackathon replica.

## Requirements

- Node.js 18 or newer
- No paid API key
- No database server

## Run locally

From the unzipped folder:

```bash
cd 15-clone-hackathon-practice-replica
npm install
npm start
```

`npm install` is optional because this project uses only the Node.js standard library.

Then open:

- URL: http://127.0.0.1:3015
- Port: 3015

To use another port:

```bash
PORT=4015 npm start
```

## Seeded demo data

On first start the server copies `data/seed.json` to `data/state.json`. Cardwell opens with two drawers and five sample cards.

Use **Reset demo data** to restore the seed.

## Main workflow

1. Open http://127.0.0.1:3015
2. Confirm the practice-build banner
3. Open the **Kitchen** drawer and select a card
4. Edit the card body and save
5. Press `/` to search, `n` to add a card, and `Escape` to clear search
6. Reload the page and confirm the edit persisted
7. Search for a string with no matches and confirm the empty state

## Documents

- `docs/replication-plan.md` — replication-plan document
- `docs/replication-plan.html` — printable source of the same plan

## What this prototype does not do

- It is not a Clone Hackathon submission
- It is not a copy of Gmail, Notion, Trello, Linear, or any other branded product
- It does not scrape, rip, or reuse third-party CSS or JS

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/clone-hackathon-practice/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.

Practice build, not a submission. Clone Hackathon reveals the product at kickoff. The same label is kept in the Pages demo.
