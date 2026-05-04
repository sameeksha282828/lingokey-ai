# Design Brief

## Direction

LingoKey AI — ChatGPT-inspired conversational learning platform with charcoal dark theme and teal-green accents. Clean, minimal modern aesthetic that prioritizes message clarity and conversational flow.

## Tone

Warm, approachable, conversational. Tech-forward minimalism: refined restraint paired with teal-green confidence. No decoration, pure functional clarity.

## Differentiation

ChatGPT-style message bubbles with left-aligned AI responses and right-aligned user input. Teal primary accent signals modern, approachable AI. Session-based chat history with no persistence friction.

## Color Palette

| Token       | OKLCH         | Role                              |
| ----------- | ------------- | --------------------------------- |
| background  | 0.14 0.01 240 | Charcoal base; minimal eye strain |
| foreground  | 0.98 0.005 240| High-contrast near-white          |
| card        | 0.19 0.015 240| Elevated surfaces for depth       |
| primary     | 0.52 0.18 180 | Teal; user input, CTA buttons     |
| accent      | 0.55 0.15 160 | Teal-green; AI suggestions        |
| secondary   | 0.22 0.01 240 | Muted backgrounds                 |
| muted       | 0.35 0.015 240| Disabled, tertiary interactions   |
| destructive | 0.55 0.22 25  | Error, delete, warning states     |

## Typography

- Display: **Space Grotesk** — Geometric confidence for headers, section titles
- Body: **Plus Jakarta Sans** — Open, friendly letterforms for message text and labels
- Mono: **JetBrains Mono** — Code snippets, grammar explanations, vocabulary alternatives
- Scale: Hero `text-6xl font-bold tracking-tight`, Chat `text-base`, Labels `text-xs font-semibold`, Body `text-base leading-relaxed`

## Elevation & Depth

No shadows. Depth achieved through: (1) background color variation (background → card → muted), (2) left-border accents on AI/community content, (3) opacity layers (`/40`, `/50`, `/60`).

## Structural Zones

| Zone    | Background     | Border                   | Notes                         |
| ------- | -------------- | ------------------------ | ----------------------------- |
| Header  | card (0.19)    | `border-b border-border` | Navigation, subtle lift       |
| Content | background     | —                        | Main chat/translate interface |
| Chat    | background     | —                        | Message bubbles inherit       |
| Footer  | secondary/30   | `border-t border-border` | Grounded, matches header      |

## Spacing & Rhythm

Gap between major sections: `gap-8 md:gap-12`. Chat message spacing: `mb-4`. Card padding: `p-4 md:p-6`. Rhythm via alternating opacity levels; no arbitrary spacing.

## Component Patterns

- **Buttons**: Solid teal primary (`bg-primary text-primary-foreground`); hover adds opacity shift
- **Message bubbles**: `.ai-message` (light gray muted), `.user-message` (teal primary)
- **Cards**: Rounded `lg`, `bg-card` with optional `border-l-4 border-accent` for AI/community content
- **Input fields**: `bg-secondary/30 border border-border` with `focus:ring-2 focus:ring-primary`
- **Badges**: Small pills, `bg-accent/20 text-accent`, mono font for tags

## Motion

- Entrance: Fade-in 300ms on message load; staggered 50ms per bubble for conversation effect
- Hover: All interactive elements use `.transition-smooth` (0.3s cubic-bezier). Card backgrounds lighten 5% L on hover
- Typing indicator: Subtle pulse (optional; omit if distracting)

## Constraints

- No raw hex colors or arbitrary Tailwind classes; all tokens via CSS variables
- Bold type hierarchy: Never same size/weight for different content types
- Teal accent reserved for user input and positive CTAs; destructive red for errors
- Dark mode only; no light variant
- No gradients, no glow effects, no bounce animations

## Signature Detail

ChatGPT-style conversation bubbles with teal primary accent for user input. Clean, minimal, and immediately recognizable as a modern conversational AI. Message flow and bubble positioning communicate interaction direction without extra visual noise.

---

# Translate Page

## Direction

Two-panel translation interface designed as a bold, functional tool — NOT Reverso's minimal white/gray aesthetic. Vivid panel separation, dramatic accent borders, and confident interactions create a premium, energetic translation experience.

## Layout

- **Desktop**: Side-by-side panels (50/50 split with 16px gap); language selectors above each; swap button centered between panels as large circular gesture
- **Mobile**: Stacked panels; swap button clearly visible with large touch target; full-width input/output

## Visual Hierarchy

| Element | Style | Purpose |
| --- | --- | --- |
| Input Panel | `.translate-panel` + `.translate-panel-accent` (golden left border) | Source language focus; accent signals input affordance |
| Output Panel | `.translate-panel` (no accent) | Read-only translation result |
| Language Buttons | `.language-selector` (violet-blue solid, bold text) | High contrast, confident interactions |
| Swap Button | `.swap-button` (golden-amber, circular) | Dramatic gesture between panels |
| Textarea | `.translate-textarea` (muted background, primary focus ring) | Large, comfortable input area |
| Character Counter | `.char-counter` (mono, muted text) | Subtle feedback below input |
| Action Buttons | Translate (primary), Copy (accent), Clear (muted), TTS (primary) | Functional clarity with accent sparingly for copy/alternate actions |

## Differentiation from Reverso

- **Color**: Reverso = white/light gray; LingoKey = deep charcoal (0.16) with vivid violet-blue (0.65) and golden-amber (0.75) accents
- **Borders**: Reverso = minimal; LingoKey = dramatic 2px panel borders + golden left accent on input panel
- **Typography**: Reverso = sans-serif neutral; LingoKey = Space Grotesk headlines + Plus Jakarta Sans body + JetBrains Mono for translations
- **Interactions**: Reverso = flat, minimal hover; LingoKey = 300ms smooth transitions, 2px lift on hover, scale animation on swap button
- **Energy**: Reverso = professional minimal; LingoKey = modern, confident, energetic without chaos

## Responsive Behavior

- Swap button: Large touch target (3rem) on mobile; hover scale effect on desktop
- Panels: Full stacked width on mobile (`flex-col`); 50/50 on tablet/desktop (`flex-row md:flex-row`)
- Language selectors: Dropdown or inline buttons; maintain visual prominence across breakpoints
- Output panel: Scrollable on mobile if content exceeds viewport height

