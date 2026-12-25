# SAT Sprint Studio

Update my "SAT Sprint" app with these exact fixes and upgrades:

1. Brand Logo & PWA Icons:
- Replace the app logo, navbar/header mark, and PWA manifest icons with my cute cat-writing-in-notebook illustration (attached/uploaded as logo). Add a clean circular/rounded badge frame so it stays sharp on mobile and desktop.

2. Fix Practice Mode (Must Actually Launch Questions):
- Clicking "Start Practicing" (or any Topic/Difficulty pill) must immediately open an interactive Question Runner card—never a dead button.
- Include both Math (randomized dynamic generators for Linear Equations, Systems, Quadratics & Vertex, Ratios & Percents, Circles & Geometry) and Reading & Writing (Words in Context, Transitions, Rhetorical Synthesis, Boundaries) with answer choices, submit check, 2-line explanation, "Was Desmos faster?" toggle, and auto-saving wrong answers to Mistake Log.
- Fix the clipped "Test Notification" button on the Dashboard so it fits cleanly with proper padding.

3. Embedded Desmos Sandbox in Desmos Lab:
- Add an interactive embedded Desmos graphing calculator panel inside Desmos Lab (with preloaded expressions for each of the 5 tricks: Systems, Quadratics/Vertex, Sliders k/c, Regression ~, and Messy Expressions, plus a "Load into Desmos" button and an "Open in desmos.com" fallback link).

4. Level System & Interesting Progression:
- Add a visible Level badge + XP bar (e.g., Level 1: Warmup -> Level 2: Graph Scout -> Level 3: Slider Smith -> Level 4: Regression Pro -> Level 5: SAT Boss) on the Dashboard and Stats view.
- Award XP for completing questions, marking Desmos tricks done, and clearing Mistake Log items, with a subtle level-up toast/banner.
-

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/430915b4-c718-4672-990a-1eaade84c1cf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
