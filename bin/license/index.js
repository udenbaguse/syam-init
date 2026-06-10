import { mit } from './mit.js';
import { isc } from './isc.js';
import { bsd } from './bsd.js';
import { apache } from './apache.js';
import { gpl } from './gpl.js';

export const licenseTemplates = {
  mit,
  isc,
  'bsd-3-clause': bsd,
  'apache-2.0': apache,
  'gpl-3.0': gpl
};

export function generateLicense(licenseKey, author) {
  const key = licenseKey.toLowerCase();
  const template = licenseTemplates[key];
  if (!template) return '';
  const year = new Date().getFullYear().toString();
  return template
    .replace(/\[year\]/g, year)
    .replace(/\[yyyy\]/g, year)
    .replace(/\[fullname\]/g, author || '')
    .replace(/\[name of copyright owner\]/g, author || '');
}
