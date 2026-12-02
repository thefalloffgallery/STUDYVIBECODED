(() => {
  "use strict";
  const n = value => String(Number(value.toPrecision(9)));
  const pi = Math.PI;
  const display = value => String(Object.is(value, -0) ? 0 : value);
  function decimalParts(value) {
    const [mantissa, exponent = "0"] = display(value).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return [BigInt(whole + fraction), fraction.length - Number(exponent)];
  }
  function discriminant(a, b, c) {
    const [ai, ae] = decimalParts(a), [bi, be] = decimalParts(b), [ci, ce] = decimalParts(c);
    const precision = Math.max(2 * be, ae + ce);
    const exact = bi * bi * 10n ** BigInt(precision - 2 * be) -
      4n * ai * ci * 10n ** BigInt(precision - ae - ce);
    return { sign: exact < 0n ? -1 : exact > 0n ? 1 : 0, value: Number(`${exact}e${-precision}`) };
  }
  const math = source => window.katex.renderToString(source, { throwOnError: false });
  const formula = expression => "<div class=\"formula\">" + math(expression) + "</div>";
  const step = (idea, expression) => ({ idea, expression });
  function cosineSteps(a,b,c,isRadians) {
    if (a <= 0 || b <= 0 || c <= 0 || c >= (isRadians ? pi : 180)) {
      throw Error(isRadians ? "Use positive sides and an angle between 0 and π radians." : "Use positive sides and an angle between 0° and 180°.");
    }
    const radians = isRadians ? c : c*pi/180;
    const squared = (a-b)**2 + 4*a*b*Math.sin(radians/2)**2;
    const showAngle = display(c) + (isRadians ? "" : "\\,^\\circ");
    return [
      step("Label the unknown side c opposite the included angle C.", "c^2=a^2+b^2-2ab\\cos C"),
      step(`Use ${isRadians ? "radian" : "degree"} mode for the trigonometric value.`,
        `c^2=(${display(a)})^2+(${display(b)})^2-2(${display(a)})(${display(b)})\\cos(${showAngle})`),
      step("Take the positive root because c is a length.", `c\\approx${n(Math.sqrt(squared))}`)
    ];
  }
  const tasks = {
    quadratic: {
      name: "Solve a quadratic", intro: "Enter the coefficients in ax² + bx + c = 0. The coach finds real roots.",
      fields: [["a", 1], ["b", -5], ["c", 6]],
      run([a, b, c]) {
        if (a === 0) throw Error("a must be nonzero for a quadratic.");
        const { sign, value: d } = discriminant(a, b, c);
        const steps = [step("Calculate the discriminant. Its sign tells you how many real roots there are.",
          `D=(${display(b)})^2-4(${display(a)})(${display(c)})${sign === 0 ? "=0" : sign > 0 ? ">0" : "<0"}`)];
        if (sign < 0) return [...steps, step("The discriminant is negative, so there are no real roots.")];
        steps.push(step("Use the exact quadratic-formula expression. Keep the same denominator for both branches.",
          `x=\\frac{${display(-b)}\\pm\\sqrt{(${display(b)})^2-4(${display(a)})(${display(c)})}}{2(${display(a)})}`));
        if (sign === 0) return [...steps, step("The two branches give the same result, so this is a repeated root.", `x=\\frac{${display(-b)}}{2(${display(a)})}\\approx${n(-b/(2*a))}`)];
        if (d === 0) return [...steps, step("The two real roots are too close together for this decimal display. Use the exact expression above.")];
        const q = -(b + (b < 0 ? -1 : 1)*Math.sqrt(d)) / 2;
        const roots = [q/a,c/q].sort((x,y)=>x-y);
        if (roots.some(value => !Number.isFinite(value))) return [...steps, step("Use the exact expression above for these unusually large roots.")];
        return [...steps, step("Evaluate the plus and minus branches. Keep the exact form if the question asks for it.", `x\\approx${n(roots[0])}\\quad\\text{or}\\quad x\\approx${n(roots[1])}`)];
      }
    },
    line: {
      name: "Line through two points", intro: "Enter two different points. The coach builds the line equation.",
      fields: [["First x", 1], ["First y", 4], ["Second x", 3], ["Second y", 10]],
      run([x1, y1, x2, y2]) {
        if (x1 === x2 && y1 === y2) throw Error("Enter two distinct points.");
        if (x1 === x2) return [step("The horizontal change is zero, so the gradient is undefined."), step("Both points have this fixed x-coordinate, so the line is vertical.", `x=${n(x1)}`)];
        const m = (y2 - y1)/(x2 - x1);
        const c = y1 - m*x1;
        const sub = value => value < 0 ? "+ " + n(-value) : "- " + n(value);
        return [
          step("Divide change in y by change in x. Subtract the coordinates in the same order.", `m=\\frac{(${display(y2)})-(${display(y1)})}{(${display(x2)})-(${display(x1)})}\\approx${n(m)}`),
          step("Use the first point in point–slope form, keeping your exact value for m.", `y${sub(y1)}=m(x${sub(x1)})`),
          step("Expand and rearrange. Check by substituting the second point.", `y\\approx${n(m)}x${c<0 ? "-" + n(-c) : "+" + n(c)}`)
        ];
      }
    },
    triangle: {
      name: "Cosine rule: degrees", intro: "Enter two side lengths and their included angle in degrees.",
      fields: [["Side a", 7], ["Side b", 10], ["Included angle C (degrees)", 55]],
      run([a,b,c]) { return cosineSteps(a,b,c,false); }
    },
    "triangle-radians": {
      name: "Cosine rule: radians", intro: "Enter two side lengths and their included angle in radians as a decimal.",
      fields: [["Side a", 7], ["Side b", 10], ["Included angle C (radians)", 1.1]],
      run([a,b,c]) { return cosineSteps(a,b,c,true); }
    },
    sector: {
      name: "Sector area and arc length", intro: "Enter the radius and angle in degrees. The coach converts the angle to radians first.",
      fields: [["Radius", 6], ["Angle (degrees)", 120]],
      run([r,a]) {
        if (r <= 0 || a <= 0 || a > 360) throw Error("Use a positive radius and an angle above 0° and at most 360°.");
        const t = a*pi/180;
        return [
          step("Convert the degree measure to radians before using the arc and sector formulas.", `\\theta=${n(a)}\\cdot\\frac{\\pi}{180}=\\frac{${n(a)}\\pi}{180}`),
          step("Multiply the radius by the radian angle for the arc. Use radius squared for the area.", `s=r\\theta,\\qquad A=\\tfrac12r^2\\theta`),
          step("The arc is a length. The area is in square units.", `s\\approx${n(r*t)},\\qquad A\\approx${n(r*r*t/2)}`)
        ];
      }
    },
    derivative: {
      name: "Gradient from a power", intro: "For y = axⁿ, enter a, n and a positive x-coordinate. Fractional and negative powers are allowed.",
      fields: [["Coefficient a", 4], ["Power n", -0.5], ["Coordinate x", 4]],
      run([a,b,x]) {
        if (x <= 0) throw Error("Use a positive x-coordinate in this coach.");
        const gradient = a*b*x**(b-1);
        if (!Number.isFinite(gradient)) throw Error("Use smaller values so the gradient is representable.");
        return [
          step("Multiply the old coefficient by the old power. Reduce the power by one.", `\\frac{d}{dx}(ax^n)=anx^{n-1}`),
          step("Write the derivative before substituting the coordinate.", `\\frac{dy}{dx}=${n(a*b)}x^{${n(b-1)}}`),
          step("Evaluate the derivative at the stated x-coordinate.", `m=${n(a*b)}(${n(x)})^{${n(b-1)}}=${n(gradient)}`)
        ];
      }
    },
    integration: {
      name: "Find a curve from its gradient", intro: "For dy/dx = axⁿ, enter a, n and a point (x₀, y₀), with x₀ positive.",
      fields: [["Coefficient a", 6], ["Power n", 2], ["Point x₀", 1], ["Point y₀", 7]],
      run([a,b,x,y]) {
        if (b === -1 || x <= 0) throw Error("Use a positive x₀ and a power other than −1 in this P1 coach.");
        const p = b+1, k = a/p, constant = y-k*x**p;
        if (!Number.isFinite(constant) || !Number.isFinite(k)) throw Error("Use smaller values.");
        return [
          step("Increase the power by one, divide by that new power, and include the arbitrary constant.", `y=\\frac{${n(a)}}{${n(p)}}x^{${n(p)}}+C`),
          step("Substitute the stated point to find C.", `${n(y)}=(${n(k)})(${n(x)})^{${n(p)}}+C\\quad\\Rightarrow\\quad C=${n(constant)}`),
          step("Put C back into the equation. Differentiating should recover the given gradient.", `y=${n(k)}x^{${n(p)}}${constant<0 ? "-" + n(-constant) : "+" + n(constant)}`)
        ];
      }
    }
  };
  function page() {
    return `<header class="page-head"><p class="eyebrow">WMA11/01</p><h1>Problem coach</h1><p class="lead">Enter your values, try each step yourself, then reveal the next line of working.</p></header>
      <div class="lesson-layout"><section class="panel"><h2>Work through a problem</h2>
      <div class="controls"><label>Problem type<select id="coach-mode">${Object.entries(tasks).map(([key, item]) => `<option value="${key}">${item.name}</option>`).join("")}</select></label></div>
      <p data-coach-intro></p><form data-coach-form><div class="controls coach-fields"></div><button class="primary" type="submit">Prepare the steps</button></form>
      <p class="feedback" role="status" data-coach-state></p><ol class="coach-steps"></ol><button type="button" data-coach-next hidden>Reveal first step</button></section>
      <section class="panel graph-study"><h2>Explore a graph</h2><div class="controls"><label>Function<select data-graph-kind><option value="quadratic">Quadratic</option><option value="sine">Sine</option><option value="line">Straight line</option><option value="overlay">Cosine with a line</option></select></label></div>
      <label class="graph-range">Parameter a <output></output><input type="range" min="-3" max="3" step=".25" value="1"></label>
      <canvas width="440" height="250" aria-label="Function graph against x"></canvas><p data-graph-explain aria-live="polite"></p></section></div>`;
  }
  function graph(panel) {
    const kind = panel.querySelector("select").value;
    const a = Number(panel.querySelector("input").value);
    const c = panel.querySelector("canvas");
    c.width = Math.min(440, Math.max(180, panel.clientWidth - 40));
    if (kind === "overlay") return overlay(panel, c, a);
    const ctx = c.getContext("2d"), ox = c.width/2, oy=125, scale = Math.min(ox/4.5, 22);
    const fx = { quadratic:x=>a*x*x-1, sine:x=>a*Math.sin(x), line:x=>a*x+1 }[kind];
    ctx.fillStyle="#ded9ed"; ctx.font="13px sans-serif"; ctx.strokeStyle="#4b526e";
    for (let i=-5;i<=5;i++) {
      const x=ox+i*scale, y=oy-i*scale;
      if (x<8 || x>c.width-8) continue;
      ctx.beginPath(); ctx.moveTo(x,10);ctx.lineTo(x,240);ctx.stroke();
      ctx.beginPath();ctx.moveTo(9,y);ctx.lineTo(c.width-9,y);ctx.stroke();
      if (i !== 0) {ctx.fillText(i, x-3, oy+16);ctx.fillText(i, ox+6, y+4);}
    }
    ctx.strokeStyle="#aeb5ce"; ctx.beginPath();ctx.moveTo(9,oy);ctx.lineTo(c.width-9,oy);ctx.moveTo(ox,10);ctx.lineTo(ox,240);ctx.stroke();
    ctx.fillText("x",c.width-16,oy-8);ctx.fillText("y",ox-15,16);
    ctx.strokeStyle="#cbb4ff";ctx.lineWidth=2.6;ctx.beginPath();
    let pen=false;
    for(let px=10;px<c.width-10;px++){
      const y=oy-fx((px-ox)/scale)*scale;
      if(y<10||y>240){pen=false;continue;}
      if(pen)ctx.lineTo(px,y);else ctx.moveTo(px,y);
      pen=true;
    }
    ctx.stroke();
    panel.querySelector("output").textContent = String(a);
    panel.querySelector("[data-graph-explain]").textContent = kind === "quadratic"
      ? `y = ax² − 1. At a = ${a}, ${a === 0 ? "the graph is horizontal" : a > 0 ? "it opens upwards" : "it opens downwards"}.`
      : kind === "sine" ? `y = a sin x, with x in radians. The amplitude is ${Math.abs(a)}.`
        : `y = ax + 1. The gradient is ${a} and the vertical intercept is 1.`;
  }
  function overlay(panel, c, a) {
    const ctx = c.getContext("2d"), left=30, w=c.width-48, y0=119, scale=30;
    ctx.font="13px sans-serif"; ctx.fillStyle="#ded9ed"; ctx.strokeStyle="#aeb5ce";
    ctx.beginPath(); ctx.moveTo(left,20); ctx.lineTo(left,220); ctx.moveTo(left,y0); ctx.lineTo(left+w,y0); ctx.stroke();
    for (const [fraction,label] of [[0,"0"],[.5,"π/2"],[1,"π"]]) {
      ctx.fillText(label,left+w*fraction-5,y0+18);
    }
    for (const y of [-2,-1,1,2]) ctx.fillText(String(y),12,y0-y*scale+4);
    for (const [fn,color,text,y] of [
      [f=>2*Math.cos(pi*f),"#cbb4ff","2 cos x",28],
      [f=>a*f,"#a5e7c0","a x / π",47],
    ]) {
      ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2.6;ctx.beginPath();
      for(let i=0;i<=100;i++){
        const f=i/100, x=left+w*f, py=y0-scale*fn(f);
        if(i===0)ctx.moveTo(x,py);else ctx.lineTo(x,py);
      }
      ctx.stroke();ctx.fillText(text,c.width-63,y);
    }
    panel.querySelector("output").textContent=String(a);
    panel.querySelector("[data-graph-explain]").textContent=`Compare y = 2 cos x and y = ${a}x / π over 0 ≤ x ≤ π. Each intersection gives one solution.`;
  }
  function mount(container) {
    const mode = container.querySelector("#coach-mode");
    const form = container.querySelector("[data-coach-form]");
    const reveal = container.querySelector("[data-coach-next]");
    const stepsList = container.querySelector(".coach-steps");
    const status = container.querySelector("[data-coach-state]");
    let steps = [], index = 0;
    function reset() { stepsList.replaceChildren(); reveal.hidden = true; status.textContent = ""; index = 0; }
    function showInputs() {
      reset();
      const task = tasks[mode.value];
      container.querySelector("[data-coach-intro]").textContent = task.intro;
      form.querySelector(".coach-fields").innerHTML = task.fields.map(([label, value]) =>
        `<label>${label}<input name="value" type="number" required step="any" value="${value}"></label>`).join("");
    }
    mode.addEventListener("change", showInputs);
    form.addEventListener("submit", event => {
      event.preventDefault(); reset();
      try {
        const values = [...new FormData(form).getAll("value")].map(Number);
        if (values.some(number => !Number.isFinite(number) || Math.abs(number) > 1e6)) throw Error("Enter finite numbers between −1,000,000 and 1,000,000.");
        steps=tasks[mode.value].run(values);
        status.dataset.state = "correct";
        status.textContent = "Steps ready. Try the first step, then reveal it.";
        reveal.textContent = "Reveal first step"; reveal.hidden = false; reveal.disabled = false;
      } catch (error) {
        status.dataset.state = "incorrect"; status.textContent = error.message;
      }
    });
    reveal.addEventListener("click", () => {
      if (index >= steps.length) return;
      const item = steps[index++];
      const li = document.createElement("li");
      li.textContent = item.idea;
      if (item.expression) li.insertAdjacentHTML("beforeend", formula(item.expression));
      stepsList.append(li);
      status.textContent = `Step ${index} of ${steps.length} shown.`;
      reveal.textContent = index === steps.length ? "All steps revealed" : "Reveal next step";
      if (index === steps.length) reveal.disabled=true;
    });
    showInputs();
    const panel=container.querySelector(".graph-study");
    panel.addEventListener("input", () => graph(panel));
    panel.addEventListener("change", () => graph(panel));
    graph(panel);
  }
  window.mathCoach = { page, mount, tasks };
})();
