# VC simulator: game design doc and build plan

Dec 13, 2026 · @Rory East

## Vision and design pillars

You join a seed and Series A venture fund as an analyst and play a 10-year career, one month per turn. You source startups, analyse them, negotiate term sheets, sit on boards and earn carry, rising from analyst to managing partner. Reaching managing partner unlocks a later Tycoon phase where you raise and run your own fund.

The game is a learning tool first. Every mechanic is a real venture concept, and every number on screen can be opened to show how it was calculated.

### Five design pillars

1. **Real maths, always visible.** Ownership, dilution, valuations, waterfalls and fund returns are calculated exactly as in practice. A "show the maths" panel sits behind every figure.
2. **Decisions under uncertainty.** Each startup has a hidden true quality. You only see noisy signals, and diligence buys better signals at the cost of time and energy.
3. **The power law is felt, not explained.** Most investments return less than their cost and a few return the fund. Portfolio construction and follow-on reserves matter because of this.
4. **A person, not a spreadsheet.** You have reputation, a network, energy and a life outside work. Burnout, promotions and relationships shape what you can do each month.
5. **Learn by doing, then reflect.** Concepts unlock in a codex as you meet them. Every exit or write-off triggers a short post-mortem comparing your thesis with what happened.

### Reference games

Football Manager (deep systems in a dashboard interface), Game Dev Tycoon (simple turns, clear feedback) and The Sims (needs and life balance). The first version is menus and dashboards, with no animated world.

## Core loop

&#91;embedded content: monthly turn · 6 steps\]

A 10-year career is about 120 turns. Most of the learning happens in step 3, where you decide what a deal is worth and whether to back it, and in step 5, where you see how that decision played out.

## Game systems

The game has eight connected systems. The first version builds each one in its simplest correct form, and later versions add depth.

### 1. You: career and life

You have five stats that change every month.

| Stat | What it does | Moves up with | Moves down with |
| --- | --- | --- | --- |
| Reputation | Better deal flow, promotions, founders pick you | Good calls, wins, helping founders | Bad calls, broken promises, aggressive terms |
| Network | Quality of warm introductions | Events, coffees, staying in touch | Neglect over time |
| Judgement | Cuts the noise on what you observe | Experience and post-mortems | Burnout (temporarily) |
| Energy | Caps how much you can do each month | Rest, holidays, time with partner | Overwork, crises, travel |
| Life | Relationships and wellbeing outside work | Protected evenings and weekends | Months spent over capacity |

Career ladder and what each title unlocks:

| Title | Can do | Promotion needs |
| --- | --- | --- |
| Analyst | Source, screen, run diligence, write memos | Memo quality, deals sourced |
| Associate | Lead diligence, draft term sheets | Deals championed that close |
| Principal | Lead deals with a partner sponsor, observer board seats | Portfolio performance, reputation |
| Partner | Vote at investment committee, lead deals, board seats, carry | Marked-up portfolio, returns |
| Managing partner | Set strategy, raise the next fund (Tycoon phase) | Fund returns, LP trust |

Each month you have a fixed number of time blocks to spend on sourcing, diligence, portfolio support, networking and rest. Working past capacity drains energy, and low energy raises the chance of mistakes.

### 2. Startups and deal flow

Each startup is generated with:

- **Basics:** sector, stage, location, round size wanted
- **Founders:** traits such as technical depth, selling ability, grit, coachability and integrity
- **Market:** size and growth, competition, timing
- **Traction:** revenue (MRR), growth rate, retention, burn and runway
- **Hidden true quality:** drives how the company really performs, and is never shown directly

Deals arrive through channels with different volume and quality: inbound (many, mostly weak), warm introductions (quality depends on your network), events, and your own outbound sourcing against a thesis.

### 3. Diligence and analysis

Every metric you see is the true value plus noise. Diligence actions cost time blocks and narrow that noise:

- Founder reference calls (reveal integrity and grit)
- Customer calls (reveal retention and real demand)
- Market sizing (top-down and bottom-up)
- Unit economics review (CAC, LTV, payback period)
- Technical review (product risk)

You then write an investment memo: thesis, key risks, market size, valuation and expected return. The memo goes to investment committee, where a senior partner challenges it.

