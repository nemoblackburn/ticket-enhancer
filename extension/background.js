// Ticket Enhancer — background service worker
//
// All requests to the enhancement server go through here instead of the
// content script. Chrome's Local Network Access blocks requests from
// linear.app (a public site) to localhost unless the user grants linear.app
// access to their local network. Requests from the extension's own origin
// aren't subject to that, so the content script asks us to make them.

// One-shot requests (e.g. /health): { type: "te-fetch", url, init }
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== "te-fetch") return;
  fetch(msg.url, msg.init)
    .then(async (r) => sendResponse({ ok: r.ok, status: r.status, text: await r.text() }))
    .catch((e) => sendResponse({ error: e.message }));
  return true; // respond asynchronously
});

// Streaming requests (e.g. /enhance SSE) over a port named "te-stream".
// Content script sends { type: "start", url, init }; we reply with
// { type: "head", status, ok }, then { type: "chunk", text }..., then
// { type: "end" } or { type: "error", message }. Disconnecting the port
// aborts the request.
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "te-stream") return;
  const abort = new AbortController();
  port.onDisconnect.addListener(() => abort.abort());

  port.onMessage.addListener(async (msg) => {
    if (!msg || msg.type !== "start") return; // "ping" just keeps us alive
    try {
      const r = await fetch(msg.url, { ...msg.init, signal: abort.signal });
      port.postMessage({ type: "head", status: r.status, ok: r.ok });
      const reader = r.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        port.postMessage({ type: "chunk", text: decoder.decode(value, { stream: true }) });
      }
      port.postMessage({ type: "end" });
    } catch (e) {
      if (!abort.signal.aborted) {
        try { port.postMessage({ type: "error", message: e.message }); } catch {}
      }
    }
  });
});
