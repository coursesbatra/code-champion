/** GET /api/health → 200 { status: "ok" }: a quick "is the app running?" check. */
export function GET() {
  return Response.json({ status: "ok" });
}
