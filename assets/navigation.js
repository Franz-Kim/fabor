/* Lightweight mobile navigation; the works link stays directly accessible. */
(() => {
  'use strict';
  const menu = document.getElementById('site-menu');
  const toggle = document.querySelector('.menu-toggle');
  if (!menu || !toggle || typeof menu.showModal !== 'function') return;
  const mobile = matchMedia('(max-width:699px)');
  const profile = document.getElementById('profile-modal');
  const profileTrigger = document.querySelector('.desktop-navigation .profile-open');
  let openProfile = false;
  let profileFromMenu = false;

  toggle.hidden = false;
  document.documentElement.classList.add('has-mobile-menu');
  toggle.addEventListener('click', () => {
    if (!mobile.matches || document.querySelector('dialog[open]')) return;
    menu.showModal();
    menu.scrollTop = 0;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('locked');
    document.dispatchEvent(new Event('fabor:modal-open'));
  });
  menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => menu.close()));
  menu.querySelector('.menu-profile').addEventListener('click', () => {
    openProfile = true;
    menu.close();
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...menu.querySelectorAll('a[href],button:not([disabled])')]
      .filter(element => element.getClientRects().length);
    const first = controls[0], last = controls[controls.length-1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('locked');
    document.dispatchEvent(new Event('fabor:modal-close'));
    if (openProfile) {
      openProfile = false;
      profileFromMenu = true;
      profileTrigger.click();
    } else if (mobile.matches) {
      toggle.focus({preventScroll:true});
    }
  });
  profile?.addEventListener('close', () => {
    if (profileFromMenu) {
      profileFromMenu = false;
      (mobile.matches ? toggle : profileTrigger).focus({preventScroll:true});
    }
  });
  mobile.addEventListener('change', () => {
    if (!mobile.matches && menu.open) menu.close();
  });
  addEventListener('pagehide', () => { if (menu.open) menu.close(); });
})();
