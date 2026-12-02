(() => {
  "use strict";
  const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const math = value => window.katex
    ? katex.renderToString(value, {throwOnError:false, output:"htmlAndMathml"}) : escape(value);
  const paragraph = value => value.split(/\$([^$]+)\$/g)
    .map((part, index) => index % 2 ? math(part) : escape(part)).join("");
  const formula = value => `<div class="formula">${math(value)}</div>`;

  function stepReveal(steps) {
    return `<div class="actions"><button class="primary" type="button" data-method-next>Reveal step 1</button>
      <button type="button" data-method-all>Show all steps</button>
      <button type="button" data-method-reset hidden>Hide steps</button></div>
      <p class="method-status" role="status"></p>
      <ol class="method-steps">${steps.map(step => `<li hidden>${step}</li>`).join("")}</ol>`;
  }

  function example(value, {prompt, steps}) {
    return `<article class="equation-example">
      ${formula(value)}
      <p class="equation-prompt">${paragraph(prompt)}</p>
      <details class="method-path equation-practice"><summary>Reveal worked solution</summary>
        ${stepReveal(steps.map(step => `<p class="method-work">${paragraph(step)}</p>`))}
      </details>
    </article>`;
  }

  const examples = lesson => lesson.formulas.map((value, index) => example(value, lesson.equationPractice[index])).join("");
  function groups(lessons) {
    return lessons.map((lesson, index) => `<details class="equation-group"${index === 0 ? " open" : ""}>
      <summary>${escape(lesson.title)} <span class="muted">· ${lesson.formulas.length}
      ${lesson.formulas.length === 1 ? "question" : "questions"}</span></summary>
      ${examples(lesson)}
    </details>`).join("");
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-method-next], [data-method-all], [data-method-reset]");
    if (!button) return;
    const method = button.closest(".method-path");
    const steps = [...method.querySelectorAll(".method-steps li")];
    const shown = steps.filter(step => !step.hidden).length;
    const reset = button.hasAttribute("data-method-reset");
    const count = reset ? 0 : button.hasAttribute("data-method-all") ? steps.length : shown + 1;
    steps.forEach((step, i) => { step.hidden = i >= count; });
    const next = method.querySelector("[data-method-next]");
    const all = method.querySelector("[data-method-all]");
    const hide = method.querySelector("[data-method-reset]");
    next.textContent = `Reveal step ${count + 1}`;
    next.hidden = all.hidden = count === steps.length;
    hide.hidden = count === 0;
    method.querySelector(".method-status").textContent = count ? `${count} of ${steps.length} steps shown` : "Steps hidden";
    if (count === steps.length) hide.focus({preventScroll:true});
    if (reset) next.focus({preventScroll:true});
  });
  window.studyEquations = {escape, paragraph, formula, stepReveal, example, examples, groups};
})();
