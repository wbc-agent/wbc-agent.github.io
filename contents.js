(() => {
  const nav = document.querySelector('.contents');
  const toggle = nav.querySelector('button');
  const links = [...nav.querySelectorAll('#section-links a')];
  const headings = links.map(link => document.querySelector(link.hash));
  const close = () => toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) close();
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) close();
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      close();
      toggle.focus();
    }
  });

  let current;
  function updateSection() {
    const threshold = nav.offsetHeight + Math.min(100, innerHeight * 0.2);
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = bottom ? links.length - 1 :
      headings.findLastIndex(heading => heading.getBoundingClientRect().top <= threshold);
    if (index === current) return;
    links[current]?.removeAttribute('aria-current');
    links[index]?.setAttribute('aria-current', 'location');
    current = index;
  }
  window.addEventListener('scroll', updateSection, { passive: true });
  window.addEventListener('resize', updateSection);
  window.addEventListener('load', updateSection);
  updateSection();
})();
