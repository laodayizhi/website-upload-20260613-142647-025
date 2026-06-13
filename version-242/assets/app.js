(function() {
  function select(selector, root) {
    return (root || document).querySelector(selector);
  }

  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function initMobileMenu() {
    var button = select("[data-mobile-toggle]");
    var panel = select("[data-mobile-panel]");
    if (!button || !panel) return;
    button.addEventListener("click", function() {
      panel.classList.toggle("is-open");
    });
  }

  function initHero() {
    var hero = select("[data-hero]");
    if (!hero) return;
    var slides = selectAll(".hero-slide", hero);
    var dots = selectAll(".hero-dot", hero);
    var prev = select("[data-hero-prev]", hero);
    var next = select("[data-hero-next]", hero);
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach(function(slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function(dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function restart() {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(function() {
        show(current + 1);
      }, 5200);
    }

    if (prev) {
      prev.addEventListener("click", function() {
        show(current - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener("click", function() {
        show(current + 1);
        restart();
      });
    }

    dots.forEach(function(dot, i) {
      dot.addEventListener("click", function() {
        show(i);
        restart();
      });
    });

    show(0);
    restart();
  }

  function initSearch() {
    var searchInput = select("[data-search-input]");
    var typeSelect = select("[data-type-select]");
    var cards = selectAll("[data-movie-card]");
    var empty = select("[data-empty-message]");

    if (!cards.length || (!searchInput && !typeSelect)) return;

    function normalize(value) {
      return String(value || "").toLowerCase().trim();
    }

    function applyFilter() {
      var keyword = normalize(searchInput ? searchInput.value : "");
      var type = normalize(typeSelect ? typeSelect.value : "");
      var shown = 0;

      cards.forEach(function(card) {
        var content = normalize(card.getAttribute("data-search"));
        var cardType = normalize(card.getAttribute("data-type"));
        var okKeyword = !keyword || content.indexOf(keyword) !== -1;
        var okType = !type || cardType === type;
        var visible = okKeyword && okType;
        card.style.display = visible ? "" : "none";
        if (visible) shown += 1;
      });

      if (empty) {
        empty.style.display = shown ? "none" : "block";
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    if (typeSelect) {
      typeSelect.addEventListener("change", applyFilter);
    }

    applyFilter();
  }

  function initPlayer() {
    selectAll("[data-player]").forEach(function(player) {
      var video = select("video", player);
      var button = select("[data-play-button]", player);
      var source = player.getAttribute("data-source") || (video ? video.getAttribute("data-source") : "");

      if (!video || !source) return;

      function bindSource() {
        if (video.getAttribute("data-bound") === "true") return;
        video.setAttribute("data-bound", "true");

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = source;
          return;
        }

        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: false
          });
          hls.loadSource(source);
          hls.attachMedia(video);
          player._hls = hls;
          return;
        }

        video.src = source;
      }

      function play() {
        bindSource();
        player.classList.add("is-playing");
        var promise = video.play();
        if (promise && promise.catch) {
          promise.catch(function() {
            player.classList.remove("is-playing");
          });
        }
      }

      if (button) {
        button.addEventListener("click", function(event) {
          event.preventDefault();
          play();
        });
      }

      video.addEventListener("click", function() {
        if (video.paused) {
          play();
        } else {
          video.pause();
        }
      });

      video.addEventListener("play", function() {
        player.classList.add("is-playing");
      });

      video.addEventListener("pause", function() {
        if (!video.ended) {
          player.classList.remove("is-playing");
        }
      });

      video.addEventListener("ended", function() {
        player.classList.remove("is-playing");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function() {
    initMobileMenu();
    initHero();
    initSearch();
    initPlayer();
  });
})();
