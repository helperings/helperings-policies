/* Helperings Static Site Enhancements
 * Uses canonical UI icon paths from helperings-design-system/tokens/icons.json.
 * Zero external dependencies, no analytics, privacy-first.
 */
(function () {
  const THEME_KEY = "helperings-theme";
  const root = document.documentElement;

  const ICONS = {
    sun: "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0-5v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4",
    moon: "M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8",
    menu: "M3 5h18M3 12h18M3 19h18",
    close: "M5 5l14 14M19 5 5 19"
  };

  function iconSvg(name) {
    return (
      '<svg class="h-icon" width="20" height="20" viewBox="0 0 24 24" ' +
      'fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="' + ICONS[name] + '"/></svg>'
    );
  }

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const effective =
        theme ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light");
      btn.setAttribute(
        "aria-label",
        effective === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      btn.innerHTML = iconSvg(effective === "dark" ? "sun" : "moon");
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (_) {}
  applyTheme(savedTheme);

  document.addEventListener("DOMContentLoaded", function () {
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      applyTheme(savedTheme);
      themeBtn.addEventListener("click", function () {
        const current =
          root.getAttribute("data-theme") ||
          (window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light");
        const next = current === "dark" ? "light" : "dark";
        savedTheme = next;
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
        applyTheme(next);
      });
    }

    const menuBtn = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");
    if (menuBtn && nav) {
      menuBtn.innerHTML = iconSvg("menu");
      menuBtn.addEventListener("click", function () {
        const open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.innerHTML = iconSvg(open ? "close" : "menu");
      });
    }

    document.querySelectorAll(".nav-dropdown").forEach(function (dd) {
      const trigger = dd.querySelector(".nav-dropdown-trigger");
      const menu = dd.querySelector(".nav-dropdown-menu");
      if (!trigger || !menu) return;

      function positionMenu() {
        if (window.innerWidth <= 768) {
          menu.style.left = "";
          menu.style.top = "";
          return;
        }
        const rect = trigger.getBoundingClientRect();
        const menuWidth = 264;
        const left = Math.max(
          16,
          Math.min(
            rect.left + rect.width / 2 - menuWidth / 2,
            window.innerWidth - menuWidth - 16
          )
        );
        menu.style.left = left + "px";
        menu.style.top = rect.bottom + 8 + "px";
      }

      trigger.addEventListener("click", function (event) {
        event.stopPropagation();
        const isOpen = dd.classList.toggle("open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        menu.hidden = !isOpen;
        if (isOpen) positionMenu();
      });

      window.addEventListener("resize", function () {
        if (dd.classList.contains("open")) positionMenu();
      });
    });

    document.addEventListener("click", function (event) {
      document.querySelectorAll(".nav-dropdown.open").forEach(function (dd) {
        if (!dd.contains(event.target)) {
          dd.classList.remove("open");
          const trigger = dd.querySelector(".nav-dropdown-trigger");
          const menu = dd.querySelector(".nav-dropdown-menu");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
          if (menu) menu.hidden = true;
        }
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        document.querySelectorAll(".nav-dropdown.open").forEach(function (dd) {
          dd.classList.remove("open");
          const trigger = dd.querySelector(".nav-dropdown-trigger");
          const menu = dd.querySelector(".nav-dropdown-menu");
          if (menu) menu.hidden = true;
          if (trigger) {
            trigger.setAttribute("aria-expanded", "false");
            trigger.focus();
          }
        });
      }
    });

    const reveals = document.querySelectorAll(".reveal");
    if (
      "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  });
})();
