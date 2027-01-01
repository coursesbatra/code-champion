import type { RouteObject } from "react-router-dom";
import { ProtectedView } from "../../components/ProtectedView";
import { SkillFilesPage } from "./pages/SkillFilesPage";

/** The skill pages are members-only: they come from ./members, which the build encrypts. */
const loadMembers = () => import("./members");

/** The list of skills, open to everyone. */
export const skillFilesPublicRoutes: RouteObject[] = [{ path: "skill-files", element: <SkillFilesPage /> }];

/** One skill with its full file, mounted under the members-only layout. */
export const skillFilesRoutes: RouteObject[] = [
  {
    path: "skill-files/:skillId",
    element: <ProtectedView entry="module:skill-files" load={loadMembers} render={(m) => <m.SkillFileDetailPage />} />,
  },
];
