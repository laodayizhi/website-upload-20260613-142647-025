(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
      return;
    }
    document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var shell = document.querySelector('.player-shell');
    if (!shell) {
      return;
    }

    var video = shell.querySelector('video');
    var button = shell.querySelector('.player-start');
    var source = shell.getAttribute('data-m3u8');
    var hls;
    var started = false;

    function beginPlayback() {
      if (!video || !source) {
        return;
      }

      if (button) {
        button.classList.add('is-hidden');
      }

      if (!started) {
        started = true;
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source;
          video.play().catch(function () {});
          return;
        }

        if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hls.loadSource(source);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
          hls.on(window.Hls.Events.ERROR, function (event, data) {
            if (data && data.fatal) {
              if (hls) {
                hls.destroy();
              }
              video.src = source;
              video.play().catch(function () {});
            }
          });
          return;
        }

        video.src = source;
      }

      video.play().catch(function () {});
    }

    if (button) {
      button.addEventListener('click', beginPlayback);
    }

    if (video) {
      video.addEventListener('click', function () {
        if (!started || video.paused) {
          beginPlayback();
        }
      });
    }

    window.addEventListener('beforeunload', function () {
      if (hls) {
        hls.destroy();
      }
    });
  });
})();
