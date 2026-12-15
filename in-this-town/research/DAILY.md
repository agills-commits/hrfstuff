# Daily run: In This World Videos

The evening scheduled task follows this file. Owner's settings (Dec 13, 2026): **5 new videos per run** (changed from 10 on Dec 14, 2026), **Sonnet builds every episode**, Opus does the final review, start 6 PM Central. Every rule below is the owner's.

## Setup (first 2 minutes)
1. Repo: agills-commits/hrfstuff, folder in-this-town/. Fetch and merge the latest `claude/adoring-dijkstra-0jzs5d` into your working branch first (it holds the newest engine), then work and push on the branch your session was given.
2. Read engine/BUILD.md, engine/LESSONS.md (all of it), research/formats.md and this file. Read the repo memory notes.
3. Read the Episode Bank doc (Claude Docs project 1069b786-9df4-47ad-bc3f-28d177ef077e, body node 0fe4c0a3-ad74) so no idea repeats.

## 1. Research (about 10 minutes; Sundays: a deeper 30-minute dive)
Quick web research on what kids' Roblox/Lego animation and "In my town / In this world" shorts are doing well this week: formats, hooks, topics, seasonal moments. Save notes to research/YYYY-MM-DD-trend-research.md. Never copy another creator's audio, characters, script or shots; take the format idea only.

