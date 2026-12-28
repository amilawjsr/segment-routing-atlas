# Segment Routing Atlas

A mobile-first, animated visual guide to telco **IP/MPLS** transport — from simple first principles (*"give the packet the map"*) through **SR-MPLS**, **SRv6**, **RFC 9800 uSID compression**, router **ASIC silicon chips**, **Cisco vs Huawei vs Juniper industry splits**, **2018–2026 IETF standards**, **5G mobile slicing**, **IPoDWDM 800G ZR+ optics**, and **AI GPU Clos fabrics**.

**Live Site:** [https://amilawjsr.github.io/segment-routing-atlas/](https://amilawjsr.github.io/segment-routing-atlas/)

## Guided 8-Chapter Learning Flow

| # | Chapter | What You Visually Experience |
| --- | --- | --- |
| `01` | **What Is Segment Routing?** | Animated boarding-pass analogy + clickable end-to-end architecture stack |
| `02` | **From IP & MPLS to SR** | Add routers to see `O(N²)` RSVP-TE state bloat; **Cut Main Fiber** for `<50ms` TI-LFA (`RFC 9855`) |
| `03` | **How Packets Travel** | Live popping **SR-MPLS** stack, sliding **`SHIFT << 16` uSID** tiles (`RFC 9800`), SRv6 SRH, G-SRv6 & control plane |
| `04` | **Inside the Router & Chip** | Zoom **`1× Rack → 10× Line Card → 100× Silicon ASIC`**, live 6-stage pipeline & 4 real chips |
| `05` | **The Industry Splits** | Animated head-to-head comparisons: `uSID vs G-SRv6`, `H.Insert & CRH`, `Flex-Algo vs VTN`, `SRv6 vs MPLS MNA` |
| `06` | **IETF Standards Atlas** | Large, tap-friendly 2018–2026 card atlas with interactive `Builds On` / `Enables` dependency tracing |
| `07` | **5G Mobile & Slicing** | Legacy GTP-U tromboning vs direct **RFC 9433 SRv6 MUP** edge breakout across `uRLLC` / `eMBB` / `mMTC` |
| `08` | **Optical Fiber & AI Fabrics** | Animated collapse of OTN shelves into **`800G ZR+`** router lasers + AI GPU static uSID Clos spraying |

## Tech Stack

- **React 19 + TypeScript + Vite 6 + Motion (`motion/react`)**
- **Vanilla Modern CSS** (*Archival Paper* light theme + *Blueprint Slate* dark drafting theme, `16–18px` body text, `44–48px` touch targets, `100dvh` safe-area chrome, slide-over `<dialog>` Journey Drawer)
- **GitHub Actions → GitHub Pages** (`base: './'`, hash routing)
