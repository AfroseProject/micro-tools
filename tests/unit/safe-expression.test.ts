import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafeFormula, SUPPORTED_MATH_FUNCTIONS } from '@/lib/math/safe-expression';

describe('src/lib/math/safe-expression.ts', () => {
  it('evaluates arithmetic precedence, parentheses, unary negation, and right-associative powers', () => {
    assert.equal(evaluateSafeFormula('2 + 3 * 4'), 14);
    assert.equal(evaluateSafeFormula('(2 + 3) * 4'), 20);
    assert.equal(evaluateSafeFormula('2 ^ 3 ^ 2'), 512);
    assert.equal(evaluateSafeFormula('-2 ^ 2'), -4);
    assert.equal(evaluateSafeFormula('(-2) ^ 2'), 4);
    assert.equal(evaluateSafeFormula('2 ^ -3'), 0.125);
    assert.equal(evaluateSafeFormula('1e3 + 2.5e2'), 1250);
  });

  it('supports all whitelisted math functions and safe constants', () => {
    assert.deepEqual(
      new Set(SUPPORTED_MATH_FUNCTIONS),
      new Set(['min', 'max', 'abs', 'round', 'floor', 'ceil', 'sqrt', 'pow', 'log', 'log10', 'clamp'])
    );
    assert.equal(evaluateSafeFormula('min(9, 3, 7)'), 3);
    assert.equal(evaluateSafeFormula('max(9, 3, 7)'), 9);
    assert.equal(evaluateSafeFormula('abs(-42.5)'), 42.5);
    assert.equal(evaluateSafeFormula('round(3.14159, 2)'), 3.14);
    assert.equal(evaluateSafeFormula('round(3.6)'), 4);
    assert.equal(evaluateSafeFormula('floor(3.9)'), 3);
    assert.equal(evaluateSafeFormula('ceil(3.1)'), 4);
    assert.equal(evaluateSafeFormula('sqrt(144)'), 12);
    assert.equal(evaluateSafeFormula('pow(3, 4)'), 81);
    assert.ok(Math.abs(evaluateSafeFormula('log(E)') - 1) < 1e-12);
    assert.equal(evaluateSafeFormula('log10(1000)'), 3);
    assert.equal(evaluateSafeFormula('clamp(150, 0, 100)'), 100);
    assert.equal(evaluateSafeFormula('clamp(-10, 0, 100)'), 0);
    assert.ok(Math.abs(evaluateSafeFormula('PI * 2') - Math.PI * 2) < 1e-12);
  });

  it('computes realistic clinical and financial formulas accurately', () => {
    // Clinical: BMI = weight / (height_m ^ 2)
    const bmi = evaluateSafeFormula('round(weight / ((height / 100) ^ 2), 1)', {
      weight: 70,
      height: 175,
    });
    assert.equal(bmi, 22.9);

    // Clinical: Mosteller BSA = sqrt((height * weight) / 3600)
    const bsa = evaluateSafeFormula('round(sqrt((height * weight) / 3600), 2)', {
      height: 180,
      weight: 80,
    });
    assert.equal(bsa, 2);

    // Financial: Compound Interest = P * (1 + r/n)^(n*t)
    const fv = evaluateSafeFormula('round(p * (1 + r / n) ^ (n * t), 2)', {
      p: 10000,
      r: 0.08,
      n: 12,
      t: 5,
    });
    assert.equal(fv, 14898.46);
  });

  it('returns NaN cleanly on division by zero, domain errors, and malformed expressions', () => {
    assert.ok(Number.isNaN(evaluateSafeFormula('10 / 0')));
    assert.ok(Number.isNaN(evaluateSafeFormula('10 / (x - x)', { x: 5 })));
    assert.ok(Number.isNaN(evaluateSafeFormula('sqrt(-4)')));
    assert.ok(Number.isNaN(evaluateSafeFormula('log(0)')));
    assert.ok(Number.isNaN(evaluateSafeFormula('')));
    assert.ok(Number.isNaN(evaluateSafeFormula('2 + * 3')));
    assert.ok(Number.isNaN(evaluateSafeFormula('(2 + 3')));
    assert.ok(Number.isNaN(evaluateSafeFormula('unknownVar + 1', { a: 2 })));
    assert.ok(Number.isNaN(evaluateSafeFormula('clamp(5, 10, 1)')));
  });

  it('rejects injection attempts and prototype-pollution lookups', () => {
    const hostileInputs = [
      'process.exit(1)',
      'alert(1)',
      'window.location',
      '1; 2',
      'constructor',
      '__proto__',
      'toString',
      'valueOf()',
      'eval("1+1")',
      'Function("return 1")()',
      'globalThis',
      'Math.random()',
    ];
    for (const hostile of hostileInputs) {
      assert.ok(
        Number.isNaN(evaluateSafeFormula(hostile, { x: 1 })),
        `Expected NaN for hostile input: ${hostile}`
      );
    }
  });
});
