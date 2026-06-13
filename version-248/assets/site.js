(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function setupMenu() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var menu = document.querySelector("[data-mobile-menu]");
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener("click", function () {
            menu.classList.toggle("is-open");
            document.body.classList.toggle("menu-open", menu.classList.contains("is-open"));
        });
    }

    function setupHero() {
        var slider = document.querySelector("[data-hero-slider]");
        if (!slider) {
            return;
        }
        var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
        if (slides.length < 2) {
            return;
        }
        var index = 0;
        var timer;

        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("is-active", i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("is-active", i === index);
            });
        }

        function start() {
            stop();
            timer = setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                clearInterval(timer);
            }
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                var next = parseInt(dot.getAttribute("data-hero-dot"), 10) || 0;
                show(next);
                start();
            });
        });
        slider.addEventListener("mouseenter", stop);
        slider.addEventListener("mouseleave", start);
        start();
    }

    function movieMatches(movie, query) {
        if (!query) {
            return true;
        }
        var text = [
            movie.title,
            movie.region,
            movie.type,
            movie.year,
            movie.genre,
            movie.tags,
            movie.oneLine
        ].join(" ");
        return normalize(text).indexOf(query) !== -1;
    }

    function renderSearchItem(movie) {
        return [
            '<a class="search-item" href="' + movie.url + '">',
            '<img src="' + movie.cover + '" alt="' + movie.title.replace(/"/g, "&quot;") + '">',
            '<span><strong>' + movie.title + '</strong><span>' + movie.year + ' · ' + movie.region + ' · ' + movie.type + '</span></span>',
            '</a>'
        ].join("");
    }

    function setupQuickSearch() {
        var form = document.querySelector("[data-quick-search]");
        if (!form || !window.SITE_MOVIES) {
            return;
        }
        var input = form.querySelector("input[name='q']");
        var panel = form.querySelector("[data-search-panel]");
        if (!input || !panel) {
            return;
        }

        function update() {
            var query = normalize(input.value);
            if (!query) {
                panel.classList.remove("is-open");
                panel.innerHTML = "";
                return;
            }
            var results = window.SITE_MOVIES.filter(function (movie) {
                return movieMatches(movie, query);
            }).slice(0, 6);
            if (!results.length) {
                panel.innerHTML = '<div class="search-item"><span><strong>暂无匹配内容</strong><span>换个关键词继续搜索</span></span></div>';
            } else {
                panel.innerHTML = results.map(renderSearchItem).join("");
            }
            panel.classList.add("is-open");
        }

        input.addEventListener("input", update);
        input.addEventListener("focus", update);
        document.addEventListener("click", function (event) {
            if (!form.contains(event.target)) {
                panel.classList.remove("is-open");
            }
        });
    }

    function setupCardFilters() {
        var area = document.querySelector("[data-filter-area]");
        var list = document.querySelector("[data-card-list]");
        if (!area || !list) {
            return;
        }
        var search = area.querySelector("[data-card-search]");
        var type = area.querySelector("[data-card-type]");
        var year = area.querySelector("[data-card-year]");
        var cards = Array.prototype.slice.call(list.querySelectorAll("[data-movie-card]"));
        var empty = document.querySelector("[data-empty-state]");

        function apply() {
            var query = normalize(search && search.value);
            var typeValue = normalize(type && type.value);
            var yearValue = normalize(year && year.value);
            var visible = 0;
            cards.forEach(function (card) {
                var text = normalize([
                    card.getAttribute("data-title"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-tags")
                ].join(" "));
                var ok = true;
                if (query && text.indexOf(query) === -1) {
                    ok = false;
                }
                if (typeValue && normalize(card.getAttribute("data-type")).indexOf(typeValue) === -1) {
                    ok = false;
                }
                if (yearValue && normalize(card.getAttribute("data-year-group")) !== yearValue) {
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

        [search, type, year].forEach(function (control) {
            if (control) {
                control.addEventListener("input", apply);
                control.addEventListener("change", apply);
            }
        });
        apply();
    }

    function setupSearchPage() {
        var page = document.querySelector("[data-search-page]");
        if (!page || !window.SITE_MOVIES) {
            return;
        }
        var form = page.querySelector(".search-form");
        var input = form.querySelector("input[name='q']");
        var results = page.querySelector("[data-search-results]");

        function card(movie) {
            return [
                '<article class="movie-card compact">',
                '<a class="poster-link" href="' + movie.url + '">',
                '<img src="' + movie.cover + '" alt="' + movie.title.replace(/"/g, "&quot;") + '" loading="lazy">',
                '<span class="poster-glow"></span><span class="play-badge">▶</span>',
                '</a>',
                '<div class="card-body">',
                '<div class="meta-row"><span>' + movie.year + '</span><span>' + movie.region + '</span><span>' + movie.type + '</span></div>',
                '<h3><a href="' + movie.url + '">' + movie.title + '</a></h3>',
                '<p>' + movie.oneLine + '</p>',
                '</div>',
                '</article>'
            ].join("");
        }

        function render(query) {
            var normalized = normalize(query);
            var matched = window.SITE_MOVIES.filter(function (movie) {
                return movieMatches(movie, normalized);
            }).slice(0, 72);
            if (!matched.length) {
                results.innerHTML = '<p class="empty-state is-visible">暂无匹配内容</p>';
            } else {
                results.innerHTML = matched.map(card).join("");
            }
        }

        var params = new URLSearchParams(window.location.search);
        var initial = params.get("q") || "";
        input.value = initial;
        if (initial) {
            render(initial);
        }
        input.addEventListener("input", function () {
            render(input.value);
        });
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            render(input.value);
        });
    }

    ready(function () {
        setupMenu();
        setupHero();
        setupQuickSearch();
        setupCardFilters();
        setupSearchPage();
    });
})();
