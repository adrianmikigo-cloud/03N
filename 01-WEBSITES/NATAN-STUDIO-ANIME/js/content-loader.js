/** URLs resolve against the portfolio document, not the module location. */
export function mediaUrl(path) {
  if (!path || typeof path !== "string") return "";
  try {
    const url = new URL(path, document.baseURI);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
export function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
export async function loadContent() {
  const load = async (path) => {
    const response = await fetch(new URL(path, document.baseURI), {
      cache: "no-cache",
    });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.json();
  };
  const [content, design] = await Promise.all([
    load("content/content.json"),
    load("content/design-config.json"),
  ]);
  if (
    !content.site ||
    !content.hero ||
    !Array.isArray(content.videos) ||
    !content.ui ||
    !design.layouts?.length ||
    !design.themes?.length
  )
    throw new Error("Invalid portfolio configuration");
  return { content, design };
}
export function fallback() {
  // Emergency text is deliberately independent of JSON so failed JSON cannot blank the page.
  document.querySelector("#boot")?.remove();
  const node = document.querySelector("#app");
  node.innerHTML =
    '<main class="fallback"><span>NATAN STUDIO ANIME</span><h1>The studio is taking a moment.</h1><p>Content could not be loaded. Refresh or use an HTTP server, not a file:// URL.</p><p>Nie udało się wczytać treści. Odśwież stronę lub uruchom lokalny serwer HTTP.</p><button type="button">Try again / Spróbuj ponownie</button></main>';
  node
    .querySelector("button")
    .addEventListener("click", () => location.reload());
}
