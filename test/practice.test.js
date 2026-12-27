import assert from "node:assert/strict";
import test from "node:test";
import { deck } from "../src/content.js";
import { openPractice } from "../src/practice.js";
import { STUDY_KEY } from "../src/storage.js";
import { blankAnswers } from "../src/study.js";

function memoryStorage(initial = null) {
  let stored = initial;
  return {
    getItem(key) {
      assert.equal(key, STUDY_KEY);
      return stored;
    },
    setItem(key, value) {
      assert.equal(key, STUDY_KEY);
      stored = value;
    },
  };
}

test("a draft autosaves by field and resumes after reload", () => {
  const storage = memoryStorage();
  const practice = openPractice(deck, () => storage);
  const initial = practice.view();

  assert.equal(initial.active.id, "valid-anagram");
  assert.deepEqual(initial.active.draft, blankAnswers());
  assert.equal(initial.active.hint, undefined);
  assert.equal(initial.active.reference, undefined);
  assert.ok(practice.view({ showHint: true }).active.hint);
  assert.equal(practice.view().active.stage, "drafting");

  practice.editField("naive", "technique", "Sort both strings");
  practice.editField("optimal", "space", "O(1) for lowercase letters");
  const reloaded = openPractice(deck, () => storage).view().active;

  assert.equal(reloaded.id, "valid-anagram");
  assert.equal(reloaded.stage, "drafting");
  assert.equal(reloaded.draft.naive.technique, "Sort both strings");
  assert.equal(reloaded.draft.optimal.space, "O(1) for lowercase letters");
  assert.equal(reloaded.draft.naive.space, "");
});

test("checking captures exact answers once and keeps only two snapshots through blind retries", () => {
  const storage = memoryStorage();
  let practice = openPractice(deck, () => storage);
  practice.check();
  practice.rate("got-it");
  practice.next();

  const entered = "\nScan the list when a < b & the index is valid.  ";
  practice.editField("naive", "operations", entered);
  assert.equal(practice.check(), true);
  assert.equal(practice.check(), false);
  assert.equal(practice.editField("naive", "operations", "changed"), false);
  practice.rate("again");

  practice = openPractice(deck, () => storage);
  let active = practice.view().active;
  assert.equal(active.id, "contains-duplicate");
  assert.equal(active.checked.answers.naive.operations, entered);
  assert.equal(active.checked.answers.optimal.operations, "");
  assert.equal(active.previous, null);
  assert.equal(active.checked.rating, "again");
  assert.match(active.reference.naive.note, /seen list/);

  practice.retry();
  practice = openPractice(deck, () => storage);
  active = practice.view().active;
  assert.equal(active.stage, "drafting");
  assert.equal(active.reviewRating, "again");
  assert.deepEqual(active.draft, blankAnswers());
  assert.equal(active.checked, undefined);
  assert.equal(active.previous, undefined);
  assert.equal(active.reference, undefined);

  practice.editField("optimal", "operations", "Look up before insertion.");
  practice.check();
  assert.equal(practice.view().active.previous.answers.naive.operations, entered);
  assert.equal(practice.view().active.checked.rating, null);
  assert.equal(practice.next(), false);
  practice.rate("got-it");
  assert.equal(practice.view().reviewCount, 0);

  practice.retry();
  practice.check();
  assert.equal(practice.view().active.previous.answers.optimal.operations, "Look up before insertion.");
  assert.equal(practice.view().active.previous.answers.naive.operations, "");
});

test("starter and review passes use catalog order and start clean attempts", () => {
  const storage = memoryStorage();
  let practice = openPractice(deck, () => storage);
  assert.equal(practice.startReview(), true);
  assert.equal(practice.view().active, null);
  practice.startStarter();
  const flagged = new Set(["contains-duplicate", "intersection-of-two-arrays"]);

  for (const drill of deck) {
    const active = practice.view().active;
    assert.equal(active.id, drill.id);
    assert.deepEqual(active.draft, blankAnswers());
    practice.editField("naive", "technique", drill.title);
    practice.check();
    practice.rate(flagged.has(drill.id) ? "again" : "got-it");
    practice.next();
  }

  assert.equal(practice.view().active, null);
  practice = openPractice(deck, () => storage);
  assert.equal(practice.view().active, null);
  assert.equal(practice.view().reviewCount, 2);

  practice.startReview();
  for (const id of flagged) {
    const active = practice.view().active;
    assert.equal(active.id, id);
    assert.deepEqual(active.draft, blankAnswers());
    practice.check();
    assert.equal(practice.view().active.previous.answers.naive.technique, deck.find((drill) => drill.id === id).title);
    practice.rate("got-it");
    practice.next();
  }

  assert.equal(practice.view().active, null);
  assert.equal(practice.view().reviewCount, 0);
  practice.startStarter();
  assert.equal(practice.view().active.id, deck[0].id);
  assert.deepEqual(practice.view().active.draft, blankAnswers());
});

test("corrupt storage can restart and a future version is left intact", () => {
  const broken = memoryStorage("{");
  let practice = openPractice(deck, () => broken);
  assert.match(practice.warning, /could not be read/);
  practice.editField("naive", "time", "O(n log n)");
  assert.equal(practice.warning, "");
  assert.equal(openPractice(deck, () => broken).view().active.draft.naive.time, "O(n log n)");

  const future = '{"version":123,"unrecognized":"preserve"}';
  const newerStorage = memoryStorage(future);
  practice = openPractice(deck, () => newerStorage);
  practice.editField("optimal", "time", "O(n)");
  assert.equal(practice.view().active.draft.optimal.time, "O(n)");
  assert.match(practice.warning, /different version/);
  assert.equal(newerStorage.getItem(STUDY_KEY), future);
});

test("failed writes preserve the live draft and a subsequent save can recover", () => {
  const storage = memoryStorage();
  let fail = true;
  const practice = openPractice(deck, () => ({
    getItem: storage.getItem,
    setItem(key, value) {
      if (fail) throw new Error("Storage is full");
      storage.setItem(key, value);
    },
  }));

  practice.editField("naive", "technique", "Keep this");
  assert.match(practice.warning, /could not be saved/);
  assert.equal(practice.view().active.draft.naive.technique, "Keep this");
  assert.equal(storage.getItem(STUDY_KEY), null);

  fail = false;
  practice.editField("naive", "time", "O(n²)");
  assert.equal(practice.warning, "");
  assert.equal(openPractice(deck, () => storage).view().active.draft.naive.technique, "Keep this");

  const unavailable = openPractice(deck, () => { throw new Error("Storage is disabled"); });
  assert.match(unavailable.warning, /unavailable/);
  assert.equal(unavailable.check(), true);
});
