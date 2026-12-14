(function () {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;
  const data = isNode ? require('./data.js') : globalThis.FortuneData;
  const encoder = new TextEncoder();

  function hash(value) {
    let result = 0x811c9dc5;
    for (const byte of encoder.encode(value)) {
      result = Math.imul(result ^ byte, 0x01000193);
    }
    return result >>> 0;
  }

  function mulberry32(seed) {
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = Math.imul(state ^ (state >>> 15), state | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inputSeed(name, birthISO, mbti) {
    return hash('2027|' + name.trim().normalize('NFC') + '|' + birthISO + '|' + (mbti || ''));
  }

  function encodeCode(seed) {
    return (seed >>> 0).toString(36).padStart(7, '0');
  }

  function decodeCode(code) {
    if (typeof code !== 'string' || !/^[0-9a-z]{7}$/.test(code)) return null;
    const seed = Number.parseInt(code, 36);
    return seed <= 0xffffffff ? seed : null;
  }

  function generate(seed) {
    const random = mulberry32(seed);
    const integer = size => Math.floor(random() * size);
    const pick = pool => pool[integer(pool.length)];
    const [character, reading, meaning] = pick(data.hanja);
    const summary = pick(data.summaries);
    const categories = data.categories.map(({ label, scores }) => {
      const index = integer(scores.length);
      return { label, score: index + 1, comment: pick(scores[index]) };
    });
    const [name, hex] = pick(data.colors);
    const number = integer(99) + 1;
    const month = integer(12) + 1;
    const caution = pick(data.cautions);
    return { character, reading, meaning, summary, categories, color: { name, hex }, number, month, caution };
  }

  function compat(first, second) {
    const random = mulberry32(hash(Math.min(first, second) + '|' + Math.max(first, second)));
    const score = Math.floor(random() * 101);
    const tier = Math.min(4, Math.floor(score / 20));
    const comments = data.compatibility[tier];
    const comment = comments[Math.floor(random() * comments.length)];
    const available = data.keywords.slice();
    const keywords = Array.from({ length: 3 }, () =>
      available.splice(Math.floor(random() * available.length), 1)[0]);
    return { score, tier, comment, keywords };
  }

  function zodiac(year) {
    return ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'][(year - 4) % 12];
  }

  const logic = { hash, mulberry32, inputSeed, encodeCode, decodeCode, generate, compat, zodiac };
  if (isNode) module.exports = logic;
  else globalThis.FortuneLogic = logic;
}());