Valuation uses the VC method. You estimate an exit value and a target return, then work back to the ownership you need today, allowing for dilution from future rounds:

```latex
\text{Ownership needed at exit} = \frac{\text{Target multiple} \times \text{Investment}}{\text{Exit value}}
```

```latex
\text{Ownership needed today} = \frac{\text{Ownership needed at exit}}{\text{Retention after future dilution}}
```

```latex
\text{Post-money} = \frac{\text{Investment}}{\text{Ownership needed today}}, \qquad \text{Pre-money} = \text{Post-money} - \text{Investment}
```

### 4. Term sheets and negotiation

You offer a term sheet and the founder responds. Founders with competing offers push back harder, and terms that are too aggressive cost you reputation with founders.

Terms in the first version: pre-money valuation, investment amount, option pool size (and the option pool shuffle), 1x non-participating liquidation preference, pro rata rights and a board seat.

Added later: SAFEs and convertible notes (cap and discount), participating preferences, anti-dilution (broad-based weighted average), down rounds and pay-to-play.

```latex
\text{Price per share} = \frac{\text{Pre-money valuation}}{\text{Fully diluted pre-money shares (including the new option pool)}}
```

### 5. Cap tables and exits

Every company keeps a full cap table: founders, employees' option pool, and each investor class. Each new round updates it and shows dilution for every holder.

At an exit, a waterfall decides who gets paid. Each preferred investor either takes their liquidation preference or converts to common shares, whichever pays more, and the rest goes to common shareholders. The game shows each step of the waterfall.

### 6. Portfolio life

Each month every portfolio company grows or stalls, driven by its true quality, its market, the macro climate and the help you give it. Companies then hit milestones that lead to:

- A new round (up, flat or down), where you decide whether to follow on with your reserves
- An acquisition or IPO
- A shutdown

The outcomes follow a power law: most companies return less than they raised and a few return many times the fund. The exact distribution will be tuned against published data on venture outcomes.

### 7. Fund maths

The fund has a size, a 2% management fee and 20% carried interest above an 8% preferred return. The dashboard tracks:

```latex
\text{TVPI} = \frac{\text{Distributions} + \text{Net asset value}}{\text{Paid-in capital}}, \qquad \text{DPI} = \frac{\text{Distributions}}{\text{Paid-in capital}}
```

It also shows net IRR, MOIC per company, the J-curve and remaining reserves. The carry waterfall runs in four steps:

1. Return of all paid-in capital to LPs
2. Preferred return of 8% a year to LPs
3. Catch-up to the GP until it holds 20% of profits
4. 80/20 split of everything after that

Your personal carry is your share of the GP's carry, so a strong fund turns into personal wealth late in the game.

### 8. The learning layer

- **Show the maths:** every number opens to its formula with the inputs filled in
- **Codex:** each concept (option pool shuffle, liquidation preference, DPI) unlocks the first time you meet it, with a plain explanation
- **Mentor:** a senior partner gives feedback on memos and at investment committee
- **Post-mortems:** each exit or write-off compares your memo's thesis with what actually happened
- **Annual review:** your performance review grades your decisions as well as your results, so a good decision with bad luck still counts

## Scope tiers and roadmap

Version 1 is a playable 10-year career at one fund, reached in nine milestones. Each milestone ends with something you can run and check, so you learn the concept and the code at the same pace.

### Version 1: one career at one fund

1. **Setup.** Tools installed, a GitHub repository, a blank game page running on your laptop and live on GitHub Pages. *Done when:* you can open the live link on your phone.
2. **Maths engine, no screens.** Cap table, priced round, option pool shuffle, VC method, exit waterfall, TVPI, DPI and IRR, each with automated tests. *Done when:* the tests match worked examples from your venture finance course.
3. **Startup generator and deal flow screen.** Generated companies with hidden quality, an inbox of deals, pass or take a meeting. *Done when:* every new game produces a believable, varied deal flow.
4. **Diligence, memo and investment committee.** Spend time blocks to reduce noise, write a short memo, get a decision. *Done when:* diligence visibly changes what you know.
5. **Term sheet and cap table view.** Offer terms, founder responds, round closes, cap table updates with "show the maths". *Done when:* you can follow every number by hand.
6. **Monthly simulation.** Companies grow, raise, get acquired or die; you make follow-on calls. *Done when:* a 10-year run shows a power-law spread of outcomes.
7. **Fund dashboard.** TVPI, DPI, IRR, J-curve chart and carry waterfall. *Done when:* the fund's numbers reconcile with the sum of its companies.
8. **You as a person.** Energy, reputation, network, promotions, salary and carry, a handful of life events. *Done when:* overworking has real consequences.
9. **Save, codex and balancing.** Save and load, the concept codex, post-mortems, tuning passes. *Done when:* a full career is fun to replay.

