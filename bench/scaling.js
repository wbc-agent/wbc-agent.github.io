(() => {
  // Figure 1, teaser_right_capability_scaling.csv. Inline for local file previews.
  // Model, setting, LLM seconds, successes, trials, success %, lower and upper 95% bounds.
  const rows = [
    ["WBC-Agent", "175 h", 9.8, 36, 240, 15.0, 11.04, 20.07],
    ["WBC-Agent", "345 h", 11.4, 72, 240, 30.0, 24.55, 36.08],
    ["WBC-Agent", "527 h", 12.6, 95, 240, 39.58, 33.61, 45.89],
    ["WBC-Agent", "854 h", 13.0, 116, 240, 48.33, 42.09, 54.63],
    ["WBC-Agent", "1372 h", 13.2, 161, 240, 67.08, 60.91, 72.72],
    ["Haiku 5.5", "medium", 19.2, 0, 240, 0.0, 0.0, 1.58],
    ["Opus 5.5", "medium", 50.3, 8, 240, 3.33, 1.7, 6.44],
    ["Opus 5.5", "max", 61.1, 8, 240, 3.33, 1.7, 6.44],
    ["Opus 5.5", "medium + pause", 116.2, 16, 240, 6.67, 4.14, 10.55],
    ["Opus 5.5", "max + pause", 1200.0, 21, 240, 8.75, 5.79, 13.01]
  ].map(([name, setting, time, successes, trials, rate, low, high]) =>
    ({name, setting, time, successes, trials, rate, low, high}));
  const root = document.querySelector('#bench-scaling');
  const plot = root.querySelector('.scaling-plot svg');
  const list = root.querySelector('.scaling-baselines');
  const result = root.querySelector('.scaling-result');
  const stages = rows.filter(r => r.name === 'WBC-Agent');
  const best = stages.length - 1;
  const final = rows[best];
  const reference = rows.at(-1);
  const violet = '#5942ad';
  const colors = ['#b36c13','#32699a','#aa5078','#20877e','#b3472b'];
  const shapes = [
    '<rect x="-4.5" y="-4.5" width="9" height="9" rx="1"/>',
    '<circle r="4.8"/>',
    '<path d="M0 -6L6 0 0 6 -6 0Z"/>',
    '<path d="M0 -6L6 5H-6Z"/>',
    '<path d="M-5 -3L0 -6 5 -3V3L0 6 -5 3Z"/>'
  ];
  const star = '<path d="M0 -10L2.7 -3.6 9.6 -3 4.4 1.6 5.9 8 -0 4.5 -5.9 8 -4.4 1.6 -9.6 -3 -2.7 -3.6Z"/>';
  const format = n => n.toLocaleString('en-US',{maximumFractionDigits:1});
  const percent = r => format(r.rate)+'%';
  const label = r => r.name+' · '+(r.name==='WBC-Agent' ? format(parseInt(r.setting))+' h' : r.setting);
  const color = i => i<=best ? violet : colors[i-stages.length];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let selected = best;
  let playing = false;
  let cues = [];

  function select(i) {
    selected = i;
    const r = rows[i];
    result.style.setProperty('--series',color(i));
    result.querySelector('.scaling-name').textContent = label(r);
    result.querySelector('b').textContent = percent(r);
    result.querySelector('.scaling-numbers span').textContent = format(r.time)+' s';
    result.querySelector('.scaling-trials').textContent = r.successes+'/'+r.trials+' successes · 95% CI '+format(r.low)+'–'+format(r.high)+'%';
    root.querySelectorAll('[data-result]').forEach(el => el.classList.toggle('sc-active',Number(el.dataset.result)===i));
  }

  rows.slice(stages.length).forEach((r,j) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.result = j+stages.length;
    button.innerHTML = `<svg aria-hidden="true" viewBox="-7 -7 14 14" fill="${colors[j]}">${shapes[j]}</svg>
      <span>${r.name} (${r.setting})</span><b>${percent(r)}</b>`;
    list.append(button);
  });

  function layout() {
    const width = plot.clientWidth, height = plot.clientHeight;
    const compact = width < 430;
    const left = compact ? 32 : 35, right = width-(compact ? 11 : 17);
    const bottom = height-55;
    const x = seconds => left+(right-left)*Math.log(seconds/3)/Math.log(1600/3);
    const y = rate => bottom-(bottom-30)*rate/75;
    const parts = [];
    function text(px,py,value,cls='',anchor='middle') {
      parts.push(`<text x="${px}" y="${py}" class="${cls}" text-anchor="${anchor}">${value}</text>`);
    }
    text(left,14,'Success rate (%)','sc-axis','start');
    for(let n=0;n<=70;n+=10) {
      parts.push(`<path d="M${left} ${y(n)}H${right}" stroke="#dad8d2" stroke-dasharray="${n?'3 4':'none'}"/>`);
      text(left-8,y(n)+4,n,'','end');
    }
    for(const t of [10,30,100,300,1000]) {
      text(x(t),bottom+21,format(t));
      parts.push(`<path d="M${x(t)} ${bottom}v5" stroke="#8a8882"/>`);
    }
    text((left+right)/2,height-5,'LLM time per episode (s, log scale)','sc-axis');
    const fx=x(final.time), fy=y(final.rate), rx=x(reference.time);
    const ay=y(23);
    parts.push(`<g class="sc-summary" pointer-events="none">
      <path d="M${fx} ${fy}V${ay} M${rx} ${ay}V${y(reference.rate)}" stroke="#ab873f" stroke-dasharray="3 4" fill="none"/>
      <path d="M${fx} ${ay}h${rx-fx}m-6 -4l6 4 -6 4M${fx+6} ${ay-4}l-6 4 6 4" fill="none" stroke="#9a702a" stroke-width="1.4"/>`);
    // Use the approximate comparison reported in Figure 1.
    text((fx+rx)/2,ay-9,'≈92× less LLM time','sc-compare');
    text(fx+8,ay+16,format(final.time)+' s','','start');
    text(rx,ay+16,format(reference.time)+' s','','end');
    parts.push('</g>');
    stages.slice(1).forEach((r,j) => {
      const prev=stages[j];
      parts.push(`<path class="sc-segment" d="M${x(prev.time)} ${y(prev.rate)}L${x(r.time)} ${y(r.rate)}"
        pathLength="1" stroke="${violet}" stroke-width="2.8" fill="none"/>`);
    });
    rows.forEach((r,i) => {
      const px=x(r.time), py=y(r.rate);
      const mark=i===best?star:i<best?'<circle r="5"/>':shapes[i-stages.length];
      const description=label(r)+', '+percent(r)+' success, '+format(r.time)+' seconds per episode';
      parts.push(`<g transform="translate(${px} ${py})"><g class="sc-point" data-result="${i}" role="button" aria-label="${description}" tabindex="0">
        <circle r="12" fill="transparent"/>
        <circle class="sc-ring" r="${i===best?13:9}" fill="${color(i)}"/>
        <g stroke="white" stroke-width="1.1" fill="${color(i)}">${mark}</g>`);
      if(i<=best) text(i===best?-14:-10,4,format(parseInt(r.setting))+' h','sc-stage','end');
      if(i===best) text(16,5,'WBC-Agent · '+percent(r),'sc-final','start');
      parts.push('</g></g>');
    });
    plot.innerHTML = parts.join('');
    if(playing) finish();
    else select(selected);
  }

  // Introduce direct control first, then trace the five measured checkpoints.
  function animate() {
    playing = true;
    const points = [...plot.querySelectorAll('.sc-point')];
    const segments = plot.querySelectorAll('.sc-segment');
    const buttons = list.querySelectorAll('button');
    function cue(el,frames,delay,duration) {
      const a = el.animate(frames,{delay,duration,fill:'both',easing:'ease-out'});
      cues.push(a);
      return a;
    }
    const pop = {opacity:[0,1,1],transform:['scale(.6)','scale(1.05)','scale(1)']};
    select(stages.length);
    buttons.forEach((btn,j)=>{
      cue(points[j+stages.length],pop,j*205,310);
      cue(btn,{opacity:[0,1]},j*205,310);
    });
    stages.forEach((r,i)=>{
      const at=1350+i*650;
      if(i) cue(segments[i-1],{strokeDasharray:['0 1','1 1']},at-440,440);
      cue(points[i],pop,at,300).onfinish=()=>{ if(playing) select(i); };
    });
    cue(plot.querySelector('.sc-summary'),{opacity:[0,1]},4450,560).onfinish=finish;
  }
  function finish() {
    playing=false;
    cues.forEach(a=>a.cancel());
    cues=[];
    select(best);
  }
  function inspect(event) {
    const item=event.target.closest('[data-result]');
    if(!item) return;
    if(playing) finish();
    select(Number(item.dataset.result));
  }
  root.addEventListener('pointermove',event=>{ if(!playing && event.pointerType==='mouse') inspect(event); });
  root.addEventListener('pointerleave',()=>{ if(!playing && !root.contains(document.activeElement)) select(best); });
  root.addEventListener('focusin',inspect);
  root.addEventListener('click',inspect);
  plot.addEventListener('keydown',event=>{
    if (event.key==='Enter'||event.key===' ') { event.preventDefault(); inspect(event); }
  });
  layout();
  let size=plot.clientWidth;
  new ResizeObserver(()=>{
    if(size!==plot.clientWidth) { size=plot.clientWidth; layout(); }
  }).observe(plot);
  motion.addEventListener('change',finish);
  new IntersectionObserver(([entry],observer)=>{
    if(entry.intersectionRatio<.35) return;
    root.classList.remove('sc-waiting');
    observer.disconnect();
    if(motion.matches) animate();
  },{threshold:.35}).observe(plot);
})();
