import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const languages = ['en', 'es', 'ca', 'de', 'fr', 'it', 'nl'];
const scopes = [
  'calendar/src/i18n',
  'charts/src/i18n',
  'info/src/i18n',
  'inputs/src/i18n',
  'login/src/i18n',
  'login/src/i18n-welcome',
  'table/src/i18n',
  'utils/src/i18n'
];
const base = resolve('projects/wizardry-theme');
const errors = [];

function flatten(object, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(object)) {
    const name = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, name, result);
    } else {
      result[name] = value;
    }
  }
  return result;
}

for (const scope of scopes) {
  const catalogs = {};
  for (const language of languages) {
    try {
      catalogs[language] = flatten(JSON.parse(readFileSync(resolve(base, scope, `${language}.json`), 'utf8')));
    } catch (error) {
      errors.push(`${scope}/${language}: ${error.message}`);
    }
  }
  if (!catalogs.en) continue;
  for (const language of languages) {
    const catalog = catalogs[language];
    if (!catalog) continue;
    for (const key of Object.keys(catalog)) {
      if (!(key in catalogs.en)) errors.push(`${scope}/${language}: unexpected key ${key}`);
    }
    for (const [key, source] of Object.entries(catalogs.en)) {
      const target = catalog[key];
      if (typeof target !== 'string' || !target.trim()) {
        errors.push(`${scope}/${language}: missing or empty key ${key}`);
        continue;
      }
      const tokens = value => [...value.matchAll(/{{[^{}]+}}|ERR_[A-Z0-9]+/g)]
        .map(match => match[0].replace(/\s+/g, '')).sort((a, b) => {
          if (a === b) return 0;
          return a < b ? -1 : 1;
        }).join('|');
      if (tokens(source) !== tokens(target)) errors.push(`${scope}/${language}: mismatched tokens in ${key}`);
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Translation catalogs verified for ${scopes.length} scopes and ${languages.length} languages.`);
}
