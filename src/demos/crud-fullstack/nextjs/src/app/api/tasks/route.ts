import { connection } from "next/server";
import { handleRoute } from "@/server/handleRoute";
import * as taskService from "@/server/taskService";
import { readTaskInput } from "@/server/validation";

/** GET /api/tasks → 200 Task[] */
export function GET() {
  return handleRoute(async () => {
    await connection(); // run on every request: never build the list once at build time
    return Response.json(await taskService.findAll());
  });
}

/** POST /api/tasks → 201 Task */
export function POST(request: Request) {
  return handleRoute(async () => {
    const input = await readTaskInput(request);
    return Response.json(await taskService.create(input), { status: 201 });
  });
}
