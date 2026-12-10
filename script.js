// 1. Mobile navigation
const toggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("menu");

toggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

// 2. Theme (dark by default, light as the alternative)
const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch {}

function applyTheme(mode) {
  if (mode === "light") {
    root.setAttribute("data-theme", "light");
    themeToggle.textContent = "🌙";
  } else {
    root.removeAttribute("data-theme");
    themeToggle.textContent = "☀️";
  }
}
applyTheme(savedTheme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch {}
});

// 3. Project category filtering
const filterBtns = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const cats = (card.dataset.category || "").split(" ");
      card.classList.toggle("hidden", filter !== "all" && !cats.includes(filter));
    });
  });
});

// 4. Case study modal
const modal = document.getElementById("project-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");

const caseStudies = {
  rfm: {
    title: "Customer RFM Segmentation Engine",
    problem: "E-commerce stores often treat all customers identically, wasting ad spend on one-time bargain hunters while failing to retain high-value VIPs.",
    architecture: "Raw transaction sheets are ingested into Google Colab, cleaned via Pandas/NumPy, and scored on Recency, Frequency, and Monetary (RFM) value. K-Means clustering segments buyers into 4 actionable tiers, exported cleanly to Power BI and Tableau.",
    outcome: "Provides marketing teams with an instant scatter-plot and donut-chart breakdown of “At-Risk High Spenders” ready for automated win-back campaigns."
  },
  assistant: {
    title: "Predictive AI Business Assistant",
    problem: "Non-technical founders struggle to interpret raw machine learning outputs or wait days for analysts to pull custom SQL reports.",
    architecture: "Trained Scikit-Learn classification/regression models on historical operational logs, then wrapped the structured predictions inside a stateful LangGraph agent powered by Groq and Gemini APIs.",
    outcome: "Allows decision-makers to ask natural-language questions (“Which accounts have >70% churn probability this month?”) and get instant, grounded answers."
  },
  cyber: {
    title: "CyberGuardian Connect",
    problem: "Security analysts face alert fatigue and slow manual lookups across fragmented incident logs and static remediation documents.",
    architecture: "Built a Python/FastAPI backend that ingests live incident telemetry, indexes security playbooks into a FAISS vector store via LangChain RAG, and enforces human-in-the-loop approval before executing actions.",
    outcome: "Puts the exact playbook steps next to each incident in a Streamlit Copilot dashboard, with one-click PDF reporting."
  }
};

document.querySelectorAll(".open-modal").forEach((btn) => {
  btn.addEventListener("click", () => {
    const data = caseStudies[btn.dataset.project];
    if (!data) return;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = `
      <h4>The Business Problem</h4><p>${data.problem}</p>
      <h4>Pipeline &amp; AI Architecture</h4><p>${data.architecture}</p>
      <h4>Executive Outcome</h4><p>${data.outcome}</p>`;
    modal.showModal();
  });
});
document.getElementById("close-modal").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

// 5. Copy email button
const copyBtn = document.getElementById("copy-email");
const emailLink = document.getElementById("email-link");
if (copyBtn && emailLink) {
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(emailLink.textContent.trim());
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 2000);
    } catch {
      copyBtn.textContent = "Copy failed";
    }
  });
}

// 6. Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// 7. Contact form validation & submission
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.textContent = "";
  let firstBad = null;
  form.querySelectorAll("input[required], textarea[required]").forEach((field) => {
    const bad = !field.checkValidity();
    field.classList.toggle("invalid", bad);
    if (bad && !firstBad) firstBad = field;
  });
  if (firstBad) {
    status.textContent = "Please fix the highlighted fields. " + firstBad.validationMessage;
    firstBad.focus();
    return;
  }
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Request failed");
    form.reset();
    status.textContent = "Message sent! I’ll reply by email soon.";
  } catch {
    status.textContent = "Form service not configured yet. Please email me directly using the link on the left.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send message";
  }
});

// 8. Lava-wax cursor: a chain of blobs that follow the pointer and merge through the goo filter
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const trail = document.getElementById("trail");
  const dots = [];
  let mx = innerWidth / 2, my = innerHeight / 2;

  for (let i = 0; i < 8; i++) {
    const size = 24 - i * 2.4;
    const el = document.createElement("span");
    el.style.width = el.style.height = size + "px";
    trail.appendChild(el);
    dots.push({ el, size, x: mx, y: my });
  }

  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    root.classList.add("has-cursor");
  });
  document.addEventListener("pointerover", (e) => {
    trail.classList.toggle("big", !!e.target.closest("a, button, select"));
  });
  document.addEventListener("mouseleave", () => root.classList.remove("has-cursor"));

  (function loop() {
    let px = mx, py = my;
    dots.forEach((d, i) => {
      const k = 0.38 - i * 0.035;
      d.x += (px - d.x) * k;
      d.y += (py - d.y) * k;
      d.el.style.transform = `translate(${d.x - d.size / 2}px, ${d.y - d.size / 2}px)`;
      px = d.x; py = d.y;
    });
    requestAnimationFrame(loop);
  })();
}
