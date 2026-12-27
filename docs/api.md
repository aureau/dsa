# Practice operations

## Local interface

These operations connect the workspace to the catalog and browser storage. All operations run inside the browser app.

| Operation | Behavior |
| --- | --- |
| Open or resume practice | Load the stored position and stage. With no saved position, open the first catalog item in drafting mode. Return the visible prompt, examples, constraints, and current draft or checked snapshot. |
| Save draft | Update one field of the current drill's two-approach draft. Preserve the rest of the fields and any checked snapshots. |
| Show hint or cheat sheet | Open the requested aid on demand. The hint belongs to the current drill. The cheat sheet belongs to the starter deck. Neither operation checks or rates an attempt. |
| Check answer | Snapshot the current draft, switch to checked, and show the original snapshot next to the authored rubric. Preserve blank fields if the learner leaves parts unanswered. |
| Set review rating | **Review again** adds the drill to the review list. **Got it** removes it from that list. The checked comparison remains available and the learner can continue. |
| Retry current drill | Start a blank draft for the same drill. Close both aids and hide checked answers until the retry is checked. Keep the review rating. |
| Continue or start a pass | Continue through the current fixed order. Starting a starter set retake or a review pass opens each included drill with a blank attempt. The review pass follows the starter order. It opens at the first flagged drill and continues to the next drill currently marked **Review again** after the active one. |

## Transition rules

- A draft can be checked and a checked answer can be rated or retried. Repeated activation of **Check my answer** on the same draft must not create a second snapshot.
- The view can show the current checked answer and its reference only in the checked stage. An earlier attempt can be opened from the checked retry. Drafting shows blank fields on retries and saved fields when resuming an unfinished attempt.
- A rating reflects the learner's decision. The authored reference explains what to check and includes valid alternatives where the catalog lists them.
- A pass ends when there is no next item. From there the learner can retake the full set or open the review list. An empty review list offers a return to the starter set.
