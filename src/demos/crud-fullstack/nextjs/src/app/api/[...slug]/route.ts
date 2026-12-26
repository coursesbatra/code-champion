/**
 * Catch-all for unknown API URLs. Next.js would answer them with an HTML 404 page;
 * an API should answer with JSON, in the same { message } shape as every other error.
 * More specific folders (api/tasks, api/health) always win over [...slug].
 */
function notFound(request: Request) {
  const { pathname } = new URL(request.url);
  return Response.json({ message: `Route ${request.method} ${pathname} not found.` }, { status: 404 });
}

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
