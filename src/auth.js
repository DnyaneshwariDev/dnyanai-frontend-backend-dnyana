export const normalizeUser = (user) => {
  const allowedAgents = Array.isArray(user?.allowedAgents)
    ? user.allowedAgents
    : Array.isArray(user?.selectedAgents)
      ? user.selectedAgents
      : Array.isArray(user?.agents)
        ? user.agents
        : [];

  return {
    ...user,
    role: user?.role || user?.userRole || (user?.isAdmin ? "admin" : "user"),
    allowedAgents,
  };
};

export const getCurrentUser = async () => {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Could not verify the current session.");
  }

  return normalizeUser(data.user);
};
