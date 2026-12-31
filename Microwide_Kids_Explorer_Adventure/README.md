# Microwide Kids — Explore with Nelao  (Team GAUMS)

A bright, bouncy language-learning adventure for children aged **3 to 7**, teaching **Oshiwambo** and **Otjiherero** through exploring, listening, tapping, storytelling and chatting. Built for the Microwide Kids AI challenge.

## Run it

- **Quickest:** double-click `index.html` (Chrome or Edge). Everything works offline; Nelao's chat answers from the dataset.
- **With AI chat:** `python serve.py` (see "AI chat" below). It rebuilds the data, starts a local server and opens the game. Open the printed address on a tablet on the same Wi-Fi.

## What the child can do

| Mode | What happens |
|---|---|
| 🧭 **Adventure** | Nelao walks through Namibian scenes. At each stop an object pops up and she asks in English, "Can you help me? What is this called in Oshiwambo?" Her words appear in a speech bubble and light up as she says them. She reads the three native-word answers aloud while her eyes follow each card. Wrong taps are never punished; Lulu the firefly points to the answer after two tries. A right answer brings confetti and a lesson ("That means water! Say it with me!"), then a sticker. |
| 👂 **Find it!** | Nelao says a native word; the child taps the matching picture. No reading needed. |
| 📖 **Stories** | 4 Oshiwambo and 3 Otjiherero read-aloud stories built only from phrases in your dataset. |
| 🌟 **Stickers** | Every word learned becomes a sticker; tap one to hear it again. |
| 💬 **Chat with Nelao** | Tap a picture button or type. Nelao answers in short, kind sentences and teaches words from the dataset. Powered by AI when the server has a key, otherwise by an offline brain. |

## What changed in this version

1. **Your recordings are used.** The four clips you supplied are trimmed, loudness-matched and played by the game whenever that word comes up: Oshiwambo **bird** (odhila) and **house** (egumbo), Otjiherero **water** (omeva). The Otjiherero **father** clip is stored too, but "father" is not in the Otjiherero word list yet, so it plays once that word is added. The mouth and the caption follow the loudness of the real clip. Add more with `python tools/import_audio.py osh dog path/to/dog.m4a` (or `otj`).
2. **Captions and voice are in sync.** Nothing lights up until the sound actually starts. Highlighting follows the voice's own word events when the device provides them, or a timeline scaled to the real length of the speech. Long lines are split so browsers never cut them off, and the mouth moves only while sound is playing.
3. **Nelao moves like a person.** She is a jointed character (shoulders, elbows, hips, knees, ankles) with a real walking gait: opposite arm and leg swing, heel strike and toe push-off, knee bend, body bounce and hip sway, with the scenery moving at the speed of her planted foot so she does not skate. She turns to a side view to walk, then faces the child; blinks, breathes, looks at the object or answer card, and gestures. The world has depth: parallax layers, a perspective ground and soft shadows (2.5D).
4. **AI chat** (below).

## AI chat

1. Get an Anthropic API key. Copy `.env.example` to `.env` and put the key in it (or set the `ANTHROPIC_API_KEY` environment variable).
2. Run `python serve.py` (add `--local-only` to allow only this computer). The badge in the chat screen shows **✨ AI on**.
3. No key or no internet? The badge shows **📴 offline Nelao** and she still answers from the dataset.

How it is made safe for small children:
- The key stays on the server; the web page never sees it. `.env` is ignored by git.
- Nelao's rules are fixed on the server: 1 to 2 short sentences, no personal questions, gentle redirects from unsafe topics, never claims to be a real person.
- The AI only chooses **which English word** to teach. The Oshiwambo / Otjiherero text always comes from your CSVs, so it can never invent a translation. Any word not in the dataset is discarded.
- Messages are not stored or logged. Requests are length-limited and rate-limited.
- Typed messages do go to the AI provider when AI is on. The microphone option (Grown-ups panel, off by default) uses the browser's speech service, which may send audio to its provider.

## Languages and tools used

Python 3 (server, data builder and validator, audio tools), HTML5, CSS3, plain JavaScript (Web Speech API, Web Audio API, inline SVG character rig), CSV and JSON data, the Anthropic Messages API for the AI chat.

## Voices, honestly

- **English (Nelao):** the best female South African English voice the device has (Windows/Edge "Leah", Apple "Tessa", Android en-ZA), pitched up for a child-like sound. A real South African child voice cannot be guaranteed by a browser; record one with `python tools/audio_checklist.py` (writes `audio/recording_checklist.csv`, 598 clips) and drop the files in `audio/en`.
- **Native words:** no browser has Oshiwambo or Otjiherero voices. Words with a recording sound exactly like your speaker. Every other word falls back to the closest voice on the device, spoken slowly, and is only approximate. Four clips cannot be turned into a full voice; recording the rest of the checklist is the real fix.
- **Grown-ups panel:** press and hold the ⚙️ button for 1.5 seconds: choose the voice, pitch and speed, see which voice is active, AI status, progress, load CSVs, reset.

## Where the "AI" is, and what it isn't

- **Chat:** a large language model (when on), constrained to a child-safe persona and the dataset vocabulary.
- **Adaptive practice:** words a child misses come back more often. This is a simple rule-based model on the device, not machine learning.
- Next: speech recognition for "say it with me" (needs Oshiwambo/Otjiherero speech data), spaced repetition trained on pilot data.

## Known limits

- Translations come from the supplied CSVs and must be **checked by fluent speakers** before classroom use. Otjiherero is small (15 words, 15 phrases), so its quizzes repeat sooner.
- Pictures are emoji; Nelao and Lulu are original characters drawn in SVG.
- The AI path was tested against a simulated API only (no live key was available while building), so test it once with your key.
- Not yet tested with children or teachers.

## Folder map

```
index.html            the game page
serve.py              local server + AI chat endpoint
.env.example          copy to .env and add your key
css/style.css
js/  sfx.js voice.js characters.js rig.js world.js ai.js app.js
data/                 CSVs, word_meta.csv, stories.json, script.json, content.js (generated)
audio/                recordings (en / osh / otj), manifest.js (generated), recording_checklist.csv
tools/                build_data.py, import_audio.py, audio_checklist.py
```