## 2. Five ideas, five scripts
- Pick 5 original "In this town, <absurd rule>" ideas. Mix: everyday made weird, gross-out (kid-safe), spooky, holiday or seasonal, big spectacle, and at least one from research/formats.md when it fits. The first time a "moving town" idea is picked, build the reusable kit described there.
- One kid narrator, one clear goal, rising stakes, a payoff twist, last frame loops to the first. Hook in second 1, rule by about 3 s. 55 to 68 s (about 170 to 200 words with this voice: it pauses at every comma and full stop).
- MYSTERY FORMAT (owner's choice, Dec 14, 2026; use it for every run until told otherwise). Model: a whole-world rule plus old laws ("never enter the tower"), something changes, two kids investigate, find 2 or 3 clues (a hidden room, a blueprint, old paintings or records), the clues build, then a BIG REVEAL in the last 5 to 8 s that answers the mystery and loops to the first frame. Mysterious, not scary: secrets, ancient machines, giant hidden things, no jump scares, no horror faces, no gore. About 90 s (85 to 95 s, about 215 to 245 words with Leo, who speaks about 2.6 words a second). Stressed word per sentence as usual. Darker, moodier lighting where the story goes underground or at night, but faces always readable.
- Mystery writing notes from the owner's second example (Dec 14, a walled town with one rule, "never look over"):
    - Give the narrator a personal stake tied to the mystery, such as a family member, a secret they keep or a rule only they must follow. The heart is a relationship (there, a dad who never hugged him).
    - Plant 2 or 3 small, oddly specific details early that the reveal recasts. There: Dad sets the table for three, the kid must wear gloves even in bed, the baker hangs coats on a stone postman.
    - The best twist flips the point of view: the thing everyone feared or hid from turns out to be the narrator, or the wall was built to keep something IN, not out.
    - Short sentences, many under 8 words, with a beat of silence before each key line ("From me.").
    - End on a choice or a single image, not an explanation.
    - The caption can be a debate question that invites comments, for example "Hero or villain?", still with no emojis.
    - Keep it kid-safe: mysterious and emotional, never gory or horror.
- Mystery writing notes from the owner's third example (a rain-locked apartment tower with a daily roll call):
    - Build the world from a daily ritual with strict rules, such as a roll call, a buzzer or a curfew bell, and small cozy-strange customs ("we paint the sky on our ceilings so the little kids know what blue is").
    - Use a countdown the viewer can track: 40 buzzes, then 39, 38... It works as a ticking clock without anyone saying "time is running out".
    - Plant a repeated line early (there, "Same time tomorrow") and bring it back changed at the turn.
    - Give the narrator a job inside the ritual, so the twist lands on them: the reader of the roll call finds their own flat silent.
    - The ending can be one word and silence ("Nothing.").
    - Ours stays mysterious, not scary: borrow the structure (ritual, countdown, repeated line, a twist on the narrator), never the dread of people being sealed in or lost. The answer at our reveal is wondrous or surprising, not grim.
- Narrator (owner's choice Dec 14, 2026): ElevenLabs v4 through Higgsfield, voice "Leo" (preset 73a45c18-0c56-4642-a61e-f6b303f8ded1, picked by the owner Dec 14 from Miles, Evan and Leo). The MAIN session makes it (builders cannot call Higgsfield): for each episode, once script.txt is final, call mcp__Higgsfueld__generate_audio_batch with model elevenlabs_v4 and dialogue = one item per script line, the line's text with [sound words], {moods}, | and * removed, voice_type preset + that voice_id; up to 5 episodes in one batch. Wait with jobs_wait, download each result_url with curl, then run `python3 engine/eleven_post.py <ep> <file.mp3>` (check it says all script words matched) and `python3 engine/stress.py <ep>`. A fix round that changes words re-voices that episode only.
- Credits: check mcp__Higgsfueld__balance at the start of every run. v4 costs about 7 to 8.5 credits per 90 s video. If the balance is under 300 (about a week of v4 at 5 a day), use model elevenlabs_v4_turbo instead (about 5 credits) and tell the owner in the delivery message. If it is under 40, use the free voice (engine/get_expressive.sh, then /opt/cbvenv/bin/python engine/tts3.py <ep>, then stress.py) and tell the owner. Kokoro B2 (tts2.py) is the last fallback.
- Mystery music: use engine/mystery.py, never the bright theme(). Alternate the two styles across a run: mystery.pulse (eerie ticking build) and mystery.musicbox (dark music box). Pass reveal=<time of the reveal beat> so the hit lands on it, and keep narration clear of the hit by about 0.3 s.
- Sound words are sound effects: write them in brackets as their own sentence, [Hic.], [Achoo.]. The voice never says them.
- Do not start a line with "So" (the voice says "Though").
- Stress: mark exactly ONE word per sentence with stars, the word a storyteller would lean on: `She finished the forecast from a *volcano*.` A number can be two words (`*Four hundred* sequins.`). Do not use the old {mood} tags or | beats; pacing comes from commas and full stops, so put a comma wherever a short breath belongs.
- Script review: an Opus sub-agent grades all 5 against the checklist in the Episode Bank and returns fixes; revise once.

## 3. Build (Sonnet sub-agents, model "sonnet")
- One Sonnet builder per episode (run up to 3 at a time). Each gets: the script, engine/BUILD.md, engine/LESSONS.md, a nearby finished episode to copy patterns from (episodes/ep07-squeaky-shoes-sonnet, ep04-shrinking-lies, ep06-sneeze-gravity), and these rules:
  - Voice (MYSTERY runs: skip this item; the main session already made the ElevenLabs Leo voice, line_timings.txt and words.json, and builders must not touch them). Older format only: run `engine/get_voice.sh` once per container (downloads the voice model), then `python3 engine/tts2.py episodes/<ep>` with defaults only (the channel voice the owner picked on Dec 14, 2026: am_fenrir + am_eric blend, steady pacing, stressed *words*), then `python3 engine/words.py episodes/<ep>`. END = voice length plus about 0.5 s. Never use the old engine/tts.py voice (am_puck) for new episodes.
  - Effects: use engine/fx.js for every pop-up word, teleport, impact and particle. Sounds get sound ripples plus a pop-up word, never a coloured cloud.
  - Music: MYSTERY runs use engine/mystery.py (pulse and musicbox alternating, reveal= set to the reveal beat, see BUILD.md). Older format: Track.theme (the channel's original theme), tense() for suspense. Sound effects from audiolib.
  - Every sign spelled right and fully in frame; no named face in the caption band (58 to 72% down); nobody clips through furniture; no floating characters or props.
  - `node engine/render.js check END` must print PROPS OK and FACES OK. Look at stills of every shot. No full render, no commit.
- Episode folder name: epNN-short-name, continuing the numbering.

## 4. Render and review
- Render one at a time (CPU bound): `engine/make.sh <ep> <END>`. Commit and push after each render.
- Final review by an Opus sub-agent per episode: frames from review_strips and ffmpeg, speech-to-text on the mix to confirm captions and that no sound word is spoken. PASS or FIX with timestamps. Up to 2 fix rounds via the same Sonnet builder, then re-render.
- An episode that still fails after 2 fix rounds is shelved (note why in the Episode Bank), not delivered.

## 5. Deliver each passing episode
- Merge its NOTES.md "New lessons" into engine/LESSONS.md (short, deduplicated).
- Episode Bank: add a row (Stage "Ready to post") and a section with the script, production note, caption and hashtags.
- Send the mp4 to the owner with: a caption (a short hook question, no emojis), 3 to 5 hashtags always including #InThisWorld, and 5 ranked next-episode ideas.
- Format for copying on a phone: each video's caption and hashtags go together in their own code block (one line: caption, then hashtags), one block per video. Never put captions in a table.
- Writing style for anything the owner reads: no lone em dashes.

## 6. End of run
Push everything. Send one push notification summarising how many videos passed, their titles, and any that were shelved. If usage runs out mid-run, commit what exists and note in research/DAILY-LOG.md where to resume; the next run finishes those first.
