# LAIZY — handoff for the second version

Read this before changing anything.

## What LAIZY is
A Tamagotchi-style desktop pet. Every real ChatGPT prompt costs LAIZY water. When the water runs out, LAIZY dies. The point is to get people out of "autopilot" AI use. It does not police AI use.

## Rules (keep these the same so the two versions can be compared)
- Each LAIZY starts at **100%** water.
- Each ChatGPT prompt costs **25%** (4 prompts per life).
- At 0%: LAIZY dies (gray, flopped over), and one heart grays out.
- **3 hearts.** A new LAIZY appears after the death pause (currently 5 minutes, `pet.js`, the `setTimeout` in `useWater()`).
- After the 3rd death: game over.
- Faces by water: 100 = LAIZY-02, 75 = LAIZY-03, 50 = LAIZY-04, 25 and below = LAIZY-05.
- Speculation: one LAIZY lives on a small plant's daily water. The numbers are speculative, informed by OpenAI's Dec 9, 2026 report (about 11 mL per average query). They are not measurements.

## How it works
1. ChatGPT in Chrome → the **modified** "ChatGPT Model Usage Counter" extension counts each prompt and saves the total in extension storage.
2. `src/pet-bridge.js` (added to the extension) runs on `http://localhost:5500` and sends the total to the page with `window.postMessage`.
3. `pet.js` compares the new total with the last one and calls `useWater()` once per new prompt.

## Files
- `tamagotchi/`: `index.html`, `style.css`, `pet.js`, `assets/` (Illustrator PNGs). `*.backup*` files are old versions; ignore them.
- `chatgpt-model-usage-counter-v1.3.1/`: the extension, **with our changes**. Do not download it from GitHub instead.
  - `src/pet-bridge.js`: our bridge
  - `manifest.json`: extra content script for `http://localhost:5500/*`
  - `src/content.js` line 57: `MODEL_OBSERVATION_WAIT_MS = 1500` (was 12000; makes the drop arrive in ~2 s)

## Setup
1. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → pick `chatgpt-model-usage-counter-v1.3.1`. Turn off any other copy of this extension.
2. Terminal, in the `tamagotchi` folder: `python3 -m http.server 5500` (must be port 5500). Keep the window open.
3. Open `http://localhost:5500` in the **same Chrome profile** as ChatGPT. Press **Reset demo**.
4. Send a ChatGPT prompt. Water should drop 25% in about 2 seconds.
5. After reloading the extension, always refresh both the ChatGPT tab and the LAIZY tab.

## Be careful with
- `laizyLastCount` in the page's localStorage is the baseline, so old prompts aren't charged again on refresh. Don't remove it.
- The first count message after a page load only sets the baseline.
- Only ChatGPT prompts are counted. Prompts to Claude, Codex or others must be counted by hand.

## The comparison
Version A (Krittika): her hand-written code, minimal AI help, same simple style.
Version B (this one): built on top of A with heavy AI help; visual style can be pushed.
Both count how many LAIZYs died while building their version.
