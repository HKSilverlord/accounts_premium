#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'src', 'data', 'products.json');

const manual = new Map(Object.entries({
  'xk-0000': 'Information',
  'xk-0003': 'Development & Web',
  'xk-0070': 'Finance & Payments',
  'xk-0149': 'Education & Study',
}));

const rules = [
  { category: 'Security & VPN', keywords: ['vpn', 'kaspersky', 'malwarebytes', 'adguard', 'hotspot shield', 'hma', 'tunnelbear'] },
  { category: 'AI Tools', keywords: ['chatgpt', 'grok', 'perplexity', 'gemini', 'runway', 'sora', 'suno', 'claude', 'gamma', 'kling', 'copilot'] },
  { category: 'Design & Creative', keywords: ['adobe', 'canva', 'capcut', 'davinci', 'final cut', 'figma', 'autodesk', 'freepik', 'apple pro apps'] },
  { category: 'Streaming & Media', keywords: ['youtube', 'netflix', 'vieon', 'fpt', 'spotify', 'deezer', 'crunchyroll', 'disney', 'plex'] },
  { category: 'Education & Study', keywords: ['duolingo', 'udemy', 'datacamp', 'quizlet', 'mathway', 'elsa', 'quizizz', 'studocu', '123doc', 'turnitin'] },
  { category: 'Productivity & Office', keywords: ['zoom', 'teamviewer', 'grammarly', 'notion', 'linkedin', 'office', 'windows', 'wps'] },
  { category: 'Development & Web', keywords: ['wordpress', 'kingthemes', 'jetbrains', 'perfmatters', 'wp rocket', 'shopengine', 'breakdance', 'elementskit'] },
  { category: 'Utilities & Storage', keywords: ['fshare', 'google one', 'dropbox'] },
  { category: 'Digital Services', keywords: ['apple id', 'tinder', 'telegram', 'gmail', 'discord', 'itunes', 'gift card'] },
];

const fallbackCategory = 'Digital Services';

function assignCategory(product) {
  const manualCat = manual.get(product.id);
  if (manualCat) {
    return { category: manualCat, matched: true, source: 'manual' };
  }
  const lower = product.name.toLowerCase();
  for (const { category, keywords } of rules) {
    if (keywords.some(keyword => lower.includes(keyword))) {
      return { category, matched: true, source: 'rule' };
    }
  }
  return { category: fallbackCategory, matched: false, source: 'fallback' };
}

function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const stats = new Map();
  const fallbackIds = [];

  for (const product of data.products) {
    const { category, matched } = assignCategory(product);
    if (!matched) {
      fallbackIds.push(product.id);
    }
    product.category = category;
    stats.set(category, (stats.get(category) || 0) + 1);
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');

  console.log('Updated categories for ' + data.products.length + ' products.');
  console.log('Category counts: ' + JSON.stringify(Object.fromEntries(stats)));

  if (fallbackIds.length) {
    console.warn('Fallback used for: ' + fallbackIds.join(', '));
  }
}

main();
