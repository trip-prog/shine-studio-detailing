const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ===== Header scroll state ===== */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ===== Mobile nav ===== */
const burger = $("#burger");
const nav = $("#nav");
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  nav.classList.toggle("is-open", !open);
});
$$(".nav__link").forEach((link) =>
  link.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  })
);

/* ===== Toast ===== */
let toastEl;
function showToast(message) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("is-visible"), 3800);
}

/* ===== Showreel button (demo) ===== */
$("#showreelBtn")?.addEventListener("click", () => {
  showToast("Видео шоурума скоро будет доступно — оставьте заявку, и мы пришлём ссылку");
});

/* ===== Phone validation ===== */
function phoneValid(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10;
}

/* ===== Booking form (demo) ===== */
const bookingForm = $("#bookingForm");
bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = $("#bf-phone");
  const error = $("#bf-phone-error");
  if (!phoneValid(phone.value)) {
    error.textContent = "Введите телефон в формате +7 (XXX) XXX-XX-XX";
    phone.focus();
    return;
  }
  error.textContent = "";
  bookingForm.reset();
  showToast("Заявка принята! Перезвоним в течение 15 минут (демо-режим: данные никуда не отправляются)");
});

/* ===== Before / After sliders ===== */
$$("[data-ba]").forEach((frame) => {
  const handle = $(".ba__handle", frame);

  const setPos = (pct) => {
    const clamped = Math.min(96, Math.max(4, pct));
    frame.style.setProperty("--pos", clamped + "%");
    handle.setAttribute("aria-valuenow", Math.round(clamped));
  };

  const posFromEvent = (e) => {
    const rect = frame.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * 100;
  };

  let dragging = false;

  frame.addEventListener("pointerdown", (e) => {
    dragging = true;
    frame.setPointerCapture(e.pointerId);
    setPos(posFromEvent(e));
  });

  frame.addEventListener("pointermove", (e) => {
    if (dragging) setPos(posFromEvent(e));
  });

  const stop = () => (dragging = false);
  frame.addEventListener("pointerup", stop);
  frame.addEventListener("pointercancel", stop);

  handle.addEventListener("keydown", (e) => {
    const current = parseFloat(frame.style.getPropertyValue("--pos")) || 50;
    if (e.key === "ArrowLeft") { setPos(current - 4); e.preventDefault(); }
    if (e.key === "ArrowRight") { setPos(current + 4); e.preventDefault(); }
  });
});

/* ===== Reviews slider ===== */
const reviewsTrack = $("#reviewsTrack");
const reviews = $$(".review", reviewsTrack);
const dotsWrap = $("#reviewDots");
let reviewIndex = 0;

reviews.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-label", `Отзыв ${i + 1}`);
  dot.addEventListener("click", () => goToReview(i));
  dotsWrap.appendChild(dot);
});
const dots = $$("button", dotsWrap);

function goToReview(i) {
  reviewIndex = (i + reviews.length) % reviews.length;
  reviewsTrack.style.transform = `translateX(-${reviewIndex * 100}%)`;
  dots.forEach((d, idx) => d.classList.toggle("is-active", idx === reviewIndex));
}
$("#reviewPrev").addEventListener("click", () => goToReview(reviewIndex - 1));
$("#reviewNext").addEventListener("click", () => goToReview(reviewIndex + 1));
goToReview(0);

let reviewTimer = setInterval(() => goToReview(reviewIndex + 1), 6000);
$("#reviewsSlider").addEventListener("pointerenter", () => clearInterval(reviewTimer));
$("#reviewsSlider").addEventListener("pointerleave", () => {
  reviewTimer = setInterval(() => goToReview(reviewIndex + 1), 6000);
});

/* ===== Stat count-up ===== */
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);
$$("[data-count]").forEach((el) => statObserver.observe(el));

/* ===== Scroll reveal ===== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  $$(".reveal").forEach((el) => el.classList.add("is-revealed"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.setProperty("--reveal-delay", Math.min(i % 4, 3) * 80 + "ms");
    revealObserver.observe(el);
  });
}
