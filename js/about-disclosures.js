document.querySelectorAll('main button[slot="trigger"][aria-controls]').forEach(button => {
  const panel = document.getElementById(button.getAttribute("aria-controls"));
  if (!panel) {
    console.error("About page disclosure could not initialize: panel is missing.", button);
    return;
  }

  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    window.setTimeout(() => {
      if ((button.getAttribute("aria-expanded") === "true") !== expanded) return;
      button.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      panel.setAttribute("aria-hidden", String(expanded));
      panel.style.height = expanded ? "" : "auto";
      button.querySelector("svg")?.toggleAttribute("data-expanded", !expanded);
    }, 0);
  });
});

const aboutSections = [...document.querySelectorAll("main > section")];
const narrativeSection = aboutSections.find(section =>
  section.querySelector("h2")?.textContent.trim() ===
    "Nembo Consult works to create works that connect, inspire and move audiences."
);
const servicesSection = aboutSections.find(section =>
  section.querySelector("h2")?.textContent.trim().startsWith("Every service we offer starts from the same place.")
);
const partnerGrid = [...document.querySelectorAll("main .grid.grid-cols-12")].find(grid =>
  grid.querySelector('[role="img"][aria-label="A Fine Hour"]')
);
const partnerSection = partnerGrid?.closest("section");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const pressSection = aboutSections.find(section =>
  section.querySelector("h2")?.textContent.trim().startsWith("We've been recognised by some respected publications for our work.")
);
if (pressSection) pressSection.remove();
else console.error("About page press section could not be removed: section is missing.");

const freshThinkingHeading = aboutSections
  .find(section => section.querySelector("h2")?.textContent.trim().startsWith("Fresh thinking on brand, communication and engagement"))
  ?.querySelector("h2");
if (freshThinkingHeading) {
  freshThinkingHeading.textContent = "Fresh thinking on brand, communication and engagement from the Nembo studio.";
} else {
  console.error("About page insights heading could not be updated: heading is missing.");
}

document.querySelector('main img[srcset*="assets/image.745cd.bin"]')?.closest("div.animate-in")?.remove();

