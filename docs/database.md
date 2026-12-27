# Browser storage

## Storage boundary and version

Persist one versioned study record in localStorage under an app-specific key. The first schema version is 1. A missing record starts an empty study session. Bundled drill content is read separately and is keyed by stable drill ID, so moving or renaming a drill in the catalog preserves progress.

## Record shape

| Scope | Data |
| --- | --- |
| Study | Schema version, active practice mode (starter set or review list), and current drill ID. |
| Drill record | Stage (drafting or checked), active draft, latest checked answer, previous checked answer, and review rating (unrated, review again, or got it). |
| Answer snapshot | A naive approach and an optimal approach. Each contains technique, data structure, operations, time, and extra space as user-entered text. |

Open drawers, displayed hints, and whether the previous answer is currently expanded are temporary view state. Review membership comes from the rating, so a second stored review list is unnecessary. The comparison needs the latest two checked snapshots at most.

## Lifecycle and recovery

- Save edits by drill ID. Reloading resumes the active drill and restores its saved draft or checked comparison.
- Checking takes a snapshot of the current draft exactly as entered. Move the prior latest checked snapshot to the previous slot and save the new one as latest.
- Retrying replaces the editable draft with blank fields. Keep the latest checked snapshot available for comparison after the next check. A fixed-order deck retake starts a clean draft for each selected drill while retaining checked snapshots and review ratings.
- Update the answer stage, snapshots, and active position together so a reload cannot display a comparison against the wrong attempt.
- Handle unreadable or unsupported records without crashing. If saving fails, keep the current form usable for the session and show that progress could not be saved. A saved state must represent a successful write.
