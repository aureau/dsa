export const SCHEMA_VERSION = 1;

export const APPROACHES = ["naive", "optimal"];
export const FIELDS = {
  technique: "Technique",
  structure: "Data structure",
  operations: "Operations",
  time: "Time",
  space: "Extra space",
};

export function blankAnswers() {
  return Object.fromEntries(
    APPROACHES.map((approach) => [
      approach,
      Object.fromEntries(Object.keys(FIELDS).map((field) => [field, ""])),
    ]),
  );
}

export function blankDrill() {
  return {
    stage: "drafting",
    draft: blankAnswers(),
    latestChecked: null,
    previousChecked: null,
    reviewRating: null,
  };
}

export function newStudy(currentDrillId) {
  return {
    version: SCHEMA_VERSION,
    mode: "starter",
    currentDrillId,
    drills: {},
  };
}

export function isRating(value) {
  return value === "again" || value === "got-it";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isAnswers(value) {
  return isRecord(value) && APPROACHES.every((approach) => {
    const fields = value[approach];
    return isRecord(fields) && Object.keys(FIELDS).every(
      (field) => typeof fields[field] === "string",
    );
  });
}

function isSnapshot(value) {
  return value === null || (
    isRecord(value) && isAnswers(value.answers) && (value.rating === null || isRating(value.rating))
  );
}

function isDrill(value) {
  return isRecord(value) &&
    (value.stage === "drafting" || value.stage === "checked") &&
    isAnswers(value.draft) &&
    isSnapshot(value.latestChecked) &&
    isSnapshot(value.previousChecked) &&
    (value.stage !== "checked" || value.latestChecked !== null) &&
    (value.previousChecked === null || value.latestChecked !== null) &&
    (value.reviewRating === null || isRating(value.reviewRating));
}

export function isStudy(value) {
  return isRecord(value) &&
    value.version === SCHEMA_VERSION &&
    (value.mode === "starter" || value.mode === "review") &&
    (value.currentDrillId === null || typeof value.currentDrillId === "string") &&
    isRecord(value.drills) &&
    Object.values(value.drills).every(isDrill);
}
