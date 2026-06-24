/* ================================================================
   EIFFEL HOLIDAYS — MAIN JAVASCRIPT
   Features: Lenis smooth scroll, GSAP animations, ScrollTrigger
   parallax, Three.js 3D globe, custom cursor, counters, filters
   ================================================================ */

// ─────────────── LENIS SMOOTH SCROLL ───────────────
const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
  smoothTouch: false,
  touchMultiplier: 2,
});

function lenisRAF(time) {
  lenis.raf(time);
  requestAnimationFrame(lenisRAF);
}
requestAnimationFrame(lenisRAF);

// Connect lenis with GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// ─────────────── CUSTOM CURSOR ───────────────
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.1 });
});

function updateFollower() {
  followerX += (mouseX - followerX) * 0.1;
  followerY += (mouseY - followerY) * 0.1;
  gsap.set(follower, { x: followerX, y: followerY });
  requestAnimationFrame(updateFollower);
}
updateFollower();

// Cursor scale on hover
document.querySelectorAll('a, button, .trip-card, .why-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    gsap.to(cursor, { scale: 2.5, background: 'var(--burgundy-light)', duration: 0.3 });
    gsap.to(follower, { scale: 1.5, borderColor: 'var(--teal-light)', duration: 0.3 });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(cursor, { scale: 1, background: 'var(--teal-light)', duration: 0.3 });
    gsap.to(follower, { scale: 1, borderColor: 'var(--teal)', duration: 0.3 });
  });
});

// ─────────────── LOADER ───────────────
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.8,
      ease: 'power2.inOut',
      onComplete: () => {
        loader.style.display = 'none';
        initHeroAnimations();
      }
    });
  }, 2800);
});

// ─────────────── HERO ANIMATIONS ───────────────
function initHeroAnimations() {
  const tl = gsap.timeline();
  const heroItems = document.querySelectorAll('.gsap-fade-up');

  tl.to(heroItems, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    stagger: 0.18,
    ease: 'power3.out',
  });
}

// ─────────────── THREE.JS — HERO PARTICLES ───────────────
(function initHeroCanvas() {
  // Particles removed for a cleaner, more user-friendly hero section
})();

