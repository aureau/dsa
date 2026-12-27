import { isStudy, newStudy, SCHEMA_VERSION } from "./study.js";

export const STUDY_KEY = "dsa-practice.study";

export function openStorage(getStorage, firstDrillId) {
  let storage;
  let initialStudy = newStudy(firstDrillId);
  let warning = "";

  try {
    storage = getStorage();
    const raw = storage.getItem(STUDY_KEY);
    if (raw !== null) {
      try {
        const saved = JSON.parse(raw);
        if (isStudy(saved)) {
          initialStudy = saved;
        } else if (Number.isInteger(saved?.version) && saved.version !== SCHEMA_VERSION) {
          warning = "This saved progress uses a different version. New attempts will stay in this tab.";
          storage = undefined;
        } else {
          warning = "Saved progress could not be read. Practice is starting with a fresh session.";
        }
      } catch {
        warning = "Saved progress could not be read. Practice is starting with a fresh session.";
      }
    }
  } catch {
    warning = "Browser storage is unavailable. Your progress will stay in this tab.";
    storage = undefined;
  }

  return {
    initialStudy,
    get warning() {
      return warning;
    },
    save(study) {
      if (!storage) return;

      try {
        storage.setItem(STUDY_KEY, JSON.stringify(study));
        warning = "";
      } catch {
        warning = "Progress could not be saved. Keep this tab open to continue your attempt.";
      }
    },
  };
}
