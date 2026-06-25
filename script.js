const STORAGE_KEYS = {
  content: "msia-site-content",
  session: "msia-admin-session",
};

const DEFAULT_CONTENT = {
  contact: {
    phone: "+33 6 00 00 00 00",
    email: "hello@msia-studio.fr",
    location: "Paris, Lyon et sessions a distance",
  },
  images: {
    hero: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    gallery1: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    gallery2: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
    gallery3: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80",
  },
  programs: [
    {
      id: "programme-1",
      level: "Programme 01",
      title: "Acculturation IA pour dirigeants",
      description: "Comprendre les usages, les gains possibles, les risques et les priorites d'adoption en une demi-journee.",
      bullets: ["Format executif", "2 a 3 heures", "Ideal CODIR et managers"],
      price: "49 EUR HT",
      stripeUrl: "https://buy.stripe.com/test_00g000000000000000",
      cta: "Reserver ce programme",
    },
    {
      id: "programme-2",
      level: "Programme 02",
      title: "Productivite et prompting avance",
      description: "Structurer ses prompts, gagner du temps sur la recherche, la synthese, la redaction et la preparation de livrables.",
      bullets: ["Atelier pratique", "1 jour", "Templates inclus"],
      price: "890 EUR HT",
      stripeUrl: "https://buy.stripe.com/test_00g000000000000000",
      cta: "Payer avec Stripe",
    },
    {
      id: "programme-3",
      level: "Programme 03",
      title: "IA marketing et creation de contenu",
      description: "Construire des systemes editoriaux, des workflows de contenu et des supports de communication plus rapides et plus coherents.",
      bullets: ["Pour marketing et communication", "Cas reels", "Sorties exploitables"],
      price: "990 EUR HT",
      stripeUrl: "https://buy.stripe.com/test_00g000000000000000",
      cta: "Reserver la session",
    },
    {
      id: "programme-4",
      level: "Programme 04",
      title: "Accompagnement equipe sur mesure",
      description: "Un accompagnement premium pour cadrer les usages, former plusieurs profils et deployer une pratique IA durable.",
      bullets: ["Sur mesure", "Sur site ou a distance", "Roadmap et suivi"],
      price: "Sur devis",
      stripeUrl: "mailto:hello@msia-studio.fr?subject=Demande%20devis%20MSIA",
      cta: "Demander un devis",
    },
  ],
  admin: {
    email: "admin@msia.fr",
    password: "msia-admin",
  },
};

function getStoredContent() {
  const raw = localStorage.getItem(STORAGE_KEYS.content);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.content, JSON.stringify(DEFAULT_CONTENT));
    return structuredClone(DEFAULT_CONTENT);
  }

  try {
    return { ...structuredClone(DEFAULT_CONTENT), ...JSON.parse(raw) };
  } catch {
    localStorage.setItem(STORAGE_KEYS.content, JSON.stringify(DEFAULT_CONTENT));
    return structuredClone(DEFAULT_CONTENT);
  }
}

function saveContent(content) {
  localStorage.setItem(STORAGE_KEYS.content, JSON.stringify(content));
}

function applyRevealObserver() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function applyContact(content) {
  document.querySelectorAll("[data-contact-phone]").forEach((node) => {
    node.textContent = content.contact.phone;
  });

  document.querySelectorAll("[data-contact-email]").forEach((node) => {
    node.textContent = content.contact.email;
  });

  document.querySelectorAll("[data-contact-location]").forEach((node) => {
    node.textContent = content.contact.location;
  });

  document.querySelectorAll('a[href^="tel:"]').forEach((node) => {
    node.href = `tel:${content.contact.phone.replace(/\s+/g, "")}`;
  });

  document.querySelectorAll('a[href^="mailto:"]').forEach((node) => {
    if (!node.href.includes("Demande%20devis")) {
      node.href = `mailto:${content.contact.email}`;
    }
  });
}

function applyImages(content) {
  Object.entries(content.images).forEach(([key, value]) => {
    const node = document.querySelector(`[data-image="${key}"]`);
    if (node) {
      node.src = value;
    }
  });
}

function renderPrograms(content) {
  const container = document.querySelector("[data-programs-grid]");
  if (!container) {
    return;
  }

  container.innerHTML = content.programs
    .map(
      (program, index) => `
        <article class="program-card reveal reveal-delay-${Math.min(index, 2)}">
          <p class="program-level">${program.level}</p>
          <h3>${program.title}</h3>
          <p>${program.description}</p>
          <ul>
            ${program.bullets
              .map(
                (bullet) => `
                  <li>
                    <i class="fa-solid fa-check" aria-hidden="true"></i>
                    <span>${bullet}</span>
                  </li>
                `
              )
              .join("")}
          </ul>
          <div class="program-footer">
            <strong class="program-price">${program.price}</strong>
            <a class="button button-primary" href="${program.stripeUrl}" target="_blank" rel="noreferrer">${program.cta}</a>
          </div>
        </article>
      `
    )
    .join("");
}

function bindContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = form.querySelector("button");
    if (!button) {
      return;
    }
    button.textContent = "Demande envoyee";
    button.disabled = true;
  });
}

function redirectIfNotLoggedIn() {
  const isLoggedIn = localStorage.getItem(STORAGE_KEYS.session) === "active";
  if (!isLoggedIn) {
    window.location.href = "login.html";
  }
}

function bindLogin(content) {
  const form = document.querySelector("[data-login-form]");
  const message = document.querySelector("[data-login-message]");
  if (!form || !message) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value.trim();

    if (email === content.admin.email && password === content.admin.password) {
      localStorage.setItem(STORAGE_KEYS.session, "active");
      message.textContent = "Connexion reussie. Redirection...";
      window.location.href = "admin.html";
      return;
    }

    message.textContent = "Identifiants invalides.";
  });
}

function bindAdmin(content) {
  redirectIfNotLoggedIn();

  const contactForm = document.querySelector("[data-contact-settings-form]");
  const imageForm = document.querySelector("[data-image-settings-form]");
  const programForm = document.querySelector("[data-program-settings-form]");
  const logoutButton = document.querySelector("[data-logout-button]");
  const resetButton = document.querySelector("[data-reset-button]");
  const programAdminGrid = document.querySelector("[data-program-admin-grid]");

  if (contactForm) {
    contactForm.phone.value = content.contact.phone;
    contactForm.email.value = content.contact.email;
    contactForm.location.value = content.contact.location;

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      content.contact.phone = contactForm.phone.value.trim();
      content.contact.email = contactForm.email.value.trim();
      content.contact.location = contactForm.location.value.trim();
      saveContent(content);
      document.querySelector("[data-contact-settings-message]").textContent = "Coordonnees enregistrees.";
    });
  }

  if (programAdminGrid) {
    programAdminGrid.innerHTML = content.programs
      .map(
        (program, index) => `
          <fieldset class="admin-program-card">
            <legend>${program.level}</legend>
            <label>
              Titre
              <input type="text" name="title-${index}" value="${program.title}">
            </label>
            <label>
              Description
              <textarea name="description-${index}" rows="4">${program.description}</textarea>
            </label>
            <label>
              Prix
              <input type="text" name="price-${index}" value="${program.price}">
            </label>
            <label>
              Lien Stripe
              <input type="url" name="stripeUrl-${index}" value="${program.stripeUrl}">
            </label>
            <label>
              Bouton CTA
              <input type="text" name="cta-${index}" value="${program.cta}">
            </label>
            <label>
              Benefices
              <textarea name="bullets-${index}" rows="4">${program.bullets.join("\n")}</textarea>
            </label>
          </fieldset>
        `
      )
      .join("");
  }

  if (programForm) {
    programForm.addEventListener("submit", (event) => {
      event.preventDefault();
      content.programs = content.programs.map((program, index) => ({
        ...program,
        title: programForm.elements[`title-${index}`].value.trim(),
        description: programForm.elements[`description-${index}`].value.trim(),
        price: programForm.elements[`price-${index}`].value.trim(),
        stripeUrl: programForm.elements[`stripeUrl-${index}`].value.trim(),
        cta: programForm.elements[`cta-${index}`].value.trim(),
        bullets: programForm.elements[`bullets-${index}`].value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      }));
      saveContent(content);
      document.querySelector("[data-program-settings-message]").textContent = "Programmes enregistres.";
    });
  }

  if (imageForm) {
    imageForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fields = ["hero", "gallery1", "gallery2", "gallery3"];

      for (const field of fields) {
        const file = imageForm.elements[field].files[0];
        if (!file) {
          continue;
        }
        content.images[field] = await fileToDataUrl(file);
      }

      saveContent(content);
      document.querySelector("[data-image-settings-message]").textContent = "Images chargees dans le navigateur.";
      imageForm.reset();
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.session);
      window.location.href = "login.html";
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      localStorage.setItem(STORAGE_KEYS.content, JSON.stringify(DEFAULT_CONTENT));
      document.querySelector("[data-reset-message]").textContent = "Donnees par defaut restaurees. Rechargez la page.";
    });
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function initSite(content) {
  applyContact(content);
  applyImages(content);
  renderPrograms(content);
  bindContactForm();
  applyRevealObserver();
}

function init() {
  const page = document.body.dataset.page;
  const content = getStoredContent();

  if (page === "site") {
    initSite(content);
    return;
  }

  if (page === "login") {
    bindLogin(content);
    return;
  }

  if (page === "admin") {
    bindAdmin(content);
  }
}

init();
