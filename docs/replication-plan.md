# Clone Hackathon replication plan

**PRACTICE BUILD, NOT A SUBMISSION.**

Prepared for Monday Lin Paing Kee. Local planning document only. Do not submit this plan from this packaging step.

## Why this document exists

Clone Hackathon Round 1 asks for an architectural replication plan and tech stack breakdown. Round 1 deadline: 30 December 2026.

The actual product to clone is sealed until kickoff on 3 January 2027. Until that reveal, any replica of a guessed commercial product would be the wrong target. This plan therefore describes the method, and this zip includes a practice replica of **Cardwell**, an original sample interface invented for rehearsal.

## Clean-room rules this plan follows

- No scraping, `curl`/`wget`/HTTrack mirrors, or bundle rips
- No copying of compiled target CSS or JS
- Observe the revealed product as a user: screens, flows, empty states, keyboard paths
- Rebuild from those observations in a fresh repository
- Disclose AI coding assistants and understand every line shipped
- Keep a public GitHub repository only after the real finale work, not from this practice zip

## Round 1 architecture, before the product is named

Until kickoff, the stack stays generic and replaceable:

| Layer | Practice choice | Why |
| --- | --- | --- |
| UI | HTML, CSS, browser JavaScript | Fast to restyle once the real layout is known |
| App server | Node.js standard library | Local run with no paid key |
| Persistence | JSON file on disk, plus in-page state | Enough to prove reload survival |
| Assets | Original drawings and system fonts | Avoids trademarked icons and ripped images |

If the revealed product is a desktop-like tool, keep a single-page layout with a left rail, a list, and a detail pane. If it is a feed or inbox, keep the same server and swap the information architecture. The practice replica already exercises that swap: drawers, cards, search, and an editor.

## Observation checklist for 3 January 2027

When the sealed product is revealed, record these before writing finale code:

1. Window chrome, spacing, type scale, and colour tokens
2. Primary navigation and default landing state
3. Create, read, update, delete, and search flows
4. Keyboard shortcuts and focus order
5. Empty, loading, error, and permission states
6. What persists after reload
7. Edge cases: long titles, zero results, duplicate names, slow clicks

Do not start from a remembered clone of a famous app. Start from the sealed product in front of you.

## 72-hour build order after kickoff

1. **Hour 0–4:** screenshot inventory and token sheet from observation only
2. **Hour 4–12:** static layout of the main window at desktop width
3. **Hour 12–28:** primary workflow with seeded or local data
4. **Hour 28–40:** persistence, keyboard shortcuts, empty and error states
5. **Hour 40–56:** remaining screens and edge cases
6. **Hour 56–68:** clean-room README, AI disclosure, walkthrough script
7. **Hour 68–72:** live deploy and 60-second video

## Practice replica in this zip

Cardwell is original. It is a two-drawer index-card desk with:

- seeded cards
- search
- create and edit
- keyboard shortcuts (`n`, `/`, `Escape`, `Ctrl/Cmd+S`)
- empty search state
- JSON persistence

It exists so the builder can rehearse the engineering habits Clone Hackathon scores. It is not the Round 2 replica.

## AI disclosure for this practice kit

This practice kit was written with Cursor / Grok assistance. Every file in the zip is intended to be readable and runnable without a paid API.

## What not to do

- Do not submit this zip, this plan, or Cardwell as the Clone Hackathon entry
- Do not register, pay, or publish from this packaging task
- Do not clone a branded commercial product in this practice build
