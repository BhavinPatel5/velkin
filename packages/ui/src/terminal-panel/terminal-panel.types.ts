/** One terminal session. */
export type VuTerminalSession = {
  id: string;
  title: string;
  /** `agent` for sessions an agent drives. Default `shell`. */
  kind?: "shell" | "agent";
  /** Output so far; basic colour codes are rendered. */
  output: string;
  /** `exited` shows the exit code and Restart. Default `running`. */
  status?: "running" | "exited";
  exitCode?: number;
  /** Working directory shown in the prompt. */
  cwd?: string;
};

/** A shell profile offered for new sessions. */
export type VuTerminalProfile = { value: string; label: string };

/** Detail for session events. */
export type VuTerminalSessionDetail = { id: string };

/** `vu-input` detail: a command line to run. */
export type VuTerminalInputDetail = { id: string; text: string };

/** `vu-new` detail. */
export type VuTerminalNewDetail = { profile: string };
