/* News interactions and the mobile contact bar. No external libraries. */
(() => {
  'use strict';
  const dock = document.querySelector('.mobile-contact-dock');
  const hero = document.querySelector('.opening .contact-actions');
  const footer = document.querySelector('.footer');
  const mobile = matchMedia('(max-width:699px)');
  let footerVisible = false;
  function eventEnabled() {
    const event = window.FABOR_INQUIRY?.event || {};
    if (!event.enabled) return false;
    const now = Date.now();
    const start = event.startAt ? Date.parse(event.startAt) : -Infinity;
    const end = event.endAt ? Date.parse(event.endAt) : Infinity;
    return now >= start && now < end;
  }
  function updateDock() {
    if (!dock) return;
    const passed = hero ? hero.getBoundingClientRect().bottom <= 0 : window.scrollY > 160;
    dock.hidden = !mobile.matches || !eventEnabled() || !passed || footerVisible || !!document.querySelector('dialog[open]');
  }
  if (dock) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.target === footer) footerVisible = entry.isIntersecting;
      updateDock();
    });
    if (hero) observer.observe(hero);
    if (footer) observer.observe(footer);
    let queued = false;
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; updateDock(); });
    }, {passive:true});
    mobile.addEventListener('change', updateDock);
    document.addEventListener('fabor:modal-open', updateDock);
    document.addEventListener('fabor:modal-close', updateDock);
    const dialogs = new MutationObserver(updateDock);
    document.querySelectorAll('dialog').forEach(dialog => {
      dialogs.observe(dialog, {attributes:true, attributeFilter:['open']});
      dialog.addEventListener('close', updateDock);
    });
    setInterval(updateDock, 60000);
    updateDock();
  }

  const viewer = document.querySelector('.sheet-viewer');
  if (!viewer) return;
  let opener;
  document.querySelectorAll('[data-sheet]').forEach(button => {
    button.addEventListener('click', () => {
      if (document.querySelector('dialog[open]')) return;
      opener = button;
      viewer.querySelector('img').src = button.dataset.sheet;
      viewer.showModal();
      viewer.scrollTop = 0;
      viewer.scrollLeft = 0;
      document.body.classList.add('locked');
      document.dispatchEvent(new Event('fabor:modal-open'));
    });
  });
  viewer.querySelector('.sheet-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    const bounds = viewer.getBoundingClientRect();
    if (event.target === viewer && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('locked');
    opener?.focus({preventScroll:true});
    document.dispatchEvent(new Event('fabor:modal-close'));
  });
})();
