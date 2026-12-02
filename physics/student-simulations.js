(() => {
  "use strict";
  const labs = {
    motion: {
      name:"Motion and direction",
      prompt:"Predict when the runner stops and turns. Then compare the sign of velocity with the direction of travel.",
      duration:4,
      draw(t) {
        const v = 4 - 2*t;
        const s = 4*t - t*t;
        const distance = t <= 2 ? s : 8-s;
        return {
          label: "Velocity " + v.toFixed(1) + " m/s. Displacement " + s.toFixed(1) + " m. Distance " + distance.toFixed(1) + " m.",
          note: "Acceleration stays at −2 m/s². At 2 s the runner stops momentarily and turns. For displacement, add areas with their signs. For distance, add their magnitudes.",
          shapes(context) {
            line(context,22,52,398,52,"#9ca7be");
            dot(context,42+s*75,42,9,"#d5c0ff");
            arrow(context,42+s*75,25,Math.sign(v)*Math.abs(v)*9,0,"#d5c0ff");
            const x=45+(t/4)*337;
            const midpoint=213.5;
            context.fillStyle="#9ce9ba44";
            context.beginPath(); context.moveTo(45,106); context.lineTo(45,72);
            if(t<=2) context.lineTo(x,106-v*8.5);
            context.lineTo(Math.min(x,midpoint),106); context.fill();
            if(t>2){
              context.fillStyle="#ffc1cb55";
              context.beginPath(); context.moveTo(midpoint,106);
              context.lineTo(x,106-v*8.5); context.lineTo(x,106); context.fill();
            }
            line(context,45,106,382,106,"#9ca7be");
            line(context,45,66,45,146,"#9ca7be");
            line(context,45,72,382,140,"#9ce9ba");
            dot(context,x,106-v*8.5,5,"#f8e286");
            context.fillStyle="#d4daed";
            context.fillText("v = 0",9,110);
            context.fillText("Velocity against time",208,158);
          }
        };
      }
    },
    fluids: {
      name:"Falling sphere and terminal speed",
      prompt:"Predict which force changes as the sphere speeds up. Play or move the time slider and compare the forces.",
      duration:5,
      draw(t){
        const ratio = 1-Math.exp(-t/0.7), weight=.05, buoyancy=.01, drag=.04*ratio;
        const y=30+25*(t-.7*ratio);
        return {
          label:"Weight 0.050 N down. Upthrust 0.010 N up. Drag "+drag.toFixed(3)+" N up. Net force "+(weight-buoyancy-drag).toFixed(3)+" N down.",
          note:"The model uses drag proportional to speed. At release drag is zero, but upthrust already acts. Near terminal speed, the forces balance and the sphere keeps moving.",
          shapes(context){
            context.fillStyle="#345675";
            context.fillRect(95,12,230,145);
            dot(context,210,y,9,"#e1d5ff");
            arrow(context,210,y+10,0,31,"#ffc1cb");
            arrow(context,196,y,0,-14,"#9ce9ba");
            arrow(context,224,y,0,-38*ratio,"#f8e286");
          }
        };
      }
    },
    collision: {
      name:"Momentum in a sticking collision",
      prompt:"Before pressing play, predict the speed after a moving 2 kg cart hits a stationary 1 kg cart and they stick together.",
      duration:4,
      draw(t){
        const hit=t>=2;
        const a=45+60*Math.min(t,2)+40*Math.max(0,t-2);
        const b=213+40*Math.max(0,t-2);
        return {
          label: hit ? "Joined mass 3 kg. Speed +2 m/s. Total momentum +6 kg·m/s."
            : "2 kg cart at +3 m/s. 1 kg cart at rest. Total momentum +6 kg·m/s.",
          note:"There is negligible external impulse. Before: 2 × 3 + 1 × 0 = 6 kg·m/s. After: 3v = 6, so v = +2 m/s.",
          shapes(context) {
            line(context,20,107,400,107,"#9ca7be");
            for(const [x, name, color] of [[a,"2 kg","#c8b3ff"],[b,"1 kg","#9ce9ba"]]){
              context.fillStyle=color;
              context.fillRect(x,70,48,30);
              context.fillStyle="#161b29";
              context.fillText(name,x+8,89);
            }
            arrow(context,a+15,48,hit?31:48,0,"#f8e286");
          }
        };
      }
    }
  };
  function line(context,x,y,endX,endY,color){
    context.strokeStyle=color; context.lineWidth=2;
    context.beginPath(); context.moveTo(x,y); context.lineTo(endX,endY); context.stroke();
  }
  function dot(context,x,y,r,color){
    context.fillStyle=color; context.beginPath(); context.arc(x,y,r,0,Math.PI*2); context.fill();
  }
  function arrow(context,x,y,dx,dy,color){
    if(Math.abs(dx)+Math.abs(dy)<1)return;
    const angle=Math.atan2(dy,dx), endX=x+dx, endY=y+dy;
    line(context,x,y,endX,endY,color);
    for(const turn of [-.55,.55]) line(context,endX,endY,endX-7*Math.cos(angle+turn),endY-7*Math.sin(angle+turn),color);
  }
  const byLesson = {
    "velocity-and-acceleration":"motion", "motion-graphs":"motion", "kinematics-equations":"motion",
    "viscosity":"fluids", "terminal-velocity":"fluids", "falling-ball-viscosity":"fluids",
    "momentum":"collision", "conservation-of-linear-momentum":"collision"
  };
  function card(lessonId) {
    const key=byLesson[lessonId], lab=labs[key];
    if(!lab)return "";
    return '<section class="panel simulation" data-simulation="'+key+'"><h2>'+lab.name+'</h2><p>'+lab.prompt+'</p>'+
      '<div class="actions"><button type="button" data-play aria-pressed="false">Play</button><button type="button" data-step>Step +0.5 s</button>'+
      '<button type="button" data-reset>Reset</button></div>'+
      '<label>Simulation time (s) <input aria-label="Simulation time in seconds" type="range" min="0" max="'+lab.duration+'" step="0.05" value="0"></label>'+
      '<canvas width="420" height="166" aria-hidden="true"></canvas><p data-reading></p>'+
      '<details><summary>Explain the result</summary><p class="muted" data-explanation></p></details>'+
      '<p class="simulation-announcement" role="status"></p></section>';
  }
  function mount(root){
    root.querySelectorAll("[data-simulation]").forEach(panel=>{
      const lab=labs[panel.dataset.simulation];
      const input=panel.querySelector("input"), play=panel.querySelector("[data-play]");
      const reading=panel.querySelector("[data-reading]");
      const announcement=panel.querySelector("[role=status]");
      const context=panel.querySelector("canvas").getContext("2d");
      let time=0, previous=0, frame=0;
      function paint(announce=false){
        const model=lab.draw(time);
        context.clearRect(0,0,420,166); context.font="14px system-ui";
        model.shapes(context);
        input.value=String(time);
        reading.textContent="Time "+time.toFixed(2)+" s. "+model.label;
        if(announce) announcement.textContent=reading.textContent;
        panel.querySelector("[data-explanation]").textContent=model.note;
      }
      function pause(){
        cancelAnimationFrame(frame); frame=0; previous=0; play.textContent="Play"; play.setAttribute("aria-pressed","false");
      }
      function tick(now){
        if(!panel.isConnected){pause();return;}
        time=Math.min(lab.duration,time+(previous ? Math.min((now-previous)/1000,.1) : 0));
        previous=now; paint();
        if(time<lab.duration) frame=requestAnimationFrame(tick);
        else pause();
      }
      play.addEventListener("click",()=>{
        if(frame){pause();return;}
        if(time>=lab.duration)time=0;
        play.textContent="Pause"; play.setAttribute("aria-pressed","true"); frame=requestAnimationFrame(tick);
      });
      input.addEventListener("input",()=>{pause();time=Number(input.value);paint(true);});
      panel.querySelector("[data-step]").addEventListener("click",()=>{pause();time=Math.min(lab.duration,time+.5);paint(true);});
      panel.querySelector("[data-reset]").addEventListener("click",()=>{pause();time=0;paint(true);});
      paint();
    });
  }
  window.physicsSimulations={card,mount};
})();
