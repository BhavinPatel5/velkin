import { getVelkinComponentDocs } from "./docs.js";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";

export type ValidateUsageRequest = {
  component: string;
  props: Record<string, unknown>;
};

export type PropValidationIssue = {
  prop: string;
  issue: "unknown" | "type_mismatch" | "invalid_enum";
  expected?: string;
  received?: string;
  suggestion?: string;
};

type ExpectedValues = {
  /** `boolean` and `number`, when the type allows any value of that kind. */
  kinds: string[];
  literals: Array<string | number | boolean | null>;
};

/** What a type accepts, or null when it also takes strings or something this check cannot judge. */
export function parseExpectedValues(type: string): ExpectedValues | null {
  const expected: ExpectedValues = { kinds: [], literals: [] };
  for (const part of type.split("|").map((p) => p.trim())) {
    if (part === "" || part === "undefined") continue;
    if (part === "null") expected.literals.push(null);
    else if (part === "boolean" || part === "number") expected.kinds.push(part);
    else if (part === "true" || part === "false") expected.literals.push(part === "true");
    else if (/^(["'])[^"']*\1$/.test(part)) expected.literals.push(part.slice(1, -1));
    else if (/^-?\d+(\.\d+)?$/.test(part)) expected.literals.push(Number(part));
    else return null;
  }
  /* A single text is the default value of an untyped property, not the only one allowed. */
  const { kinds, literals } = expected;
  if (!kinds.length && literals.length === 1 && typeof literals[0] === "string") return null;
  return expected;
}

export function handleValidateComponentUsage(req: ValidateUsageRequest) {
  try {
    const doc = getVelkinComponentDocs(req.component);
    if (!doc) {
      return mcpToolErr(
        McpErrorCode.UNKNOWN_COMPONENT,
        `Unknown component "${req.component}". Use velkin_components to search.`,
        { component: req.component },
      );
    }

    const knownProps = doc.api.props ?? [];
    const knownPropMap = new Map(knownProps.map((p) => [p.name, p]));

    const issues: PropValidationIssue[] = [];
    const validProps: string[] = [];

    for (const [key, value] of Object.entries(req.props)) {
      const propDef = knownPropMap.get(key);

      if (!propDef) {
        // Check for close match
        const closeMatch = knownProps.find(
          (p) =>
            p.name.toLowerCase() === key.toLowerCase() ||
            p.name.toLowerCase().replace(/-/g, "") === key.toLowerCase().replace(/-/g, ""),
        );
        issues.push({
          prop: key,
          issue: "unknown",
          suggestion: closeMatch
            ? `Did you mean "${closeMatch.name}"?`
            : `"${key}" is not a recognized prop. Valid props: ${knownProps
                .slice(0, 5)
                .map((p) => p.name)
                .join(", ")}...`,
        });
        continue;
      }

      /* `type` is often only an alias name such as `VuButtonVariant`. */
      const expected = parseExpectedValues(propDef.typeExpanded || propDef.type);
      const receivedKind = typeof value;

      if (
        !expected ||
        value === undefined ||
        expected.kinds.includes(receivedKind) ||
        expected.literals.some((literal) => literal === value)
      ) {
        validProps.push(key);
        continue;
      }

      const choices = expected.literals.filter(
        (l) => typeof l === "string" || typeof l === "number",
      );
      if (choices.length) {
        issues.push({
          prop: key,
          issue: "invalid_enum",
          expected: choices.join(" | "),
          received: String(value),
          suggestion: `Valid values: ${choices.map((v) => JSON.stringify(v)).join(", ")}`,
        });
      } else if (expected.kinds.includes("number")) {
        const number = Number(value);
        issues.push({
          prop: key,
          issue: "type_mismatch",
          expected: "number",
          received: receivedKind,
          suggestion: Number.isNaN(number)
            ? `Pass "${key}" as a number.`
            : `Pass "${key}" as a number: ${key}={${number}}`,
        });
      } else {
        issues.push({
          prop: key,
          issue: "type_mismatch",
          expected: "boolean",
          received: receivedKind,
          suggestion: `Pass "${key}" as a boolean: ${key}={${!!value}}`,
        });
      }
    }

    const errors = issues.filter((i) => i.issue !== "unknown" || true);

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(
              {
                component: doc.slug,
                tag: doc.tag,
                valid: issues.length === 0,
                validProps,
                issues,
                summary:
                  issues.length === 0
                    ? `✅ All ${validProps.length} props are valid for <${doc.tag}>.`
                    : `⚠️ ${issues.length} issue(s) found. Fix before using.`,
                knownPropCount: knownProps.length,
              },
              { truthLayer: "snapshot", agentMust: "Fix all issues before generating code." },
            ),
            null,
            2,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.VALIDATE_USAGE_FAILED,
      err instanceof Error ? err.message : String(err),
    );
  }
}
