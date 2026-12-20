(() => {
  const film = document.querySelector('.teaser video');
  const cover = document.querySelector('.teaser button');

  function showCover() {
    film.controls = false;
    cover.hidden = false;
  }

  function showPlayer() {
    film.controls = true;
    cover.hidden = true;
  }

  cover.addEventListener('click', () => {
    showPlayer();
    film.focus({ preventScroll: true });
    film.play().catch(showCover);
  });
  film.addEventListener('play', showPlayer);
  film.addEventListener('ended', showCover);
  showCover();
})();
