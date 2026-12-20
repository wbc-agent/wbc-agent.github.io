(() => {
  const root = document.querySelector('#method');
  const get = s => root.querySelector(s);
  const all = s => [...root.querySelectorAll(s)];
  const video = get('video');
  const execution = get('.execution');
  const slider = get('input');
  const play = get('.play');
  const chapters = all('[data-time]');
  const articles = all('article');
  const signals = all('.signals > div');
  const headers = ['Task generation', 'Skill refinement', 'Verification', 'Active perception', 'Stereo depth', 'Other Models', 'Execution Agent'];
  const labels = ['Whole body', 'Grasp detail', 'Rise and hold', 'Viewing step', 'Estimated depth · crop', 'Grounding DINO · candidates', 'Real G1 · two views'];
  const x = i => 320*i/(pickupHeights.length-1);
  const y = h => 76 - h*70/800;
  all('.traces path').forEach((path,j) => {
    path.setAttribute('d', pickupHeights.map((h,i) =>
      (i ? 'L' : 'M') + x(i).toFixed(2) + ' ' + y(h[j]).toFixed(2)).join(''));
  });

  // Scrub the overlay from the media clock so every animation follows pause and seek.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const prompt = get('.prompt span');
  const request = prompt.textContent;
  const motions = [];
  function cue(selector, start, duration, frames, easing = 'ease-out') {
    const animation = get(selector).animate(frames, {
      delay:start, duration, easing, fill:'both'
    });
    animation.pause();
    motions.push(animation);
  }
  const reveal = {opacity:[0,1], transform:['translateY(.5em)','none']};
  cue('.prompt i', 1380, 150, {opacity:[1,0]});
  cue('.decision b', 1430, 250, reveal);
  for (let i = 0; i < 3; i++) {
    cue('.thinking i:nth-child(' + (i+1) + ')', 1480 + i*100, 1350, {
      transform:['none','translateY(-50%)','none','translateY(-50%)','none'],
      opacity:[.25,1,.25,1,.25]
    }, 'linear');
  }
  cue('.thinking', 2870, 160, {opacity:[1,0]});
  cue('.bottle-scan', 1420, 380, {opacity:[0,1], transform:['scale(1.6)','scale(1)']});
  cue('.scan-line', 1580, 620, {transform:['none','translateY(90%)'],opacity:[0,1,1,0]});
  cue('.observation', 2040, 280, reveal);
  cue('.grasp-arrow', 2610, 400, {opacity:[0,1], transform:['translateY(-22%)','none']});
  cue('.choice', 2700, 290, reveal);
  cue('.call', 3220, 280, reveal);
  cue('.call code', 3370, 550, {clipPath:['inset(0 100% 0 0)','inset(0)']}, 'steps(25)');
  cue('.call-line', 3360, 800, {transform:['scaleX(0)','scaleX(1)']});
  cue('.running', 4020, 230, reveal);


  const requestDelay = 1000;
  const mainView = get('.main-view');
  const topView = get('.top-view');
  const lowerView = get('.lower-view');
  const fade = value => Math.max(0, Math.min(1, value));
  let frame;
  function drawExecution() {
    cancelAnimationFrame(frame);
    const elapsed = (video.currentTime - Number(chapters[6].dataset.time)) * 1000;
    // Follow the half-second dissolve encoded in the film, even between timeupdate events.
    if (!video.paused && elapsed >= -1000 && elapsed < 6400) frame = requestAnimationFrame(draw);
    const incoming = reducedMotion.matches ? 1 : fade(elapsed / 320);
    const outgoing = reducedMotion.matches ? 1 : fade((-elapsed - 200) / 300);
    mainView.style.opacity = elapsed < 0 ? outgoing : incoming;
    lowerView.style.opacity = outgoing;
    topView.style.opacity = elapsed < 0 ? outgoing : fade((elapsed - 6000) / 250);
    execution.hidden = elapsed < 0 || elapsed >= requestDelay + 5000;
    if (execution.hidden) return;
    execution.style.opacity = Math.min(incoming, fade((6000 - elapsed) / 300));
    const ms = reducedMotion.matches ? 4500 : Math.max(0, elapsed - requestDelay);
    const text = request.slice(0, Math.floor(ms / 39));
    if (prompt.textContent !== text) prompt.textContent = text;
    for (const motion of motions) motion.currentTime = ms;
  }

  let chapter = -1;
  function draw() {
    const t = video.currentTime;
    const n = chapters.filter(b => t >= Number(b.dataset.time)).length - 1;
    if (n !== chapter) {
      chapter = n;
      chapters.forEach((b,i) => b.setAttribute('aria-current', String(i === n)));
      articles.forEach((a,i) => a.hidden = i !== n);
      signals.forEach((a,i) => a.hidden = i !== Math.max(0,n-2));
      get('#phase').textContent = '0' + (n+1) + ' / 07 · ' + headers[n];
      get('.main-view').textContent = labels[n];
      get('.top-view').textContent = n === 6 ? 'Simulation' : n === 5 ? 'SAM ViT-B · mask' : n === 4 ? 'Left camera' : 'Head camera';
      get('.lower-view').hidden = n === 6;
      get('.lower-view').textContent = n === 5 ? '3D cylinder fit' : n === 4 ? 'Right camera' : 'Fast-FoundationStereo';
      get('.scale').hidden = n !== 4;
    }
    drawExecution();
    if (n < 3) {
      // Video is retimed in three cuts, preserving the original 50 Hz log.
      const [first,last] = [[0,159],[160,303],[304,547]][n];
      const start = Number(chapters[n].dataset.time);
      const frames = (Number(chapters[n+1].dataset.time)-start)*50;
      const i = first + Math.round((last-first)*Math.floor((t-start)*50)/(frames-1));
      get('.marker').setAttribute('transform','translate('+x(i)+' 0)');
      all('.values b').forEach((b,j) => b.textContent = (pickupHeights[i][j]/10).toFixed(1)+' cm');
      all('.marker circle').forEach((dot,j) => dot.setAttribute('cy',y(pickupHeights[i][j])));
      get('#sim-clock').textContent = 'sim '+(i/50).toFixed(2)+' s';
    }
    slider.value = t;
    slider.style.setProperty('--played', (100*t/slider.max)+'%');
    get('time').textContent = Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  }
  const start = () => video.play().catch(error => {
    if (error.name !== 'AbortError') video.controls = true;
  });
  function sync() {
    play.setAttribute('aria-label',video.paused ? 'Play' : 'Pause');
    play.querySelector('path').setAttribute('d',video.paused ? 'M6 4v16l13-8Z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
    draw();
  }
  let resume = !reducedMotion.matches;
  let visible = false;
  let replayTimer;
  video.addEventListener('ended', () => {
    replayTimer = setTimeout(() => {
      if (!video.ended) return;
      if (visible) start();
      else resume = true;
    }, 2000);
  });
  video.addEventListener('play', () => clearTimeout(replayTimer));
  video.addEventListener('seeking', () => clearTimeout(replayTimer));
  play.onclick = () => video.paused ? start() : video.pause();
  video.onclick = play.onclick;
  chapters.forEach(b => b.onclick = () => {
    video.currentTime = Number(b.dataset.time);
    draw();
    start();
  });
  slider.oninput = () => { video.currentTime = Number(slider.value); draw(); };
  ['play','pause'].forEach(event => video.addEventListener(event,sync));
  video.addEventListener('timeupdate',draw);
  video.addEventListener('seeked',draw);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    if (visible) {
      if (resume) start();
      resume = false;
    } else {
      resume = !video.paused || (resume && !video.currentTime);
      video.pause();
    }
  },{threshold:.25}).observe(video);
  sync();
})();
