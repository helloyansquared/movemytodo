// One canonical host: send movemytodo.pages.dev to https://movemytodo.com (301), keeping path and query,
// so Google merges signals into the real domain instead of just dropping the copy (noindex stays as a backstop).
// Only GET/HEAD are redirected; preview deploys (<hash>.movemytodo.pages.dev) are left alone.
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === "movemytodo.pages.dev" && (request.method === "GET" || request.method === "HEAD")) {
    url.hostname = "movemytodo.com";
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
