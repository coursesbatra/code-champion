import { handleRoute } from "@/server/handleRoute";
import * as taskService from "@/server/taskService";
import { parseId, readTaskInput } from "@/server/validation";

/** The folder name [id] becomes params.id. In Next.js 15+ params is a Promise, so we await it. */
interface RouteContext {
  params: Promise<{ id: string }>;
}

/** GET /api/tasks/:id → 200 Task */
export function GET(_request: Request, { params }: RouteContext) {
  return handleRoute(async () => {
    const id = parseId((await params).id);
    return Response.json(await taskService.findById(id));
  });
}

/** PUT /api/tasks/:id → 200 Task */
export function PUT(request: Request, { params }: RouteContext) {
  return handleRoute(async () => {
    const id = parseId((await params).id);
    const input = await readTaskInput(request);
    return Response.json(await taskService.update(id, input));
  });
}

/** DELETE /api/tasks/:id → 204 No Content */
export function DELETE(_request: Request, { params }: RouteContext) {
  return handleRoute(async () => {
    const id = parseId((await params).id);
    await taskService.remove(id);
    return new Response(null, { status: 204 });
  });
}
