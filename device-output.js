// One transport for the classic and Sessions players. The physical audio
// element remains available to the browser picker and the system audio mixer.
(() => {
  "use strict";
  const local = document.getElementById("audio");
  if (!local) return;
  const media = new EventTarget();
  const emit = name => media.dispatchEvent(new Event(name));
  function refresh() {
    const slider = document.getElementById("volume");
    if (slider) slider.value = String(session ? volume : local.volume);
    document.dispatchEvent(new Event("xotiic:output"));
  }
  const say = text => window.XotiicPlayer?.showToast(text);
  const track = () => window.XotiicPlayer?.getCurrentTrack();
  const absolute = path => new URL(path, document.baseURI).href;
  const nativeRoute = () => ["connecting", "connected"].includes(local.remote?.state) ||
    local.webkitCurrentPlaybackTargetIsWireless === true;
  let ctx, session, receiver, ticker, sdkTimer, busy = false, sdk = "idle", error = "";
  let position = 0, duration = 0, volume = 1, paused = true, ended = false;
  let sessionReady, generation = 0, source = "", loading = false, pendingSeek = null;
  let desired = false, initial = false;
  const events = "play playing pause timeupdate waiting stalled canplay error loadedmetadata durationchange ended loadstart emptied seeking seeked".split(" ");
  for (const type of events) local.addEventListener(type, () => {
    if (!session) emit(type);
  });
  const pauseState = value => {
    if (paused === value) return;
    paused = value;
    emit(value ? "pause" : "play");
    if (!value) emit("playing");
  };
  async function withTimeout(promise, ms) {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error("Receiver timeout")), ms);
      })]);
    } finally { clearTimeout(timer); }
  }
  function detach() {
    generation++;
    receiver?.removeUpdateListener(watch);
    receiver = null;
    clearInterval(ticker);
    loading = false;
    pendingSeek = null;
  }
  function sample() {
    if (!receiver || pendingSeek !== null || ended) return;
    const value = receiver.getEstimatedTime();
    if (Number.isFinite(value)) position = Math.max(0, value);
    emit("timeupdate");
  }
  function watch(alive) {
    if (!receiver) return;
    const state = receiver.playerState;
    if (state === "IDLE" || !alive) {
      const reason = receiver.idleReason;
      detach();
      desired = false;
      pauseState(true);
      ended = reason === "FINISHED";
      if (ended) emit("ended");
      else if (reason === "ERROR") leave(true, false, "The TV could not play this song.");
      else leave(false, false, "Cast playback stopped.");
      return;
    }
    if (state === "BUFFERING" || state === "LOADING") emit("waiting");
    if (state === "PLAYING" || state === "PAUSED") {
      pauseState(state === "PAUSED");
      if (!paused) emit("canplay");
    }
    sample();
  }
  function leave(stop, playHere, message) {
    if (!session) return;
    sample();
    const target = session, at = position, url = source;
    detach();
    session = null;
    busy = initial = false;
    error = message || "";
    if (stop && ctx.getCurrentSession() === target) {
      try { ctx.endCurrentSession(true); } catch {
        playHere = false;
        message = "Check whether the TV is still playing before resuming here.";
      }
    }
    if (local.src !== url) { local.src = url; local.load(); }
    if (Number.isFinite(at)) local.currentTime = at;
    emit("pause");
    emit("timeupdate");
    emit("canplay");
    refresh();
    if (message) say(message);
    if (playHere && !nativeRoute()) local.play().catch(() => say("Tap Play to resume here."));
  }
  function command(name, data = null) {
    const item = receiver;
    if (!item) return Promise.resolve();
    return new Promise(resolve => {
      const failed = () => {
        if (item === receiver) {
          pendingSeek = null;
          say("The TV did not accept this control. Try again.");
          watch(true);
        }
        resolve();
      };
      try {
        item[name](data, () => {
          if (item === receiver) {
            if (name === "seek") { pendingSeek = null; emit("seeked"); }
            watch(true);
          }
          resolve();
        }, failed);
      } catch { failed(); }
    });
  }
  function seek(value) {
    position = Math.max(0, Math.min(Number(value) || 0, duration || Infinity));
    if (!receiver) { if (loading) pendingSeek = position; return; }
    emit("seeking");
    const data = new chrome.cast.media.SeekRequest();
    data.currentTime = pendingSeek = position;
    command("seek", data);
  }
  async function send() {
    if (!session || loading) return;
    const song = track(), id = ++generation;
    loading = true;
    ended = false;
    emit("loadstart");
    const startPlaying = desired;
    try {
      if (!song || !source.startsWith("https:") || source !== absolute(song.audio)) throw Error("Missing published media");
      const api = chrome.cast.media;
      const info = new api.MediaInfo(source, "audio/mpeg");
      info.streamType = api.StreamType.BUFFERED;
      info.duration = song.duration;
      const meta = info.metadata = new api.MusicTrackMediaMetadata();
      meta.title = song.title;
      meta.artist = song.artist;
      meta.albumName = song.album || "Xotiic Music";
      if (song.cover) meta.images = [new chrome.cast.Image(absolute(song.cover))];
      const req = new api.LoadRequest(info);
      req.currentTime = position;
      req.autoplay = startPlaying;
      await withTimeout(session.loadMedia(req), 20000);
      if (id !== generation) return;
      const item = session.getMediaSession();
      if (!item || item.media?.contentId !== source) throw Error("Missing Cast media");
      receiver = item;
      duration = item.media.duration || song.duration;
      loading = initial = busy = false;
      item.addUpdateListener(watch);
      ticker = setInterval(sample, 500);
      emit("loadedmetadata");
      emit("canplay");
      if (pendingSeek !== null) seek(pendingSeek);
      if (desired !== startPlaying) command(desired ? "play" : "pause");
      watch(true);
      refresh();
    } catch {
      if (id !== generation) return;
      const resumeHere = initial && desired;
      leave(true, resumeHere, "Cast could not load this song. Check that the TV can reach Xotiic Music.");
    }
  }
  Object.defineProperties(media, {
    src: {
      get: () => session ? source : local.src,
      set(value) {
        if (!session) { local.src = value; return; }
        detach();
        source = absolute(value);
        duration = track()?.duration || 0;
        position = 0;
        ended = desired = initial = false;
        pauseState(true);
      }
    },
    paused: {get: () => session ? paused : local.paused},
    ended: {get: () => session ? ended : local.ended},
    readyState: {get: () => session ? (receiver ? 4 : 0) : local.readyState},
    playbackRate: {get: () => session ? 1 : local.playbackRate},
    duration: {get: () => session ? duration : local.duration},
    currentTime: {
      get: () => session ? position : local.currentTime,
      set(value) { if (session) seek(value); else local.currentTime = value; }
    },
    volume: {
      get: () => session ? volume : local.volume,
      set(value) {
        if (!session) { local.volume = value; return; }
        volume = value;
        session.setVolume(value).catch(() => say("Use the TV volume controls."));
      }
    }
  });
  media.load = () => {
    if (!session) return local.load();
    // Let setTrack finish updating the catalogue/queue and its autoplay flag.
    const id = generation;
    queueMicrotask(() => { if (session && generation === id && !receiver) send(); });
  };
  media.play = () => {
    if (!session) return local.play();
    desired = true;
    if (ended) position = 0;
    return receiver ? command("play") : send();
  };
  media.pause = () => {
    if (!session) return local.pause();
    desired = false;
    if (receiver) command("pause");
  };

  function initCast(ok) {
    clearTimeout(sdkTimer);
    if (ctx) return;
    try {
      if (!ok) throw Error();
      const api = window.cast.framework;
      const context = api.CastContext.getInstance();
      context.setOptions({
        receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.PAGE_SCOPED,
        resumeSavedSession: false
      });
      context.addEventListener(api.CastContextEventType.SESSION_STATE_CHANGED, event => {
        if (event.sessionState === api.SessionState.SESSION_STARTED)
          sessionReady?.(event.session || context.getCurrentSession());
        if (event.sessionState === api.SessionState.SESSION_ENDED && session &&
            (!event.session || event.session === session)) leave(false, false, "Disconnected. Tap Play to resume here.");
        refresh();
      });
      context.addEventListener(api.CastContextEventType.CAST_STATE_CHANGED, refresh);
      ctx = context;
      sdk = "ready";
      error = "";
    } catch { sdk = "unavailable"; }
    refresh();
  }
  function prepare() {
    if (sdk !== "idle") return;
    if (!window.isSecureContext || location.protocol !== "https:") { sdk = "unavailable"; refresh(); return; }
    if (window.cast?.framework && window.chrome?.cast?.isAvailable) return initCast(true);
    sdk = "loading";
    window.__onGCastApiAvailable = initCast;
    const script = document.createElement("script");
    script.src = "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
    script.onerror = () => initCast(false);
    sdkTimer = setTimeout(() => initCast(false), 12000);
    document.head.append(script);
    refresh();
  }
  async function connect() {
    if (!ctx || busy || session || nativeRoute() || !track()) return;
    busy = true;
    error = "";
    refresh();
    try {
      const started = new Promise(resolve => { sessionReady = resolve; });
      await ctx.requestSession();
      const chosen = ctx.getCurrentSession() || await withTimeout(started, 8000);
      if (!chosen || nativeRoute()) return;
      const song = track();
      if (!song) return;
      initial = true;
      position = local.ended ? 0 : local.currentTime || 0;
      duration = song.duration;
      desired = !local.paused;
      source = absolute(song.audio);
      volume = chosen.getVolume?.() ?? local.volume;
      ended = false;
      paused = true;
      session = chosen;
      local.pause();
      emit("pause");
      await send();
    } catch (e) {
      if (session) leave(true, false, "Could not start Chromecast.");
      else if (!/cancel|abort/i.test(String(e?.code || e?.name || e)))
        error = "Could not connect. Check your Wi-Fi and try again.";
    } finally { sessionReady = null; busy = false; refresh(); }
  }
  window.XotiicOutput = Object.freeze({
    media, prepare, connect,
    disconnect: () => leave(true, !paused, ""),
    state: () => ({
      sdk, busy, error, active: !!session, native: nativeRoute(),
      name: session?.getCastDevice()?.friendlyName || "Chromecast",
      none: !!ctx && ctx.getCastState() === window.cast.framework.CastState.NO_DEVICES_AVAILABLE
    })
  });
})();
