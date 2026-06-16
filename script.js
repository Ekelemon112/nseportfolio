const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const progressBar = document.querySelector("[data-scroll-progress]");
const loader = document.querySelector("[data-loader]");
const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

document.body.classList.add("is-loading");

const hideLoader = () => {
  if (!loader) return;
  loader.classList.add("is-hidden");
  document.body.classList.remove("is-loading");
  window.setTimeout(() => loader.remove(), 600);
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
window.addEventListener("load", () => {
  window.setTimeout(hideLoader, prefersReducedMotion ? 400 : 4000);
});

navToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

const updateNavigation = () => {
  const offset = (header?.offsetHeight || 80) + 48;
  const current = sections.reduce((active, section) => {
    const top = section.getBoundingClientRect().top - offset;
    return top <= 0 ? section.id : active;
  }, "home");

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
};

const updateProgress = () => {
  if (!progressBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
};

const onScroll = () => {
  updateNavigation();
  updateProgress();
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const revealItems = [...document.querySelectorAll(".reveal")];

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projectCards = [...document.querySelectorAll("[data-category]")];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((current) => {
      current.classList.toggle("active", current === button);
      current.setAttribute("aria-selected", String(current === button));
    });

    projectCards.forEach((card) => {
      const shouldShow = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !shouldShow);
    });
  });
});

const testimonials = [...document.querySelectorAll(".testimonial")];
const previousButton = document.querySelector("[data-prev]");
const nextButton = document.querySelector("[data-next]");
let testimonialIndex = 0;

const showTestimonial = (index) => {
  if (!testimonials.length) return;
  testimonialIndex = (index + testimonials.length) % testimonials.length;
  testimonials.forEach((testimonial, currentIndex) => {
    testimonial.classList.toggle("active", currentIndex === testimonialIndex);
  });
};

previousButton?.addEventListener("click", () => showTestimonial(testimonialIndex - 1));
nextButton?.addEventListener("click", () => showTestimonial(testimonialIndex + 1));

window.setInterval(() => showTestimonial(testimonialIndex + 1), 7000);

const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    formStatus.textContent = "Please complete the required fields before sending.";
    return;
  }

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const enquiry = String(formData.get("enquiry") || "General Enquiry").trim();
  const timeline = String(formData.get("timeline") || "Not specified").trim();
  const subject = String(formData.get("subject") || "NSE GROUP enquiry").trim();
  const message = String(formData.get("message") || "").trim();

  const body = [
    "NSE GROUP Website Enquiry",
    "-------------------------",
    `Name: ${name}`,
    `Email: ${email}`,
    company ? `Company: ${company}` : "",
    `Enquiry Type: ${enquiry}`,
    `Timeline: ${timeline}`,
    "",
    "Message:",
    message
  ]
    .filter(Boolean)
    .join("\n");

  const emailSubject = `NSE GROUP Enquiry: ${subject}`;
  const mailtoUrl = `mailto:contact@nsegroup.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(body)}`;
  formStatus.textContent = "Preparing your enquiry in your email app for NSE GROUP.";
  window.location.href = mailtoUrl;
});
