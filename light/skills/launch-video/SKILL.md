---
name: launch-video
description: Plan a complete launch video for a SaaS or AI product, from the first idea to a shot plan that is ready to build, a review of the film, and the launch post. Use this skill when someone wants a launch video, product video, demo video, announcement film, teaser, feature clip or Product Hunt video, or says "make a video" for an app, API, agent, CLI, website or repository, even if they do not say "launch". It finds the strongest moment of the product, writes and checks the script, plans the shots, guides the build in the tool that the user has, reviews the film, and writes the post. The rules come from measurements of 907 real launch videos. For one part only, use launch-video-hook, launch-video-script, launch-video-storyboard, launch-video-review or launch-video-post.
license: MIT
metadata:
  author: Shipdex
  version: "1.2.0"
---

# Launch video

Make a short film that stops the right person, shows what the product does, and gives one thing to do next.

The other skills of the set are in the folders next to this one.

This set is text only. It plans, writes and reviews. It has no film maker inside, so the film itself is made with a tool that the user has. Say this to the user at the start, in one line.

## Five targets

In 845 launch videos on X, only 1 in 4 stays inside the limits of the first three (product by 10 s, problem of 8 s or less, demo of 35% or more). Those videos got 31% more likes and 59% more saves for each view. For startups with one video it was 51% and 89%.

| | Target | What we measured |
|---|---|---|
| **Product on screen** | In the first 5 s. Never after 10 s. | By 5 s: 39% more likes, 64% more saves |
| **Problem** | 0 to 8 s | Over 30 s: 24% fewer likes, 38% fewer saves |
| **Demo** | Half of the film. Never under 35%. | At half or more: 24% more likes, 43% more saves |
| **Length** | 20 to 45 s for one idea | 60 to 120 s is the weakest length. Over 2 min works only for one complete, real job |
| **End card** | 3 to 5 s, one address | Under 3 s: 16% fewer likes, 25% fewer saves |

These numbers are links, not proof of cause. You can break a target for a good reason. Say the reason when you do. When someone asks "why", use the numbers in this table. Do not make up other numbers.

## Be honest on screen

Launch viewers know the field. One false screen costs more trust than a beautiful film wins.

- Show the real product: its screens, words, colors and results. Build the screens from its own code or from captures. Do not design a nicer product that does not exist.
- Take every number, quote, logo and price from the repository, the site or the user, and write down the source. If a fact is missing, ask for it or leave it out.
- Write "sample data" on made-up data. Write "10× speed" on a part that you made faster.
- Make no fake customers, fake reviews or fake people.

## Steps

Keep all files in one folder, `launch-video/`, in the user's project. Tell the user where you are after each step, in one line.

### 1. Learn the product

Read the README, the site, the docs, the changelog, the prices and the interface code. Run the product if you can. Look for the moment that makes a colleague say "wait, show me that again". Then write `launch-video/brief.md`:

```markdown
# Brief: <product>
- One sentence, no adjectives: <who> can now <do what> without <what>.
- The viewer: <the one kind of person who must stop scrolling>
- The news: <what is new today>
- The "look at this" moment: <one thing that people can see in 5 seconds>
- Proof that we can show: <number, real run, known customer> (source: <file or link>)
- The biggest doubt of the viewer: <the first thing that they will ask>
- At the end the viewer: <one action> at <one address or command>
- The look: <font, colors, corners, logo file> (source: <file or link>)
- Do not show: <names, data, claims>
- I assumed: <what you did not find>
```

Ask the user at most 3 questions, all together, and only for things you cannot find. Give your best guess with each one, so that "yes" is a full answer. No answer? Continue with your guesses and keep them in the brief.

Optional: if the Shipdex MCP server is connected, use `search_videos` and `find_hooks` to study 3 to 5 real launches that are close to this product.

### 2. Find the idea → `launch-video-hook`

Show the user 3 openings and say which one you would choose. **Wait for the choice.** Everything after this depends on it. If the user said "just do it", take your first choice, say so, and continue.

### 3. Write the script → `launch-video-script`

Save `launch-video/script.json`. Go through the checklist until there is nothing to fix. Show the script to the user as a table.

### 4. Plan the shots → `launch-video-storyboard`

Save `launch-video/storyboard.md`: one visual idea, the look, and one row for each shot.

### 5. Choose how to make it

| The strong moment is… | Make | How |
|---|---|---|
| something that happens on the screen | motion graphics with the real interface | The video tool of the project, such as Remotion or HyperFrames, or a motion design app |
| a real run, with its real time | a screen recording with zooms and short lines | The user records it. A video editor adds the zooms and the lines |
| trust, or a claim that is hard to believe | a founder who shows it, in one take | The user films. You give a shot list |
| a physical thing | a camera on the thing | The user films. You give a shot list |

If the project already uses a video tool, stay with it. If there is none, ask the user which one they want. Do not install anything without a yes.

### 6. Make 3 pictures first

Make only three moments: the opening, the best moment of the demo, and the end card.

Look at the pictures. Then show them to the user. A wrong look costs a minute now and an hour later.

In the same message, let the user choose the music:

1. **A track that they have.** They must have the right to use it in public and in ads.
2. **No music.** Then the small sounds of the interface do the work.

### 7. Build, check, repeat → `launch-video-review`

Build all shots from the storyboard, or give the storyboard to the person who builds them. Make a small, fast version first. Then go around this loop until nothing is wrong:

1. Look at a picture of each shot. Is a text too small, too short, cut off or covered?
2. Repair it.
3. Look at the same seconds again.

Check the final file with `launch-video-review`. It says which pictures to look at. Look at all of them. A file that renders is not yet a film that works.

### 8. Write the post → `launch-video-post`

Save `launch-video/post.md`. The first line of the post is half of the hook. Do not publish anything: the user does that.

### Hand over

End with these lines and nothing long:

- The video, if it is made: path, length, size. If not: the storyboard, and who builds it.
- The post: path.
- What is real and what is sample data.
- The music: which file, and who gave it. Say that you cannot hear it.
- What you assumed.
- The one thing that the user must check before posting.

## If another skill of the set is missing

Read its `SKILL.md` in the folder next to this one if your tool cannot call a skill by name. If it is not installed, do this:

| Part | The short version |
|---|---|
| Hook | Write 12 openings. Keep the one that shows a result before any explanation. 7 to 13 words, on screen in the first second, with something that moves. |
| Script | Write the demo first, then the opening, then the end. For each part write the seconds, what is on screen, and at most 14 words. Read each text aloud: it needs 0.33 s for each word. |
| Storyboard | One idea for the whole film. The font, colors and screens of the product. One thing moves at a time. Main text 80 px or more at 1920 px wide. |
| Review | Look at one picture for each second at the width of a phone. Does a stranger understand the film without sound? |
| Post | First line of 8 words or fewer. The result, not the news. Say who is there to answer for the first 2 hours. |

## Mistakes that agents make

- **The product comes last.** The film explains for 20 seconds and then "reveals" a logo. Start with the product at work.
- **Titles in place of a demo.** "Fast. Simple. Powerful." is not a demo. Show one task from start to end.
- **A video about everything.** Five features give five weak films. Choose one and make the others separate clips.
- **Everything moves.** If the title, the cursor and the camera move together, nobody sees the important thing.
- **The AI look.** Purple gradients, glass cards, glowing balls, particles and emoji icons say "template". The product already has a look. Use it.
- **Text for a desktop.** Most people see the film about 390 points wide. A label of 28 px becomes 6 px.
- **No look at the pictures.** The code can be right and the title can still be behind a panel. Always look.
