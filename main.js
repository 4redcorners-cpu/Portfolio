(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
      if (header) header.classList.toggle("is-nav-open", open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 960px)").matches) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          document.body.classList.remove("nav-open");
          if (header) header.classList.remove("is-nav-open");
        }
      });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#" || id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  var initTiltedCardEffect = function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mobile = window.matchMedia("(max-width: 640px)").matches;
    if (reduce || mobile) return;

    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-tilt-card]"));
    cards.forEach(function (card) {
      var target = card.querySelector(".hero__photo-wrap");
      var caption = card.querySelector(".tilted-card-caption");
      if (!target || !caption) return;

      var captionText = card.getAttribute("data-tilt-caption") || "";
      caption.textContent = captionText;

      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var offsetX = e.clientX - rect.left - rect.width / 2;
        var offsetY = e.clientY - rect.top - rect.height / 2;
        var rotateX = (offsetY / (rect.height / 2)) * -8;
        var rotateY = (offsetX / (rect.width / 2)) * 8;
        target.style.transform =
          "rotate(-1.5deg) rotateX(" + rotateX.toFixed(2) + "deg) rotateY(" + rotateY.toFixed(2) + "deg) scale(1.03)";

        caption.style.left = e.clientX - rect.left + "px";
        caption.style.top = e.clientY - rect.top + "px";
      });

      card.addEventListener("mouseenter", function () {
        card.classList.add("is-tilt-hover");
      });

      card.addEventListener("mouseleave", function () {
        card.classList.remove("is-tilt-hover");
        target.style.transform = "rotate(-1.5deg) rotateX(0deg) rotateY(0deg) scale(1)";
      });
    });
  };

  initTiltedCardEffect();

  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".site-nav__list a[href^='#']")
  );
  var sectionMap = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.length < 2) return null;
      var section = document.querySelector(id);
      if (!section) return null;
      return { id: id, link: link, section: section };
    })
    .filter(Boolean);

  if (sectionMap.length) {
    var setActive = function (id) {
      sectionMap.forEach(function (item) {
        var active = item.id === id;
        item.link.classList.toggle("is-active", active);
        if (active) {
          item.link.setAttribute("aria-current", "page");
        } else {
          item.link.removeAttribute("aria-current");
        }
      });
    };

    setActive("#about");

    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var found = sectionMap.find(function (item) {
              return item.section === entry.target;
            });
            if (found) setActive(found.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.1 }
    );

    sectionMap.forEach(function (item) {
      navObserver.observe(item.section);
    });
  }

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var interactiveItems = Array.prototype.slice.call(
    document.querySelectorAll(".card, .review, .pricing")
  );

  if (interactiveItems.length && !prefersReducedMotion) {
    interactiveItems.forEach(function (item) {
      item.addEventListener("mousemove", function (e) {
        var rect = item.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        item.style.setProperty("--fx-x", x + "px");
        item.style.setProperty("--fx-y", y + "px");
      });

      item.addEventListener("mouseenter", function () {
        item.classList.add("is-fx-hover");
      });

      item.addEventListener("mouseleave", function () {
        item.classList.remove("is-fx-hover");
      });

      item.addEventListener("click", function (e) {
        var rect = item.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var size = Math.max(rect.width, rect.height) * 1.15;
        var ripple = document.createElement("span");
        ripple.className = "fx-ripple";
        ripple.style.left = x + "px";
        ripple.style.top = y + "px";
        ripple.style.width = size + "px";
        ripple.style.height = size + "px";
        item.appendChild(ripple);
        setTimeout(function () {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        }, 900);
      });
    });

    var spotlight = document.createElement("div");
    spotlight.className = "cursor-spotlight";
    document.body.appendChild(spotlight);

    var moveSpotlight = function (e) {
      spotlight.classList.add("is-active");
      spotlight.style.left = e.clientX + "px";
      spotlight.style.top = e.clientY + "px";
    };

    var hideSpotlight = function () {
      spotlight.classList.remove("is-active");
    };

    document.addEventListener("mousemove", moveSpotlight);
    document.addEventListener("mouseleave", hideSpotlight);
  }

  var revealTargets = document.querySelectorAll(
    ".hero__content, .hero__media, .section .section__title, .section .section__intro, .card, .timeline__item, .pricing, .review, .contact-block__main"
  );

  if (revealTargets.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach(function (item, index) {
      item.classList.add("reveal");
      item.style.setProperty("--reveal-delay", (index % 5) * 70 + "ms");
    });

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    revealTargets.forEach(function (item) {
      revealObserver.observe(item);
    });
  }
})();
