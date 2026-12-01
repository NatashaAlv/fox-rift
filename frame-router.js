if (window.top === window.self) {
  const appRoot = new URL(".", window.location.href);
  const page =
    window.location.pathname.slice(appRoot.pathname.length) || "index.html";
  const route = `${page}${window.location.search}${window.location.hash}`;
  const playerUrl = new URL("player.html", appRoot);
  playerUrl.searchParams.set("page", route);
  window.location.replace(playerUrl.href);
}
