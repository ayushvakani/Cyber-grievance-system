---
name: Cyber Grievance Intelligence System
colors:
  surface: '#0f131c'
  surface-dim: '#0f131c'
  surface-bright: '#353942'
  surface-container-lowest: '#0a0e16'
  surface-container-low: '#181c24'
  surface-container: '#1c2028'
  surface-container-high: '#262a33'
  surface-container-highest: '#31353e'
  on-surface: '#dfe2ee'
  on-surface-variant: '#bcc9cd'
  inverse-surface: '#dfe2ee'
  inverse-on-surface: '#2c3039'
  outline: '#869397'
  outline-variant: '#3d494c'
  surface-tint: '#4cd7f6'
  primary: '#4cd7f6'
  on-primary: '#003640'
  primary-container: '#06b6d4'
  on-primary-container: '#00424f'
  inverse-primary: '#00687a'
  secondary: '#adc6ff'
  on-secondary: '#002e6a'
  secondary-container: '#0566d9'
  on-secondary-container: '#e6ecff'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#1bbd85'
  on-tertiary-container: '#00452e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#acedff'
  primary-fixed-dim: '#4cd7f6'
  on-primary-fixed: '#001f26'
  on-primary-fixed-variant: '#004e5c'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#0f131c'
  on-background: '#dfe2ee'
  surface-variant: '#31353e'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-code-lg:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-code-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-code-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
  label-tactical:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system embodies high-stakes, mission-critical defensive engineering and forensic intelligence, drawing core visual architecture from advanced defense platforms and intelligence cockpits. The aesthetic prioritizes absolute precision, zero-latency situational awareness, and dense contextual clarity over decorative filler.

The interface targets intelligence analysts, incident response commanders, and national security operators triage-testing complex threat surfaces under high stress. The visual language blends Technical Brutalism with Tactical Glassmorphism: razor-sharp borders, subtle low-luminescence cyan edge highlights, and layered obsidian surfaces. Every element communicates structural authority, unyielding reliability, and tactical readiness.

## Colors

The palette establishes an ultra-deep obsidian foundation engineered for extended operational watch environments without visual fatigue. High-potency chromatic signals are reserved strictly for triage telemetry, threat levels, and investigative breadcrumbs.

### Base Canvases & Surface Tiers
- **Void Canvas (`#0B0F17`)**: Base screen layer and structural framing canvas.
- **Surface Elevation 1 (`#111827`)**: Structural modules, intelligence dossiers, and telemetry split-panes.
- **Surface Elevation 2 (`#1E293B`)**: Interactive cards, active inspector panels, and floating control rails.
- **Surface Overlay (`#334155`)**: Sub-dividers, hover states, and recessed micro-telemetry wells.

### Structural Lines & Luminescence
- **Border Inactive (`#1E293B`)**: Default boundaries separating telemetry modules.
- **Border Structural (`#334155`)**: Focused card outlines and active partition strokes.
- **Border Luminescence Cyan (`rgba(6, 182, 212, 0.35)`)**: Tactical tracking state for selected telemetry nodes, live packet tracks, and active investigations.

### Threat Severity & Operational Matrix
- **Critical Severity (`#EF4444`)**: Unmitigated breach vectors, active payload detonations, root access anomalies. Paired with `rgba(239, 68, 68, 0.15)` tinted backdrops.
- **High Severity (`#F59E0B`)**: Suspicious horizontal traversal, anomalous privilege escalation, unverified grievance spikes. Paired with `rgba(245, 158, 11, 0.15)`.
- **Informational / Tracking (`#06B6D4` / `#3B82F6`)**: In-progress network packet dumps, active honeypots, and analyst assignments.
- **Resolved / Hardened (`#10B981`)**: Quarantined hosts, patched endpoints, validated benign signals.

### Typography Neutral Ramp
- **High-Contrast Text (`#F8FAFC`)**: Primary entity IDs, active alert titles, core forensic indicators.
- **Muted Cyan-Slate Text (`#94A3B8`)**: Operational secondary descriptions, column headers, metadata tags.
- **Ghost Data (`#64748B`)**: Timestamps, protocol delimiters, inactive hash states.

## Typography

Typography functions as a primary data discriminator. Structural framing and editorial narrative rely on **Inter** for clean readability, while technical identifiers, threat payloads, telemetry counters, and system configurations mandate **JetBrains Mono**.

### Typographic Governance
- Use uppercase for all `label-tactical` tokens with tracking set to `0.08em` for status tags, table headers, and subsystem labels.
- Zero ambiguity: IPv4/IPv6 addresses, SHA-256 hashes, port ranges, and UNIX timestamps must strictly employ `JetBrains Mono` at `label-code-md` or `label-code-sm`.
- Number columns in tabular data must utilize tabular figures (`font-variant-numeric: tabular-nums`) to prevent horizontal jitter during live telemetry ingestion.

## Layout & Spacing

The layout adopts a high-density, modular cockpit philosophy. Screens maximize real-estate efficiency through dense multi-pane tiling rather than deep scrolling patterns.

### Multi-Pane Architecture
- **Desktop (1440px+)**: Multi-column fluid grid. Layout defaults to a persistent 64px collapsible tactical rail, a 320px telemetry tree/filter pane, a flexible 8-to-12 column analytical viewport, and an optional 360px collapsible incident inspector.
- **Tablet / Laptop (1024px - 1439px)**: Split-pane workspace with drawer-based inspector panels; 16px margins and 12px module gutters.
- **Compact Displays (< 1024px)**: Single column operational view with full-bleed tab navigation and modal-driven investigative deep dives.