### Later tiers

| Tier | Adds |
| --- | --- |
| Version 2: depth | SAFEs and convertible notes, participating preferences, anti-dilution, down rounds, macro cycles, richer founders and events, scripted scenarios |
| Version 3: Tycoon | Raise your own fund from LPs, hire a team, set fund strategy and reserves, compete with rival funds |
| Version 4: private equity | Buyouts, LBO models with debt schedules, operational improvement, exits by sale or IPO |
| Visual upgrade | An office or city map view, character portraits, richer charts |

## Technical architecture

The game is a web app that runs entirely in the browser, with no server and no running costs. It is hosted free on GitHub Pages.

| Piece | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | JavaScript with types, which catches maths and data mistakes before they run |
| Screens | React | The most common UI library, so help and examples are everywhere |
| Build tool | Vite | Starts in seconds and reloads the page as code changes |
| Tests | Vitest | Checks the finance maths automatically on every change |
| Charts | Recharts | Simple React charts for the J-curve and fund metrics |
| Saving | Browser storage plus export to a file | No accounts or database needed |
| Hosting | GitHub Pages | Free, and publishes automatically on each push |

### Three rules that keep it buildable

1. **The engine is separate from the screens.** All game logic is plain TypeScript functions with no UI. The screens only display state and send the player's choices. This makes the maths testable and easy to explain.
2. **The whole game is one saveable object.** One function advances the game: it takes the current state and the month's choices and returns the next state. Saving is writing that object to storage.
3. **Randomness is seeded.** The same seed gives the same game, so bugs can be repeated and balance changes can be compared fairly.

Game content (sectors, founder traits, events, codex entries) lives in data files rather than code, so you can add content without programming.

### Folder layout

```text
vc-sim/
  CLAUDE.md              instructions Claude Code reads every session
  docs/design.md         this design doc, exported as Markdown
  src/engine/            pure game logic, no UI
    finance/             cap table, rounds, waterfall, VC method, fund metrics
    sim/                 startup generator, monthly simulation, events
    player/              stats, career, energy
  src/engine/__tests__/  tests for every finance formula
  src/data/              sectors, traits, events, codex entries
  src/ui/                React screens and components
```

## Build route and tooling setup

The recommended route is Claude Code in the Code tab of the Claude desktop app on your Windows laptop, with the project stored in GitHub. The Code tab runs the same Claude Code as the terminal version, but it shows every change as a visual before-and-after, so you never have to live in a terminal. It needs a paid Claude plan.

### What each tool is for

| Tool | What it is | Why you need it |
| --- | --- | --- |
| Claude Code (desktop Code tab) | Claude working directly in your project folder | Writes, runs and tests the code with you |
| Node.js | Runs JavaScript on your laptop | Needed to build and run the game locally |
| Git | Version history for your files | Every working step becomes a save point you can return to |
| GitHub and the GitHub CLI | Online home for the code, and a tool to log in to it | Backup, history, and free hosting on GitHub Pages |
| VS Code (optional) | A code editor | For reading the code yourself as you learn |

### One-time setup, step by step, about an hour

Do these parts in order. Each one ends with a check, so you know it worked before moving on. Grey boxes are commands: use the copy button on the box, then paste.

#### Part A: GitHub account (5 minutes)

If you already have the GitHub account you used for your gas price finder, use that one and skip to Part B.

