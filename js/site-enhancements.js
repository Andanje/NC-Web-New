(() => {
  const root = document.currentScript?.dataset.siteRoot ?? "./";
  const page = new URL("index.html", window.location.href);
  const siteUrl = new URL(root, page);
  const links = [
    ["Home", "index.html"],
    ["Portfolio", "portfolio.html"],
    ["About Us", "about.html"],
    ["Insights", "insights.html"],
    ["Contact Us", "contact.html"],
  ];
  const contactTemplate = document.querySelector("main.nembo-contact")?.outerHTML;
  const contactRecipient = "jambo@nemboconsult.co.ke";
  // Only explicit choices are stored; without one the site follows the system setting.
  const themeStorageKey = "nembo-theme";
  const themeValues = new Set(["light", "dark"]);
  const systemLight = window.matchMedia("(prefers-color-scheme: light)");

  const savedTheme = () => {
    try {
      const saved = localStorage.getItem(themeStorageKey);
      return themeValues.has(saved) ? saved : null;
    } catch (error) {
      console.error("Could not load theme preference.", error);
      return null;
    }
  };

  const preferredTheme = () => savedTheme() ?? (systemLight.matches ? "light" : "dark");

  const applyTheme = theme => {
    if (document.documentElement.dataset.theme !== theme) {
      document.documentElement.dataset.theme = theme;
    }
  };

  const saveTheme = theme => {
    if (!themeValues.has(theme)) return;
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.error("Could not save theme preference.", error);
    }
    applyTheme(theme);
  };

  const updateFavicon = () => {
    const href = new URL("images/Nembo-n.png", siteUrl).href;
    document.querySelectorAll('link[rel~="icon"]').forEach(link => link.remove());
    const favicon = document.createElement("link");
    favicon.rel = "icon";
    favicon.type = "image/png";
    favicon.href = href;
    document.head.append(favicon);
  };

  const syncTheme = () => {
    applyTheme(preferredTheme());

    window.addEventListener("storage", event => {
      if (event.key === themeStorageKey) applyTheme(preferredTheme());
    });
    systemLight.addEventListener("change", () => applyTheme(preferredTheme()));

    // Keeps a saved choice if the bundled theme provider reapplies the system theme.
    const observer = new MutationObserver(() => {
      const saved = savedTheme();
      if (saved) applyTheme(saved);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  };

  const normalize = () => {
    const phrase = "Want to learn more or interested in working together? Let’s start the conversation...";
    document.querySelectorAll("#footer p").forEach(node => {
      if (node.textContent.trim() === phrase) {
        node.textContent = "Curious how we could work together? Say jambo.";
      }
    });

    const filters = document.querySelector(".nembo-filters");
    const all = filters?.querySelector('[data-insights-filter="all"]');
    const featured = filters?.querySelector('[data-insights-filter="featured"]');
    if (all && featured && featured.nextElementSibling !== all) {
      featured.after(all);
    }

    document.querySelectorAll("#footer nav a").forEach(link => {
      if (link.textContent.trim() === "Contact Us") {
        link.href = new URL("contact.html", siteUrl).href;
      }
    });

    const footer = document.querySelector("#footer");
    const footerNavs = [...footer?.querySelectorAll("nav") ?? []];
    const primaryNav = footerNavs[0];
    const utilityNav = footerNavs[1];
    if (primaryNav && utilityNav) {
      ["Insights", "Contact Us"].forEach(label => {
        const anchor = [...primaryNav.querySelectorAll("a")].find(
          link => link.textContent.trim() === label
        );
        const wrapper = anchor?.parentElement;
        if (!wrapper) return;
        const policies = [...utilityNav.querySelectorAll("a")].find(
          link => link.textContent.trim() === "Policies"
        )?.parentElement;
        utilityNav.insertBefore(wrapper, policies ?? utilityNav.firstElementChild);
      });
    }

    const prompt = [...footer?.querySelectorAll("p") ?? []].find(
      node => node.textContent.includes("Curious how we could work together?")
    );
    const promptBlock = prompt?.closest('[class~="lg:col-span-6"]');
    const story = promptBlock?.nextElementSibling;
    if (promptBlock && story?.querySelector("a")) {
      story.classList.add("nembo-footer-story");
      promptBlock.append(story);
    }
  };

  const setupNavigation = () => {
    const panel = document.querySelector("#header [data-react-aria-top-layer]");
    const originalButton = panel?.querySelector("button");
    const container = panel?.querySelector(":scope > .size-full");
    if (!panel || !originalButton || !container) return;

    const button = originalButton.cloneNode(true);
    originalButton.replaceWith(button);
    const icon = button.querySelector("svg");
    if (icon) {
      icon.removeAttribute("role");
      icon.removeAttribute("aria-label");
      icon.setAttribute("aria-hidden", "true");
    }

    container.replaceChildren();
    const menu = document.createElement("nav");
    menu.className = "nembo-menu";
    menu.id = "homepage-menu";
    menu.setAttribute("aria-label", "Site navigation");
    menu.style.cssText = "display:flex;flex-direction:column;gap:1rem;padding:1rem;box-sizing:border-box;max-height:calc(100vh - 8rem);overflow-y:auto";

    links.forEach(([label, path]) => {
      const anchor = document.createElement("a");
      anchor.href = new URL(path, siteUrl).href;
      anchor.className = "group focus-ring relative inline-flex w-fit cursor-pointer items-center gap-x-1 transition-colors font-button";
      anchor.textContent = label;
      if (path !== "contact.html") {
        const underline = document.createElement("span");
        underline.className = "absolute -bottom-1 left-0 h-px w-full bg-current/20";
        underline.setAttribute("aria-hidden", "true");
        underline.append(Object.assign(document.createElement("span"), {
          className: "block size-full origin-left bg-current",
        }));
        underline.firstElementChild.style.transform = "scaleX(0)";
        anchor.append(underline);
      }
      if (path === "contact.html") {
        anchor.className += " nembo-menu-contact";
      }
      const destination = new URL(anchor.href).pathname;
      const current = window.location.pathname;
      const sectionRoot = new URL(path.replace(".html", "/"), siteUrl).pathname;
      if (
        destination === current ||
        (path === "index.html" && current.endsWith("/")) ||
        (path === "portfolio.html" && /\/portfolio\.[^/]+\.html$/.test(current)) ||
        current.startsWith(sectionRoot)
      ) {
        anchor.setAttribute("aria-current", "page");
      }
      menu.append(anchor);
    });

    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.className = "focus-ring font-button not-prose flex w-full items-center rounded-md transition-colors bg-brand-neutral-300 dark:bg-brand-neutral-800 hocus:bg-brand-neutral-400 dark:hocus:bg-brand-neutral-700";
    themeButton.style.cssText = "gap:0.75rem;padding:0.75rem;text-align:left";
    const updateThemeButton = () => {
      const light = document.documentElement.dataset.theme === "light";
      themeButton.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
      themeButton.setAttribute("aria-pressed", String(light));
      themeButton.innerHTML = light
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><span>Dark mode</span>'
        : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2m10-10h-2M4 12H2m17.07 7.07-1.42-1.42M6.35 6.35 4.93 4.93m14.14 0-1.42 1.42M6.35 17.65l-1.42 1.42"></path></svg><span>Light mode</span>';
    };
    updateThemeButton();
    themeButton.addEventListener("click", () => {
      const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      saveTheme(theme);
      updateThemeButton();
    });
    const themeButtonObserver = new MutationObserver(updateThemeButton);
    themeButtonObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    menu.append(themeButton);
    container.append(menu);

    const setOpen = open => {
      container.hidden = !open;
      panel.classList.toggle("is-open", open);
      button.setAttribute("aria-controls", menu.id);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      const lines = button.querySelectorAll("line");
      if (lines.length > 1) {
        lines[0].setAttribute("y1", open ? "12" : "8");
        lines[0].setAttribute("y2", open ? "12" : "8");
        lines[0].style.transform = open ? "rotate(45deg)" : "none";
        lines[1].setAttribute("y1", open ? "12" : "16");
        lines[1].setAttribute("y2", open ? "12" : "16");
        lines[1].style.transform = open ? "rotate(-45deg)" : "none";
      }
    };

    setOpen(false);
    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      const open = container.hidden;
      setOpen(open);
      if (open) menu.querySelector("a")?.focus({ preventScroll: true });
    }, true);
    document.addEventListener("click", event => {
      if (!panel.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !container.hidden) {
        setOpen(false);
        button.focus();
      }
    });

    const keepMenuVisible = () => {
      if (!panel.isConnected || !button.isConnected) {
        setupNavigation();
        observer.disconnect();
      } else if (!container.contains(menu)) {
        container.replaceChildren(menu);
      }
    };
    const observer = new MutationObserver(keepMenuVisible);
    observer.observe(panel, { childList: true, subtree: true });
  };

  const setupContactForm = () => {
    const form = document.querySelector(".nembo-contact-form");
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const services = data.getAll("Services").join(", ");
      const body = [
        `Name: ${data.get("Name")}`,
        `Company: ${data.get("Company")}`,
        `Website: ${data.get("Website") || "Not provided"}`,
        `Interested in: ${services}`,
        "",
        data.get("Message"),
        "",
        `Reply to: ${data.get("Email")}`,
      ].join("\n");
      const subject = `New enquiry from ${data.get("Name")}`;
      const status = form.querySelector(".nembo-contact-status");
      if (status) status.textContent = "Opening your email app to send the enquiry...";
      window.location.href = `mailto:${contactRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  };

  const setupPortfolioFilters = () => {
    const grid = document.querySelector(".nembo-portfolio-grid");
    if (!grid) return;
    const filters = [...document.querySelectorAll("[data-portfolio-filter]")];
    const cards = [...grid.querySelectorAll("[data-service]")];
    const applyFilter = requested => {
      const filter = filters.some(button => button.dataset.portfolioFilter === requested)
        ? requested
        : "all";
      filters.forEach(button => {
        const active = button.dataset.portfolioFilter === filter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-current", active ? "true" : "false");
      });
      cards.forEach(card => {
        card.hidden = filter !== "all" && card.dataset.service !== filter;
      });
    };
    filters.forEach(filter => {
      filter.addEventListener("click", () => applyFilter(filter.dataset.portfolioFilter));
    });
    const initial = window.location.hash.replace("#", "");
    applyFilter(initial || "all");
  };

  const preserveNavigation = () => {
    const homeMenu = document.querySelector("#homepage-menu.nembo-menu");
    if (homeMenu && !homeMenu.querySelector('a[href$="contact.html"]')) {
      const contact = document.createElement("a");
      contact.href = new URL("contact.html", siteUrl).href;
      contact.textContent = "Contact Us";
      contact.className = "nembo-menu-contact";
      homeMenu.insertBefore(contact, homeMenu.querySelector("button") ?? null);
      return;
    }
    if (homeMenu) return;
    if (!document.querySelector("#header .nembo-menu")) {
      setupNavigation();
    }
  };

  const updateAboutHeroImages = () => {
    const imagePaths = [
      "images/Consent%201.jpg",
      "images/Form%202.jpg",
      "images/NAVIGATOR%201.jpg",
      "images/Nembo%203.jpg",
    ];
    const images = [...document.querySelectorAll(
      '#main > section:first-child img[alt="Nembo Consult"]'
    )];
    if (images.length !== imagePaths.length) return;

    images.forEach((image, index) => {
      const source = new URL(imagePaths[index], siteUrl).href;
      if (image.getAttribute("src") !== source) image.setAttribute("src", source);
      if (image.hasAttribute("srcset")) image.removeAttribute("srcset");
      if (image.hasAttribute("sizes")) image.removeAttribute("sizes");
    });
  };

  const aboutHeroObserver = new MutationObserver(updateAboutHeroImages);
  aboutHeroObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "srcset", "sizes"],
  });

  const headerObserver = new MutationObserver(preserveNavigation);
  headerObserver.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("load", preserveNavigation, { once: true });

  const setupHomepageHeroCards = () => {
    const currentProjects = [
      {
        href: "portfolio/trinity-designing-season.html",
        title: "Trinity Chapel Nakuru: Designing the Season",
        image: "images/Trinity%201.jpg",
      },
      {
        href: "portfolio/one-mind.html",
        title: "One Mind by Dr Emmanuel Amadi",
        image: "images/One%20Mind%201.jpg",
      },
      {
        href: "portfolio/egerton-ai-summit.html",
        title: "Egerton University AI Summit",
        image: "images/EGU%201.jpg",
      },
    ];
    const oldLinks = [
      'a[href="portfolio/global-center-for-health-diplomacy-and-inclusion.html"]',
      'a[href="portfolio/the-finnish-institute-of-uk-and-ireland.html"]',
    ].map(selector => document.querySelector(`#main > section:first-child ${selector}`));

    const container = oldLinks[0]?.parentElement;
    const template = oldLinks[0];
    if (!container || !template || !oldLinks[1] || oldLinks[1].parentElement !== container) return;

    const cards = currentProjects.map((project, index) => {
      const card = template.cloneNode(true);
      card.href = new URL(project.href, siteUrl).href;
      card.setAttribute("aria-label", project.title);
      card.style.setProperty("--animate-in-offset", String(index + 1));

      const image = card.querySelector("img");
      if (image) {
        image.src = new URL(project.image, siteUrl).href;
        image.alt = project.title;
        image.removeAttribute("srcset");
        image.removeAttribute("sizes");
        image.style.backgroundImage = "none";
      }

      const captionContainer = card.querySelector(".bg-glass")?.parentElement;
      if (captionContainer) {
        const captions = [project.title, "Branding"].map(text => {
          const caption = captionContainer.querySelector(".bg-glass").cloneNode(false);
          caption.textContent = text;
          caption.style.opacity = "1";
          caption.style.transform = "none";
          return caption;
        });
        captionContainer.replaceChildren(...captions);
      }

      return card;
    });
    oldLinks.forEach(link => link.remove());
    container.prepend(...cards);
  };

  const preserveHomepageHeroCards = () => {
    const obsoleteCard = '#main > section:first-child a[href="portfolio/global-center-for-health-diplomacy-and-inclusion.html"]';
    if (!document.querySelector(obsoleteCard)) return;
    setupHomepageHeroCards();
  };

  const setupHomepageHeroCarousel = () => {
    const carousel = document.querySelector("#main > section:first-child [data-lenis-prevent]");
    if (!carousel) return;

    carousel.querySelectorAll(":scope > div > a").forEach(card => {
      if (card.dataset.carouselRevealReady === "true") return;
      card.dataset.carouselRevealReady = "true";

      const revealCard = () => {
        if (!card.matches(":hover, :focus-visible")) return;
        const cardBounds = card.getBoundingClientRect();
        const carouselBounds = carousel.getBoundingClientRect();
        const overflowRight = Math.max(0, cardBounds.right - carouselBounds.right);
        const overflowLeft = Math.min(0, cardBounds.left - carouselBounds.left);
        const maxScroll = carousel.scrollWidth - carousel.clientWidth;
        const left = Math.max(0, Math.min(maxScroll, carousel.scrollLeft + overflowRight + overflowLeft));
        carousel.scrollTo({
          left,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      };
      const scheduleReveal = () => {
        const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 625;
        window.setTimeout(revealCard, delay);
      };
      card.addEventListener("pointerenter", scheduleReveal);
      card.addEventListener("focus", scheduleReveal);
    });
  };

  const start = () => {
    syncTheme();
    updateFavicon();
    document.documentElement.setAttribute("data-animate-in", "");
    normalize();
    updateAboutHeroImages();
    setupHomepageHeroCards();
    setupHomepageHeroCarousel();
    const heroObserver = new MutationObserver(() => {
      preserveHomepageHeroCards();
      setupHomepageHeroCarousel();
    });
    heroObserver.observe(document.body, { childList: true, subtree: true });
    setupNavigation();
    setupContactForm();
    setupPortfolioFilters();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }

  if (contactTemplate) {
    let restoring = false;
    const observer = new MutationObserver(() => {
      if (restoring || document.querySelector("main.nembo-contact")) return;
      const main = document.querySelector("#main");
      if (!main) return;
      restoring = true;
      main.outerHTML = contactTemplate;
      setupContactForm();
      observer.observe(document.body, { childList: true, subtree: true });
      queueMicrotask(() => {
        restoring = false;
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
