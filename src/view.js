import { cheatSheet } from "./cheat-sheet.js";
import { APPROACHES, FIELDS } from "./study.js";

const approachNames = { naive: "Naive", optimal: "Optimal" };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function header(view, sheetOpen) {
  return `
    <header class="site-header">
      <div class="header-inner">
        <a class="skip-link" href="#practice-panel">Skip to practice</a>
        <div class="brand"><span class="brand-mark" aria-hidden="true">{ }</span>DSA Practice</div>
        <nav class="deck-nav" aria-label="Practice mode">
          <button type="button" data-action="switch-starter" aria-pressed="${view.mode === "starter"}">Starter set</button>
          <button type="button" data-action="switch-review" aria-pressed="${view.mode === "review"}">
            Review list <span class="review-count">${view.reviewCount}</span>
          </button>
        </nav>
        ${view.active ? `
          <button type="button" class="button sheet-toggle" data-action="sheet" aria-expanded="${sheetOpen}" aria-controls="cheat-sheet">
            Cheat sheet <span aria-hidden="true">${sheetOpen ? "−" : "+"}</span>
          </button>` : ""}
      </div>
    </header>`;
}

function problem(active, view) {
  return `
    <aside class="panel problem" aria-labelledby="problem-title">
      <div class="problem-header">
        ${view.mode === "starter" ? `<p class="position">Problem ${active.position} of ${view.total}</p>` : ""}
        <h1 id="problem-title" tabindex="-1">${escapeHtml(active.title)}</h1>
        <p>${escapeHtml(active.prompt)}</p>
      </div>
      <section class="problem-section" aria-labelledby="examples-title">
        <h2 id="examples-title">Examples</h2>
        ${active.examples.map(({ input, output }) => `
          <div class="example">
            <code>${escapeHtml(input)}</code>
            <div class="example-output"><span>Output</span><code>${escapeHtml(output)}</code></div>
          </div>`).join("")}
      </section>
      <section class="problem-section" aria-labelledby="constraints-title">
        <h2 id="constraints-title">Constraints</h2>
        <ul>${active.constraints.map((constraint) => `<li>${escapeHtml(constraint)}</li>`).join("")}</ul>
      </section>
    </aside>`;
}

function draftField(approach, field, label, value) {
  const id = `${approach}-${field}`;
  const attributes = `id="${id}" data-approach="${approach}" data-field="${field}"`;
  const input = field === "operations"
    ? `<textarea ${attributes} rows="4">
${escapeHtml(value)}</textarea>`
    : `<input ${attributes} type="text" value="${escapeHtml(value)}" autocomplete="off">`;

  return `<div class="form-field">
    <label for="${id}">${label}</label>
    ${input}
  </div>`;
}

function draftForm(active, hintOpen) {
  return `
    <h2 id="practice-heading" tabindex="-1">Your approaches</h2>
    <div class="approach-grid">
      ${APPROACHES.map((approach) => `
        <fieldset class="draft-card ${approach}">
          <legend>${approachNames[approach]}</legend>
          ${Object.entries(FIELDS).map(([field, label]) =>
            draftField(approach, field, label, active.draft[approach][field]),
          ).join("")}
        </fieldset>`).join("")}
    </div>
    <aside id="hint" class="hint" ${hintOpen ? "" : "hidden"}>
      ${hintOpen ? `
        <h3 id="hint-heading" tabindex="-1">Hint</h3>
        <p>${escapeHtml(active.hint)}</p>` : ""}
    </aside>
    <div class="actions">
      <button type="button" class="button secondary" data-action="hint" aria-expanded="${hintOpen}" aria-controls="hint">${hintOpen ? "Hide hint" : "Hint"}</button>
      <button type="button" class="button primary" data-action="check">Check my answer</button>
    </div>`;
}

function answerFields(answer) {
  return `<dl class="answer-fields">
    ${Object.entries(FIELDS).map(([field, label]) => `
      <div class="answer-field ${field === "operations" ? "answer-operations" : ""}">
        <dt>${label}</dt>
        <dd>${answer[field] ? escapeHtml(answer[field]) : '<span class="unanswered">Unanswered</span>'}</dd>
      </div>`).join("")}
  </dl>`;
}

function comparison(active) {
  const rating = active.checked.rating;
  return `
    <h2 id="practice-heading" tabindex="-1">Compare your answers</h2>
    <div class="comparisons">
      ${APPROACHES.map((approach) => `
        <section class="compare-card ${approach}" aria-labelledby="${approach}-comparison">
          <h3 id="${approach}-comparison">${approachNames[approach]}</h3>
          <div class="compare-columns">
            <div class="checked-answer">
              <h4>Your answer</h4>
              ${answerFields(active.checked.answers[approach])}
            </div>
            <div class="reference-answer">
              <h4>Reference &amp; feedback</h4>
              ${answerFields(active.reference[approach])}
              <p class="reference-note">${escapeHtml(active.reference[approach].note)}</p>
            </div>
          </div>
        </section>`).join("")}
    </div>
    ${active.previous ? `
      <details class="previous">
        <summary>Previous attempt</summary>
        <div class="compare-columns">
          ${APPROACHES.map((approach) => `
            <section>
              <h4>${approachNames[approach]}</h4>
              ${answerFields(active.previous.answers[approach])}
            </section>`).join("")}
        </div>
      </details>` : ""}
    <div class="actions checked-actions">
      <div class="rating-actions" role="group" aria-label="Rate this attempt">
        <button type="button" class="button secondary" data-action="again" aria-pressed="${rating === "again"}">Review again</button>
        <button type="button" class="button secondary" data-action="got-it" aria-pressed="${rating === "got-it"}">Got it</button>
      </div>
      <button type="button" class="button primary" data-action="retry">Retry now</button>
      ${rating ? '<button type="button" class="button secondary" data-action="next">Next drill <span aria-hidden="true">→</span></button>' : ""}
    </div>`;
}

