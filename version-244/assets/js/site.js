(function() {
    function setupMenu() {
        var toggle = document.querySelector(".menu-toggle");
        var nav = document.querySelector(".site-nav");
        if (!toggle || !nav) {
            return;
        }
        toggle.addEventListener("click", function() {
            var open = nav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }

    function setupHero() {
        var root = document.querySelector("[data-hero-carousel]");
        if (!root) {
            return;
        }
        var slides = Array.prototype.slice.call(root.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(root.querySelectorAll(".hero-dot"));
        var index = 0;
        var timer = null;

        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function(slide, i) {
                slide.classList.toggle("is-active", i === index);
            });
            dots.forEach(function(dot, i) {
                dot.classList.toggle("is-active", i === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function() {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function(dot, i) {
            dot.addEventListener("click", function() {
                show(i);
                start();
            });
        });

        root.addEventListener("mouseenter", stop);
        root.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function setupFilters() {
        var forms = Array.prototype.slice.call(document.querySelectorAll("[data-filter-root]"));
        forms.forEach(function(root) {
            var search = root.querySelector("[data-filter-search]");
            var type = root.querySelector("[data-filter-type]");
            var region = root.querySelector("[data-filter-region]");
            var year = root.querySelector("[data-filter-year]");
            var cards = Array.prototype.slice.call(root.querySelectorAll(".movie-card"));
            var empty = root.querySelector(".empty-state");

            function norm(value) {
                return String(value || "").toLowerCase().trim();
            }

            function apply() {
                var keyword = norm(search && search.value);
                var typeValue = norm(type && type.value);
                var regionValue = norm(region && region.value);
                var yearValue = norm(year && year.value);
                var visible = 0;

                cards.forEach(function(card) {
                    var text = norm([
                        card.getAttribute("data-title"),
                        card.getAttribute("data-region"),
                        card.getAttribute("data-type"),
                        card.getAttribute("data-year"),
                        card.getAttribute("data-genre")
                    ].join(" "));
                    var ok = true;

                    if (keyword && text.indexOf(keyword) === -1) {
                        ok = false;
                    }
                    if (typeValue && norm(card.getAttribute("data-type")).indexOf(typeValue) === -1) {
                        ok = false;
                    }
                    if (regionValue && norm(card.getAttribute("data-region")).indexOf(regionValue) === -1) {
                        ok = false;
                    }
                    if (yearValue && norm(card.getAttribute("data-year")) !== yearValue) {
                        ok = false;
                    }

                    card.style.display = ok ? "" : "none";
                    if (ok) {
                        visible += 1;
                    }
                });

                if (empty) {
                    empty.classList.toggle("is-visible", visible === 0);
                }
            }

            [search, type, region, year].forEach(function(control) {
                if (control) {
                    control.addEventListener("input", apply);
                    control.addEventListener("change", apply);
                }
            });
            apply();
        });
    }

    document.addEventListener("DOMContentLoaded", function() {
        setupMenu();
        setupHero();
        setupFilters();
    });
})();
