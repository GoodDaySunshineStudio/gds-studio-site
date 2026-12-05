(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var masks = [];
  var cards = [];
  var lil = null;
  var pageBody = null;
  var maxProgress = 0;
  var ticking = false;
  var cardObserver = null;

  function prefersReduced() {
    return motionQuery.matches;
  }

  function setPath(progress) {
    var offset = String(1 - progress);
    for (var i = 0; i < masks.length; i++) {
      masks[i].style.strokeDasharray = "1";
      masks[i].style.strokeDashoffset = offset;
    }
  }

  function pathProgress() {
    var vh = window.innerHeight || 1;
    var maxScroll = (document.documentElement.scrollHeight || document.body.scrollHeight) - vh;
    if (maxScroll <= 0) return 1;
    // Finish a little before the very end so the last dots are on by the footer.
    return Math.max(0, Math.min(1, window.scrollY / (maxScroll * 0.88)));
  }

  function updatePath() {
    if (prefersReduced()) {
      maxProgress = 1;
      setPath(1);
      return;
    }
    var p = pathProgress();
    if (p > maxProgress) maxProgress = p;
    setPath(maxProgress);
  }

  function onScrollOrResize() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updatePath();
      ticking = false;
    });
  }

  function clearObserver() {
    if (cardObserver) {
      cardObserver.disconnect();
      cardObserver = null;
    }
  }

  function showAll() {
    document.documentElement.classList.add("reduce-motion");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.add("is-inview");
    }
    if (lil) lil.classList.add("is-inview");
    maxProgress = 1;
    setPath(1);
  }

  function observeCards() {
    clearObserver();
    document.documentElement.classList.remove("reduce-motion");
    if (!("IntersectionObserver" in window)) {
      showAll();
      return;
    }
    cardObserver = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("is-inview");
            cardObserver.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    for (var j = 0; j < cards.length; j++) {
      cards[j].style.setProperty("--delay", j * 70 + "ms");
      cardObserver.observe(cards[j]);
    }
    if (lil) cardObserver.observe(lil);
  }

  function applyMotionPreference() {
    if (prefersReduced()) {
      showAll();
    } else {
      observeCards();
      updatePath();
    }
  }

  function init() {
    masks = document.querySelectorAll(".guide-mask");
    cards = document.querySelectorAll(".card");
    lil = document.querySelector(".lil-peek");
    pageBody = document.querySelector(".page-body");

    for (var i = 0; i < masks.length; i++) {
      masks[i].setAttribute("pathLength", "1");
    }

    applyMotionPreference();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
  }

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", applyMotionPreference);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(applyMotionPreference);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