// ─────────────── THREE.JS — GLOBE ───────────────
(function initGlobe() {
  const canvas = document.getElementById('globe-canvas');
  if (!canvas) return;

  const W = 450, H = 450;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.z = 3;

  // Globe sphere
  const sphereGeo = new THREE.SphereGeometry(1, 64, 64);

  // Create canvas texture for globe
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1024;
  texCanvas.height = 512;
  const ctx = texCanvas.getContext('2d');

  // Ocean background
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#0e3a5c');
  gradient.addColorStop(1, '#1a6896');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);

  // Draw India landmass (simplified)
  ctx.fillStyle = '#1d6b48';
  ctx.beginPath();
  ctx.ellipse(680, 240, 80, 100, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Add latitude/longitude grid lines
  ctx.strokeStyle = 'rgba(26,120,150,0.3)';
  ctx.lineWidth = 1;
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((lat + 90) / 180) * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  for (let lon = 0; lon <= 360; lon += 20) {
    const x = (lon / 360) * 1024;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Add pin points for Indian destinations
  const pins = [
    { lon: 77.5, lat: 11.4, label: 'Ooty' },
    { lon: 73.8, lat: 15.5, label: 'Goa' },
    { lon: 76.9, lat: 10.5, label: 'Kerala' },
    { lon: 75.6, lat: 10.8, label: 'Munnar' },
    { lon: 74.0, lat: 12.3, label: 'Coorg' },
    { lon: 76.9, lat: 32.2, label: 'Manali' },
    { lon: 75.8, lat: 31.1, label: 'Shimla' },
    { lon: 74.6, lat: 27.0, label: 'Rajasthan' },
  ];

  pins.forEach(pin => {
    const x = ((pin.lon + 180) / 360) * 1024;
    const y = ((90 - pin.lat) / 180) * 512;
    ctx.fillStyle = '#e84393';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,67,147,0.3)';
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(texCanvas);
  const sphereMat = new THREE.MeshPhongMaterial({
    map: texture,
    transparent: true,
    opacity: 0.92,
    shininess: 30,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(sphere);

  // Atmosphere glow
  const atmosphereGeo = new THREE.SphereGeometry(1.08, 64, 64);
  const atmosphereMat = new THREE.MeshBasicMaterial({
    color: 0x1a7896,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
  });
  scene.add(new THREE.Mesh(atmosphereGeo, atmosphereMat));

  // Wireframe overlay
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2db5d8,
    wireframe: true,
    transparent: true,
    opacity: 0.06,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.01, 32, 32), wireMat));

  // Floating pins (3D dots)
  pins.forEach(pin => {
    const phi   = (90 - pin.lat) * (Math.PI / 180);
    const theta = (pin.lon + 180) * (Math.PI / 180);
    const x = -Math.sin(phi) * Math.cos(theta);
    const y = Math.cos(phi);
    const z = Math.sin(phi) * Math.sin(theta);

    const dotGeo = new THREE.SphereGeometry(0.025, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xe02070 });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.set(x, y, z);
    scene.add(dot);

    // Pulse ring
    const ringGeo = new THREE.RingGeometry(0.03, 0.05, 16);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xe02070, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(x * 1.02, y * 1.02, z * 1.02);
    ring.lookAt(0, 0, 0);
    scene.add(ring);
  });

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0x2db5d8, 1.2);
  dirLight.position.set(3, 3, 5);
  scene.add(dirLight);
  const dirLight2 = new THREE.DirectionalLight(0x7b1d52, 0.6);
  dirLight2.position.set(-5, -2, -3);
  scene.add(dirLight2);

  let isHovered = false;
  canvas.addEventListener('mouseenter', () => isHovered = true);
  canvas.addEventListener('mouseleave', () => isHovered = false);

  function globeAnimate() {
    if (!isHovered) {
      sphere.rotation.y += 0.003;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(globeAnimate);
  }
  globeAnimate();
})();

// ─────────────── NAVBAR ───────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  if (navLinks.classList.contains('open')) {
    gsap.to(spans[0], { y: 7, rotation: 45, duration: 0.3 });
    gsap.to(spans[1], { opacity: 0, duration: 0.2 });
    gsap.to(spans[2], { y: -7, rotation: -45, duration: 0.3 });
  } else {
    gsap.to(spans, { y: 0, rotation: 0, opacity: 1, duration: 0.3 });
  }
});

// Close nav on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    gsap.to(hamburger.querySelectorAll('span'), { y: 0, rotation: 0, opacity: 1, duration: 0.3 });
  });
});