function toolbox(techniques) {
  return `<div class="toolbox-table">
    ${referenceTable({
      columns: ["Technique", "What it accomplishes", "Time", "Auxiliary space"],
      rows: techniques,
    })}
  </div><dl class="toolbox">
    ${techniques.map(([name, purpose, time, space]) => `
      <div class="toolbox-entry">
        <dt>${escapeHtml(name)}</dt>
        <dd>
          <p>${escapeHtml(purpose)}</p>
          <dl class="toolbox-costs">
            <div><dt>Time</dt><dd>${escapeHtml(time)}</dd></div>
            <div><dt>Auxiliary space</dt><dd>${escapeHtml(space)}</dd></div>
          </dl>
        </dd>
      </div>`).join("")}
  </dl>`;
}

function referenceTable(section) {
  return `<table>
    <thead><tr>${section.columns.map((column) => `<th scope="col">${escapeHtml(column)}</th>`).join("")}</tr></thead>
    <tbody>
      ${section.rows.map(([name, ...values]) => `<tr>
        <th scope="row">${escapeHtml(name)}</th>
        ${values.map((value) => `<td>${section.codeValues ? `<code>${escapeHtml(value)}</code>` : escapeHtml(value)}</td>`).join("")}
      </tr>`).join("")}
    </tbody>
  </table>`;
}

function referencePanel(sheetOpen, sheetSection) {
  if (!sheetOpen) return '<aside class="panel reference" id="cheat-sheet" hidden></aside>';

  const section = cheatSheet.find(({ id }) => id === sheetSection);
  return `
    <aside class="panel reference" id="cheat-sheet" aria-labelledby="cheat-sheet-heading">
      <div class="drawer-header">
        <h2 id="cheat-sheet-heading" tabindex="-1">Cheat sheet</h2>
        <button type="button" class="icon-button" data-action="close-sheet" aria-label="Close cheat sheet">×</button>
      </div>
      <p class="reference-topic">Arrays &amp; Hashing — Review</p>
      <div class="reference-sections" role="group" aria-label="Cheat sheet sections">
        ${cheatSheet.map(({ id, label }) => `
          <button type="button" class="button" data-action="sheet-section" data-section="${id}"
            aria-pressed="${id === sheetSection}" aria-controls="reference-content">${escapeHtml(label)}</button>`).join("")}
      </div>
      <section class="reference-content" id="reference-content" tabindex="0" aria-labelledby="reference-section-heading">
        <h3 id="reference-section-heading">${escapeHtml(section.title)}</h3>
        ${section.question ? `<p class="reference-question">${escapeHtml(section.question)}</p>` : ""}
        ${section.techniques ? toolbox(section.techniques) : referenceTable(section)}
        ${section.footnote ? `<p class="reference-reminder">${escapeHtml(section.footnote)}</p>` : ""}
        ${section.reminders ? `<h4>Remember</h4>
          <ul class="reference-reminders">${section.reminders.map((reminder) => `<li>${escapeHtml(reminder)}</li>`).join("")}</ul>` : ""}
      </section>
    </aside>`;
}

function completion(view) {
  let heading = "Starter set complete";
  let message = "Retake all five drills or revisit the ones you flagged.";
  if (view.mode === "review") {
    heading = view.reviewCount ? "Review pass complete" : "No drills to review";
    message = view.reviewCount
      ? "Start another pass to revisit the drills still marked Review again."
      : "Drills you mark Review again will appear here.";
  }

  return `
    <main class="panel completion" id="practice-panel">
      <h1 id="practice-heading" tabindex="-1">${heading}</h1>
      <p>${message}</p>
      <div class="completion-actions">
        <button type="button" class="button primary" data-action="start-starter">${view.mode === "starter" ? "Retake starter set" : "Start starter set"}</button>
        ${view.reviewCount || view.mode === "starter" ? `
          <button type="button" class="button secondary" data-action="start-review">${view.mode === "review" ? "Start another review pass" : "Open review list"}</button>` : ""}
      </div>
    </main>`;
}

export function renderPractice(view, { sheetOpen, sheetSection, hintOpen }) {
  const { active } = view;
  return `
    ${header(view, sheetOpen)}
    <div class="page">
      <p id="storage-warning" class="notice" role="status" hidden></p>
      ${active ? `
        <div class="workspace${sheetOpen ? " with-reference" : ""}">
          ${problem(active, view)}
          <main class="panel practice" id="practice-panel" aria-labelledby="practice-heading">
            ${active.stage === "drafting" ? draftForm(active, hintOpen) : comparison(active)}
          </main>
          ${sheetOpen ? `<div class="reference-resize" role="separator" tabindex="0"
            aria-label="Resize cheat sheet" aria-orientation="vertical" aria-controls="cheat-sheet"
            title="Drag to resize. Use arrow keys to adjust or double-click to reset."></div>` : ""}
          ${referencePanel(sheetOpen, sheetSection)}
        </div>` : completion(view)}
    </div>`;
}
