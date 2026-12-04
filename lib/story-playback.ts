type ScrollRange = { start: number; end: number };

export function attachStoryPlayback(
  controls: HTMLElement,
  range: () => ScrollRange | undefined,
  cancelSnap: () => void,
  setAmbientPaused: (paused: boolean) => void,
) {
  const tour = controls.querySelector<HTMLButtonElement>("[data-tour]")!;
  const ambient = controls.querySelector<HTMLButtonElement>("[data-ambient]")!;
  const duration = 48;
  let playing = false;
  let paused = false;
  let visible = true;
  let frame = 0;
  let lastFrame = 0;
  let position = 0;
  let stoppedAt: number | undefined;

  function updateControls() {
    tour.textContent = playing ? "Pausar recorrido" : "Reproducir recorrido";
    ambient.textContent = paused ? "Reanudar animaciones" : "Pausar animaciones";
  }

  function cancelFrame() {
    cancelAnimationFrame(frame);
    frame = lastFrame = 0;
  }

  function stop() {
    if (!playing) return;
    playing = false;
    stoppedAt = window.scrollY;
    cancelFrame();
    updateControls();
  }

  function seek(top: number) {
    position = top;
    window.scrollTo({ top, behavior: "instant" });
  }

  function schedule() {
    if (playing && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const bounds = range();
    if (!bounds || !visible || document.hidden) {
      lastFrame = 0;
      return;
    }
    if (lastFrame) {
      const step = Math.min((now - lastFrame) / 1000, 0.05) * (bounds.end - bounds.start) / duration;
      seek(Math.min(bounds.end, position + step));
    }
    lastFrame = now;
    if (position >= bounds.end) stop();
    else schedule();
  }

  function setPaused(value: boolean) {
    paused = value;
    if (paused) stop();
    setAmbientPaused(paused);
    updateControls();
  }

  function toggleTour() {
    if (playing) {
      stop();
      return;
    }
    const bounds = range();
    if (!bounds || bounds.end <= bounds.start) return;
    setPaused(false);
    cancelSnap();
    stoppedAt = undefined;
    const current = window.scrollY;
    seek(current < bounds.start || current >= bounds.end - 3 ? bounds.start : current);
    playing = true;
    updateControls();
    schedule();
  }

  const toggleAmbient = () => setPaused(!paused);
  const onVisibility = () => document.hidden ? cancelFrame() : schedule();
  const onScroll = () => {
    if (playing && Math.abs(window.scrollY - position) > 3) stop();
    if (stoppedAt !== undefined && Math.abs(window.scrollY - stoppedAt) > 4) stoppedAt = undefined;
  };
  const onTouch = (event: TouchEvent) => {
    if (!(event.target instanceof Node && controls.contains(event.target))) stop();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.target instanceof Node && controls.contains(event.target)) return;
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) stop();
  };

  tour.addEventListener("click", toggleTour);
  ambient.addEventListener("click", toggleAmbient);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  controls.hidden = false;

  return {
    blocksSnap() {
      return playing || stoppedAt !== undefined;
    },
    setVisible(value: boolean) {
      visible = value;
      if (visible) schedule();
      else stop();
    },
    dispose() {
      cancelFrame();
      tour.removeEventListener("click", toggleTour);
      ambient.removeEventListener("click", toggleAmbient);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onTouch);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      controls.hidden = true;
    },
  };
}
