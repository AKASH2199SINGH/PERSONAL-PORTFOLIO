// Helpers
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
  const btn = $('#btn');
  const navList = document.querySelector('header ul');
  btn?.addEventListener('click', () => {
    navList.classList.toggle('show');
  });
});

// Back to top visibility
const toTop = document.querySelector('.back-top');
window.addEventListener('scroll', () => {
  if (window.pageYOffset > 75) {
    toTop.classList.add('active');
  } else {
    toTop.classList.remove('active');
  }
});

// Smooth scrolling with Lenis (respect reduced motion)
let lenis;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReduced && window.Lenis) {
  lenis = new Lenis({ smoothWheel: true, smoothTouch: false, lerp: 0.08 });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

// GSAP animations
document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const titleEl = document.querySelector('.title');
  const subtitleEl = document.querySelector('.subtitle');

  let splitTitle, splitSubtitle;
  if (!prefersReduced && window.SplitType && titleEl && subtitleEl) {
    splitTitle = new SplitType(titleEl, { types: 'words,chars' });
    splitSubtitle = new SplitType(subtitleEl, { types: 'words' });
  }

  // Initial states
  gsap.set('.image img', { scale: 0.9, opacity: 0, y: 20 });
  gsap.set('.icons a, .icons .line', { y: 20, opacity: 0 });
  gsap.set('.buttons .btn', { y: 16, opacity: 0 });
  gsap.set('.description', { y: 12, opacity: 0 });

  // Hero intro timeline
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (!prefersReduced) {
    if (splitTitle) {
      tl.from(splitTitle.chars, {
        yPercent: 120,
        rotateZ: 6,
        stagger: { each: 0.012, from: 'start' },
        duration: 0.9
      }, 0);
    } else {
      tl.from('.title', { y: 30, opacity: 0, duration: 0.8 }, 0);
    }

    if (splitSubtitle) {
      tl.from(splitSubtitle.words, {
        yPercent: 100, opacity: 0, stagger: 0.04, duration: 0.6
      }, 0.2);
    } else {
      tl.from('.subtitle', { y: 20, opacity: 0, duration: 0.6 }, 0.2);
    }

    tl.to('.image img', { scale: 1, opacity: 1, y: 0, duration: 0.9 }, 0.1)
      .to('.description', { y: 0, opacity: 1, duration: 0.6 }, 0.35)
      .to('.buttons .btn', { y: 0, opacity: 1, stagger: 0.1, duration: 0.5 }, 0.45)
      .to('.icons .line', { y: 0, opacity: 1, duration: 0.4 }, 0.55)
      .to('.icons a', { y: 0, opacity: 1, stagger: 0.08, duration: 0.45 }, 0.6);
  } else {
    gsap.set(['.image img', '.description', '.buttons .btn', '.icons .line', '.icons a', '.title', '.subtitle'], { clearProps: 'all', opacity: 1, y: 0, scale: 1 });
  }

  // Magnetic buttons and links
  const magnetize = (el, strength = 10) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const handler = (e) => {
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.25, ease: 'power3.out' });
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.35, ease: 'power3.out' });
    el.addEventListener('mousemove', handler);
    el.addEventListener('mouseleave', leave);
  };
  $$('.btn, .check-project .link, header a, .pro-btn').forEach(el => magnetize(el, 8));

  // Project cards tilt + scroll reveal
  $$('.project-card').forEach((card, i) => {
    // Tilt on hover
    let hovering = false;
    const move = (e) => {
      if (!hovering) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      gsap.to(card, { rotationX: rx, rotationY: ry, transformPerspective: 600, transformOrigin: 'center', duration: 0.2 });
    };
    card.addEventListener('mouseenter', () => { hovering = true; });
    card.addEventListener('mousemove', move);
    card.addEventListener('mouseleave', () => {
      hovering = false;
      gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.4, ease: 'power3.out' });
    });

    // Scroll reveal
    gsap.from(card, {
      opacity: 0,
      y: 30,
      scale: 0.98,
      duration: 0.6,
      delay: i * 0.06,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  // Section headers reveal + underline grow
  $$('.projects-section .header, .contact .header, .skills-section .header, .education-section .header, .certs-section .header, .social-bar .header').forEach((hdr) => {
    gsap.from(hdr.querySelector('h3'), {
      y: 20, opacity: 0, duration: 0.5,
      scrollTrigger: { trigger: hdr, start: 'top 85%' }
    });
    gsap.from(hdr.querySelector('h1'), {
      y: 20, opacity: 0, duration: 0.6, delay: 0.1,
      scrollTrigger: { trigger: hdr, start: 'top 85%' }
    });

    // Add underline element and animate width
    const line = document.createElement('span');
    line.className = 'header-underline';
    hdr.appendChild(line);

    gsap.to(line, {
      width: 300,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: hdr, start: 'top 85%' }
    });
  });

  // Skills cards stagger
  gsap.from('.skills-grid .skill-card', {
    opacity: 0,
    y: 16,
    stagger: 0.08,
    duration: 0.45,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.skills-grid',
      start: 'top 85%'
    }
  });

  // Education/Certs rise-in
  gsap.from('.edu-item', {
    opacity: 0,
    y: 18,
    stagger: 0.08,
    duration: 0.45,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.education-section', start: 'top 85%' }
  });
  gsap.from('.certs li', {
    opacity: 0,
    y: 14,
    stagger: 0.04,
    duration: 0.35,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.certs-section', start: 'top 85%' }
  });

  // Contact rise-in
  gsap.from('.contact .wrapper .grp', {
    opacity: 0,
    y: 20,
    stagger: 0.12,
    duration: 0.5,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.contact .wrapper',
      start: 'top 85%'
    }
  });

  // Back-to-top springy pop when shown first time
  const bt = document.querySelector('.back-top');
  let activeOnce = false;
  window.addEventListener('scroll', () => {
    const show = window.pageYOffset > 75;
    if (show && !activeOnce) {
      activeOnce = true;
      gsap.fromTo(bt, { scale: 0.8 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
    }
  });
});

// Close mobile menu after clicking a link
$$('header ul a').forEach(a => {
  a.addEventListener('click', () => {
    const ul = document.querySelector('header ul');
    ul?.classList.remove('show');
  });
});
