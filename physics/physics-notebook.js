(() => {
  "use strict";

  function panel(title, content, className) {
    return '<section class="notebook-panel ' + className + '"><h2>' + title + '</h2>' +
      '<div class="notebook-cell">' + content + '</div></section>';
  }

  function blocks(groups, paragraph, role) {
    return groups.map(group => '<div class="notebook-block ' + role + '">' +
      (group.title ? '<h3>' + paragraph(group.title) + '</h3>' : '') +
      group.lines.map(line => '<p>' + paragraph(line) + '</p>').join("") + '</div>').join("");
  }

  function diagram(data, paragraph, escape, lab) {
    if (data.image) {
      const image = '<img class="notebook-art" src="' + escape(data.image.file) +
        '" alt="' + escape(data.image.alt) + '" width="777" height="388">';
      return image + (lab ? '<details class="notebook-extra-graph"><summary>Explore the graph</summary>' + lab + '</details>' : '');
    }
    if (lab) return '<div class="notebook-lab-wrap">' + lab + '</div>';
    const visual = data.visual;
    return '<figure class="notebook-figure"><h3>' + paragraph(visual.title) + '</h3>' +
      '<ol>' + visual.labels.map(label => '<li>' + paragraph(label) + '</li>').join("") + '</ol>' +
      '<figcaption>' + paragraph(visual.caption) + '</figcaption></figure>';
  }

  function render(lesson, paragraph, escape, lab) {
    const data = lesson.notebook;
    const definitions = lesson.terms.map(term => {
      const [title, ...meaning] = term.split(" — ");
      return '<dt>' + paragraph(title) + '</dt><dd>' + paragraph(meaning.join(" — ")) + '</dd>';
    }).join("");
    return '<article class="physics-notebook" aria-labelledby="physics-topic">' +
      '<header class="notebook-header"><p class="notebook-subject">Physics</p><div class="notebook-meta">' +
      '<div class="notebook-topic"><span class="notebook-label">Topic</span>' +
      '<div class="notebook-topic-line">' + (data.code ? '<span>' + escape(data.code) + '</span>' : '') +
      '<h1 id="physics-topic">' + escape(lesson.title) + '</h1></div></div>' +
      '<div class="notebook-date" aria-hidden="true"><span class="notebook-label">Date</span><span></span></div></div></header>' +
      '<div class="notebook-columns"><div class="notebook-column notebook-left">' +
      panel("Keywords &amp; definitions", '<dl>' + definitions + '</dl>', "notebook-keywords") +
      panel("Equations &amp; units", blocks(data.equations, paragraph, "notebook-equation"), "notebook-equations") +
      '</div><div class="notebook-column notebook-right">' +
      panel("Diagrams &amp; graphs", diagram(data, paragraph, escape, lab), "notebook-diagrams") +
      panel("Explanation", lesson.teach.map(row => '<p>' + paragraph(row) + '</p>').join(""), "notebook-explanation") +
      panel("Worked examples", blocks(data.worked, paragraph, "notebook-example"), "notebook-worked") +
      '</div></div><footer class="notebook-reference">' +
      escape(data.image?.reference || lesson.unit + ' study notes') + '</footer></article>';
  }

  window.physicsNotebook = { render };
})();
