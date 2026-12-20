import type { RouteObject } from "react-router-dom";
import { ProtectedView } from "../../components/ProtectedView";

/** The pages are members-only: they come from ./members, which the build encrypts. */
const loadMembers = () => import("./members");

/** Routes of the standards module, mounted under the members-only layout. */
export const standardsRoutes: RouteObject[] = [
  {
    path: "standards",
    element: <ProtectedView entry="module:standards" load={loadMembers} render={(m) => <m.StandardsPage />} />,
  },
  {
    path: "standards/:standardId",
    element: <ProtectedView entry="module:standards" load={loadMembers} render={(m) => <m.StandardDetailPage />} />,
  },
];
