# Segment Routing Atlas

An interactive, mobile-first visual atlas exploring telco **IP/MPLS** transport from first principles through **SR-MPLS**, **SRv6**, **RFC 9800 uSID compression**, router **ASIC silicon pipelines**, **2026 IETF standards & halted drafts**, **industry fault lines**, **5G mobile user plane slicing**, **IPoDWDM coherent optical transport**, and **AI GPU Clos fabrics**.

**Live Site:** [https://amilawjsr.github.io/segment-routing-atlas/](https://amilawjsr.github.io/segment-routing-atlas/)

## Eight Interactive Realms

| Realm | Focus | Interactive Mechanics |
| --- | --- | --- |
| `00` **Spatial Atlas** | Macro End-to-End Map | Pan/pinch-zoom world, global Protocol Lens (`LDP/RSVP`, `SR-MPLS`, `SRv6`, `uSID`), structured micro-packet Canvas 2D renderer |
| `01` **First Principles** | Evolution & TI-LFA | Compare Pure IP, RSVP-TE (`O(N²)` core state), and SR (`0` core state); cut live fiber links to trigger `<50ms` TI-LFA (`RFC 9855`) |
| `02` **Packet & Control** | Data & Control Plane | 6-hop animated register (`PUSH/SWAP/POP`, `SL--`, **`SHIFT << 16`** uSID, G-SRv6), MTU overhead slider, IGP/BGP-LS/PCEP matrix |
| `03` **Router ASIC Die** | Hardware Silicon | 6-stage packet pipeline (`SerDes → Parser → LPM → Barrel Shifter → VoQ → ZR+`) across Cisco Silicon One, Broadcom Jericho3/TH5, Juniper Express 5, Huawei Solar 5.0 |
| `04` **Standards Map** | 2018–2026 IETF Graph | Filterable constellation of RFCs (`RFC 8402` → `RFC 9800` → `RFC 9994` → `RFC 10064`), active 2026 drafts, and stopped/merged drafts (`H.Insert`, `CRH`, `SRm6`) |
| `05` **Industry Fault Lines** | Ecosystem Splits | Visual comparisons: `uSID vs G-SRv6`, `6man H.Insert & CRH`, `Flex-Algo vs VTN/FlexE`, `SRv6 vs MPLS MNA` |
| `06` **5G & Slicing** | Mobile Core (`MUP`) | Toggle Legacy GTP-U vs stateless **RFC 9433 SRv6 MUP** (`TEID+QFI` SID encoding) across `uRLLC` / `eMBB` / `mMTC` slices |
| `07` **Optical / DC** | IPoDWDM & AI Fabrics | Collapse OTN/transponders into `400G/800G ZR+` router optics; inspect `VXLAN`, `SRv6 DC-WAN`, and 2026 `AI GPU Static uSID` Clos fabrics |

## Local Development

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production bundle -> dist/
npm run preview  # preview production bundle
```

## Tech Stack

- **React 19 + TypeScript + Vite 6** (`base: './'` with hash routing for reliable GitHub Pages subpaths)
- **Vanilla Modern CSS** (*Archival Paper & Optical Ink* default theme + *Blueprint Slate* dark drafting theme, `@container` queries, `100dvh`, `env(safe-area-inset-*)`, `linear()` spring easing, View Transitions API, native `<dialog>`)
- **Bespoke SVG Technical Icons & Canvas 2D Micro-Packet Engine**
- **GitHub Actions → GitHub Pages** (`.github/workflows/deploy-pages.yml`)
