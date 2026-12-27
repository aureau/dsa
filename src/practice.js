import { APPROACHES, blankAnswers, blankDrill, FIELDS, isRating } from "./study.js";
import { openStorage } from "./storage.js";

export function openPractice(catalog, getStorage) {
  const storage = openStorage(getStorage, catalog[0].id);
  const positions = new Map(catalog.map((drill, index) => [drill.id, index]));
  let study = storage.initialStudy;

  function readDrill(id) {
    return Object.hasOwn(study.drills, id) ? study.drills[id] : blankDrill();
  }

  function isFlagged(id) {
    return readDrill(id).reviewRating === "again";
  }

  function findNextId(mode, startIndex = 0) {
    if (mode === "starter") return catalog[startIndex]?.id ?? null;

    for (let index = startIndex; index < catalog.length; index++) {
      const id = catalog[index].id;
      if (isFlagged(id)) return id;
    }

    return null;
  }

  if (study.currentDrillId !== null && !positions.has(study.currentDrillId)) {
    study = { ...study, currentDrillId: findNextId(study.mode) };
  }

  function save(nextStudy) {
    study = nextStudy;
    storage.save(study);
    return true;
  }

  function saveDrill(nextDrill) {
    return save({
      ...study,
      drills: { ...study.drills, [study.currentDrillId]: nextDrill },
    });
  }

  function startDraft(mode, id) {
    const nextStudy = { ...study, mode, currentDrillId: id };
    if (id !== null) {
      nextStudy.drills = {
        ...study.drills,
        [id]: { ...readDrill(id), draft: blankAnswers(), stage: "drafting" },
      };
    }
    return save(nextStudy);
  }

  function view({ showHint = false } = {}) {
    const index = positions.get(study.currentDrillId);
    const drill = catalog[index];
    const result = {
      mode: study.mode,
      reviewCount: catalog.filter(({ id }) => isFlagged(id)).length,
      total: catalog.length,
      active: null,
    };
    if (!drill) return result;

    const current = readDrill(drill.id);
    const active = {
      id: drill.id,
      title: drill.title,
      prompt: drill.prompt,
      examples: drill.examples,
      constraints: drill.constraints,
      position: index + 1,
      stage: current.stage,
      reviewRating: current.reviewRating,
    };

    if (current.stage === "drafting") {
      active.draft = current.draft;
      if (showHint) active.hint = drill.hint;
    } else {
      active.checked = current.latestChecked;
      active.previous = current.previousChecked;
      active.reference = drill.reference;
    }

    return { ...result, active };
  }

  function editField(approach, field, value) {
    const id = study.currentDrillId;
    if (id === null || !APPROACHES.includes(approach) || !Object.hasOwn(FIELDS, field) ||
      typeof value !== "string") return false;

    const current = readDrill(id);
    if (current.stage !== "drafting" || current.draft[approach][field] === value) return false;

    return saveDrill({
      ...current,
      draft: {
        ...current.draft,
        [approach]: { ...current.draft[approach], [field]: value },
      },
    });
  }

  function check() {
    if (study.currentDrillId === null) return false;
    const current = readDrill(study.currentDrillId);
    if (current.stage !== "drafting") return false;

    return saveDrill({
      ...current,
      stage: "checked",
      latestChecked: { answers: current.draft, rating: null },
      previousChecked: current.latestChecked,
    });
  }

  function retry() {
    const id = study.currentDrillId;
    if (id === null || readDrill(id).stage !== "checked") return false;
    return startDraft(study.mode, id);
  }

  function rate(rating) {
    if (study.currentDrillId === null || !isRating(rating)) return false;
    const current = readDrill(study.currentDrillId);
    if (current.stage !== "checked") return false;

    return saveDrill({
      ...current,
      reviewRating: rating,
      latestChecked: { ...current.latestChecked, rating },
    });
  }

  function next() {
    const id = study.currentDrillId;
    if (id === null) return false;
    const current = readDrill(id);
    if (current.stage !== "checked" || current.latestChecked.rating === null) return false;
    return startDraft(study.mode, findNextId(study.mode, positions.get(id) + 1));
  }

  return {
    view,
    editField,
    check,
    retry,
    rate,
    next,
    startStarter: () => startDraft("starter", findNextId("starter")),
    startReview: () => startDraft("review", findNextId("review")),
    get warning() {
      return storage.warning;
    },
  };
}
