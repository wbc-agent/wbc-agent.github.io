(() => {
  const row = document.querySelector('#deployment');
  const find = selector => row.querySelector(selector);
  const video = find('video');
  const seek = find('input');
  const time = find('.rd-time');
  const speed = find('.rd-speed');
  const phase = find('.rd-phase');
  const detail = find('.rd-detail');
  const caption = find('.ec-caption');
  let request;
  const ego = find('.rd-ego img');
  const zoom = find('.rd-zoom');
  let resumeOnClose = false;
  find('.rd-ego').onclick = () => {
    const image = zoom.querySelector('img');
    image.src = ego.src;
    image.alt = ego.alt;
    resumeOnClose = !video.paused;
    if (resumeOnClose) find('.ec-toggle').click();
    zoom.showModal();
  };
  zoom.onclose = () => {
    if (resumeOnClose && video.paused) find('.ec-toggle').click();
  };
  zoom.onclick = event => { if (event.target === zoom) zoom.close(); };

  // Times are seconds in the edited clips. Footage switches to 1× at movement onset.
  const plans = {
    recycle: [
      {start:0, move:7, callLead:2, view:'A bottle stands on the tabletop.', skill:'pickup_object', reason:'Grasp the bottle first.'},
      {start:24, move:39.5, callLead:3, view:'The G1 holds the bottle above the table.', skill:'turn_in_place_holding', reason:'The bin is to the right. Turn while keeping hold of the bottle.'},
      {start:47.5, move:63.75, callLead:4, view:'The bin lid is ahead of the bottle in the gripper.', skill:'drop_in_any_bin', reason:'The bin is in front. Open the lid and release the bottle inside.'}
    ],
    handoff: [
      {start:0, move:9, callLead:2, view:'A low bar crosses the path to the box.', skill:'crawl_under', reason:'Crawl under the bar to reach the box.'},
      {start:37, move:45, callLead:2, view:'The box is on the floor between the G1 and the person.', skill:'walk_forward', reason:'The box is ahead. Walk 30 cm closer before lifting it.'},
      {start:54, move:64.5, callLead:3, view:'The top of the box is visible at the bottom of the frame.', image:'walk_closer', skill:'walk_forward', reason:'The box is still slightly out of reach. Take one more 10 cm step forward.'},
      {start:79.5, move:91.5, callLead:3, view:'The person stands directly ahead of the G1.', skill:'carry_box', reason:'The person is straight ahead. Lift the box and carry it forward.'}
    ]
  };
  const descriptions = {
    floor:'The G1 turns toward the bottle, crouches and lifts it from the floor.',
    chair:'The G1 lines up behind the chair and pushes it toward the desk.',
    drawer:'The G1 bends its knees, grips the handle and pulls the drawer open.',
    button:'The G1 reaches over the table and presses the red button with one finger.'
  };
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  let plan, previous;
  const crop = find('.rd-ego .rd-crop');
  const panel = find('.rd-main');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const requestDelay = .15;
  const requestRate = .042;
  let frame;

  // Measure the resting crop without its animation so resizing never shifts the target.
  function positionPreview() {
    if (row.dataset.phase !== 'observation' || !motion.matches) return;
    const button = crop.parentElement.getBoundingClientRect();
    const line = phase.parentElement.getBoundingClientRect();
    const thumb = parseFloat(getComputedStyle(panel).getPropertyValue('--thumb'));
    panel.style.setProperty('--view-x', (line.left - button.left) + 'px');
    panel.style.setProperty('--view-y', (line.top - button.top) + 'px');
    panel.style.setProperty('--view-scale', thumb / crop.offsetWidth);
  }
  new ResizeObserver(positionPreview).observe(panel);
  motion.addEventListener('change', () => {
    update();
    positionPreview();
  });

  // Keep the untyped suffix in the layout so words and the camera stay in place.
  function typeText(target, text, elapsed, secondsPerChar) {
    const count = motion.matches ? Math.max(0, Math.floor(elapsed / secondsPerChar)) : text.length;
    if (count >= text.length) {
      if (target.childElementCount || target.textContent !== text) target.textContent = text;
      return false;
    }
    const suffix = target.firstElementChild || document.createElement('span');
    if (!suffix.parentNode) {
      suffix.className = 'rd-untyped';
      target.replaceChildren(document.createTextNode(''), suffix);
    }
    if (target.firstChild.length !== count || target.textContent !== text) {
      target.firstChild.data = text.slice(0, count);
      suffix.textContent = text.slice(count);
    }
    return true;
  }

  // Drive the pop and slide from the video clock, including pauses and scrubbing.
  video.addEventListener('play', update);

  function update() {
    const t = video.currentTime;
    if (Number.isFinite(video.duration)) {
      seek.max = video.duration;
      seek.value = t;
      time.textContent = clock(t) + ' / ' + clock(Math.round(video.duration));
      seek.setAttribute('aria-valuetext', time.textContent);
    }
    if (!plan) return;
    const index = plan.findLastIndex(step => t >= step.start);
    const step = plan[index];
    const intro = index === 0 && motion.matches;
    const callStart = step.move - step.callLead;
    const shortIntro = intro && callStart < 6;
    const inputRate = shortIntro ? .028 : requestRate;
    const previewStart = intro ? requestDelay + request.length * inputRate + .2 : step.start;
    const previewDuration = shortIntro ? 1.05 : intro ? 1.7 : 2.25;
    const reasoningStart = previewStart + previewDuration;
    const stage = t < previewStart ? 'request' : t < reasoningStart ? 'observation' :
      t < callStart ? 'reasoning' : 'call';
    const moving = t >= step.move;
    const state = index + stage + moving;
    cancelAnimationFrame(frame);
    typeText(caption, request, t - requestDelay, inputRate);
    const typing = stage === 'reasoning' &&
      typeText(detail, step.reason, t - reasoningStart - .12, shortIntro ? .032 : .044);
    if (stage === 'observation' && motion.matches) {
      panel.style.setProperty('--view-delay', ((previewStart - t) * 2.25 / previewDuration) + 's');
    }
    const nearCue = !moving && (stage === 'call' ? step.move : callStart) - t < .35;
    if (!video.paused && (nearCue || (motion.matches && (stage === 'request' || stage === 'observation' || typing)))) {
      frame = requestAnimationFrame(update);
    }
    if (state === previous) return;
    previous = state;
    row.dataset.phase = stage;
    speed.textContent = moving ? '1×' : '2×';
    if (stage === 'call') {
      phase.textContent = 'Skill call';
      detail.textContent = step.skill + '()';
      return;
    }
    phase.textContent = stage === 'reasoning' ? 'Reasoning' : '';
    if (stage !== 'reasoning') detail.textContent = '';
    ego.alt = step.view;
    const src = 'deployment/ego/' + (step.image || step.skill) + '.png';
    if (ego.getAttribute('src') !== src) ego.src = src;
    if (stage === 'observation') positionPreview();
  }

  row.addEventListener('clipchange', event => {
    cancelAnimationFrame(frame);
    const id = event.detail;
    plan = plans[id];
    request = caption.textContent;
    previous = null;
    time.textContent = '';
    seek.value = 0;
    find('.rd-source').textContent = plan ? 'User input' : 'Single skill';
    if (!plan) {
      row.dataset.phase = 'single';
      speed.textContent = '1×';
      phase.textContent = 'Action';
      detail.textContent = descriptions[id];
      return;
    }
    update();
  });
  video.addEventListener("loadeddata", () => video.removeAttribute("poster"));
  seek.oninput = () => { video.currentTime = Number(seek.value); update(); };
  for (const event of ['loadedmetadata', 'seeking', 'timeupdate']) video.addEventListener(event, update);
})();
