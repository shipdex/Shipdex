# Shipdex skills: launch videos

Six free skills for coding agents. They make a launch video for your SaaS or AI product: the idea, the script, the shots, the film and the post.

![A film about the skills, made with the skills](docs/film.gif)

*An agent made this film with these skills. It is one web page, drawn picture by picture with Chrome and FFmpeg.*

## Install

For Claude Code, Codex, Cursor and [other agents](https://github.com/vercel-labs/skills):

```bash
npx skills add shipdex/Shipdex
```

Or as a Claude Code plugin:

```bash
claude plugin marketplace add shipdex/Shipdex
```
```bash
claude plugin install shipdex@shipdex
```

Or copy the folders in [`skills/`](skills) into the skills folder of your agent.

## Use

Open your project and say what you want:

- "Make the launch video for this repo. We launch on Tuesday."
- "Give me 3 openings for a demo of our CLI."
- "This script is 75 seconds and it is boring. Make it 30."
- "Here is launch.mp4. Is it ready to post?"
- "Write the X post for this video."

The agent stops two times and asks you: after the 3 openings, and after the first 3 pictures. The second time, you also choose the music. It never posts anything.

## The six skills

| Skill | What it does | Tool inside |
|---|---|---|
| [`launch-video`](skills/launch-video/SKILL.md) | The full job, from the repo to the MP4 and the post | A film maker: HTML in, MP4 out |
| [`launch-video-hook`](skills/launch-video-hook/SKILL.md) | The idea and the first 5 seconds, with 18 patterns | |
| [`launch-video-script`](skills/launch-video-script/SKILL.md) | The words and the seconds, with 9 structures | A script checker |
| [`launch-video-storyboard`](skills/launch-video-storyboard/SKILL.md) | The look, the shots and the motion | |
| [`launch-video-review`](skills/launch-video-review/SKILL.md) | "Ship" or "fix first", with the seconds | A video checker that makes picture sheets |
| [`launch-video-post`](skills/launch-video-post/SKILL.md) | The post, the titles and the first two hours | A post checker |

Each skill also works alone.

## Where the rules come from

We measured 907 real launch videos. Then we compared the 845 videos on X with 5,000 views or more. Only 1 in 4 shows the product by 10 s, keeps the problem to 8 s and gives 35% or more of the film to the demo. Those videos got 31% more likes and 59% more saves for each view.

| | Target | What we measured |
|---|---|---|
| Product on the screen | In the first 5 s, never after 10 s | By 5 s: 39% more likes, 64% more saves |
| Problem | 8 s or less | Over 30 s: 24% fewer likes |
| Demo | Half of the film, never under 35% | At half or more: 43% more saves |
| Length | 20 to 45 s for one idea | 60 to 90 s: 16% fewer saves |
| End card | 3 to 5 s, one address | Under 3 s: 25% fewer saves |

These numbers show what goes together. They do not prove the cause, and likes are not customers.

## What you need

- For ideas, scripts, storyboards and posts: nothing. The checkers need Node.js 18.
- To make a film: Node.js 22, [FFmpeg](https://ffmpeg.org/download.html), and Chrome, Edge or Chromium. There are no packages to install, no account and no cost. The film maker works on your computer. It does not upload your film or your screens.

Try the film maker without an agent:

```bash
git clone https://github.com/shipdex/Shipdex.git
```
```bash
node Shipdex/skills/launch-video/scripts/render.mjs Shipdex/skills/launch-video/assets/film.html --out sample.mp4
```

You get a 28 second sample film for a made-up product. Then change `film.html`. All commands are at the top of [`film.js`](skills/launch-video/assets/film.js).

## Music

You choose:

1. **Your own file.** Check that you may use it in public and in ads.
2. **Music made with code.** The agent writes a small plan, and [`music.mjs`](skills/launch-video/scripts/music.mjs) makes original music that follows the scenes of your film. There are three styles: synth, piano and soft. [How it works](skills/launch-video/references/music.md).

## Sound effects

The film maker has 320 sound effects, and [a table with the best sound for each moment](skills/launch-video/references/sounds.md).

**Source:** all 320 are from [SFX Kit by Wyzowl](https://github.com/wyzowl/sfx-kit). Thank you! Their license is [CC0](skills/launch-video/assets/sounds/LICENSE): you can use them in your film and in ads, and credit is not necessary. [What we changed](skills/launch-video/assets/sounds/SOURCE.md).

## Limits

- An agent cannot hear your film. Listen to it once before you post.
- The film maker is for screens, text, cursor, camera moves and sound effects. For 3D or a computer voice, the skill tells the agent which other tool to use.
- The skills use only facts that the agent finds or that you give. If you have no proof for a number, the number does not go on the screen.

## Change the skills

```bash
node --test
```

The tests check the format of the skills, every link, every example script, the three checkers, the music and a real render. In [`evals/`](evals) there are test cases for the skills themselves. Run them with `claude plugin eval . --scaffold --allow-tools Write Edit Bash`. This uses real model runs, and they cost money.

Website: https://shipdex.io/

[MIT license](LICENSE).
