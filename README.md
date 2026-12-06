# Edge-AI Smart Agriculture with Autonomous Irrigation: 3D presentation

Live deck: https://kuldeepsisodiya.github.io/edge-ai-irrigation-3d/

An interactive three.js presentation for the PIEMR Indore project: four-zone precision irrigation. ESP32 sensor nodes send readings over LoRa to a Raspberry Pi 4, which decides when and where to water.

Keyboard controls:

| Key | Action |
|---|---|
| ← → | Navigate |
| F | Full screen |
| N | Speaker notes |
| E | Edit text |

All 3D models are procedural and built in code. three.js r169 is vendored under `lib/` (MIT licence).

## Prompt to make a deck like this

Copy the prompt below into Claude (or another AI coding assistant), and replace the parts in `[brackets]` with your own project.

```text
Build a 3D project presentation for my college project, in two matching formats:
(1) an interactive web deck I can host on GitHub Pages, and
(2) a PowerPoint (.pptx) version with the same slides and speaker notes.

PROJECT
- Title: [project title]
- College / department: [college name], [department]; team: [names]; guide: [guide name]
- One-line idea: [what the system does, e.g. "ESP32 sensor nodes send soil readings over LoRa
  to a Raspberry Pi 4, which decides when and where to water"]
- Hardware / parts: [list of main components and quantities]
- What works today vs. what is still in progress: [status]
- 5–6 recent papers to compare against: [authors, year, title, DOI]

SLIDES (about 14, one message per slide, short viva-style headings in plain words)
1. Title  2. Problem: the core question  3. Objectives  4. Literature survey table
(Authors | Year | Approach | What it did | Limitation for our goal)  5. Research gap
6. Components used  7. Operational flow (architecture)  8. Proposed flow (processing pipeline)
9. Comparison of the two main boards  10. How the system works step by step
11. Prototype status (what works / what's next)  12. Advantages & future scope
13. References  14. Thank you

WEB DECK
- three.js (vendored locally, no CDN), ES modules, no build step; runs from a plain static server.
- Every 3D model built procedurally in code (boards, sensors, valves, pump, farm scene),
  no downloaded models or images.
- 16:9 stage with HTML text over a 3D scene; each slide has its own camera shot,
  smooth transitions, and labelled callouts that point at parts of the 3D models.
- Keys: ← → navigate, F full screen, N speaker notes, E edit text in place.
- Dark theme, one accent colour per subsystem, readable at the back of a classroom.

POWERPOINT
- Built with pptxgenjs (16:9 wide), using renders of the 3D scenes as slide backgrounds,
  native tables and charts, and the same speaker notes as the web deck.
- Validate the file so it opens in PowerPoint without repair.

WRITING RULES
- Simple English that a non-expert examiner understands; no jargon words
  (e.g. say "checks" not "validates", "fixed formulas" not "index-based rules").
- Be honest: mark unfinished features as "in progress" or "planned", never as done.
- Literature summaries must come from each paper's abstract; cite every paper on References.
- Keep personal data (roll / enrolment numbers) out of the public web version.

DELIVERY
- A script that copies the web deck into a `site/` folder and pushes it to GitHub Pages.
- Screenshot every slide (web and PPTX) and fix any overlapping or cut-off text before finishing.
```

**Tips:**
- Ask for changes one slide at a time, for example "in slide 7 give heading as Proposed flow". It's faster and safer than asking for everything at once.
- After each change, ask it to rebuild both formats and push the site, so the PPTX and web versions stay the same.