### Tactical Spacing Scale
- `space-xs` (4px): Micro-spacing between telemetry indicators and associated numerical values.
- `space-sm` (8px): Internal padding for compact pills, table cells, and status indicators.
- `space-md` (12px): Standard inner padding for telemetry cards and interactive input fields.
- `space-lg` (16px): Outer margin between grouped modular components and container headers.
- `space-xl` (24px): Primary separation between distinct functional investigation decks.

## Elevation & Depth

This design system avoids soft, pillowy, physical-drop shadows in favor of precise optical illumination and hard surface stacking. Depth conveys investigative priority and modal urgency.

### Surface Tiers & Border Luminescence
- **Base Bedrock (`#0B0F17`)**: Continuous baseline canvas.
- **Surface Elevation 1 (`#111827`)**: 1px border (`#1E293B`). Applied to persistent panels and unselected telemetry cards.
- **Surface Elevation 2 (`#1E293B`)**: 1px border (`#334155`). Applied to hover targets, inspector docks, and active entity rows.
- **Target Luminescence (Focused/Critical State)**: Hard 1px border overlay in `#06B6D4` or `#EF4444`, reinforced by a localized glow: `0 0 12px rgba(6, 182, 212, 0.25)` or `0 0 16px rgba(239, 68, 68, 0.3)`.
- **Command Overlays & Dialogs**: Backdrop blur of 12px with a 65% opacity mask on `#0B0F17`, bounded by a rigid 1px border in `#334155`.

## Shapes

The design system employs a geometric, surgical visual rhythm (`roundedness: 1`). Soft curves are eliminated to reinforce a precision-machined technical apparatus.

### Corner Radii Guidelines
- **Core Elements (Cards, Panels, Inputs, Buttons)**: Rigid 4px (`0.25rem`). Maintains disciplined line termination across modular grids.
- **Telemetry Chips & Tactical Badges**: 2px or 4px corner radius to ensure maximum readable area inside high-density tables.
- **Avatars & Entity Indicator Dots**: Strict circles for agent identity markers and live status pulses; square avatars with diagonal cutouts or 4px radii for non-human security principals and endpoint nodes.

## Components

### Buttons
- **Primary / Strike Action**: Solid `#06B6D4` background, `#0B0F17` text, font weight 600. On hover: subtle cyan glow (`0 0 10px rgba(6, 182, 212, 0.5)`).
- **Secondary / Containment Action**: Transparent background, 1px `#334155` border, `#F8FAFC` text. On hover: border `#06B6D4`, background `rgba(6, 182, 212, 0.08)`.
- **Destructive / Kill-Switch**: Transparent background, 1px `#EF4444` border, `#EF4444` text. On hover: `#EF4444` background with `#F8FAFC` text and localized red bloom.
- **Icon / Utility Actions**: Compact 32x32px square buttons, `#111827` background, 1px `#1E293B` border, transitioning to `#F8FAFC` icon tone on hover.

### Tactical Badges & Chips
- Monospaced, uppercase, letter-spacing `0.08em`, font size 10px to 11px.
- Height: 20px to 22px; padding: 0 6px.
- **Critical Chip**: Background `rgba(239, 68, 68, 0.12)`, text `#EF4444`, border `1px solid rgba(239, 68, 68, 0.4)`. Accompanied by a 6px static or pulsing neon dot.
- **High Chip**: Background `rgba(245, 158, 11, 0.12)`, text `#F59E0B`, border `1px solid rgba(245, 158, 11, 0.4)`.
- **In-Progress / Info Chip**: Background `rgba(6, 182, 212, 0.12)`, text `#06B6D4`, border `1px solid rgba(6, 182, 212, 0.4)`.
- **Hardened / Resolved Chip**: Background `rgba(16, 185, 129, 0.12)`, text `#10B981`, border `1px solid rgba(16, 185, 129, 0.4)`.

### Form Fields & Ingest Terminals
- **Input Containers**: Background `#111827`, 1px solid `#1E293B`, text `#F8FAFC`, placeholder `#64748B`.
- **Active / Query Focus**: Border transitions to `#06B6D4` with `0 0 0 1px #06B6D4` ring and subtle outer cyan aura.
- Monospaced inputs for search syntax, IP queries, CIDR blocks, and query strings.

### Telemetry Cards & Module Framing
- Background `#111827`, continuous 1px `#1E293B` stroke.
- Header strip: 36px height, uppercase `label-tactical` module title, right-aligned status pill or live counter indicator.
- Internal division using 1px horizontal line (`#1E293B`) cleanly separating module controls from data visualizers.

### Data Tables & Incident Logs
- Row height: Compact (32px) or Standard (40px) to maximize data density.
- Header row: Background `#0B0F17`, 1px bottom border `#334155`, text `#94A3B8`, font family `JetBrains Mono`, size 11px, uppercase.
- Row zebra-striping: Inactive rows `#111827`, alternating rows `#0E1420`. Hover row: `#1E293B` with high-contrast text.
- Left-edge severity indicator: 2px colored strip denoting threat severity on the active table row.

### Specialized Investigative Components
- **Graph Node Anchors**: Sharp hexagonal or squared micro-cards for entity resolution graphs (IPs, domains, threat actors) with colored edge connectors.
- **Timeline Scrubber**: Linear monospaced scrub track with color-coded ticks representing anomaly velocity over time.
- **Raw Telemetry Stream**: Console pane utilizing `#080C14` background, green/cyan terminal syntax highlighting, and persistent auto-scroll lock controls.