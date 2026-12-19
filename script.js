/* =======================================
   Studio Lagune — interactions JavaScript
   ======================================= */

/* Thème clair / sombre (mémorisé dans le navigateur) */
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

// Lire le thème sauvegardé (try/catch : le stockage peut être bloqué)
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
} catch (e) {  }

themeToggle.addEventListener("click", () => {
  // Thème actuel : celui choisi, sinon celui du système
  const current = root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) { }
});

/*  Menu burger (téléphone)*/
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
// Fermer le menu quand on clique sur un lien
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
// Fermer avec la touche Échap
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* En-tête qui change au défilement + lien actif */
const header = document.getElementById("header");
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav__link");

function onScroll() {
  header.classList.toggle("is-scrolled", window.scrollY > 10);

  // Trouver la section visible pour surligner le bon lien
  let currentId = "";
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= 120) currentId = section.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mot qui change dans le hero */
const typed = document.getElementById("typed");
const words = ["restaurants", "boutiques", "écoles", "salons de coiffure", "hôtels"];
let wordIndex = 0;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
  setInterval(() => {
    wordIndex = (wordIndex + 1) % words.length;
    typed.textContent = words[wordIndex];
  }, 2200);
}

/* Compteurs animés  */
document.querySelectorAll(".counter").forEach(counter => {
  const target = Number(counter.dataset.target);
  if (reduceMotion) { counter.textContent = target; return; }
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    counter.textContent = Math.round(target * progress);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});

/* Apparition des blocs au défilement */
// Les blocs sont visibles par défaut. On ne cache que ceux qui sont plus bas que l'écran.
if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("will-reveal");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add("will-reveal");
      observer.observe(el);
    }
  });
}

/* Filtre des projets */
const filterButtons = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle("is-active", b === button));
    projects.forEach(project => {
      const show = filter === "tous" || project.dataset.category === filter;
      project.classList.toggle("is-hidden", !show);
    });
  });
});

/* Simulateur de prix */
const pages = document.getElementById("pages");
const pagesOut = document.getElementById("pagesOut");
const totalEl = document.getElementById("total");
const totalNote = document.getElementById("totalNote");
const optionInputs = document.querySelectorAll(".options input");

// Formater un nombre à la française : 250000 -> "250 000"
const fcfa = n => n.toLocaleString("fr-FR").replace(/ | /g, " ");

function computeEstimate() {
  const nbPages = Number(pages.value);
  // 120 000 pour la première page, puis 30 000 par page en plus
  let total = 120000 + (nbPages - 1) * 30000;
  let monthly = 0;

  optionInputs.forEach(input => {
    if (!input.checked) return;
    if (input.id === "optMaint") monthly += Number(input.value);
    else total += Number(input.value);
  });

  pagesOut.textContent = nbPages;
  totalEl.textContent = fcfa(total);
  totalNote.textContent = monthly
    ? `+ ${fcfa(monthly)} FCFA par mois pour la maintenance. Prix indicatif.`
    : "Prix indicatif, confirmé après notre premier échange.";
  return { nbPages, total, monthly };
}
pages.addEventListener("input", computeEstimate);
optionInputs.forEach(input => input.addEventListener("change", computeEstimate));
computeEstimate();

/* Boutons « Choisir » et « Envoyer cette estimation » */
const planSelect = document.getElementById("plan");
const messageInput = document.getElementById("message");

document.querySelectorAll("[data-plan]").forEach(btn => {
  btn.addEventListener("click", () => { planSelect.value = btn.dataset.plan; });
});

document.getElementById("useEstimate").addEventListener("click", () => {
  const { nbPages, total, monthly } = computeEstimate();
  const options = [...optionInputs]
    .filter(i => i.checked)
    .map(i => i.parentElement.firstChild.nextSibling.textContent.trim());
  messageInput.value =
    `Estimation : ${nbPages} page(s), ${fcfa(total)} FCFA` +
    (monthly ? ` + ${fcfa(monthly)} FCFA/mois` : "") +
    (options.length ? `\nOptions : ${options.join(", ")}` : "");
});

/* Formulaire de contact -> message WhatsApp */
const form = document.getElementById("contactForm");
const success = document.getElementById("formSuccess");
const waLink = document.getElementById("waLink");
const WHATSAPP_NUMBER = "2290158491817"; 

function showError(id, text) {
  document.getElementById(id + "Error").textContent = text;
  document.getElementById(id).parentElement.classList.toggle("has-error", Boolean(text));
  return !text; // true si pas d'erreur
}

form.addEventListener("submit", event => {
  event.preventDefault(); // on reste sur la page


  const name = document.getElementById("name").value.trim();
  const business = document.getElementById("business").value;
  const message = messageInput.value.trim();

  const ok = [
    showError("name", name.length < 2 ? "Indiquez votre nom." : ""),
    showError("business", !business ? "Choisissez votre type d'activité." : ""),
    showError("message", message.length < 10 ? "Décrivez votre projet en quelques mots (10 caractères minimum)." : "")
  ].every(Boolean);

  if (!ok) { success.hidden = true; return; }

  const text =
    `Bonjour, je suis ${name} (${business}).\n` +
    `Formule : ${planSelect.value}\n\n${message}`;
  waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  success.hidden = false;
});

/* Copier le numéro */
const copyBtn = document.getElementById("copyPhone");
copyBtn.addEventListener("click", async () => {
  const phone = document.getElementById("phone").textContent;
  try {
    await navigator.clipboard.writeText(phone);
    copyBtn.textContent = "Copié";
  } catch (e) {
    
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("phone"));
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    copyBtn.textContent = "Sélectionné";
  }
  setTimeout(() => { copyBtn.textContent = "Copier"; }, 2000);
});

/* Année dans le pied de page */
document.getElementById("year").textContent = new Date().getFullYear();
