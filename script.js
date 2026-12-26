"use strict";

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

function initEnvelope() {
  const card = document.getElementById("openingCard");
  const invitation = document.querySelector(".invitation");
  if (!card || !invitation) return;

  card.hidden = false;
  invitation.inert = true;
  document.body.classList.add("envelope-visible");

  function revealInvitation() {
    document.body.classList.remove("envelope-visible");
    invitation.inert = false;
    invitation.focus({ preventScroll: true });
    card.remove();
  }

  function open() {
    if (card.classList.contains("is-opening")) return;
    if (reducedMotion) return revealInvitation();

    card.classList.add("is-opening");
    setTimeout(() => card.classList.add("is-open"), 1650);
    setTimeout(revealInvitation, 2400);
  }

  card.addEventListener("click", open);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });
}

function initCountdown() {
  const grid = document.getElementById("countdown");
  const target = Date.parse(grid?.dataset.target);
  if (!Number.isFinite(target)) return;

  const fields = grid.querySelectorAll("strong");
  function tick() {
    const seconds = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ];
    fields.forEach((field, index) => {
      field.textContent = String(values[index]).padStart(2, "0");
    });
    if (seconds > 0) setTimeout(tick, 1000);
  }
  tick();
}

function initTimeline() {
  const timeline = document.getElementById("timeline");
  const flower = document.getElementById("timelineFlower");
  if (!timeline || !flower || reducedMotion) return;

  function update() {
    const { top, height } = timeline.getBoundingClientRect();
    const progress =
      (window.innerHeight * 0.45 - top) / (height + window.innerHeight * 0.3);
    const travel = Math.max(0, height - flower.offsetHeight - 10);
    flower.style.top = travel * Math.max(0, Math.min(1, progress)) + "px";
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function initScrollEffects() {
  if (reducedMotion || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );

  const targets =
    ".section > *, .program-panel > *, .rsvp-card > *, .closing-content > *";
  document.querySelectorAll(targets).forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", (index % 6) * 0.08 + "s");
    observer.observe(element);
  });
}

function initGallery() {
  const gallery = document.getElementById("momentsCoverflow");
  if (!gallery) return;
  const slides = gallery.querySelectorAll(".coverflow-slide");
  const dots = gallery.querySelector(".coverflow-dots");
  const previous = gallery.querySelector(".prev");
  const next = gallery.querySelector(".next");
  const count = slides.length;
  if (!count) {
    gallery.hidden = true;
    return;
  }

  let active = 0;
  const buttons = Array.from(slides, (_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "تصویر " + (index + 1));
    button.addEventListener("click", () => show(index));
    dots.append(button);
    return button;
  });

  function show(index) {
    active = (index + count) % count;
    slides.forEach((slide, i) => {
      // Use the nearest position when wrapping between the last and first slides.
      let offset = i - active;
      if (offset > count / 2) offset -= count;
      if (offset < -count / 2) offset += count;

      slide.style.setProperty("--shift", offset * 62 + "%");
      slide.style.setProperty("--angle", Math.sign(offset) * -22 + "deg");
      slide.dataset.distance = Math.abs(offset);
      slide.setAttribute("aria-hidden", i !== active);
      buttons[i].setAttribute("aria-current", i === active);
    });
  }

  show(0);
  if (count === 1) {
    previous.hidden = next.hidden = dots.hidden = true;
    return;
  }
  previous.addEventListener("click", () => show(active - 1));
  next.addEventListener("click", () => show(active + 1));

  if (reducedMotion) return;
  const timer = setInterval(() => show(active + 1), 4000);
  const stop = () => clearInterval(timer);
  gallery.addEventListener("pointerdown", stop, { once: true });
  gallery.addEventListener("focusin", stop, { once: true });
}

/*
 * RSVP email setup (optional)
 *
 * 1. Connect your email service in the EmailJS dashboard. Create a template
 *    and set "To Email" to the inbox that should receive guest replies.
 *    Use {{name}}, {{count}}, {{attendance}} and {{message}} in the email body.
 * 2. In index.html, add this line immediately before the script.js tag:
 *    <script defer src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
 * 3. Replace the three placeholders below with your EmailJS public key,
 *    service ID and template ID. Never put a private key or password here.
 * 4. Uncomment the example below, enable the controls in index.html and
 *    submit a test RSVP. Check the recipient's inbox before publishing.
 *
 * https://www.emailjs.com/docs/tutorial/creating-email-template/
 */
// emailjs.init({ publicKey: "YOUR_PUBLIC_KEY" });
// const form = document.getElementById("rsvpForm");
// form.addEventListener("submit", async (event) => {
//   event.preventDefault();
//   const status = document.getElementById("formMessage");
//   const submit = form.querySelector('button[type="submit"]');
//   const attendance = form.querySelector("#attendance");
//   submit.disabled = true;
//   status.textContent = "";
//   try {
//     await emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
//       name: form.querySelector("#guestName").value.trim(),
//       count: form.querySelector("#guestCount").value,
//       attendance: attendance.selectedOptions[0].textContent.trim(),
//       message: form.querySelector("#message").value.trim(),
//     });
//     status.textContent = "پاسخ شما ارسال شد.";
//     form.reset();
//   } catch {
//     status.textContent = "ارسال انجام نشد. لطفاً دوباره تلاش کنید.";
//   } finally {
//     submit.disabled = false;
//   }
// });

initEnvelope();
initCountdown();
initGallery();
initTimeline();
initScrollEffects();
