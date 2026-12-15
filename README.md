# J.A.R.V.I.S. AI – Personal AI Research Assistant

Plain **HTML + CSS + JavaScript**. No backend, no npm, no build step.

```
index.html   page structure (+ intro markup)
voice.js     natural male voice selection + reliable speech (used by the intro and spoken replies)
styles.css   JARVIS look
intro.css    startup animation
intro.js     startup animation, sound effects and spoken welcome
engine.js    research engine (plan → search → collect → cross-check → cited answer)
app.js       interface, chat history, voice, settings
```

## Use it
- **Locally:** double-click `index.html`.
- **On GitHub Pages:** upload these files to a repository (root of `main`), then *Settings → Pages → Deploy from a branch → main / (root)*. Your site appears at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## First run
**No API key needed.** Open the page and ask anything. JARVIS uses free built-in AI services (Pollinations, Kilo Gateway, OVHcloud: no signup) and Wikipedia for research.

Optional: in **Settings** you can paste your own AI key (OpenAI, Groq, OpenRouter…) and change the base URL / model. If you add a key it is used instead of the free AI; remove it to go back to free mode.

## Animations while JARVIS works (no text shown)
When you send a question or say it by voice, nothing is written on screen while JARVIS works, only animation:
1. **Bomb blast** at the moment you send.
2. **Thinking:** a glowing globe starts at **your location** (a gold beacon) and signals shoot from here to cities all over the world.
3. **Answering:** satellites orbit the globe, scan the surface and beam data packets down to your location while the answer is being written or spoken.
4. **Final blast**, the globe fades and the answer appears. In voice mode the satellites stay until JARVIS finishes speaking.
The round stop button at the bottom stops the request. Turn the blasts off or mute them in Settings → Explosion effects. With “reduce motion” enabled the effects are softer. The globe's “here” point is set to Ahmedabad; change `HERE` at the top of `world.js` to move it.

## Scan (front camera)
Type or say just **scan** (also “scan my face”, “selfie”, “jarvis scan”) and the **front selfie camera** opens, counts down 5 seconds, captures your photo and analyses it: photo quality, expression, hair, glasses, clothing, surroundings, plus tips for a better picture. JARVIS never names who you are. Use the button in the camera window to switch between front and back camera. The camera button next to the microphone opens the back camera for scanning objects and documents.

## Accuracy
- Maths (`25*4+3`, `15% of 240`, `sqrt(144)`, `2^10`, `5!`…) and today's time/date are calculated **exactly on your device**, not by AI.
- Other answers use low-temperature AI, Wikipedia sources with [n] citations, and strict rules: re-check calculations, say “I'm not certain” instead of guessing, and trust sources over memory.
- No AI can be 100% correct. For important facts, open the cited sources, and for best quality add your own Groq/OpenRouter/OpenAI key in Settings.

## Welcome intro
On open, JARVIS plays an animated startup (HUD reactor, boot sequence, "WELCOME") with a power-up sound and a spoken greeting. Browsers only allow sound after a tap, so the first screen shows **TAP TO INITIALIZE** (press any key also works; Esc or SKIP to skip). Turn it off in Settings → Welcome intro. The welcome and all spoken replies use a **natural male voice at a brisk, fast speed**. JARVIS prefers neural/natural male voices installed on your device (e.g. Microsoft Guy/Ryan/Prabhat Online (Natural), David, Mark, Google UK English Male, Alex, Daniel). If none exists it uses an online voice, then any system voice. You can pick another voice and change the speed in Settings → Voice. Chrome/Edge on Windows (the “Online (Natural)” voices) and Safari on Mac/iPhone sound best.

## Hands-free voice (auto-listen)
After you tap **TAP TO INITIALIZE** and JARVIS finishes the welcome, the microphone opens by itself (voice assistant mode): speak your question, it is sent automatically, JARVIS speaks the answer, then listens again. Press the microphone to stop. Whenever you ask by voice (including pressing the microphone yourself), the answer is spoken back, and a full-screen JARVIS animation shows what it is doing: pulsing reactor and waveform while listening, fast spinning rings while thinking, glowing reactor while speaking, with your words and the answer as text. Use **Exit voice mode** to return to the normal chat. Needs Chrome/Edge/Safari and microphone permission.

## Camera scan
The **camera button** next to the microphone opens the camera, counts down 5 seconds, takes a picture and scans it: what it shows plus any text in it (free vision AI; if busy, it falls back to OCR text reading). The camera needs https:// or localhost (GitHub Pages works; double-clicking the file works in most desktop browsers).

## Always gets you an answer
Free AI services are shared and sometimes busy. JARVIS handles this automatically:
1. It tries several free AI services in turn (about 10 model routes across 3 providers) and switches within seconds when one is busy, slow or blocked.
2. It remembers which service is busy for about a minute, so your next question skips it instead of waiting again.
3. If every AI service is busy, it still answers: the reply is assembled directly from the Wikipedia sources it found (marked "not AI-written"), so you always get a related answer with citations. Ask again later for a fuller AI-written answer.

## Speed
Answers start faster because JARVIS makes one AI call per question (no separate planning call), uses the fastest free model first for Quick/Explain, keeps prompts and Wikipedia extracts small, caps answer length, and moves to a backup service if one stalls for 9 seconds. Quick Answer is the fastest mode; Deep Research is deliberately longer.

## Features
Five modes, streaming answers with tables, code and clickable `[n]` citations, copy / regenerate / read aloud / export / save, voice input and spoken replies (browser Web Speech API), local chat history (rename, delete, search, export), English/Hindi/Gujarati, dark/light theme. Progress steps shown are real: each appears only when that operation actually happens.

## Privacy
Questions are sent from your browser to the free AI service (text.pollinations.ai) and to Wikipedia. Chats are stored only in your browser. No key is stored unless you add your own.

## Limits
Wikipedia search has no live news; use Tavily or a provider with browsing for current events. Voice quality and Hindi/Gujarati support depend on your browser and OS (Chrome/Edge work best).

Free AI services are shared and can be slow, change limits or disappear without notice, and quality is lower than paid models. Check important facts. For the most reliable and fastest answers, add your own free Groq or OpenRouter key in Settings.

## Short answers + highlighted text
- **No API key needed.** JARVIS uses the free AI services by default and they follow the same short-answer rules.
- Every question is sent with strict rules: **one bold direct-answer line, then only the most relevant short points**. Token limits keep replies short in every mode, and the app also trims any reply that is too long (word limit per mode, no source lists, no extra headings), even if a free AI ignores the rules.
- The answer is always shown as text too (chat and voice mode): the direct answer sits in a glowing highlight card, key words are highlighted and points are shown as neat cards. In voice mode the same text appears under the animation while JARVIS speaks.
- Optional: you can still add your own OpenAI/Groq key in Settings for better quality. Never put a key inside the code files or upload it to GitHub.
