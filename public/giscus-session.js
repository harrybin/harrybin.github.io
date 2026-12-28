(() => {
  // This mode belongs to the full document, not to a later Astro swap.
  if (window.giscusPage) return;
  const mode = document.currentScript?.dataset.giscusPage;
  if (mode !== "comments" && mode !== "analytics") return;
  const page = { comments: mode === "comments", status: "unsafe" };
  window.giscusPage = page;

  const prepareSession = () => {
    page.status = "unsafe";
    let session;
    try {
      const url = new URL(window.location.href);
      session = url.searchParams.get("giscus");
      if (session === null) {
        page.status = "clean";
        return;
      }
      url.searchParams.delete("giscus");
      window.history.replaceState(window.history.state, "", url.href);
      if (new URL(window.location.href).searchParams.has("giscus")) return;
    } catch {
      return;
    }

    // A document reached via an OAuth callback never starts analytics, even
    // after cleanup. Only articles consume the session.
    page.status = "callback";
    if (!page.comments || !session) return;
    try {
      window.localStorage.setItem("giscus-session", JSON.stringify(session));
      page.status = "saved";
    } catch {
      page.status = "unavailable";
    }
  };

  prepareSession();
  // Astro commits the destination URL before after-swap. This is safe only
  // because this document cannot run analytics, including on later swaps.
  if (page.comments) document.addEventListener("astro:after-swap", prepareSession);
})();
