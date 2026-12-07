/* The mobile menu enhances a navigation that also works without JavaScript. */
(() => {
  const button = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("primary-navs");
  if (!button || !navigation) return;
  document.documentElement.classList.add("js");
  button.hidden = false;
  const label = button.querySelector(".menu-label");
  function setMenu(open) {
    button.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
    label.textContent = open ? "Close" : "Menu";
  }
  button.addEventListener("click", () =>
    setMenu(button.getAttribute("aria-expanded") !== "true"),
  );
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      button.getAttribute("aria-expanded") === "true"
    ) {
      setMenu(false);
      button.focus();
    }
  });
  window
    .matchMedia("(max-width: 760px)")
    .addEventListener("change", () => setMenu(false));

  const gallery = document.getElementById("featured-highlights");
  const galleryControls = document.querySelector(".highlight-controls");
  if (gallery && galleryControls) {
    const cards = [...gallery.children];
    const previous = galleryControls.querySelector(
      '[data-highlight="previous"]',
    );
    const next = galleryControls.querySelector('[data-highlight="next"]');
    const position = galleryControls.querySelector(".highlight-position");
    let current = 0;

    function cardPositions() {
      const start = gallery.getBoundingClientRect().left;
      const limit = gallery.scrollWidth - gallery.clientWidth;
      return cards.map((card) =>
        Math.min(
          limit,
          card.getBoundingClientRect().left - start + gallery.scrollLeft,
        ),
      );
    }

    function updateGallery() {
      const positions = cardPositions();
      current = positions.reduce(
        (closest, left, index) =>
          Math.abs(left - gallery.scrollLeft) <
          Math.abs(positions[closest] - gallery.scrollLeft)
            ? index
            : closest,
        0,
      );
      position.textContent = `${current + 1} of ${cards.length}`;
      previous.disabled = current === 0;
      next.disabled = current === cards.length - 1;
    }

    function moveGallery(direction) {
      const index = Math.max(
        0,
        Math.min(cards.length - 1, current + direction),
      );
      gallery.scrollTo({
        left: cardPositions()[index],
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }

    previous.addEventListener("click", () => moveGallery(-1));
    next.addEventListener("click", () => moveGallery(1));
    gallery.addEventListener("scroll", updateGallery, { passive: true });
    window.addEventListener("resize", updateGallery);
    galleryControls.hidden = false;
    updateGallery();
  }

  const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')];
  const sections = sectionLinks.map((link) =>
    document.querySelector(link.hash),
  );
  let scheduled = false;

  function updateCurrentSection() {
    const offset = document.querySelector("header").offsetHeight + 48;
    let current = "";
    sections.forEach((section) => {
      if (section && section.getBoundingClientRect().top <= offset) {
        current = section.id;
      }
    });
    if (
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2
    ) {
      current = sections.at(-1)?.id || current;
    }
    sectionLinks.forEach((link) => {
      if (link.hash === `#${current}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    scheduled = false;
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  scheduleUpdate();
})();
