import { Navigate, type RouteObject } from "react-router-dom";
import { ProtectedView } from "../../components/ProtectedView";

/** The guides are members-only: they come from ./members, which the build encrypts. */
const loadMembers = () => import("./members");

/** Routes of the setup module, mounted under the members-only layout. */
export const setupRoutes: RouteObject[] = [
  { path: "setup", element: <Navigate to="/setup/postgresql-pgadmin" replace /> },
  {
    path: "setup/:guideId",
    element: <ProtectedView entry="module:setup" load={loadMembers} render={(m) => <m.SetupGuidePage />} />,
  },
];
