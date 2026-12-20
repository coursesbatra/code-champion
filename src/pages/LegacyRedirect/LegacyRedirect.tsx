import { Navigate, useParams } from "react-router-dom";

/**
 * Route "/projects/*": learn by project used to live under /projects.
 * Old links like "/projects/javascript/react" move to "/javascript/react".
 */
export function LegacyRedirect() {
  const { "*": rest = "" } = useParams();
  return <Navigate to={`/${rest}`} replace />;
}
