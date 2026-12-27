# Arrays & Hashing starter drills

## Catalog and reveal rules

The five drills follow the original order below. Use the same prompt facts, examples, and constraints for practice and retakes. Each entry has a stable ID, title, statement, examples, constraints, one optional hint, and a two-approach reference in the same five-field format as the learner's form. References explain the baseline bottleneck, state assumptions behind the complexity, and acknowledge valid alternatives without requiring the reference's wording.

The prompt, examples, and constraints are visible on open. Reveal the hint only when requested and the reference only on check. In this deck, **Optimal** asks for an efficient approach the learner can derive from the current toolbox. A comparison can acknowledge a valid stronger solution.

## 1. Valid Anagram

- **ID** `valid-anagram`
- **Prompt** Return whether `s` and `t` contain the same characters with the same frequencies regardless of order.
- **Examples** `s = "listen", t = "silent" → true` and `s = "hello", t = "world" → false`.
- **Constraints** Both lengths are 1–50,000, and both strings contain only lowercase English letters.
- **Hint and reference** Ask what representation preserves counts while ignoring order. Baseline sort and compare, taking `O(n log n)` time and `O(n)` extra space when creating sortable copies. Faster count with a map or a 26-slot array, taking `O(n)` time and `O(1)` extra space under the fixed alphabet. Reject unequal lengths up front, and use `n` for the common length.

## 2. Contains Duplicate

- **ID** `contains-duplicate`
- **Prompt** Return whether any value occurs more than once in an integer array.
- **Examples** `[3, 5, 2, 3] → true` and `[1, 2, 3, 4] → false`.
- **Constraints** The array length is 1–100,000, with values from −10⁹ to 10⁹.
- **Hint and reference** Ask which repeated operation dominates the baseline. Comparing pairs in the input takes `O(n²)` time and `O(1)` extra space. A growing seen list is also valid if it is searched before appending. It takes `O(n²)` time and `O(n)` extra space. A hash set gives expected `O(n)` time with `O(n)` extra space. Check before inserting, since adding first falsely reports a duplicate on `[7]`.

## 3. Two Sum

- **ID** `two-sum`
- **Prompt** Return the indices of two distinct array elements that sum to `target`. Exactly one valid pair exists.
- **Examples** `[2, 7, 11, 15], target = 9 → [0, 1]` and `[3, 2, 4], target = 6 → [1, 2]`.
- **Constraints** The array length is 2–100,000, with values from −10⁹ to 10⁹. An index can be used once.
- **Hint and reference** Ask what value would complete the sum for the current element. A nested pair scan takes `O(n²)` time and `O(1)` extra space. A map from value to previous index supports complement lookup in expected `O(n)` total time and `O(n)` extra space. Check the complement before storing the current index.

## 4. Intersection of Two Arrays

- **ID** `intersection-of-two-arrays`
- **Prompt** Return the values present in both arrays exactly once per value. Any output order is valid.
- **Examples** `[1, 2, 2, 1], [2, 2] → [2]` and `[4, 9, 5], [9, 4, 9, 8, 4] → [4, 9]`.
- **Constraints** Both lengths are 1–100,000, and values are from −10⁹ to 10⁹. Use `n` and `m` for the input lengths.
- **Hint and reference** Ask how to avoid repeating a scan and emitting duplicates. A pairwise scan can collect matches in a result set for `O(nm)` worst-case scan time, with expected constant insertions and `O(min(n, m))` space for that set. Faster, build a set from the smaller input, scan the larger, and remove each emitted match. This takes expected `O(n + m)` time and `O(min(n, m))` extra space excluding the returned array.

## 5. Majority Element

- **ID** `majority-element`
- **Prompt** Return the value appearing more than half the time. A majority is guaranteed.
- **Examples** `[3, 2, 3] → 3` and `[2, 2, 1, 1, 1, 2, 2] → 2`.
- **Constraints** The array length is 1–100,000, with values from −10⁹ to 10⁹.
- **Hint and reference** Ask how to avoid re-counting the same value. Counting occurrences separately for each candidate takes `O(n²)` time and `O(1)` extra space. Maintaining counts in a hash map reaches the threshold in expected `O(n)` time with `O(n)` extra space. A correct Boyer–Moore majority vote is a valid linear-time, constant-space alternative under the guarantee.

## Shared cheat sheet

The drawer presents the complete Arrays & Hashing review in four sections. **Core toolbox** covers six techniques with purpose, time, and auxiliary space. **Recognition** maps seven problem clues to techniques. **Time complexity** covers nine operation and loop patterns, and **Space complexity** covers five memory examples and four reminders. See the [reference content](../src/cheat-sheet.js).

[Original Arrays & Hashing practice session](https://chatgpt.com/share/6b30a218-5a40-83ea-a4a7-465b529d1e9e)