if (partnerGrid && partnerSection) {
  partnerSection.id = "partners";
  const logos = [
    { file: "TCN white.png", name: "TCN" },
    { file: "OneMind white.png", name: "OneMind" },
    { file: "LNM Tax LTD white.png", name: "LNM Tax LTD" },
    { file: "LAP Logo - White.png", name: "LAP", scale: 0.7 },
    { file: "EGU white.png", name: "EGU" },
    { file: "CACASS Logo-White.png", name: "CACASS", scale: 0.7 },
    { file: "Milan Design Hub white.png", name: "Milan Design Hub", scale: 0.5922 },
    { file: "Taiboke logo white.png", name: "Taiboke", scale: 0.855 },
    { file: "Navigator white.png", name: "Navigator", scale: 0.5922 },
    { file: "Out2Safari white.png", name: "Out2Safari" },
    { file: "WeTu Logo white.png", name: "WeTu", scale: 0.9 },
    { file: "Greenzone Logo-2.png", name: "Greenzone", scale: 0.95, fallback: true }
  ];
  const cards = [...partnerGrid.children].slice(0, logos.length);
  const slots = cards.map(card => card.querySelector('[role="img"]'));
  if (cards.length !== logos.length || slots.some(slot => !slot)) {
    console.error("About page partner logos could not initialize: the logo grid is incomplete.");
  } else {
    partnerGrid.replaceChildren(...cards);
    const images = cards.map((card, index) => {
      const wrapper = slots[index].parentElement;
      const image = document.createElement("img");
      const fallback = document.createElement("span");
      wrapper.style.cssText += ";display:flex;align-items:center;justify-content:center;transition:opacity 700ms ease";
      image.dataset.aboutPartnerLogo = "";
      image.draggable = false;
      image.style.cssText = "width:82%;height:82%;object-fit:contain;transition:filter 450ms ease";
      fallback.hidden = true;
      fallback.setAttribute("role", "img");
      fallback.style.cssText = "color:#fff;font-weight:600;font-size:clamp(0.75rem,1.6vw,1.25rem);text-align:center;transition:filter 450ms ease";
      image.addEventListener("load", () => {
        image.hidden = false;
        fallback.hidden = true;
      });
      image.addEventListener("error", () => {
        if (image.dataset.fallback === "true") {
          fallback.textContent = image.alt;
          fallback.setAttribute("aria-label", image.alt);
          fallback.hidden = false;
          image.hidden = true;
        } else {
          console.error(`About page partner logo failed to load: ${image.alt}`);
        }
      });
      slots[index].replaceWith(image);
      image.after(fallback);
      return { image, fallback, wrapper };
    });
    const setLogo = (slot, logo) => {
      slot.image.alt = logo.name;
      slot.image.dataset.fallback = String(Boolean(logo.fallback));
      slot.image.style.transform = `scale(${logo.scale ?? 1})`;
      slot.image.hidden = false;
      slot.fallback.hidden = true;
      slot.image.src = `images/${encodeURIComponent(logo.file)}`;
    };
    const updateLogoTheme = () => {
      const filter = document.documentElement.getAttribute("data-theme") === "light" ? "invert(1)" : "";
      images.forEach(slot => {
        slot.image.style.filter = filter;
        slot.fallback.style.filter = filter;
      });
    };
    let order = logos.map((_, index) => index);
    images.forEach((slot, index) => setLogo(slot, logos[index]));
    updateLogoTheme();
    new MutationObserver(updateLogoTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
    const getAdjacentCardIndices = targetIndex => {
      const adjacentIndices = new Set();
      [2, 3, 4, 6].forEach(columns => {
        const column = targetIndex % columns;
        if (column > 0) adjacentIndices.add(targetIndex - 1);
        if (column < columns - 1 && targetIndex + 1 < cards.length) adjacentIndices.add(targetIndex + 1);
        [targetIndex - columns, targetIndex + columns].forEach(index => {
          if (index >= 0 && index < cards.length) adjacentIndices.add(index);
        });
      });
      return [...adjacentIndices];
    };
    const shuffle = () => {
      if (reduceMotion.matches) return;
      if (document.visibilityState !== "visible") {
        window.setTimeout(shuffle, 5000);
        return;
      }
      const transitionOrder = images.map((_, index) => index);
      for (let index = transitionOrder.length - 1; index > 0; index--) {
        const random = Math.floor(Math.random() * (index + 1));
        [transitionOrder[index], transitionOrder[random]] = [transitionOrder[random], transitionOrder[index]];
      }
      const transitionNextLogo = position => {
        if (position === transitionOrder.length) {
          window.setTimeout(shuffle, 5000 + Math.random() * 4000);
          return;
        }
        const index = transitionOrder[position];
        const unavailable = new Set([
          order[index],
          ...getAdjacentCardIndices(index).map(adjacentIndex => order[adjacentIndex])
        ]);
        const candidates = logos
          .map((_, logoIndex) => logoIndex)
          .filter(logoIndex => !unavailable.has(logoIndex));
        const logoIndex = candidates[Math.floor(Math.random() * candidates.length)];
        const slot = images[index];
        slot.wrapper.style.opacity = "0";
        window.setTimeout(() => {
          order[index] = logoIndex;
          setLogo(slot, logos[logoIndex]);
          slot.wrapper.style.opacity = "1";
          window.setTimeout(() => transitionNextLogo(position + 1), 750 + Math.random() * 350);
        }, 700);
      };
      transitionNextLogo(0);
    };
    if (!reduceMotion.matches) window.setTimeout(shuffle, 5000 + Math.random() * 4000);
  }
} else {
  console.error("About page partner logos could not initialize: the logo grid is missing.");
}

for (const section of [narrativeSection, servicesSection]) {
  if (!section) {
    console.error("About page scroll section could not initialize: section is missing.");
    continue;
  }
  section.dataset.aboutScrollSection = "";
  const desktop = [...section.children].find(child => child.classList.contains("max-lg:hidden"));
  const grid = desktop?.querySelector(".grid");
  const columns = grid ? [...grid.children] : [];
  const buttons = columns[0] ? [...columns[0].querySelectorAll("nav button")] : [];
  const panels = columns[1]?.firstElementChild ? [...columns[1].firstElementChild.children] : [];
  if (!buttons.length || buttons.length !== panels.length) {
    console.error("About page scroll navigation could not initialize: navigation and content do not match.");
    continue;
  }

  const sticky = columns[0].querySelector(".lg\\:sticky");
  if (sticky) panels.forEach(panel => panel.classList.add("about-aligned-panel"));

  const updateActive = () => {
    if (!desktop.getClientRects().length) return;
    let line = window.innerHeight * 0.4;
    if (sticky) {
      const headingOffset = buttons[0].getBoundingClientRect().top - sticky.getBoundingClientRect().top;
      const alignTop = parseFloat(getComputedStyle(sticky).top) + headingOffset;
      section.style.setProperty("--about-heading-offset", `${headingOffset}px`);
      section.style.setProperty("--about-align-top", `${alignTop}px`);
      panels.forEach((panel, index) => {
        panel.style.scrollMarginTop = `${alignTop - (index === 0 ? headingOffset : 0)}px`;
      });
      line = buttons[0].getBoundingClientRect().top;
    }
    let active = 0;
    panels.forEach((panel, index) => {
      if (panel.getBoundingClientRect().top <= line + 1) active = index;
    });
    buttons.forEach((button, index) => {
      const selected = index === active;
      button.toggleAttribute("data-active", selected);
      button.style.opacity = selected ? "1" : "0.4";
      if (selected) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      panels[index].scrollIntoView({ behavior: reduceMotion.matches ? "instant" : "smooth", block: "start" });
    });
  });
  window.addEventListener("scroll", updateActive, { passive: true });
  window.addEventListener("resize", updateActive);
  updateActive();

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    panels.forEach(panel => {
      panel.classList.remove("animate-in");
      panel.classList.add("about-scroll-reveal");
      observer.observe(panel);
    });
  }
}

if (narrativeSection && partnerSection) {
  const skip = [...narrativeSection.querySelectorAll("button")].find(button => button.textContent.trim() === "Skip");
  if (skip) {
    skip.firstChild.textContent = "Partners";
    skip.addEventListener("click", () => {
      partnerSection.scrollIntoView({ behavior: reduceMotion.matches ? "instant" : "smooth" });
    });
  } else {
    console.error("About page partners button could not initialize: Skip button is missing.");
  }
  const mobile = [...narrativeSection.children].find(child => child.classList.contains("lg:hidden"));
  if (mobile) {
    const link = document.createElement("a");
    link.href = "#partners";
    link.className = "focus-ring mt-2 w-fit underline";
    link.textContent = "Partners";
    mobile.append(link);
  }
}

if (servicesSection) {
  const skip = [...servicesSection.querySelectorAll("button")].find(button => button.textContent.trim() === "Skip");
  const nextSection = servicesSection.nextElementSibling;
  if (skip && nextSection) {
    skip.addEventListener("click", () => {
      nextSection.scrollIntoView({ behavior: reduceMotion.matches ? "instant" : "smooth" });
    });
  }
}
