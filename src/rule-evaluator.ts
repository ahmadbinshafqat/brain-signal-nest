export interface RuleResult {
  matched: boolean;
  matchedFields: string[];
  actual: unknown;
}

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

function parseValue(raw: string): string | number | boolean {
  const trimmed = raw.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  const n = Number(trimmed);
  return Number.isNaN(n) ? trimmed : n;
}

export function evaluateRule(expr: string, payload: Record<string, unknown>): RuleResult {
  const match = expr.trim().match(/^([a-zA-Z0-9_.-]+)\s*(contains|==|!=|>=|<=|>|<)\s*(.+)$/);
  if (!match) return { matched: false, matchedFields: [], actual: undefined };
  const [, path, op, rawExpected] = match;
  const actual = getByPath(payload, path);
  const expected = parseValue(rawExpected);
  let matched = false;

  if (op === 'contains') matched = String(actual ?? '').toLowerCase().includes(String(expected).toLowerCase());
  if (op === '==') matched = actual == expected;
  if (op === '!=') matched = actual != expected;
  if (['>', '>=', '<', '<='].includes(op)) {
    const a = Number(actual);
    const b = Number(expected);
    if (!Number.isNaN(a) && !Number.isNaN(b)) {
      if (op === '>') matched = a > b;
      if (op === '>=') matched = a >= b;
      if (op === '<') matched = a < b;
      if (op === '<=') matched = a <= b;
    }
  }
  return { matched, matchedFields: matched ? [path] : [], actual };
}