// Active nav link
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollY = window.pageYOffset;
  sections.forEach(section => {
    const sH = section.offsetHeight;
    const sT = section.offsetTop - 120;
    const sId = section.getAttribute('id');
    if (scrollY > sT && scrollY <= sT + sH) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      const activeLink = document.querySelector(`.nav-link[href="#${sId}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
});

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) lenis.scrollTo(target, { offset: -80 });
  });
});

// ─────────────── SCROLL TO TOP ───────────────
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
});
scrollTopBtn.addEventListener('click', () => lenis.scrollTo(0));

// ─────────────── GSAP SCROLL ANIMATIONS ───────────────
// Section tags & titles
gsap.utils.toArray('.section-tag').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 85%' },
    opacity: 0, y: 20, duration: 0.6, ease: 'power2.out'
  });
});

gsap.utils.toArray('.section-title').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 85%' },
    opacity: 0, y: 30, duration: 0.8, ease: 'power3.out', delay: 0.1
  });
});

gsap.utils.toArray('.section-sub').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 88%' },
    opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 0.2
  });
});

// About section
gsap.from('.about-img-main', {
  scrollTrigger: { trigger: '.about', start: 'top 70%' },
  opacity: 0, x: -50, duration: 1, ease: 'power3.out'
});
gsap.from('.about-img-float', {
  scrollTrigger: { trigger: '.about', start: 'top 70%' },
  opacity: 0, x: 30, y: 30, duration: 1, ease: 'power3.out', delay: 0.3
});
gsap.from('.about-experience-tag', {
  scrollTrigger: { trigger: '.about', start: 'top 70%' },
  opacity: 0, x: 40, duration: 0.8, ease: 'back.out(1.5)', delay: 0.5
});
gsap.from('.about-lead', {
  scrollTrigger: { trigger: '.about-content', start: 'top 75%' },
  opacity: 0, y: 20, duration: 0.7, ease: 'power2.out'
});
gsap.utils.toArray('.about-feature').forEach((el, i) => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 88%' },
    opacity: 0, y: 20, x: i % 2 === 0 ? -15 : 15, duration: 0.6,
    ease: 'power2.out', delay: i * 0.08
  });
});

// Why cards
gsap.utils.toArray('.why-card').forEach((card, i) => {
  gsap.from(card, {
    scrollTrigger: { trigger: card, start: 'top 88%' },
    opacity: 0, y: 40, duration: 0.7,
    ease: 'power3.out', delay: i * 0.1
  });
});

// Trip cards
gsap.utils.toArray('.trip-card').forEach((card, i) => {
  gsap.from(card, {
    scrollTrigger: { trigger: card, start: 'top 92%' },
    opacity: 0, y: 50, duration: 0.8,
    ease: 'power3.out', delay: i * 0.08
  });
});

// Fleet
gsap.from('.fleet-main-img', {
  scrollTrigger: { trigger: '.fleet', start: 'top 70%' },
  opacity: 0, x: -60, duration: 1, ease: 'power3.out'
});
gsap.utils.toArray('.fleet-feature').forEach((el, i) => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 90%' },
    opacity: 0, x: 30, duration: 0.6, ease: 'power2.out', delay: i * 0.08
  });
});

// Gallery items
gsap.utils.toArray('.gallery-item').forEach((item, i) => {
  gsap.from(item, {
    scrollTrigger: { trigger: item, start: 'top 90%' },
    opacity: 0, scale: 0.92, duration: 0.7, ease: 'power2.out', delay: i * 0.06
  });
});

// Testimonials
gsap.from('.testimonial-swiper', {
  scrollTrigger: { trigger: '.testimonials', start: 'top 75%' },
  opacity: 0, y: 40, duration: 0.9, ease: 'power3.out'
});

// Contact
gsap.from('.contact-info-card', {
  scrollTrigger: { trigger: '.contact', start: 'top 75%' },
  opacity: 0, x: -40, duration: 0.9, ease: 'power3.out'
});
gsap.from('.contact-form-wrap', {
  scrollTrigger: { trigger: '.contact', start: 'top 75%' },
  opacity: 0, x: 40, duration: 0.9, ease: 'power3.out', delay: 0.2
});

// Globe section
gsap.from('.globe-text', {
  scrollTrigger: { trigger: '.globe-section', start: 'top 75%' },
  opacity: 0, x: -40, duration: 1, ease: 'power3.out'
});
gsap.from('.globe-canvas-wrap', {
  scrollTrigger: { trigger: '.globe-section', start: 'top 75%' },
  opacity: 0, scale: 0.8, duration: 1.2, ease: 'back.out(1.4)', delay: 0.3
});

// ─────────────── PARALLAX EFFECT ───────────────
// Hero parallax on scroll
gsap.to('#heroBg', {
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
  y: 150,
  ease: 'none',
});

// Parallax elements
document.querySelectorAll('.parallax-el').forEach(el => {
  const speed = parseFloat(el.dataset.speed) || 0.05;
  gsap.to(el, {
    scrollTrigger: {
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    },
    y: () => el.offsetHeight * speed * 4,
    ease: 'none',
  });
});

// ─────────────── COUNTER ANIMATION ───────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.count);
  const isDecimal = target <= 10;
  gsap.to({ val: 0 }, {
    val: target,
    duration: 2.2,
    ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    onUpdate: function() {
      el.textContent = isDecimal
        ? this.targets()[0].val.toFixed(0)
        : Math.floor(this.targets()[0].val).toLocaleString();
    }
  });
}

document.querySelectorAll('.counter, .stat-num').forEach(el => animateCounter(el));

// ─────────────── TRIP FILTER ───────────────
const filterBtns = document.querySelectorAll('.filter-btn');
const tripCards = document.querySelectorAll('.trip-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    tripCards.forEach((card, i) => {
      const cat = card.dataset.category || '';
      const show = filter === 'all' || cat.includes(filter);

      if (show) {
        gsap.to(card, { opacity: 1, scale: 1, y: 0, duration: 0.5, delay: i * 0.05, display: 'block' });
        card.style.display = 'block';
      } else {
        gsap.to(card, {
          opacity: 0, scale: 0.95, y: 10, duration: 0.4,
          onComplete: () => card.style.display = 'none'
        });
      }
    });
  });
});

// ─────────────── TESTIMONIAL SWIPER ───────────────
new Swiper('.testimonial-swiper', {
  slidesPerView: 1,
  spaceBetween: 24,
  loop: true,
  speed: 700,
  autoplay: { delay: 4500, disableOnInteraction: false },
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
  breakpoints: {
    768: { slidesPerView: 2 },
    1100: { slidesPerView: 3 },
  },
});

// ─────────────── CONTACT FORM ───────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  gsap.to(form, {
    opacity: 0, y: -20, duration: 0.4, ease: 'power2.in',
    onComplete: () => {
      form.style.display = 'none';
      success.style.display = 'block';
      gsap.from(success, { opacity: 0, y: 20, duration: 0.6, ease: 'power2.out' });
    }
  });
}

// ─────────────── MAGNETIC BUTTONS ───────────────
document.querySelectorAll('.btn-primary, .btn-outline, .nav-cta').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.25;
    const dy = (e.clientY - cy) * 0.25;
    gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  });
});

// ─────────────── STAGGER TEXT REVEAL ───────────────
// Split hero title for letter animation
function splitTextReveal() {
  const mainTitle = document.querySelector('.hero-title-main');
  if (!mainTitle) return;

  const text = mainTitle.textContent;
  mainTitle.textContent = '';
  text.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.display = 'inline-block';
    span.style.opacity = '0';
    span.style.transform = 'translateY(50px) rotateX(-90deg)';
    mainTitle.appendChild(span);
    setTimeout(() => {
      gsap.to(span, {
        opacity: 1, y: 0, rotateX: 0,
        duration: 0.6, ease: 'back.out(1.5)',
        delay: 3.0 + i * 0.04,
      });
    }, 100);
  });
}
splitTextReveal();

// ─────────────── SLICK HOVER CARD TILT ───────────────
document.querySelectorAll('.trip-card, .why-card, .testimonial-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rx = (e.clientY - cy) / (rect.height / 2) * -6;
    const ry = (e.clientX - cx) / (rect.width / 2) * 6;
    gsap.to(card, {
      rotateX: rx,
      rotateY: ry,
      transformPerspective: 800,
      duration: 0.4,
      ease: 'power2.out',
    });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, {
      rotateX: 0, rotateY: 0,
      duration: 0.6, ease: 'elastic.out(1, 0.4)',
    });
  });
});

// ─────────────── SCROLL PROGRESS BAR ───────────────
const progressBar = document.createElement('div');
progressBar.style.cssText = `
  position: fixed; top: 0; left: 0;
  height: 3px; width: 0%;
  background: linear-gradient(90deg, #1a7896, #7b1d52, #c8a84b);
  z-index: 100001;
  transition: width 0.1s ease;
`;
document.body.prepend(progressBar);

window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (window.scrollY / total) * 100;
  progressBar.style.width = progress + '%';
});

// ─────────────── FOOTER LINKS HOVER ───────────────
gsap.utils.toArray('.footer-links-group ul li').forEach((li, i) => {
  gsap.from(li, {
    scrollTrigger: { trigger: li, start: 'top 95%' },
    opacity: 0, x: -15, duration: 0.4, ease: 'power2.out', delay: i * 0.04
  });
});

console.log('%c✈ Eiffel Holidays | Premium Travel Experience', 
  'font-size:16px; color:#1a7896; font-weight:bold; padding:8px');
