/* ==========================================================================
   SafeSphere — Landing page interactivity
   ========================================================================== */

// Navbar background on scroll
const nav = document.getElementById('lnav');
function onScroll() {
  if (window.scrollY > 24) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
}
onScroll();
window.addEventListener('scroll', onScroll);

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

// Count-up stats
function countUp(el) {
  const target = parseInt(el.dataset.count, 10);
  if (isNaN(target)) return;
  const suffix = el.dataset.suffix || '';
  const duration = 1200;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const statEls = document.querySelectorAll('[data-count]');
const statIo = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      countUp(entry.target);
      statIo.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
statEls.forEach(el => statIo.observe(el));

// Session-aware nav CTA — if already logged in, skip straight to the dashboard
(function () {
  try {
    const session = SS.getSession();
    const navBtn = document.getElementById('navLoginBtn');
    const heroBtn = document.getElementById('heroCtaBtn');
    if (session && navBtn) {
      const target = session.role === 'admin' ? 'admin.html' : 'dashboard.html';
      navBtn.textContent = 'Go to dashboard';
      navBtn.href = target;
      if (heroBtn) {
        heroBtn.textContent = 'Go to dashboard';
        heroBtn.href = target;
      }
    }
  } catch (e) {
    // SS not loaded or storage unavailable — nav simply keeps its default "Login" link
  }
})();
