import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "../auth";

function ProtectedAgentRoute({ agentId, agentName, children }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setStatus(currentUser ? "ready" : "unauthenticated");
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return <p role="status">Checking your sign-in...</p>;
  }

  if (status === "error") {
    return <p role="alert">Unable to verify your sign-in. Please try again.</p>;
  }

  const isAdmin = user?.role === "admin";
  const allowedAgents = Array.isArray(user?.allowedAgents) ? user.allowedAgents : [];
  const hasAccess = isAdmin || allowedAgents.includes(agentId);

  if (status === "unauthenticated" || !hasAccess) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          redirectTo: location.pathname,
          targetAgentId: agentId,
          agentId,
          targetAgentName: agentName || agentId,
        }}
      />
    );
  }

  return children;
}

export default ProtectedAgentRoute;