1. Go to [github.com](https://github.com) and click **Sign up**.
2. Enter your email, a password and a username. The username becomes part of your game's web address (`username.github.io/vc-sim`), so pick something you're happy to share.
3. Verify your email with the code GitHub sends you.
4. Choose the **Free** plan if asked.

**Check:** you can sign in at github.com and see your profile picture top right.

#### Part B: Open PowerShell (2 minutes)

PowerShell is a window where you type commands instead of clicking buttons.

1. Press the **Windows key**, type `PowerShell`, and click **Windows PowerShell**. Don't pick "ISE", and you don't need "Run as administrator".
2. A window opens with a line like `PS C:\Users\yourname>`. This is the prompt: you paste a command after it and press **Enter**.
3. To paste, press **Ctrl+V** or right-click inside the window.

**Check:** you can see the `PS C:\` prompt with a blinking cursor.

#### Part C: Install the four tools (15 to 20 minutes)

Winget is Windows' built-in app installer. Run these commands one at a time, waiting for each to finish before pasting the next.

```powershell
winget install OpenJS.NodeJS.LTS
```

```powershell
winget install Git.Git
```

```powershell
winget install GitHub.cli
```

```powershell
winget install Microsoft.VisualStudioCode
```

What you may see while each one runs:

1. The first time only, it asks whether you agree to the source agreements. Type `Y` and press **Enter**.
2. A Windows box may ask "Do you want to allow this app to make changes to your device?" Click **Yes**.
3. A progress bar runs, then the line **Successfully installed** appears. Wait for that line before running the next command.

**Check:** all four commands ended with "Successfully installed" (or "already installed").

#### Part D: Confirm the tools work (3 minutes)

1. Close PowerShell completely with the **X**. A window only learns about newly installed programs when it opens.
2. Open a new PowerShell window (as in Part B).
3. Run each line below. Each should print a version number.

```powershell
node --version
npm --version
git --version
gh --version
```

4. Run this once. It lets PowerShell run the scripts that Node's tools use, which Windows blocks by default. Type `Y` if asked.

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

**Check:** `node` prints something like `v24.x.x`, and the other three also print numbers rather than "not recognized".

#### Part E: Tell Git who you are (1 minute)

Every save point (a "commit") is labelled with a name and email. Use the email on your GitHub account, and keep the quotation marks.

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

**Check:** run `git config --global --list`. Your name and email appear in the list.

#### Part F: Log in to GitHub from your laptop (3 minutes)

1. Run this command:

```powershell
gh auth login
```

2. It asks four questions. Use the arrow keys to choose, then press **Enter**:
   1. Where do you use GitHub? → **GitHub.com**
   2. Preferred protocol for Git operations? → **HTTPS**
   3. Authenticate Git with your GitHub credentials? → **Yes**
   4. How would you like to authenticate? → **Login with a web browser**
3. It shows a one-time code such as `ABCD-1234`. Copy it, then press **Enter** to open your browser.
4. In the browser, paste the code and click **Authorize**.
5. Go back to PowerShell. It says **Logged in as** followed by your username.

**Check:** run `gh auth status`. It says you're logged in to github.com.

#### Part G: Create the project folder (5 minutes)

1. Open File Explorer (**Windows key + E**) and click **This PC** → **Local Disk (C:)**. Don't use Documents or Desktop: on many Windows laptops OneDrive syncs those, which slows the project down and can lock files.
2. Turn on file extensions so you can see real file names: click **View** → **Show** → **File name extensions**.
3. Right-click an empty space → **New** → **Folder**, and name it `dev`. Open it and create another folder inside called `vc-sim`.
4. Open `vc-sim` and create a folder inside it called `docs`.
5. Save the CLAUDE.md file: in this Claude chat, click the download button on the **CLAUDE.md** file card. Move it from **Downloads** into `C:\dev\vc-sim`. The name must be exactly `CLAUDE.md`; if it shows `CLAUDE.md.txt`, rename it.
6. Export this doc: click **⋯** beside the doc's name at the top → **Export** → **Markdown**. Move the file into `C:\dev\vc-sim\docs` and rename it `design.md`.

**Check:** your folder looks exactly like this:

```text
C:\
  dev\
    vc-sim\
      CLAUDE.md
      docs\
        design.md
```

#### Part H: Start your first Claude Code session (20 to 30 minutes, mostly Claude working)

1. Open the Claude desktop app and click the **Code** tab at the top. It needs a paid Claude plan.
2. When it asks for a project folder, choose `C:\dev\vc-sim`.
3. Copy the **Session 1** prompt from the next section, paste it into the message box, and press **Enter**.
4. Claude explains each step, then asks your permission before it runs a command or changes a file. Read its one-line description and click to allow. If you don't understand a request, type "What does this do?" before allowing it.
5. When the game runs locally, Claude gives you an address like `http://localhost:5173`. Open it in your browser. "localhost" means the page is running on your own laptop.
6. Claude then creates the GitHub repository, uploads ("pushes") the code, and sets up automatic publishing. The first publish can take a few minutes.
7. Open the live address it gives you, `https://username.github.io/vc-sim/`, on your phone.
8. Finish by typing: "Update the Current status line in CLAUDE.md to milestone 2 and commit." Then type `/clear` to end the session cleanly.

**Check:** the live link opens on your phone. Milestone 1 is done.

#### If something goes wrong

| What you see | What to do |
| --- | --- |
| `winget` is not recognized | Open the Microsoft Store, search **App Installer**, click **Update** or **Install**, then try again in a new PowerShell window |
| A tool is not recognized after installing | Close and reopen PowerShell. If it still fails, restart the laptop |
| "Running scripts is disabled on this system" | Run the `Set-ExecutionPolicy` command from Part D |
| The browser code page doesn't open in Part F | Go to [github.com/login/device](https://github.com/login/device) yourself and enter the code |
| The Code tab is missing or asks you to upgrade | Claude Code needs a paid plan; check your plan in the app's settings |
| Any other error | Copy the whole error message, paste it into the Code tab, and ask "What does this mean and how do I fix it?" |

#### Words you'll meet

| Term | Meaning |
| --- | --- |
| Terminal / PowerShell | A window for typing commands |
| Repository (repo) | A project folder with its full history, stored on GitHub |
| Commit | A save point you can return to |
| Push | Upload your commits to GitHub |
| Dev server / localhost | The game running privately on your laptop while you build |
| Deploy | Publish the game to its public web address |

### Learning resources

- [Claude Code overview and install guide](https://code.claude.com/docs/en/overview)
- [Claude Code 101](https://academy.claude.com/courses/claude-code-101), a free self-paced course
- [Best practices](https://code.claude.com/docs/en/best-practices)

## Working with Claude Code efficiently

Usage limits are the main constraint, so most of these habits are about not paying for the same context twice. Every message re-sends the whole conversation, so short focused sessions go much further than one long one.

### Habits that save usage

- **One milestone task per session.** Run `/clear` when you switch to an unrelated task. It costs nothing and stops the old history being re-sent.
- **Let CLAUDE.md carry the context.** Claude reads it at the start of every session, so you never re-explain the project.
- **Plan before building.** Ask for a short plan, approve or adjust it, then let it build. A wrong direction caught early is the biggest saving.
- **Work in focused blocks.** Past context is cheaper for about an hour while it is cached. After a long break, a fresh session is often cheaper than resuming.
- **Match the model to the job.** Use `/model` to pick a lighter model for routine screens and styling. Keep the strongest model for maths, design decisions and tricky bugs.
- **Watch your allowance.** Run `/usage`, or check the usage ring in the desktop app, to see what's left and when it resets.
- **Commit after every working step.** Ask Claude to commit with a clear message. If something breaks later, you can return to the last good state instead of paying to debug it.

### Your first three sessions

**Session 1: setup (milestone 1)**

```text
Read CLAUDE.md and docs/design.md. We're doing milestone 1: setup.
Create a Vite + React + TypeScript project with Vitest, run it locally,
create a GitHub repo with the gh CLI, push it, and set up automatic
deployment to GitHub Pages. Before each step, tell me in one or two
sentences what it does and why. Stop when the live link works.
```

**Session 2: cap table maths (milestone 2, part 1)**

```text
Milestone 2, part 1: the cap table, a priced round and the option pool
shuffle, in src/engine/finance, test-first. Before writing code, give me
a worked example and ask me to predict the answer. Then write the tests,
then the code, and show me the tests passing.
```

**Session 3: exits and fund returns (milestone 2, part 2)**

```text
Milestone 2, part 2: the VC method, the exit waterfall with 1x
non-participating preferences, and fund metrics (TVPI, DPI, IRR).
Same approach: worked example, my prediction, tests, then code.
```

After each session, open the game or the test results and check you understand what changed before moving on.

### The routine for every session after that

Every session from milestone 3 onwards follows the same five steps.

1. **Open.** In the Code tab, open `C:\dev\vc-sim`. Glance at the usage ring so you know how much allowance you have left.
2. **Prompt.** Paste the next session prompt from the list below. Claude reads CLAUDE.md and the design doc by itself.
3. **Approve the plan.** Claude shows a short plan first. Ask about anything unclear, then say "go".
4. **Check it yourself.** Ask Claude to start the game ("start the dev server"), then open the `localhost` link and click through what was built. For engine work, ask it to "run the tests and show me the results".
5. **Close.** Type: "Update the Current status line in CLAUDE.md, commit and push." Then type `/clear`.

Keep a file called `docs/playtest-notes.md` for anything that feels wrong, confusing or boring while you play. Claude can work through it in a later session.

### Session prompts for milestones 3 to 9

Most milestones take one or two sessions. If a session ends with a milestone half-done, start the next one with "Read CLAUDE.md and carry on with milestone N where we left off."

**Milestone 3, part 1: startup generator**

```text
Milestone 3, part 1: the startup generator in src/engine/sim. Each
startup gets the fields in the design doc (Startups and deal flow),
a hidden true quality, and observed metrics equal to the true value
plus noise, all from the seeded RNG. Put sectors and founder traits
in src/data. Test that the same seed gives the same startups and that
quality varies. Show me one example of how the noise works.
```

**Milestone 3, part 2: deal flow screen**

```text
Milestone 3, part 2: the first real screen. A deal flow inbox showing
this month's pitches by channel, a pitch detail view, and Pass and
Take meeting buttons. Keep the styling simple and clean. Start the
dev server so I can click through it.
```

**Milestone 4, part 1: time blocks and diligence**

```text
Milestone 4, part 1: monthly time blocks and the diligence actions in
the design doc. Each action costs time blocks and narrows the noise on
one area. Show what I know about each metric as a range that tightens
as I do more diligence.
```

**Milestone 4, part 2: memo and investment committee**

```text
Milestone 4, part 2: the investment memo (thesis, key risks, market
size, and a VC method valuation with a show-the-maths panel) and the
investment committee decision, where a senior partner gives short
feedback on the memo's weak points.
```

**Milestone 5: term sheet and cap table**

```text
Milestone 5: the term sheet screen, using the finance engine from
milestone 2. The founder accepts, counters or walks away depending on
competing offers, and aggressive terms cost reputation. Show the cap
table before and after the round, with show-the-maths on every number.
```

After milestone 5, play through a few months yourself and write down what feels wrong before building further.

**Milestone 6, part 1: monthly simulation**

```text
Milestone 6, part 1: advanceMonth for the portfolio. Companies grow
or stall from true quality, market, macro and support, then raise
(up, flat or down), exit or shut down. Add a script that simulates
1,000 companies and prints the spread of outcomes, so we can tune it
towards a power law.
```

**Milestone 6, part 2: follow-on decisions**

```text
Milestone 6, part 2: follow-on decisions. When a portfolio company
raises, I choose whether to use pro rata from the fund's reserves.
Show the reserves remaining and the effect on my ownership.
```

**Milestone 7: fund dashboard**

```text
Milestone 7: the fund dashboard. TVPI, DPI and net IRR, a J-curve
chart, and the four-step carry waterfall from the design doc. Add a
test that the fund's numbers reconcile with the sum of its companies.
```

**Milestone 8: you as a person**

```text
Milestone 8: the player layer from the design doc. Reputation,
network, judgement, energy and life stats, the career ladder with
promotion rules, salary and personal carry, and a handful of life
events stored in src/data.
```

**Milestone 9, part 1: save, codex and post-mortems**

```text
Milestone 9, part 1: save and load (browser storage plus export to a
file), the concept codex that unlocks entries as I meet them, and a
post-mortem screen for every exit or write-off.
```

**Milestone 9, part 2 onwards: balancing**

```text
Read docs/playtest-notes.md. Pick the three issues that most hurt
the fun or the learning, propose fixes, and make them once I agree.
```

Repeat that last prompt until a full 10-year career is fun to replay. Version 1 is then done. Come back to the chat with your playtest notes to plan version 2.
