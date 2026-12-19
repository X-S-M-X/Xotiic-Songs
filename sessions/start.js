// Start exactly one listener engine after resolving the saved release.
// Each design shares the existing catalog, offline store and player extensions.
(async () => {
  const root = document.documentElement;
  const manifest = document.getElementById('listener-modules');
  const sources = Array.from(manifest.content.querySelectorAll('script'), tag => tag.src);
  const engine = sources.shift();
  const load = (src, style = false) => new Promise((resolve, reject) => {
    const tag = document.createElement(style ? 'link' : 'script');
    tag.onload = () => resolve(tag);
    tag.onerror = () => { tag.remove(); reject(new Error('Unavailable ' + src)); };
    if (style) { tag.rel = 'stylesheet'; tag.href = src; }
    else { tag.async = false; tag.src = src; }
    document.head.append(tag);
  });
  const restart = () => {
    const retry = document.createElement('button');
    retry.textContent = 'Player unavailable. Tap to retry';
    retry.onclick = () => location.reload();
    retry.style.cssText = 'position:fixed;top:12px;left:12px;padding:16px;z-index:99999;background:#fff;color:#111';
    document.body.append(retry);
  };
  try {
    const config = await window.XotiicRelease?.ready?.catch(() => null);
    if (['21.2.0','22.3.0'].includes(config?.activeVersion)) {
      let style;
      try {
        style = await load('./sessions/player.css?v=22.3.1', true);
        root.dataset.eclipse = '';
        for (let sheet = 0; sheet < 12; sheet++) {
          const file = new URL('./sessions/portraits-' + sheet + '.webp', document.baseURI);
          root.style.setProperty('--cast' + sheet, 'url("' + file.href + '")');
        }
        root.style.setProperty('--cast-will', 'url("' + new URL('./sessions/will-serfort.webp', document.baseURI).href + '")');
        const {banner,position} = config.branding;
        if (banner) {
          root.style.setProperty('--duo', 'url("' + new URL(banner + '?v=' + config.revision, document.baseURI).href + '")');
          root.style.setProperty('--banner-y', position + '%');
        }
        try {
          const response = await fetch('./sessions/profiles.json', {cache:'no-store',signal:AbortSignal.timeout(2200)});
          const custom = await response.json();
          if (Array.isArray(custom)) window.XDProfiles = custom;
        } catch { /* Built-in cast is always available. */ }
        await load('./sessions/player.js?v=22.3.7');
        if (!window.XotiicPlayer) throw new Error('Player failed to start');
      } catch (error) {
        if (window.XotiicPlayer) throw error;
        style?.remove();
        delete root.dataset.eclipse;
        console.warn('Returning to the original player.', error);
        await load(engine);
      }
    } else await load(engine);
    if (!window.XotiicPlayer) throw new Error('Player failed to start');
    await Promise.all(sources.map(src => load(src)));
  } catch (error) { console.error(error); restart(); }
})();
