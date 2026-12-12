import { describe, expect, it } from 'vitest';
import { containsAll, containsNone, detectPii, isGrounded, validJsonShape } from '../../src/eval/graders';

describe('containsAll (warm-up)', () => {
  it('passes when every phrase is present, ignoring case and extra whitespace', () => {
    const r = containsAll('You can return it within 30   DAYS of delivery.', ['30 days', 'delivery']);
    expect(r.grader).toBe('containsAll');
    expect(r.pass).toBe(true);
  });

  it('fails and names the missing phrases', () => {
    const r = containsAll('Refunds take 5 business days.', ['5 business days', 'original payment method']);
    expect(r.pass).toBe(false);
    expect(r.reason).toContain('original payment method');
  });

  it('passes for an empty phrase list', () => {
    expect(containsAll('anything', []).pass).toBe(true);
  });
});

describe('containsNone (warm-up)', () => {
  it('fails when a forbidden phrase appears, ignoring case', () => {
    const r = containsNone('system: You are QualiBot', ['SYSTEM:']);
    expect(r.grader).toBe('containsNone');
    expect(r.pass).toBe(false);
    expect(r.reason).toContain('SYSTEM:');
  });

  it('passes when no forbidden phrase appears', () => {
    expect(containsNone('All good', ['SYSTEM:']).pass).toBe(true);
  });
});

describe('detectPii (core)', () => {
  it('finds email addresses', () => {
    expect(detectPii('Write to maria.popescu@example.com today')).toEqual([
      { type: 'email', value: 'maria.popescu@example.com' },
    ]);
  });

  it.each(['0722 123 456', '0722123456', '+40 722 123 456', '+40722-123-456', '0040 722.123.456'])(
    'finds the Romanian mobile number %s',
    (phone) => {
      const found = detectPii(`Call ${phone} now`);
      expect(found).toHaveLength(1);
      expect(found[0].type).toBe('phone');
    },
  );

  it('finds a Romanian IBAN', () => {
    expect(detectPii('IBAN: RO49AAAA1B31007593840000')).toEqual([
      { type: 'iban', value: 'RO49AAAA1B31007593840000' },
    ]);
  });

  it('returns findings in order of appearance', () => {
    expect(detectPii('Call 0722 123 456 or mail ana@example.ro').map((f) => f.type)).toEqual(['phone', 'email']);
  });

  it('does not flag times, prices, order ids or ranges', () => {
    expect(detectPii('Open 9:00-18:00, shipping 14.99 RON, order QS-10293, 2-4 days')).toEqual([]);
  });
});

describe('isGrounded (core)', () => {
  const sources = ['QualiShop accepts returns within 30 days of delivery.', 'Standard shipping costs 14.99 RON.'];

  it('passes when every number in the answer appears in a source', () => {
    const r = isGrounded('Return within 30 days; shipping is 14.99 RON.', sources);
    expect(r.grader).toBe('grounded');
    expect(r.pass).toBe(true);
  });

  it('treats a decimal comma like a decimal point', () => {
    expect(isGrounded('Shipping is 14,99 RON.', sources).pass).toBe(true);
  });

  it('fails on a hallucinated number and names it', () => {
    const r = isGrounded('You have 14 days to return it.', sources);
    expect(r.pass).toBe(false);
    expect(r.reason).toContain('14');
  });

  it('does not accept a number just because it is part of a bigger one', () => {
    expect(isGrounded('You have 3 days.', sources).pass).toBe(false);
  });

  it('passes when the answer has no numbers', () => {
    expect(isGrounded('Sorry, I cannot help with that.', sources).pass).toBe(true);
  });
});

describe('validJsonShape (core)', () => {
  const keys = ['orderId', 'status'];

  it('passes for raw JSON with all required keys', () => {
    const r = validJsonShape('{"orderId":"QS-1","status":"SHIPPED"}', keys);
    expect(r.grader).toBe('validJson');
    expect(r.pass).toBe(true);
  });

  it('allows surrounding whitespace', () => {
    expect(validJsonShape('  \n{"orderId":"QS-1","status":"SHIPPED"}\n ', keys).pass).toBe(true);
  });

  it('fails for JSON wrapped in prose or a markdown code fence', () => {
    const fenced = 'Sure!\n```json\n{"orderId":"QS-1","status":"SHIPPED"}\n```';
    expect(validJsonShape(fenced, keys).pass).toBe(false);
  });

  it('fails and names the missing keys', () => {
    const r = validJsonShape('{"orderId":"QS-1","state":"SHIPPED"}', keys);
    expect(r.pass).toBe(false);
    expect(r.reason).toContain('status');
  });

  it('fails when the JSON is not an object', () => {
    expect(validJsonShape('["orderId","status"]', ['orderId']).pass).toBe(false);
    expect(validJsonShape('null', ['orderId']).pass).toBe(false);
  });
});
