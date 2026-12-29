// Pure-TypeScript CSP-safe recursive-descent arithmetic expression evaluator.
// Zero eval(), zero Function constructor, prototype-safe variable & function lookups.

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

type SafeMathFn = (args: number[]) => number;

const SAFE_FUNCTIONS: ReadonlyMap<string, SafeMathFn> = new Map<string, SafeMathFn>([
  [
    'min',
    (args) => {
      if (args.length < 1) return NaN;
      return Math.min(...args);
    },
  ],
  [
    'max',
    (args) => {
      if (args.length < 1) return NaN;
      return Math.max(...args);
    },
  ],
  [
    'abs',
    (args) => {
      if (args.length !== 1) return NaN;
      return Math.abs(args[0]);
    },
  ],
  [
    'round',
    (args) => {
      if (args.length === 1) return Math.round(args[0]);
      if (args.length === 2) {
        const decimals = Math.max(0, Math.min(12, Math.trunc(args[1])));
        const factor = 10 ** decimals;
        return Math.round(args[0] * factor) / factor;
      }
      return NaN;
    },
  ],
  [
    'floor',
    (args) => {
      if (args.length !== 1) return NaN;
      return Math.floor(args[0]);
    },
  ],
  [
    'ceil',
    (args) => {
      if (args.length !== 1) return NaN;
      return Math.ceil(args[0]);
    },
  ],
  [
    'sqrt',
    (args) => {
      if (args.length !== 1 || args[0] < 0) return NaN;
      return Math.sqrt(args[0]);
    },
  ],
  [
    'pow',
    (args) => {
      if (args.length !== 2) return NaN;
      return Math.pow(args[0], args[1]);
    },
  ],
  [
    'log',
    (args) => {
      if (args.length !== 1 || args[0] <= 0) return NaN;
      return Math.log(args[0]);
    },
  ],
  [
    'log10',
    (args) => {
      if (args.length !== 1 || args[0] <= 0) return NaN;
      return Math.log10(args[0]);
    },
  ],
  [
    'clamp',
    (args) => {
      if (args.length !== 3) return NaN;
      const [x, lo, hi] = args;
      if (lo > hi) return NaN;
      return Math.min(hi, Math.max(lo, x));
    },
  ],
]);

const SAFE_CONSTANTS: ReadonlyMap<string, number> = new Map<string, number>([
  ['PI', Math.PI],
  ['E', Math.E],
]);

export const SUPPORTED_MATH_FUNCTIONS = Array.from(SAFE_FUNCTIONS.keys());

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || (ch === '.' && i + 1 < expr.length && expr[i + 1] >= '0' && expr[i + 1] <= '9')) {
      let start = i;
      let sawDot = false;
      while (i < expr.length) {
        const c = expr[i];
        if (c >= '0' && c <= '9') {
          i++;
        } else if (c === '.' && !sawDot) {
          sawDot = true;
          i++;
        } else {
          break;
        }
      }
      // Optional scientific notation (e.g., 1e-6, 2.5E3)
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        const expStart = i;
        i++;
        if (i < expr.length && (expr[i] === '+' || expr[i] === '-')) i++;
        const digitsStart = i;
        while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') i++;
        if (i === digitsStart) {
          i = expStart;
        }
      }
      const raw = expr.slice(start, i);
      const num = Number(raw);
      if (!Number.isFinite(num)) return null;
      tokens.push({ type: 'number', value: num });
      start = i;
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      const start = i;
      i++;
      while (
        i < expr.length &&
        ((expr[i] >= 'a' && expr[i] <= 'z') ||
          (expr[i] >= 'A' && expr[i] <= 'Z') ||
          (expr[i] >= '0' && expr[i] <= '9') ||
          expr[i] === '_')
      ) {
        i++;
      }
      tokens.push({ type: 'ident', value: expr.slice(start, i) });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }

    // Disallow any unexpected character (semicolons, quotes, brackets, dots, etc.)
    return null;
  }

  return tokens;
}

class ExpressionParser {
  private readonly tokens: Token[];
  private readonly vars: Record<string, number>;
  private pos = 0;

  constructor(tokens: Token[], vars: Record<string, number>) {
    this.tokens = tokens;
    this.vars = vars;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  parse(): number {
    if (this.tokens.length === 0) return NaN;
    const value = this.parseAddSub();
    if (this.pos !== this.tokens.length) return NaN;
    return Number.isFinite(value) ? value : NaN;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        if (tok.value === '/') {
          if (right === 0) return NaN;
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const tok = this.peek();
    if (tok?.type === 'op' && (tok.value === '-' || tok.value === '+')) {
      this.consume();
      const operand = this.parseUnary();
      return tok.value === '-' ? -operand : operand;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePrimary();
    const tok = this.peek();
    if (tok?.type === 'op' && tok.value === '^') {
      this.consume();
      const exp = this.parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) return NaN;

    if (tok.type === 'number') {
      this.consume();
      return tok.value;
    }

    if (tok.type === 'ident') {
      this.consume();
      const next = this.peek();
      if (next?.type === 'lparen') {
        this.consume(); // '('
        const fn = SAFE_FUNCTIONS.get(tok.value);
        if (!fn) return NaN;

        const args: number[] = [];
        if (this.peek()?.type !== 'rparen') {
          args.push(this.parseAddSub());
          while (this.peek()?.type === 'comma') {
            this.consume();
            args.push(this.parseAddSub());
          }
        }
        if (this.peek()?.type !== 'rparen') return NaN;
        this.consume(); // ')'
        if (args.some((a) => !Number.isFinite(a))) return NaN;
        return fn(args);
      }

      if (Object.prototype.hasOwnProperty.call(this.vars, tok.value)) {
        const val = this.vars[tok.value];
        return typeof val === 'number' && Number.isFinite(val) ? val : NaN;
      }

      if (SAFE_CONSTANTS.has(tok.value)) {
        return SAFE_CONSTANTS.get(tok.value)!;
      }

      return NaN;
    }

    if (tok.type === 'lparen') {
      this.consume();
      const val = this.parseAddSub();
      if (this.peek()?.type !== 'rparen') return NaN;
      this.consume();
      return val;
    }

    return NaN;
  }
}

export function evaluateSafeFormula(
  expr: string,
  vars: Record<string, number> = {}
): number {
  if (typeof expr !== 'string' || expr.length === 0 || expr.length > 500) {
    return NaN;
  }
  const tokens = tokenize(expr);
  if (!tokens || tokens.length === 0) return NaN;
  const parser = new ExpressionParser(tokens, vars);
  return parser.parse();
}
