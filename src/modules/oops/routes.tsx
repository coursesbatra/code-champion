import type { RouteObject } from "react-router-dom";
import { ProtectedView } from "../../components/ProtectedView";

/** The pages are members-only: they come from ./members, which the build encrypts. */
const loadMembers = () => import("./members");

/** Routes of the OOP concepts module, mounted under the members-only layout. */
export const oopsRoutes: RouteObject[] = [
  { path: "oops", element: <ProtectedView entry="module:oops" load={loadMembers} render={(m) => <m.OopsPage />} /> },
  {
    path: "oops/:conceptId",
    element: <ProtectedView entry="module:oops" load={loadMembers} render={(m) => <m.ConceptPage />} />,
  },
];
