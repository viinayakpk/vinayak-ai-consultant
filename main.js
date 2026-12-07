(function () {
  "use strict";

  var doc = document.documentElement;

  // Reveal on scroll. Runs first, and only hides content once the observer
  // exists, so a later error can never leave sections invisible.
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    doc.classList.add("reveal-ready");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    doc.classList.add("reveal-ready");
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }


  // Sticky header hairline once the page has scrolled.
  var header = document.querySelector("[data-header]");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation.
  var toggle = document.querySelector("[data-menu-toggle]");
  var nav = document.querySelector("[data-nav]");
  function isOpen() {
    return toggle && toggle.getAttribute("aria-expanded") === "true";
  }
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    doc.classList.toggle("menu-open", open);
    if (open) {
      var first = nav.querySelector("a");
      if (first) first.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!isOpen());
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });
    if (header) {
      header.addEventListener("focusout", function (e) {
        if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
      });
    }
    document.addEventListener("click", function (e) {
      if (isOpen() && header && !header.contains(e.target)) setMenu(false);
    });
    var mq = window.matchMedia("(min-width: 881px)");
    var onMq = function (e) {
      if (e.matches) setMenu(false);
    };
    if (mq.addEventListener) mq.addEventListener("change", onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  // Highlight the nav link for the section in view.
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (a) {
      byId[a.getAttribute("href").slice(1)] = a;
    });
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = byId[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach(function (a) {
              a.removeAttribute("aria-current");
            });
            link.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  // Copy email with visible + announced feedback, and a fallback when the
  // Clipboard API is unavailable or blocked.
  var copyBtn = document.querySelector("[data-copy]");
  var copyLabel = document.querySelector("[data-copy-label]");
  var copyStatus = document.querySelector("[data-copy-status]");
  var resetTimer;
  function report(ok, value) {
    if (copyLabel) copyLabel.textContent = ok ? "Copied ✓" : "Copy email address";
    if (copyStatus) {
      copyStatus.textContent = ok
        ? "Email address copied to your clipboard."
        : "Couldn't copy automatically. The address is " + value;
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function () {
      if (copyLabel) copyLabel.textContent = "Copy email address";
      if (copyStatus && ok) copyStatus.textContent = "";
    }, 2600);
  }
  function legacyCopy(value) {
    var ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var value = copyBtn.getAttribute("data-copy");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(
          function () {
            report(true, value);
          },
          function () {
            report(legacyCopy(value), value);
          }
        );
      } else {
        report(legacyCopy(value), value);
      }
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
