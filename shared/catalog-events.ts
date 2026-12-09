/** Invalidate the current catalog snapshot on a Spring commit or after reconnecting. */
export function watchCatalogChanges(refresh: () => void) {
  let source: EventSource | undefined;
  function connect() {
    if (typeof EventSource === "undefined" || (source && source.readyState !== EventSource.CLOSED)) return;
    source = new EventSource("/api/menu/stream");
    source.addEventListener("open", refresh);
    source.addEventListener("changed", refresh);
  }
  function visible() {
    if (document.visibilityState !== "visible") return;
    connect();
    refresh();
  }
  connect();
  const fallback = window.setInterval(() => {
    if (document.visibilityState !== "visible") return;
    connect();
    if (!source || source.readyState !== EventSource.OPEN) refresh();
  }, 5000);
  window.addEventListener("focus", visible);
  document.addEventListener("visibilitychange", visible);
  return () => {
    source?.removeEventListener("open", refresh);
    source?.removeEventListener("changed", refresh);
    source?.close();
    window.clearInterval(fallback);
    window.removeEventListener("focus", visible);
    document.removeEventListener("visibilitychange", visible);
  };
}
