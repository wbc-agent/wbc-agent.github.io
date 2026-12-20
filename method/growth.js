(() => {
  // Figure 1, from figure_data.zip (teaser_left_*). Inline for file:// previews.
  // Agent-hours, locomotion, whole-body, tabletop, articulated, long-horizon, total.
  const data = [
    [46.3, 0, 0, 0, 0, 1, 1],
    [46.32, 3, 1, 1, 1, 1, 7],
    [55.46, 4, 2, 1, 1, 1, 9],
    [75.03, 5, 3, 1, 1, 1, 11],
    [90.4, 5, 3, 1, 1, 3, 13],
    [90.42, 14, 5, 4, 3, 3, 29],
    [126.1, 14, 5, 4, 3, 5, 31],
    [126.14, 15, 5, 5, 3, 5, 33],
    [140.0, 15, 6, 5, 3, 5, 34],
    [166.37, 16, 7, 5, 4, 5, 37],
    [175.12, 16, 7, 5, 5, 5, 38],
    [187.18, 16, 7, 5, 8, 5, 41],
    [203.42, 16, 9, 5, 8, 5, 43],
    [228.19, 17, 9, 6, 8, 5, 45],
    [228.2, 17, 9, 6, 8, 7, 47],
    [241.73, 18, 10, 6, 8, 7, 49],
    [331.55, 21, 12, 8, 12, 7, 60],
    [331.6, 21, 12, 8, 12, 12, 65],
    [344.98, 21, 12, 10, 12, 12, 67],
    [365.73, 21, 14, 10, 12, 12, 69],
    [378.77, 21, 15, 11, 12, 12, 71],
    [406.01, 21, 15, 12, 12, 12, 72],
    [413.68, 22, 19, 12, 12, 12, 77],
    [433.29, 22, 20, 13, 13, 12, 80],
    [473.9, 22, 20, 13, 13, 13, 81],
    [473.95, 22, 20, 14, 15, 13, 84],
    [483.6, 22, 20, 14, 15, 14, 85],
    [483.62, 22, 20, 14, 17, 14, 87],
    [527.39, 22, 20, 14, 18, 14, 88],
    [566.6, 26, 23, 14, 19, 14, 96],
    [577.8, 26, 23, 14, 20, 14, 97],
    [618.7, 26, 23, 14, 20, 15, 98],
    [618.71, 26, 23, 15, 20, 15, 99],
    [631.98, 30, 27, 15, 20, 15, 107],
    [645.1, 30, 28, 15, 20, 15, 108],
    [661.95, 30, 28, 15, 21, 15, 109],
    [668.43, 30, 28, 15, 22, 15, 110],
    [673.93, 30, 28, 16, 22, 15, 111],
    [680.69, 30, 28, 16, 23, 15, 112],
    [685.08, 30, 29, 16, 23, 15, 113],
    [694.06, 30, 30, 16, 23, 15, 114],
    [710.26, 30, 30, 16, 24, 15, 115],
    [727.14, 30, 34, 16, 24, 15, 119],
    [751.72, 30, 34, 16, 25, 15, 120],
    [772.58, 30, 34, 16, 26, 15, 121],
    [785.86, 30, 34, 16, 27, 15, 122],
    [785.9, 30, 34, 16, 27, 16, 123],
    [800.24, 31, 34, 16, 27, 16, 124],
    [804.36, 31, 35, 16, 27, 16, 125],
    [820.76, 31, 36, 16, 27, 16, 126],
    [837.6, 31, 36, 16, 27, 17, 127],
    [837.65, 31, 37, 16, 27, 17, 128],
    [854.26, 31, 38, 16, 27, 17, 129],
    [904.26, 31, 40, 20, 27, 17, 135],
    [954.26, 32, 41, 21, 28, 17, 139],
    [1004.26, 32, 45, 23, 31, 17, 148],
    [1054.26, 32, 45, 24, 31, 18, 150],
    [1104.26, 33, 47, 25, 33, 18, 156],
    [1154.26, 36, 49, 25, 33, 18, 161],
    [1194.26, 36, 49, 25, 33, 19, 162],
    [1204.26, 37, 51, 28, 35, 19, 170],
    [1254.26, 37, 53, 28, 36, 20, 174],
    [1304.26, 37, 56, 30, 37, 20, 180],
    [1354.26, 37, 58, 33, 38, 20, 186],
    [1372.26, 37, 59, 33, 39, 20, 188]
  ];
  const milestones = [["Hop up stairs", 90.42, 29], ["Push cart", 203.42, 43], ["Kneel softly", 331.55, 60], ["Open any door", 473.95, 84], ["Put in drawer", 668.43, 110], ["Crawl under table", 800.24, 124]];
  const evaluations = [175.1, 345.0, 527.4, 854.3, 1372.26];

  const root = document.querySelector('#skill-growth');
  const plot = root.querySelector('.growth-plot svg');
  const counts = [...root.querySelectorAll('dd')].reverse();
  const total = root.querySelector('.growth-total strong');
  const hours = root.querySelector('.growth-total b');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const end = data.at(-1)[0];
  const samples = [[0,0,0,0,0,0,0], ...data];
  let x, y, clip, future, cursor, flags, frame, last = reduced.matches ? end : 0;
  const fmt = value => value.toLocaleString('en-US', {maximumFractionDigits:2});

  function layout() {
    const w = plot.clientWidth, h = plot.clientHeight;
    const narrow = w < 480;
    const left = narrow ? 28 : 39, base = h - 57;
    const width = w - left - (narrow ? 15 : 20);
    x = t => left + t * width / 1400;
    y = n => base - n * (base - 28) / 200;
    const parts = [];
    const text = (px, py, value, anchor='middle', cls='') =>
      parts.push(`<text x="${px}" y="${py}" class="${cls}" text-anchor="${anchor}">${value}</text>`);
    text(left,14,'Skills','start','growth-axis');
    for (let n=0; n<=200; n+=50) {
      text(left-7,y(n)+4,n,'end');
      parts.push(`<path d="M${left} ${y(n)}h${width}" stroke="#deddd6" stroke-dasharray="3 4"/>`);
    }
    for (const t of narrow ? [0,350,700,1050,1400] : [0,200,400,600,800,1000,1200,1400]) {
      text(x(t),base+26,fmt(t));
    }
    text(left+width/2,h-4,'Agent-hours of exploration','middle','growth-axis');
    for (const t of evaluations) {
      parts.push(`<path d="M${x(t)} ${base+3}l5 8h-10Z" fill="#7755ae"/>`);
    }
    parts.push(`<defs>
      <clipPath id="growth-window"><rect height="${base}"/></clipPath>
      <clipPath id="growth-future"><rect width="${x(end)}" height="${base}"/></clipPath>
      <g id="growth-bands">`);
    // Both edges of each band follow the same acquisition times, including near-simultaneous jumps.
    const edge = k => samples.map(row => y(row.slice(1,k+1).reduce((sum,n)=>sum+n,0)));
    counts.forEach((count,i) => {
      const low = edge(i), high = edge(i+1);
      let path = 'M' + left + ' ' + base;
      for (let j=1;j<samples.length;j++) path += 'H'+x(samples[j][0])+'V'+high[j];
      path += 'V'+low.at(-1);
      for (let j=samples.length-1;j>0;j--) path += 'V'+low[j-1]+'H'+x(samples[j-1][0]);
      const fill = count.parentElement.style.getPropertyValue('--band');
      parts.push(`<path d="${path}Z" fill="${fill}" stroke="${fill}" stroke-width=".5"/>`);
    });
    parts.push(`</g></defs>
      <g clip-path="url(#growth-future)"><use href="#growth-bands" class="growth-preview"/></g>
      <use href="#growth-bands" clip-path="url(#growth-window)"/>`);
    milestones.forEach(([name,t,n],i) => {
      const px=x(t), py=y(n);
      const ty=base-(narrow ? 115 : 104)-i*(narrow ? 24 : 30);
      const tx=Math.max(left+4,px-(narrow ? 91 : 77));
      parts.push(`<g class="growth-milestone">
        <path d="M${px} ${ty+6}V${py}" stroke="#8b806d"/>
        <circle cx="${px}" cy="${py}" r="3.1" stroke="#fff" fill="#19335a"/>`);
      text(tx,ty,name,'start','growth-label');
      parts.push('</g>');
    });
    parts.push(`<g class="growth-cursor" pointer-events="none">
      <path stroke="#142f5c" stroke-dasharray="3 3" d="M0 28V${base}"/>
      <circle r="4.5" fill="#142f5c" stroke="white" stroke-width="2"/></g>`);
    plot.innerHTML = parts.join('');
    // Keep labels above the guide lines at compact widths.
    plot.querySelectorAll('.growth-label').forEach(label => plot.append(label));
    clip = plot.querySelector('#growth-window rect');
    future = plot.querySelector('#growth-future rect');
    cursor = plot.querySelector('.growth-cursor');
    flags = plot.querySelectorAll('.growth-milestone, .growth-label');
    show(last);
  }

  function show(t) {
    last = Math.max(0,Math.min(t,end));
    const row = samples.findLast(r=>r[0]<=last);
    const px = x(last);
    clip.setAttribute('width',px);
    future.setAttribute('x',px);
    future.setAttribute('width',x(end)-px);
    flags.forEach((flag,i) => flag.classList.toggle('upcoming',last<milestones[i % milestones.length][1]));
    cursor.style.display = last===end ? 'none' : '';
    cursor.setAttribute('transform','translate('+px+' 0)');
    cursor.querySelector('circle').setAttribute('cy',y(row[6]));
    counts.forEach((count,i) => count.textContent = row[i+1]);
    total.textContent = row[6];
    const display = fmt(frame || last===end ? Math.floor(last) : last);
    hours.textContent = display;
    plot.setAttribute('aria-valuenow',last.toFixed(2));
    plot.setAttribute('aria-valuetext',display+' agent-hours, '+row[6]+' skills');
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    plot.classList.remove('growth-intro');
  }
  function animateGrowth() {
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1,Math.max(0,(now-start)/4800));
      frame = progress<1 ? requestAnimationFrame(tick) : 0;
      if (!frame) stop();
      show(progress*end);
    }
    tick(start);
  }
  function inspect(event) {
    stop();
    const px = event.clientX - plot.getBoundingClientRect().left;
    const nearest = samples.reduce((a,b) => Math.abs(x(a[0])-px)<Math.abs(x(b[0])-px) ? a : b);
    show(nearest[0]);
  }
  function reset() { stop(); show(end); }
  plot.addEventListener('pointerdown',inspect);
  plot.addEventListener('pointermove',event => {
    if (!plot.classList.contains('growth-intro') || event.buttons) inspect(event);
  });
  plot.addEventListener('pointerleave',event => {
    if (!plot.classList.contains('growth-intro') && event.pointerType==='mouse') reset();
  });
  plot.addEventListener('keydown',event => {
    const i=samples.findLastIndex(r=>r[0]<=last);
    const targets={ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:data.length,Escape:data.length};
    if (!(event.key in targets)) return;
    event.preventDefault();
    stop();
    show(samples[Math.max(0,Math.min(data.length,targets[event.key]))][0]);
  });
  plot.addEventListener('blur',reset);
  reduced.addEventListener('change',reset);
  plot.classList.toggle('growth-intro', !reduced.matches);
  layout();
  new ResizeObserver(layout).observe(plot);
  new IntersectionObserver(([entry],observer) => {
    if (entry.intersectionRatio < .35) return;
    observer.disconnect();
    if (plot.classList.contains('growth-intro')) animateGrowth();
  },{threshold:.35}).observe(root);
})();
