import type { RouteObject } from "react-router-dom";
import { ProtectedView } from "../../components/ProtectedView";

/** The page and the summary are members-only: they come from ./members, which the build encrypts. */
const loadMembers = () => import("./members");

/** Routes of the status-codes module, mounted under the members-only layout. */
export const statusCodeRoutes: RouteObject[] = [
  {
    path: "status-code",
    element: <ProtectedView entry="module:status-codes" load={loadMembers} render={(m) => <m.StatusCodePage />} />,
  },
];

/** The chips of the status codes an API returns (used inside lessons, which are members-only too). */
export function StatusCodeSummary({ codes }: { codes: number[] }) {
  return (
    <ProtectedView
      entry="module:status-codes"
      load={loadMembers}
      render={(m) => <m.StatusCodeSummary codes={codes} />}
    />
  );
}
