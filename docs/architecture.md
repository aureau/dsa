# Architecture

## Product and first release

The app trains the step between reading a DSA problem and writing code. The learner finds a correct baseline, works out what makes it slow under the constraints, and describes a faster approach. Each approach records technique, data structure, operations, time, and extra space.

The first release is a standalone browser app for the five Arrays & Hashing drills from the shared practice session. Start with the original order. Support a fixed-order retake and a pass through drills marked **Review again**. Checking an answer shows an authored reference and self-check rubric. The learner rates the result.

## Application boundaries

| Part | Responsibility |
| --- | --- |
| Drill catalog | Supply stable IDs, prompts, examples, constraints, hints and reference answers revealed on request, and the shared cheat sheet. See [drills.md](drills.md). |
| Practice operations | Own the state transitions for drafting, revealing, rating, and retrying. See [api.md](api.md). |
| Browser storage | Persist the active drill, draft, comparison state, and review markings with the versioned format in [database.md](database.md). |
| Practice workspace | Keep the prompt, response, and optional reference in one view. Render attempt and comparison states from the practice operations. See [ui-ux.md](ui-ux.md). |

The release runs with bundled content and local browser storage. Authored content ships with the app. User answers stay in the current browser. Code execution, model-based grading, accounts, cross-device sync, and additional topic decks are outside this release.

## Upstream reuse

- **OSER** provides the pattern for adjacent reading and work panes and for revealing an answer before self-rating. Adapt those interactions to the drill workspace. Its interval scheduler is a candidate for a later release. The first release uses the fixed deck and an explicit review flag. [OSER Workbench](https://github.com/sampsn/oser/blob/main/src/ide/Workbench.svelte) · [OSER Question](https://github.com/sampsn/oser/blob/main/src/ide/Question.svelte) · [OSER scheduler](https://github.com/sampsn/oser/blob/main/src/ide/review.ts)
- **LeetCard** provides the pattern for stable problem IDs and one autosaved draft per problem. Adapt it to store structured answers. If implementation copies MIT-licensed source, retain the applicable upstream notice. [LeetCard card IDs](https://github.com/kaziridwan/leetcode-flashcards/blob/main/src/lib/collections.js) · [LeetCard notes](https://github.com/kaziridwan/leetcode-flashcards/blob/main/src/lib/notes.js)

## Release checkpoints

1. Prove the full flow on **Contains Duplicate**, including recovering a draft after reload and starting a blind retry from the comparison.
2. Add the remaining four drills using the same form, hints, and reference shape.
3. Verify that a full pass and a fixed-order retake show the original examples and constraints, and that **Review again** items can be revisited from the review list.
