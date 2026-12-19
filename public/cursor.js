(() => {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const dot = document.getElementById('mouse-dot');

  function hide() {
    root.classList.remove('mouse-active');
  }

  function update(event) {
    if (!mouse.matches || event.pointerType !== 'mouse') return hide();
    dot.style.translate = event.clientX + 'px ' + event.clientY + 'px';
    root.classList.add('mouse-active');
  }

  document.addEventListener('pointerover', update, true);
  document.addEventListener('pointermove', update, true);
  root.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  mouse.addEventListener('change', hide);
})();
