(() => {
  "use strict";
  const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const operatorNames = {
    "+":"plus", "-":"minus", "−":"minus", "×":"times", "·":"times", "/":"divided by",
    "=":"equals", "≠":"does not equal", "<":"less than", ">":"greater than",
    "≤":"less than or equal to", "≥":"greater than or equal to", "±":"plus or minus",
    "(":"open bracket", ")":"close bracket", "°":"degrees", "π":"pi", "∞":"infinity",
  };
  function speakMath(node) {
    const parts = [...node.children].filter(child=>child.localName!=="annotation").map(speakMath);
    switch(node.localName){
      case "mfrac": return "fraction with numerator "+parts[0]+" and denominator "+parts[1]+", end fraction";
      case "msup": return parts[0]+" to the power "+parts[1]+", end power";
      case "msub": return parts[0]+" subscript "+parts[1];
      case "msubsup": return parts[0]+" subscript "+parts[1]+" to the power "+parts[2]+", end power";
      case "msqrt": return "square root of "+parts.join(" ")+", end root";
      case "mroot": return "root of order "+parts[1]+" of "+parts[0]+", end root";
      default: return parts.length ? parts.join(" ") : operatorNames[node.textContent] || node.textContent;
    }
  }
  function spoken(textHtml) {
    const container=document.createElement("template");
    container.innerHTML=textHtml;
    for(const item of container.content.querySelectorAll(".katex")){
      const math=item.querySelector("math");
      if(math)item.replaceWith(document.createTextNode(speakMath(math)));
    }
    return container.content.textContent.trim().replace(/\s+/g," ")
      .replace(/[&"<>]/g, char=>({"&":"&amp;",'"':"&quot;","<":"&lt;",">":"&gt;"}[char]));
  }

  function math(value) {
    if (!window.katex) return escape(value);
    const html = katex.renderToString(value, {throwOnError:false, output:"htmlAndMathml"});
    return html.replace("<math ", '<math aria-label="'+spoken(html)+'" ');
  }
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
  function groups(lessons, openFirst = true) {
    return lessons.map((lesson, index) => `<details class="equation-group"${openFirst && index === 0 ? " open" : ""}>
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
  window.studyEquations = {escape, paragraph, formula, stepReveal, example, examples, groups, spoken};
})();
