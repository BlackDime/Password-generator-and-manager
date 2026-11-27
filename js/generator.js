import { randomInt } from './utils.js';

const CHARSETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

export function generatePassword(options) {
  const pools = [];
  if (options.lower)   pools.push(CHARSETS.lower);
  if (options.upper)   pools.push(CHARSETS.upper);
  if (options.digits)  pools.push(CHARSETS.digits);
  if (options.symbols) pools.push(CHARSETS.symbols);

  if (pools.length === 0) return '';

  const all = pools.join('');
  const length = Math.max(options.length, pools.length);
  const chars = [];

  for (const pool of pools) {
    chars.push(pool[randomInt(0, pool.length - 1)]);
  }

  while (chars.length < length) {
    chars.push(all[randomInt(0, all.length - 1)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export function estimateStrength(password) {
  if (!password) return { score: 0, label: '—' };

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/\d/.test(password))    poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 28;

  const entropy = password.length * Math.log2(poolSize || 1);

  let score, label;
  if (entropy < 28)      { score = 1; label = 'Слабый'; }
  else if (entropy < 50) { score = 2; label = 'Средний'; }
  else if (entropy < 80) { score = 3; label = 'Надёжный'; }
  else                   { score = 4; label = 'Очень надёжный'; }

  return { score, label };
}