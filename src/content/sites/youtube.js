/*
 * Video Resume — YouTube adaptörü.
 *
 * YouTube tek sayfalık bir uygulama (SPA): sayfa yenilenmeden video değişir ve aynı
 * <video> öğesi yeniden kullanılır. Bu yüzden video kimliğini hem URL'den hem de
 * oynatıcının kendi API'sinden (#movie_player.getVideoData) okuyup ikisi eşleşene
 * kadar bekliyoruz; böylece eski videonun süresi yeni videoya yazılmıyor.
 *
 * Firefox'ta içerik betikleri sayfanın JS nesnelerine `wrappedJSObject` ile erişebilir.
 */
(() => {
  'use strict';

  const { ResumeTracker } = globalThis.VideoResume;

  function getPlayerElement() {
    return (
      document.querySelector('ytd-watch-flexy #movie_player') ||
      document.querySelector('#movie_player') ||
      document.querySelector('.html5-video-player')
    );
  }

  /** Sayfa tarafındaki oynatıcı API'si (yoksa null). */
  function getPlayerApi() {
    const el = getPlayerElement();
    if (!el) return null;
    return el.wrappedJSObject || el;
  }

  function callPlayer(method, ...args) {
    try {
      const p = getPlayerApi();
      if (p && typeof p[method] === 'function') return p[method](...args);
    } catch (_) {
      /* oynatıcı hazır değil */
    }
    return undefined;
  }

  /** URL'deki video kimliği — yalnızca normal izleme sayfaları (Shorts hariç). */
  function getUrlVideoId() {
    const { pathname, searchParams } = new URL(location.href);
    if (pathname === '/watch') return searchParams.get('v');
    const live = pathname.match(/^\/live\/([\w-]{11})/);
    return live ? live[1] : null;
  }

  function getPlayerVideoData() {
    const data = callPlayer('getVideoData');
    if (!data) return null;
    try {
      return { id: data.video_id, title: data.title, isLive: !!data.isLive };
    } catch (_) {
      return null;
    }
  }

  const youtubeAdapter = {
    site: 'youtube',

    getVideoElement() {
      const player = getPlayerElement();
      return (
        (player && player.querySelector('video.html5-main-video')) ||
        (player && player.querySelector('video')) ||
        null
      );
    },

    getVideoId() {
      const urlId = getUrlVideoId();
      if (!urlId) return null;
      const data = getPlayerVideoData();
      // Oynatıcı API'si yoksa URL'ye güven; varsa yeni video yüklenene kadar bekle.
      if (!data || !data.id) return urlId;
      return data.id === urlId ? urlId : null;
    },

    isAdPlaying() {
      const player = getPlayerElement();
      return !!player && (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting'));
    },

    isLive() {
      const data = getPlayerVideoData();
      return !!(data && data.isLive);
    },

    hasExplicitStartTime() {
      const params = new URL(location.href).searchParams;
      return params.has('t') || params.has('start') || params.has('time_continue');
    },

    getTitle() {
      const data = getPlayerVideoData();
      if (data && data.title) return data.title;
      return document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*-\s*YouTube$/, '');
    },

    getUrl() {
      const id = getUrlVideoId();
      return id ? `https://www.youtube.com/watch?v=${id}` : location.href;
    },

    getCurrentTime() {
      return callPlayer('getCurrentTime');
    },

    getDuration() {
      return callPlayer('getDuration');
    },

    seekTo(seconds) {
      const p = getPlayerApi();
      if (p && typeof p.seekTo === 'function') {
        callPlayer('seekTo', seconds, true);
      } else {
        const v = this.getVideoElement();
        if (v) v.currentTime = seconds;
      }
    },

    onNavigate(cb) {
      document.addEventListener('yt-navigate-finish', cb);
      document.addEventListener('yt-page-data-updated', cb);
      window.addEventListener('popstate', cb);
    },
  };

  new ResumeTracker(youtubeAdapter).start();
})();
