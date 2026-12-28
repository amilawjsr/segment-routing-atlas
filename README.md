# Segment Routing Atlas

A visual, interactive explanation of segment routing, from "why does a router pick this road?" to the bits on the wire, the standards, and where the industry is today.

**Live site:** https://amilawjsr.github.io/segment-routing-atlas/

| View | What it does |
| --- | --- |
| **Story** | 25 steps on one small network. Arrow keys or Next to move, click anything for detail, scroll or pinch to zoom. |
| **Lab** | Build a path or break a link, then look at the same moment as a network, a router, a packet, or bits. |
| **Standards** | 63 RFCs and 18 drafts by year and topic, with what each one builds on. Play the history, or select one to see its connections. |
| **Industry** | The open disagreements drawn side by side, who built what, and who says they run it. |
| **Papers** | The research, reduced to the question asked and what was found. |
| **Glossary** | Every term with a picture on the same network. |

## Accuracy

Nothing on the network map is a canned animation. `src/net/` holds a small forwarding simulator: real shortest paths, real TI-LFA repairs, and real headers for SR-MPLS, SRv6 with a routing header, NEXT-CSID (uSID) and REPLACE-CSID. Tests check that all four encodings follow the same path and that every single-link failure is repaired.

- RFC and draft titles, dates, categories, updates and normative references are generated from the RFC Editor and the IETF Datatracker into `src/data/generated.json`.
- One-line summaries in `curated.json` and `drafts.json`, deployment claims in `evidence.ts`, and papers in `papers.ts` are written by hand. Each claim links to its source, and the type of source is shown.
- The network, its costs, delays, labels and addresses are invented for teaching.

## Develop

Node 22.18 or newer.

```bash
npm install
npm run dev
npm test             # simulator checks
npm run build
npm run standards    # refresh RFC and draft data (needs internet)
```

Pushing to `main` runs the tests, then builds and deploys to GitHub Pages.
