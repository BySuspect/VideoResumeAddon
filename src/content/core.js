/*
 * Video Resume — siteden bağımsız çekirdek.
 *
 * Her site bir "adaptör" sağlar; çekirdek oynatma süresini periyodik olarak
 * kaydeder ve aynı video tekrar açıldığında kayıtlı konuma atlar.
 *
 * Adaptör arayüzü (? = isteğe bağlı):
 *   site                    : string   — depolama anahtarı ön eki ("youtube")
 *   getVideoElement()       : HTMLVideoElement | null
 *   getVideoId()            : string | null — oynatıcıda GERÇEKTEN yüklü olan videonun kimliği;
 *                             video henüz yüklenmediyse / takip edilmemesi gerekiyorsa null
 *   isAdPlaying()           : boolean
 *   hasExplicitStartTime()  : boolean — URL'de ?t= gibi bir başlangıç zamanı varsa true
 *   getTitle()              : string
 *   getUrl()                : string — popup'tan videoyu tekrar açmak için
 *   isLive?()               : boolean
 *   getCurrentTime?()       : number
 *   getDuration?()          : number
 *   seekTo?(seconds)        : void
 *   onNavigate?(callback)   : SPA sayfa geçişlerinde callback çağırır
 */
(() => {
  'use strict';

  const NS = (globalThis.VideoResume = globalThis.VideoResume || {});
  if (NS.ResumeTracker) return;
  const Settings = NS.settings;
  const i18n = NS.i18n;

  const SAVE_INTERVAL_MS = 3000; // en sık kaydetme aralığı
  const TICK_MS = 1000;
  const MIN_RESUME_TIME = 5; // ilk 5 saniye kaydedilmez
  const END_MARGIN_SEC = 20; // bitişe bu kadar kala "izlendi" sayılır
  const END_RATIO = 0.97;
  const RECHECK_DELAY_MS = 1500; // sitenin kendi atlamasını ezmek için ikinci kontrol

  const store = {
    async get(site, id) {
      const key = Settings.entryKey(site, id);
      const res = await browser.storage.local.get(key);
      return res[key] || null;
    },
    set(site, id, data) {
      return browser.storage.local.set({ [Settings.entryKey(site, id)]: data });
    },
    remove(site, id) {
      return browser.storage.local.remove(Settings.entryKey(site, id));
    },
  };

  function formatTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  function isNearEnd(time, duration) {
    return time >= duration - END_MARGIN_SEC || time / duration >= END_RATIO;
  }

  /* ---------- Bildirim (toast) ---------- */

  let toastEl = null;
  let toastTimer = null;

  function showToast(text, actionLabel, onAction) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.setAttribute('role', 'status');
      Object.assign(toastEl.style, {
        position: 'fixed',
        left: '50%',
        bottom: '32px',
        transform: 'translateX(-50%) translateY(12px)',
        zIndex: '2147483647',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '10px 16px',
        borderRadius: '10px',
        background: 'rgba(20, 20, 20, 0.92)',
        color: '#fff',
        font: '500 14px/1.4 system-ui, sans-serif',
        boxShadow: '0 6px 24px rgba(0,0,0,.35)',
        opacity: '0',
        transition: 'opacity .2s ease, transform .2s ease',
        pointerEvents: 'auto',
      });
      document.documentElement.appendChild(toastEl);
    }

    toastEl.replaceChildren();
    const label = document.createElement('span');
    label.textContent = text;
    toastEl.appendChild(label);

    if (actionLabel && onAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      Object.assign(btn.style, {
        all: 'unset',
        cursor: 'pointer',
        color: '#ff8a8d',
        fontWeight: '600',
      });
      btn.addEventListener('click', () => {
        onAction();
        hideToast();
      });
      toastEl.appendChild(btn);
    }

    requestAnimationFrame(() => {
      toastEl.style.opacity = '1';
      toastEl.style.transform = 'translateX(-50%) translateY(0)';
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }

  function hideToast() {
    if (!toastEl) return;
    toastEl.style.opacity = '0';
    toastEl.style.transform = 'translateX(-50%) translateY(12px)';
  }

  /* ---------- Takipçi ---------- */

  class ResumeTracker {
    constructor(adapter) {
      this.a = adapter;
      this.video = null;
      this.videoId = null;
      // idle: takip edilen video yok | pending: geri yükleme bekleniyor
      // restoring: geri yükleme sürüyor | ready: kayıt yapılabilir
      this.state = 'idle';
      this.lastSaveAt = 0;
      this.lastSavedTime = -1;
      this.settings = Settings.DEFAULTS;
      this.limitCheckedFor = null; // limitlerin en son uygulandığı video
      this.onMediaEvent = this.onMediaEvent.bind(this);
    }

    async start() {
      this.settings = await Settings.load();
      i18n.setLanguage(this.settings.language);
      Settings.onChange((s) => {
        this.settings = s;
        i18n.setLanguage(s.language);
        this.limitCheckedFor = null;
      });

      if (this.a.onNavigate) this.a.onNavigate(() => this.tick());
      setInterval(() => this.tick(), TICK_MS);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.save(true);
      });
      window.addEventListener('pagehide', () => this.save(true));

      this.tick();
    }

    /* Medya yardımcıları: adaptör API'si varsa onu, yoksa <video>'yu kullan */
    currentTime() {
      const t = this.a.getCurrentTime ? this.a.getCurrentTime() : undefined;
      return Number.isFinite(t) ? t : this.video ? this.video.currentTime : NaN;
    }
    duration() {
      const d = this.a.getDuration ? this.a.getDuration() : undefined;
      return Number.isFinite(d) && d > 0 ? d : this.video ? this.video.duration : NaN;
    }
    seek(seconds) {
      if (this.a.seekTo) this.a.seekTo(seconds);
      else if (this.video) this.video.currentTime = seconds;
    }

    bindVideo(video) {
      const events = ['pause', 'seeked', 'loadedmetadata', 'durationchange', 'playing'];
      if (this.video) events.forEach((e) => this.video.removeEventListener(e, this.onMediaEvent));
      this.video = video;
      if (video) events.forEach((e) => video.addEventListener(e, this.onMediaEvent));
    }

    onMediaEvent(e) {
      if (e.type === 'pause' || e.type === 'seeked') this.save(true);
      else this.tick();
    }

    tick() {
      const video = this.a.getVideoElement();
      if (video !== this.video) this.bindVideo(video);

      const id = this.a.getVideoId();
      if (id !== this.videoId) {
        this.videoId = id;
        this.state = id ? 'pending' : 'idle';
        this.lastSaveAt = 0;
        this.lastSavedTime = -1;
      }

      if (this.state === 'pending') this.tryRestore();
      else if (this.state === 'ready') this.save(false);
    }

    async tryRestore() {
      if (!this.video || this.a.isAdPlaying()) return;
      if (this.a.isLive && this.a.isLive()) return; // canlı yayınlar takip edilmez
      const dur = this.duration();
      if (!Number.isFinite(dur) || dur <= 0) return; // henüz yüklenmedi

      const id = this.videoId;
      this.state = 'restoring';
      try {
        if (!this.settings.enabled || this.a.hasExplicitStartTime()) return;

        const saved = await store.get(this.a.site, id);
        if (id !== this.videoId || !saved) return;
        if (Settings.isExpired(saved, this.settings)) {
          store.remove(this.a.site, id).catch(() => {});
          return;
        }

        const target = saved.time;
        if (!(target >= MIN_RESUME_TIME) || isNearEnd(target, dur)) return;
        if (Math.abs(this.currentTime() - target) < 2) return;

        this.seek(target);
        showToast(i18n.t('toastResumed', { time: formatTime(target) }), i18n.t('toastRestart'), () =>
          this.seek(0)
        );

        // Bazı siteler (ör. YouTube geçmişi) kendi konumuna geri atlayabilir; bir kez daha kontrol et.
        setTimeout(() => {
          if (this.videoId !== id) return;
          if (this.currentTime() < target - 10) this.seek(target);
        }, RECHECK_DELAY_MS);
      } catch (err) {
        console.warn('[Video Resume] geri yükleme hatası:', err);
      } finally {
        if (id === this.videoId) {
          this.state = 'ready';
          this.lastSaveAt = Date.now(); // atlamanın oturmasına izin ver
        }
      }
    }

    save(force) {
      if (this.state !== 'ready' || !this.settings.enabled || !this.videoId || !this.video) return;
      if (this.a.isAdPlaying()) return;

      const now = Date.now();
      if (!force && now - this.lastSaveAt < SAVE_INTERVAL_MS) return;

      const t = this.currentTime();
      const d = this.duration();
      if (!Number.isFinite(t) || !Number.isFinite(d) || d <= 0) return;
      if (Math.abs(t - this.lastSavedTime) < 1) return; // değişiklik yok

      this.lastSaveAt = now;
      this.lastSavedTime = t;

      const site = this.a.site;
      const id = this.videoId;

      // Başa sarıldıysa ya da video bittiyse kaydı sil.
      if (t < MIN_RESUME_TIME || isNearEnd(t, d)) {
        store.remove(site, id).catch(() => {});
        return;
      }

      store
        .set(site, id, {
          site,
          id,
          time: Math.floor(t),
          duration: Math.floor(d),
          title: this.a.getTitle() || id,
          url: this.a.getUrl(),
          updatedAt: now,
        })
        .then(() => {
          // Yeni bir video eklendiğinde limit aşıldıysa en eski kaydı sil.
          if (this.limitCheckedFor === id) return;
          this.limitCheckedFor = id;
          return Settings.enforceLimits(this.settings);
        })
        .catch((err) => console.warn('[Video Resume] kayıt hatası:', err));
    }
  }

  NS.ResumeTracker = ResumeTracker;
  NS.formatTime = formatTime;
})();
