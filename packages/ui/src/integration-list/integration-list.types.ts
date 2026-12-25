/** Connection state. */
export type VuIntegrationStatus = "connected" | "connecting" | "needs-auth" | "error" | "off";

/** One integration (MCP server, skill, hook, plugin…). */
export type VuIntegration = {
  id: string;
  name: string;
  description?: string;
  /** Short facts, e.g. "12 tools" or "On save". */
  detail?: string;
  icon?: string;
  status: VuIntegrationStatus;
  enabled: boolean;
  /** Shown for `error`. */
  errorText?: string;
};

/** Detail for row events. */
export type VuIntegrationDetail = { id: string };

/** `vu-toggle` detail. */
export type VuIntegrationToggleDetail = { id: string; enabled: boolean };
