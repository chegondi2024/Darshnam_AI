#!/usr/bin/env node

const { fetchRealTimeStatus } = require('../server/liveDataService');

const SECTORS = [
  'tirupati',
  'vijayawada',
  'srisailam',
  'simhachalam',
  'annavaram',
  'sabarimala',
  'madurai_meenakshi',
  'varanasi_kashi',
  'puri_jagannath',
  'kedarnath',
  'badrinath',
  'somnath'
];

const MAX_WAIT_HOURS = Number(process.env.MAX_WAIT_HOURS || 36);
const FAIL_ON_UNAVAILABLE = String(process.env.FAIL_ON_UNAVAILABLE || 'false').toLowerCase() === 'true';

function isFiniteNumber(v) {
  return Number.isFinite(Number(v));
}

function inRange(v, min, max) {
  return isFiniteNumber(v) && Number(v) >= min && Number(v) <= max;
}

function validatePayload(sector, payload) {
  const issues = [];
  const warnings = [];

  if (!payload || typeof payload !== 'object') {
    issues.push('payload is missing or not an object');
    return { issues, warnings };
  }

  if (!payload.source || typeof payload.source !== 'string') {
    issues.push('source is missing');
  }

  if (payload.source && /FALLBACK/i.test(String(payload.source))) {
    issues.push(`fallback source detected: ${payload.source}`);
  }

  if (payload.isLive === true) {
    const free = payload?.darshan_metrics?.free_waiting?.value;
    const ticket = payload?.darshan_metrics?.ticket_waiting?.value;
    const lockers = payload?.facilities?.lockers?.fullness;

    if (free !== undefined && free !== null && !inRange(free, 0, MAX_WAIT_HOURS)) {
      issues.push(`free_waiting out of range: ${free}`);
    }
    if (ticket !== undefined && ticket !== null && !inRange(ticket, 0, MAX_WAIT_HOURS)) {
      issues.push(`ticket_waiting out of range: ${ticket}`);
    }
    if (lockers !== undefined && lockers !== null && !inRange(lockers, 0, 100)) {
      issues.push(`locker fullness out of range: ${lockers}`);
    }
    if (payload.availability && payload.availability === 'unavailable') {
      issues.push('isLive=true but availability=unavailable');
    }
  } else {
    if (payload.availability !== 'unavailable') {
      warnings.push('not live but availability is not explicitly unavailable');
    }
    if (!payload.reason) {
      warnings.push('unavailable payload missing reason');
    }
    if (FAIL_ON_UNAVAILABLE) {
      issues.push('sector unavailable (FAIL_ON_UNAVAILABLE=true)');
    }
  }

  return { issues, warnings };
}

async function run() {
  const rows = [];
  let totalIssues = 0;

  for (const sector of SECTORS) {
    try {
      const payload = await fetchRealTimeStatus(sector, true);
      const { issues, warnings } = validatePayload(sector, payload);
      totalIssues += issues.length;
      rows.push({
        sector,
        live: payload && payload.isLive === true ? 'yes' : 'no',
        source: payload && payload.source ? String(payload.source) : '-',
        issues: issues.length,
        warnings: warnings.length,
        detail: issues.concat(warnings).join('; ')
      });
    } catch (err) {
      totalIssues += 1;
      rows.push({
        sector,
        live: 'no',
        source: '-',
        issues: 1,
        warnings: 0,
        detail: `fetch failed: ${err && err.message ? err.message : String(err)}`
      });
    }
  }

  console.log('\n[Live Telemetry Quality Report]');
  console.table(rows.map(r => ({
    sector: r.sector,
    live: r.live,
    source: r.source.length > 40 ? `${r.source.slice(0, 37)}...` : r.source,
    issues: r.issues,
    warnings: r.warnings
  })));

  const bad = rows.filter(r => r.issues > 0);
  if (bad.length > 0) {
    console.error('\nQuality gate failed. Invalid sector payloads:');
    for (const r of bad) {
      console.error(`- ${r.sector}: ${r.detail || 'invalid payload'}`);
    }
    process.exit(1);
  }

  const warn = rows.filter(r => r.warnings > 0);
  if (warn.length > 0) {
    console.warn('\nQuality gate passed with warnings:');
    for (const r of warn) {
      console.warn(`- ${r.sector}: ${r.detail}`);
    }
  } else {
    console.log('\nQuality gate passed with no issues.');
  }
}

run().catch((err) => {
  console.error('[check_live_quality] fatal error:', err && err.message ? err.message : err);
  process.exit(1);
});
