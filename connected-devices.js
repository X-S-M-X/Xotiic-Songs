(() => {
  "use strict";

  const player = globalThis.XotiicPlayer;
  const audio = document.querySelector("#audio");
  const layer = document.querySelector("#devices-layer");
  if (!player || !audio || !layer) return;

  const $ = (selector) => document.querySelector(selector);
  const remote = audio.remote;
  const supportsRemote = Boolean(remote && typeof remote.prompt === "function");
  const supportsAirPlay = typeof audio.webkitShowPlaybackTargetPicker === "function";
  const supportsShare = typeof navigator.share === "function";
  let available = null;
  let availabilityWatchId = null;
  let copyResetTimer = 0;

  audio.disableRemotePlayback = false;

  const publicUrl = () => {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.pathname = url.pathname.replace(/index\.html$/i, "");
    return url.href;
  };

  const setPickerState = ({ state, badge, title, copy, action, disabled = false }) => {
    $("#device-status-card").dataset.state = state;
    $("#device-support-badge").lastChild.textContent = badge;
    $("#device-picker-title").textContent = title;
    $("#device-picker-copy").textContent = copy;
    const button = $("#device-picker-button");
    button.querySelector("span").textContent = action;
    button.disabled = disabled;
  };

  const update = () => {
    const connected = remote?.state === "connected" || audio.webkitCurrentPlaybackTargetIsWireless === true;
    const connecting = remote?.state === "connecting";

    if (connected) {
      setPickerState({
        state: "connected",
        badge: "CONNECTED",
        title: "Playing on another device",
        copy: "This player remains your controller. Use the button to change the target.",
        action: "Change playback device",
        disabled: !(supportsRemote || supportsAirPlay),
      });
    } else if (connecting) {
      setPickerState({
        state: "connecting",
        badge: "CONNECTING",
        title: "Connecting to your device",
        copy: "Keep XotiicDuck open while the browser completes the connection.",
        action: "Connecting",
        disabled: true,
      });
    } else if (supportsRemote && available === true) {
      setPickerState({
        state: "available",
        badge: "DEVICE FOUND",
        title: "A compatible player is nearby",
        copy: "Open the browser picker and choose where to send this song.",
        action: "Choose playback device",
      });
    } else if (supportsRemote && available === false) {
      setPickerState({
        state: "unavailable",
        badge: "NONE FOUND",
        title: "No compatible target found",
        copy: "Keep both devices on the same network, or use Share or Copy link below.",
        action: "No devices available",
        disabled: true,
      });
    } else if (supportsRemote) {
      setPickerState({
        state: "supported",
        badge: "SUPPORTED",
        title: "Browser device picker available",
        copy: "Your browser will decide which compatible playback targets it can show.",
        action: "Open device picker",
      });
    } else if (supportsAirPlay) {
      setPickerState({
        state: "supported",
        badge: "AIRPLAY READY",
        title: "AirPlay picker available",
        copy: "Safari can show nearby AirPlay targets from this button.",
        action: "Choose AirPlay device",
      });
    } else {
      setPickerState({
        state: "unsupported",
        badge: "LINK MODE",
        title: "Direct picker unavailable here",
        copy: "This browser cannot open a wireless player list. Share or copy the player link instead.",
        action: "Picker unavailable",
        disabled: true,
      });
    }

    $("#now-playing-devices").classList.toggle("is-connected", connected);
    $("#now-playing-devices-label").textContent = connected ? "Connected" : "Devices";
    renderRoutes();
  };

  const output = window.XotiicOutput;
  const castButton = $("#cast-action");
  const choose = $("#output-choose"), reset = $("#output-reset");
  const devices = navigator.mediaDevices;
  const canChoose = !!(devices?.selectAudioOutput && audio.setSinkId);
  const listBox = $("#output-list");
  let allowed = [];
  async function listOutputs() {
    if (canChoose || !audio.setSinkId || !devices?.enumerateDevices) return;
    try {
      const items = await devices.enumerateDevices();
      allowed = items.filter(d => d.kind === "audiooutput" && d.label && d.deviceId && d.deviceId !== "default");
      listBox.replaceChildren(new Option("Choose speaker…", ""), ...allowed.map(d => new Option(d.label, d.deviceId)));
      update();
    } catch { /* Use the phone or computer’s own output menu. */ }
  }
  let sinkLabel = "", routeMessage = "", choosing = false;
  const outputHelp = /Android/i.test(navigator.userAgent)
    ? "Pair in Bluetooth settings. While music plays, swipe down and use Media output to pick the speaker or headphones."
    : "Pair in Bluetooth settings, then choose the speaker or headphones in your system’s audio output menu.";
  function renderRoutes() {
    const route = output?.state();
    const other = !!(route?.active || route?.busy || route?.native);
    const explicit = !!audio.sinkId && audio.sinkId !== "default";
    $("#output-card").hidden = false;
    listBox.hidden = !allowed.length || explicit;
    listBox.disabled = choosing || other;
    choose.hidden = !canChoose || explicit;
    reset.hidden = !explicit || !audio.setSinkId;
    choose.disabled = reset.disabled = other || choosing;
    $("#output-copy").textContent = other ? "Disconnect remote playback to use local speakers." :
      routeMessage || (explicit ? "Selected output · " + (sinkLabel || "External speaker") :
      canChoose || allowed.length ? "Using the system output. You can choose another paired speaker or headphones." : outputHelp);
    if (!route) return;
    const { active, busy, native, sdk, none, name, error } = route;
    $("#cast-card").hidden = false;
    $("#cast-card").dataset.state = active ? "connected" : busy ? "connecting" : "available";
    $("#cast-title").textContent = active ? "Casting to " + name : "Google Cast";
    const ready = sdk === "ready";
    const pending = sdk === "idle" || sdk === "loading";
    $("#cast-copy").textContent = error || (native ? "Disconnect the browser device below before switching to Google Cast." :
      busy ? "Connecting to your receiver…" :
      active ? "Use the player to pause, seek or skip. Stop casting to bring the song back here." :
      pending ? "Checking Google Cast support…" :
      !ready ? "Cast is unavailable here. Try Chrome on Android or desktop, or use the browser picker below." :
      !player.getCurrentTrack() ? "Choose a song to cast." :
      none ? "No receivers found yet. Check Wi-Fi, local network permissions and the TV’s Cast settings." :
      "Send the music, title and cover to a Cast-enabled TV or speaker.");
    castButton.querySelector("span").textContent = busy ? "Connecting…" : active ? "Stop casting" :
      !ready && !pending ? "Cast unavailable" : "Choose Chromecast";
    castButton.disabled = choosing || native || busy || !ready || (!active && !player.getCurrentTrack());
    if (active || busy || choosing) $("#device-picker-button").disabled = true;
    if (active) {
      $("#now-playing-devices").classList.add("is-connected");
      $("#now-playing-devices-label").textContent = "Casting";
    }
    $("#device-status-card").hidden = active || busy;
  }

  async function selectOutput(useDefault, approved) {
    if (choosing || (useDefault ? reset : choose).disabled) return;
    choosing = true;
    routeMessage = "";
    update();
    try {
      const selected = useDefault ? {deviceId:"", label:""} : approved || await devices.selectAudioOutput();
      const route = output?.state();
      if (route?.native || route?.active || route?.busy) return;
      await audio.setSinkId(selected.deviceId);
      sinkLabel = selected.label || "";
      routeMessage = useDefault ? "Using your system’s audio output." : "";
    } catch (e) {
      routeMessage = e.name === "NotAllowedError" || e.name === "AbortError"
        ? "Output unchanged. " + outputHelp
        : "Unable to switch outputs here. " + outputHelp;
    } finally { choosing = false; update(); }
  }
  listBox.addEventListener("change", () => {
    const selected = allowed.find(d => d.deviceId === listBox.value);
    listBox.value = "";
    if (selected) selectOutput(false, selected);
  });
  choose.addEventListener("click", () => selectOutput(false));
  reset.addEventListener("click", () => selectOutput(true));
  devices?.addEventListener?.("devicechange", async () => {
    if (!layer.hidden) listOutputs();
    const id = audio.sinkId;
    if (!id || id === "default" || !devices.enumerateDevices) return;
    try {
      const list = await devices.enumerateDevices();
      if (audio.sinkId !== id || list.some(d => d.kind === "audiooutput" && d.deviceId === id)) return;
      if (!output?.state().active) audio.pause();
      routeMessage = "Selected output unavailable. Choose the system default or reconnect the device.";
      update();
    } catch { /* Some browsers restrict the device list. */ }
  });
  castButton.addEventListener("click", () => {
    if (!output || castButton.disabled) return;
    if (output.state().active) output.disconnect();
    else output.connect();
  });
  document.addEventListener("xotiic:output", update);
  document.addEventListener("xotiic:statechange", () => { if (!layer.hidden) update(); });

  const copyLink = async () => {
    const value = publicUrl();
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      const copied = document.execCommand("copy");
      input.remove();
      if (!copied) throw new Error("Copy is unavailable");
    }

    const label = $("#device-copy-link strong");
    label.textContent = "Link copied";
    clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => { label.textContent = "Copy player link"; }, 1800);
    player.showToast("Player link copied.");
  };

  const prompt = async () => {
    if (supportsRemote) {
      try {
        await remote.prompt();
      } catch (error) {
        if (error?.name === "AbortError" || error?.name === "NotAllowedError") return;
        player.showToast(error?.name === "InvalidStateError"
          ? "No compatible playback device is available."
          : "The browser could not open its device picker.");
      } finally {
        update();
      }
      return;
    }

    if (supportsAirPlay) {
      try { audio.webkitShowPlaybackTargetPicker(); }
      catch { player.showToast("AirPlay could not open from this browser."); }
    }
  };

  const shareLink = async () => {
    if (!supportsShare) {
      await copyLink();
      return;
    }
    try {
      await navigator.share({
        title: "XotiicDuck Music",
        text: "Open the XotiicDuck Music player on this device.",
        url: publicUrl(),
      });
    } catch (error) {
      if (error?.name !== "AbortError") player.showToast("Sharing is unavailable. Use Copy player link instead.");
    }
  };

  document.addEventListener("xotiic:devicesopen", () => {
    output?.prepare();
    listOutputs();
    $("#device-player-url").textContent = publicUrl().replace(/^https?:\/\//, "");
    $("#device-share-link").hidden = !supportsShare;
    $(".device-link-actions").classList.toggle("single-action", !supportsShare);
    update();
  });
  $("#device-picker-button")?.addEventListener("click", prompt);
  $("#device-share-link")?.addEventListener("click", shareLink);
  $("#device-copy-link")?.addEventListener("click", () => {
    copyLink().catch(() => player.showToast("Copy is blocked here. Select the address manually."));
  });

  for (const eventName of ["connecting", "connect", "disconnect"]) remote?.addEventListener?.(eventName, update);
  audio.addEventListener("webkitcurrentplaybacktargetiswirelesschanged", update);

  if (supportsRemote && typeof remote.watchAvailability === "function") {
    remote.watchAvailability((value) => {
      available = Boolean(value);
      update();
    }).then((id) => {
      availabilityWatchId = id;
    }).catch(() => {
      available = null;
      update();
    });
  }

  window.addEventListener("beforeunload", () => {
    if (availabilityWatchId === null) return;
    try {
      const cancellation = remote?.cancelWatchAvailability?.(availabilityWatchId);
      cancellation?.catch?.(() => undefined);
    } catch { /* The browser is already closing. */ }
  });

  $("#device-player-url").textContent = publicUrl().replace(/^https?:\/\//, "");
  $("#device-share-link").hidden = !supportsShare;
  $(".device-link-actions").classList.toggle("single-action", !supportsShare);
  update();
})();
