// Only redirect pages opened directly. Pages inside the player frame stay put.
if (window.top === window.self) {
  const appRoot = new URL(".", window.location.href);
  const pageName =
    window.location.pathname.slice(appRoot.pathname.length) || "index.html";
  // Keep the query and hash, since they can remember which door to return to.
  const route = `${pageName}${window.location.search}${window.location.hash}`;
  const playerUrl = new URL("player.html", appRoot);
  playerUrl.searchParams.set("page", route);
  window.location.replace(playerUrl.href);
}
