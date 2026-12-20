document.querySelectorAll('#capabilities article, #more-skills, #deployment').forEach(row => {
  const media = row.dataset.media || 'capabilities';
  const counter = row.querySelector('.skill-index');
  const list = row.querySelector('.ec-list');
  const video = row.querySelector('video');
  const toggle = row.querySelector('.ec-toggle');
  const bar = row.querySelector('.ec-track div');
  const buttons = [...row.querySelectorAll('[data-clip]')];
  let index = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let autoplay = !reducedMotion.matches;
  let visible = false;

  function play() {
    video.play().catch(error => {
      if (error.name !== 'AbortError') toggle.setAttribute('aria-label', 'Play');
    });
  }

  function select(i) {
    index = i;
    const item = buttons[i];
    buttons.forEach(button => button.setAttribute('aria-current', String(button === item)));
    const path = media + '/' + item.dataset.clip;
    const label = item.textContent.trim();
    video.poster = path + '.webp';
    video.src = path + '.mp4';
    video.setAttribute('aria-label', label);
    row.querySelector('.ec-caption').textContent = item.dataset.caption || label;
    if (counter) {
      counter.textContent = String(i + 1).padStart(2, '0') + ' / ' + buttons.length;
    }
    if (list.scrollHeight > list.clientHeight) {
      const bounds = list.getBoundingClientRect();
      const target = item.getBoundingClientRect();
      if (target.top < bounds.top || target.bottom > bounds.bottom) {
        list.scrollTop += target.top - bounds.top - (bounds.height - target.height) / 2;
      }
    }
    row.dispatchEvent(new CustomEvent('clipchange', {detail:item.dataset.clip}));
    bar.style.transform = 'scaleX(0)';
  }

  buttons.forEach((button, i) => button.onclick = () => {
    autoplay = true;
    select(i);
    play();
  });
  toggle.onclick = video.onclick = () => {
    autoplay = video.paused;
    if (autoplay) play();
    else video.pause();
  };
  video.onplay = () => toggle.setAttribute('aria-label', 'Pause');
  video.onpause = () => toggle.setAttribute('aria-label', 'Play');
  video.ontimeupdate = () => {
    if (video.duration) bar.style.transform = 'scaleX(' + video.currentTime / video.duration + ')';
  };
  video.onended = () => {
    if (reducedMotion.matches) {
      autoplay = false;
      return;
    }
    select((index + 1) % buttons.length);
    if (autoplay && visible) play();
  };
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      autoplay = false;
      video.pause();
    }
  });
  select(0);
  new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    visible = entry.intersectionRatio >= 0.4;
    if (!visible) video.pause();
    else if (autoplay) play();
  }, {threshold:0.4}).observe(video);
});
