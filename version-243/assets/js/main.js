document.addEventListener('DOMContentLoaded', function () {
    var menuButton = document.querySelector('.menu-toggle');
    var mobileNav = document.querySelector('.mobile-nav');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', function () {
            var opened = mobileNav.classList.toggle('is-open');
            document.body.classList.toggle('nav-open', opened);
            menuButton.setAttribute('aria-expanded', opened ? 'true' : 'false');
        });
    }

    var hero = document.querySelector('[data-hero]');

    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var index = 0;
        var timer = null;

        function showSlide(nextIndex) {
            if (!slides.length) {
                return;
            }

            index = (nextIndex + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === index);
            });

            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === index);
            });
        }

        function restart() {
            window.clearInterval(timer);
            timer = window.setInterval(function () {
                showSlide(index + 1);
            }, 5200);
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                showSlide(dotIndex);
                restart();
            });
        });

        if (prev) {
            prev.addEventListener('click', function () {
                showSlide(index - 1);
                restart();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                showSlide(index + 1);
                restart();
            });
        }

        showSlide(0);
        restart();
    }

    var params = new URLSearchParams(window.location.search);
    var queryValue = params.get('q') || '';
    var searchInputs = Array.prototype.slice.call(document.querySelectorAll('[data-card-search]'));
    var typeFilters = Array.prototype.slice.call(document.querySelectorAll('[data-type-filter]'));
    var yearFilters = Array.prototype.slice.call(document.querySelectorAll('[data-year-filter]'));
    var resetButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-reset]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card, .rank-row'));
    var noResult = document.querySelector('[data-no-result]');

    searchInputs.forEach(function (input) {
        if (queryValue) {
            input.value = queryValue;
        }
    });

    function normalize(text) {
        return String(text || '').toLowerCase().trim();
    }

    function currentSearch() {
        var activeInput = searchInputs.find(function (input) {
            return input.value.trim();
        });
        return activeInput ? normalize(activeInput.value) : '';
    }

    function currentValue(filters) {
        var active = filters.find(function (item) {
            return item.value;
        });
        return active ? active.value : '';
    }

    function applyFilters() {
        var term = currentSearch();
        var typeValue = currentValue(typeFilters);
        var yearValue = currentValue(yearFilters);
        var visible = 0;

        cards.forEach(function (card) {
            var text = normalize(card.getAttribute('data-search'));
            var type = card.getAttribute('data-type') || '';
            var year = card.getAttribute('data-year') || '';
            var matched = true;

            if (term && text.indexOf(term) === -1) {
                matched = false;
            }

            if (typeValue && type !== typeValue) {
                matched = false;
            }

            if (yearValue && year !== yearValue) {
                matched = false;
            }

            card.style.display = matched ? '' : 'none';

            if (matched) {
                visible += 1;
            }
        });

        if (noResult) {
            noResult.style.display = visible ? 'none' : 'block';
        }
    }

    searchInputs.forEach(function (input) {
        input.addEventListener('input', applyFilters);
    });

    typeFilters.concat(yearFilters).forEach(function (filter) {
        filter.addEventListener('change', applyFilters);
    });

    resetButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            searchInputs.forEach(function (input) {
                input.value = '';
            });
            typeFilters.concat(yearFilters).forEach(function (filter) {
                filter.value = '';
            });
            applyFilters();
        });
    });

    document.querySelectorAll('[data-search-form]').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var target = form.getAttribute('data-search-target');
            var input = form.querySelector('[data-card-search]');
            var value = input ? input.value.trim() : '';

            if (target && value) {
                window.location.href = target + '?q=' + encodeURIComponent(value);
                return;
            }

            applyFilters();
        });
    });

    if (cards.length) {
        applyFilters();
    }
});
