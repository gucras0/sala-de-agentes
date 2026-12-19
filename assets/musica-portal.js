// Música do portal: cópia de referência, no isolado, do padrão de
// assets/musica.js da Sala (lido 19/12/2026, sem tocar na Sala ativa).
// Mesmo comportamento: UM player só (YouTube IFrame API), CD tocando
// sempre — autoplay mudo na abertura em player visível 200x200 no
// rodapé persistente, primeiro toque só desmuta (nunca recarrega),
// watchdog permanente retoma se pausar, shuffle/loop, faixa <2min
// pulada. Sem opt-in: carrega na abertura; só não toca se a pessoa
// pausar no botão. Na integração labs169, pode trocar este arquivo
// pelo assets/musica.js real da Sala (mesma assinatura createMusic).
export const PORTAL_PLAYLIST = 'OLAK5uy_loo9g5go1DV0dzWZta7rjRMWSqnDaHLiM';
export const MIN_TRACK_SECONDS = 120;

export function createMusic({ doc = document, win = window, playlist = PORTAL_PLAYLIST, bgMount = null, enabled: startEnabled = true } = {}) {
  const standalone = !!win.matchMedia?.('(display-mode: standalone)')?.matches || win.navigator?.standalone === true;
  let interacted = standalone || !!win.__interacted;

  const bg = doc.createElement('div'); bg.id = 'music-bg';
  bg.style.pointerEvents = 'none'; // toque passa à página: só desmuta, nunca pausa
  bg.title = "Rubik's Cube Human Rights — música de fundo";
  bg.setAttribute?.('role', 'region');
  bg.setAttribute?.('aria-label', "Música de fundo: Rubik's Cube Human Rights");
  (bgMount || doc.getElementById('credits-end') || doc.body)?.append(bg);

  let player = null, ready = false, playing = false, skips = 0, loaded = false;
  let wantSound = interacted, soundOn = false, watchdog = null;
  let enabled = startEnabled !== false; // sempre funcionando por padrão

  function confirmSound() {
    if (soundOn || !wantSound || !ready || !player) return;
    if (playing && player.isMuted?.() === false) {
      soundOn = true;
      for (const ev of ['pointerdown', 'keydown', 'click'])
        win.removeEventListener?.(ev, onInteract, { capture: true });
      // watchdog segue: se pausar depois, retoma com som
    }
  }
  function unmute() { // síncrono no gesto; repete até confirmar som tocando
    if (!ready || !player) return;
    player.unMute?.(); player.setVolume?.(100); player.playVideo();
    win.setTimeout?.(confirmSound, 400);
    win.setTimeout?.(confirmSound, 1200);
  }
  function ensurePlaying() { // nunca fica pausado (se ligada)
    if (!enabled || !ready || !player) return;
    const st = player.getPlayerState?.();
    playing = st === win.YT?.PlayerState?.PLAYING;
    if (playing || st === win.YT?.PlayerState?.BUFFERING) { confirmSound(); return; }
    if (wantSound) unmute();
    else { player.mute?.(); player.playVideo(); }
  }
  function startWatchdog() {
    if (watchdog) return;
    watchdog = win.setInterval?.(ensurePlaying, 1000);
  }
  function load() {
    if (loaded) return; loaded = true;
    const holder = doc.createElement('div'); holder.id = 'music-bg-player';
    holder.style.pointerEvents = 'none';
    bg.append(holder);
    const initPlayer = () => {
      player = new win.YT.Player('music-bg-player', {
        width: 200, height: 200,
        playerVars: { listType: 'playlist', list: playlist, autoplay: 1,
          mute: interacted ? 0 : 1, playsinline: 1, rel: 0, controls: 0,
          disablekb: 1, enablejsapi: 1, origin: win.location?.origin },
        events: {
          onReady: e => {
            ready = true;
            const fr = e?.target?.getIframe?.();
            if (fr) { fr.style.pointerEvents = 'none'; fr.setAttribute?.('allow', 'autoplay; encrypted-media; picture-in-picture'); fr.setAttribute?.('playsinline', ''); fr.title = "Rubik's Cube Human Rights — música de fundo"; fr.tabIndex = -1; fr.setAttribute?.('aria-hidden', 'true'); }
            player.setShuffle?.(true); player.setLoop?.(true);
            if (wantSound) unmute();
            else { player.mute?.(); player.playVideo(); }
            startWatchdog();
          },
          onStateChange: e => {
            playing = e.data === win.YT.PlayerState.PLAYING;
            const d = player?.getDuration?.() || 0;
            if (playing && d > 0 && d < MIN_TRACK_SECONDS && skips < 50) { skips++; player.nextVideo(); return; }
            if (playing && wantSound && !soundOn) unmute();
            if ([win.YT.PlayerState.PAUSED, win.YT.PlayerState.CUED, win.YT.PlayerState.UNSTARTED].includes(e.data))
              win.setTimeout?.(ensurePlaying, 300); // pausou: retoma
            confirmSound();
          },
        },
      });
    };
    if (win.YT?.Player) return initPlayer();
    const prev = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => { prev?.(); initPlayer(); };
    const s = doc.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    doc.head.append(s);
  }

  const onInteract = () => { if (!enabled) return; interacted = true; wantSound = true; load(); unmute(); startWatchdog(); };
  for (const ev of ['pointerdown', 'keydown', 'click'])
    win.addEventListener?.(ev, onInteract, { capture: true, passive: true });

  if (enabled) load(); // sempre tocando na abertura, sem opt-in
  return {
    load,
    setEnabled(on) {
      enabled = !!on;
      if (!enabled) { try { player?.pauseVideo?.(); } catch {} if (watchdog) { win.clearInterval?.(watchdog); watchdog = null; } }
      else { load(); startWatchdog(); ensurePlaying(); }
    },
    get enabled() { return enabled; },
    get loaded() { return loaded; },
    get ready() { return ready; },
    get playing() { return playing; },
    get soundOn() { return soundOn; },
  };
}
