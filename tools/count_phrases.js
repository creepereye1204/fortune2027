'use strict';

const data = require('../data.js');
const phrases = [
  ...data.hanja.map(([, , meaning]) => meaning),
  ...data.summaries,
  ...data.categories.flatMap(category => category.scores.flat()),
  ...data.cautions,
  ...data.compatibility.flat(),
  ...data.keywords,
  ...data.colors.map(([name]) => name),
];

const unique = new Set(phrases);
if (unique.size !== phrases.length || unique.size < 220) process.exitCode = 1;
console.log('Total distinct Korean phrases: ' + unique.size);
