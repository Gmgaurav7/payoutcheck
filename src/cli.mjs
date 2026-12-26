#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCSV, auditOrders, exceptionsToCSV } from './audit.mjs';
const [file, out] = process.argv.slice(2);
if (!file) { console.error('Usage: node src/cli.mjs <settlement.csv> [exceptions-out.csv]'); process.exit(2); }
const { exceptions, summary } = auditOrders(parseCSV(readFileSync(file, 'utf8')));
console.log(JSON.stringify(summary, null, 2));
if (out) { writeFileSync(out, exceptionsToCSV(exceptions)); console.log(`Wrote ${exceptions.length} exceptions to ${out}`); }
