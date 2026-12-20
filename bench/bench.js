(() => {
  const list = document.querySelector('#wbc-bench [role=tablist]');
  const tabs = [...list.querySelectorAll('[role=tab]')];

  function show(active) {
    for (const tab of tabs) {
      const selected = tab === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.inert = !selected;
      panel.setAttribute('aria-hidden', String(!selected));
    }
  }

  function select(active) {
    show(active);
    active.focus({preventScroll:true});
    // Keep the selected category visible without moving the page.
    const item = active.getBoundingClientRect();
    const strip = list.getBoundingClientRect();
    list.scrollLeft += item.left - strip.left + (item.width - strip.width) / 2;
  }

  tabs.forEach((tab, index) => {
    // Scrolling the strip with arrow keys can move tabs under a stationary mouse.
    tab.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse' && !event.buttons && tab.getAttribute('aria-selected') !== 'true') {
        show(tab);
      }
    });
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next]);
    });
  });
})();
