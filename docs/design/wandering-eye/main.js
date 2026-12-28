const menu = document.querySelector('.site-menu');
const openButton = document.querySelector('.menu-toggle');
const closeButton = document.querySelector('.menu-close');
const frames = [...document.querySelectorAll('.frame')];
const selected = document.querySelector('#selected-photo');
const title = document.querySelector('#selected-title');
const count = document.querySelector('#selected-count');
const heading = document.querySelector('.hero-heading');
const statement = document.querySelector('.hero-statement');
let animations = [];
let cleanupTimer;
let ghost = null;
let opening = false;

function stop() {
  for (const animation of animations) animation.cancel();
  animations = [];
  clearTimeout(cleanupTimer);
  ghost?.remove();
  ghost = null;
  opening = false;
}

function choose(button, index) {
  stop();
  selected.removeAttribute('srcset');
  selected.src = button.dataset.src;
  selected.alt = button.dataset.alt;
  title.textContent = button.dataset.title;
  count.textContent = `0${index + 1} — 03`;
  for (const frame of frames) {
    frame.classList.toggle('is-active', frame === button);
    frame.setAttribute('aria-pressed', String(frame === button));
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    selected.animate([{ opacity: .72 }, { opacity: 1 }], { duration: 220 });
  }
}
frames.forEach((button, index) => button.addEventListener('click', () => choose(button, index)));

function closeMenu() {
  menu.hidden = true;
  openButton.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  openButton.focus();
}
openButton.onclick = () => {
  stop();
  menu.hidden = false;
  openButton.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  closeButton.focus();
};
closeButton.onclick = closeMenu;
menu.addEventListener('click', event => {
  if (event.target.closest('a')) {
    menu.hidden = true;
    document.body.style.overflow = '';
    openButton.setAttribute('aria-expanded', 'false');
  }
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu();
  }
  if (event.key === 'Tab') {
    const links = [closeButton, ...menu.querySelectorAll('a')];
    if (event.shiftKey && document.activeElement === links[0]) {
      event.preventDefault();
      links.at(-1).focus();
    } else if (!event.shiftKey && document.activeElement === links.at(-1)) {
      event.preventDefault();
      links[0].focus();
    }
  }
});

function play() {
  stop();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !selected.complete || !selected.naturalWidth) return;
  const rect = selected.getBoundingClientRect();
  const thumb = frames.find(frame => frame.classList.contains('is-active'))
    .querySelector('img').getBoundingClientRect();
  if (!rect.width || !thumb.width) return;
  opening = true;
  frames.forEach((button, index) => animations.push(button.animate([
    { opacity: .45, transform: `translateY(${index % 2 ? 24 : -24}px)` },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 500, delay: index * 70, easing: 'cubic-bezier(.22,1,.36,1)' })));
  animations.push(selected.animate([{ opacity: .3 }, { opacity: 1 }], {
    duration: 760, delay: 160, fill: 'backwards', easing: 'ease-out'
  }));
  animations.push(heading.animate([
    { opacity: 0, transform: 'translateY(18px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 550, delay: 280, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }));
  animations.push(statement.animate([
    { opacity: 0, transform: 'translateY(12px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 440, delay: 530, fill: 'backwards', easing: 'ease-out' }));

  ghost = document.createElement('img');
  ghost.src = selected.currentSrc || selected.src;
  ghost.alt = '';
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
    width: `${rect.width}px`, height: `${rect.height}px`, objectFit: 'cover',
    pointerEvents: 'none', zIndex: '20'
  });
  document.body.append(ghost);
  const sx = thumb.width / rect.width;
  const sy = thumb.height / rect.height;
  const dx = thumb.left - rect.left;
  const dy = thumb.top - rect.top;
  animations.push(ghost.animate([
    { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: .9 },
    { transform: 'translate(0,0) scale(1)', opacity: 1, offset: .82 },
    { transform: 'translate(0,0) scale(1)', opacity: 0 }
  ], {
    duration: innerWidth < 600 ? 650 : 1000,
    easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards', transformOrigin: 'top left'
  }));
  cleanupTimer = setTimeout(stop, 1150);
  Promise.all(animations.map(animation => animation.finished)).then(stop).catch(stop);
}

document.querySelector('.replay').onclick = play;
for (const eventName of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'pagehide']) {
  window.addEventListener(eventName, () => { if (opening) stop(); }, { passive: true });
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', stop);
try {
  if (!sessionStorage.getItem('wandering-eye-opening')) {
    sessionStorage.setItem('wandering-eye-opening', '1');
    window.addEventListener('load', () => {
      if (selected.complete && selected.naturalWidth &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches &&
          !navigator.connection?.saveData) play();
    }, { once: true });
  }
} catch {}
