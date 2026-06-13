(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
      return;
    }
    document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var toggle = document.querySelector('[data-menu-toggle]');
    var panel = document.querySelector('[data-mobile-panel]');

    if (toggle && panel) {
      toggle.addEventListener('click', function () {
        panel.classList.toggle('open');
      });
    }

    var hero = document.querySelector('[data-hero]');
    if (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
      var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
      var index = 0;

      function show(next) {
        index = next;
        slides.forEach(function (slide, i) {
          slide.classList.toggle('active', i === index);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle('active', i === index);
        });
      }

      dots.forEach(function (dot, i) {
        dot.addEventListener('click', function () {
          show(i);
        });
      });

      if (slides.length > 1) {
        window.setInterval(function () {
          show((index + 1) % slides.length);
        }, 5200);
      }
    }

    var searchForm = document.querySelector('[data-search-form]');
    var resultBox = document.querySelector('[data-search-results]');

    if (searchForm && resultBox && Array.isArray(window.SITE_MOVIES)) {
      function renderResults(event) {
        if (event) {
          event.preventDefault();
        }

        var keyword = (searchForm.querySelector('[data-search-input]').value || '').trim().toLowerCase();
        var category = searchForm.querySelector('[data-search-category]').value;
        var year = searchForm.querySelector('[data-search-year]').value;

        var results = window.SITE_MOVIES.filter(function (movie) {
          var text = [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.categoryName].join(' ').toLowerCase();
          var matchedKeyword = keyword === '' || text.indexOf(keyword) !== -1;
          var matchedCategory = category === '' || movie.category === category;
          var matchedYear = year === '' || movie.year === year;
          return matchedKeyword && matchedCategory && matchedYear;
        }).slice(0, 60);

        if (keyword === '' && category === '' && year === '') {
          resultBox.classList.remove('active');
          resultBox.innerHTML = '';
          return;
        }

        resultBox.classList.add('active');
        resultBox.innerHTML = results.map(function (movie) {
          return [
            '<a class="search-result-card" href="./' + movie.file + '">',
            '<img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '">',
            '<span>',
            '<strong>' + escapeHtml(movie.title) + '</strong>',
            '<span>' + escapeHtml(movie.year + ' · ' + movie.region + ' · ' + movie.genre) + '</span>',
            '<span>' + escapeHtml(movie.categoryName) + '</span>',
            '</span>',
            '</a>'
          ].join('');
        }).join('');
      }

      function escapeHtml(text) {
        return String(text).replace(/[&<>"']/g, function (char) {
          return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
          }[char];
        });
      }

      searchForm.addEventListener('submit', renderResults);
      searchForm.querySelector('[data-search-input]').addEventListener('input', renderResults);
      searchForm.querySelector('[data-search-category]').addEventListener('change', renderResults);
      searchForm.querySelector('[data-search-year]').addEventListener('change', renderResults);
    }
  });
})();
