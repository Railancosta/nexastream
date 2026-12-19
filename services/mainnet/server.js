// NexaStream launch-gate service — DISABLED / NOT LAUNCHED.
// Honest official state: NexaStream Chain (NXST, Cosmos SDK) is NOT launched.
// There is no mainnet, no listing, no liquidity, and NXST value is US$ 0;
// planned max supply is 1 billion. NST was an old local experiment with no value.
// This service can no longer activate anything: every mutating/genesis route
// answers 410 Gone with status NOT_LAUNCHED. Historical gate rows are kept
// read-only for the record; they are unverified and prove no audit or launch.
const http = require('node:http');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '../..');
const db = new DatabaseSync(path.join(ROOT, 'database', 'mainnet.db'));
db.exec(`CREATE TABLE IF NOT EXISTS gates(id TEXT PRIMARY KEY, name TEXT, required INTEGER DEFAULT 1, passed INTEGER DEFAULT 0, evidence TEXT, ts INTEGER);
CREATE TABLE IF NOT EXISTS attestations(id TEXT PRIMARY KEY, gate TEXT, attester TEXT, role TEXT, ts INTEGER, UNIQUE(gate, attester));
CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY, type TEXT, detail TEXT, ts INTEGER);`);

const GATES = [
  ['stable_testnet', 'Testnet estavel (janela temporal medida)'],
  ['independent_audit', 'Auditoria independente (quorum 2-de-3)'],
  ['consensus_testing', 'Consensus testing PASS'],
  ['security_testing', 'Security + fuzz testing PASS'],
  ['disaster_recovery', 'DR restore test PASS'],
  ['documentation', 'Documentacao completa'],
  ['monitoring', 'Observabilidade ativa'],
  ['emergency_procedures', 'Procedimentos de emergencia testados'],
  ['final_genesis', 'Genesis final configurado'],
  ['validator_infrastructure', 'Infraestrutura de validadores registrada'],
];
for (const [id, name] of GATES) db.prepare('INSERT OR IGNORE INTO gates (id,name) VALUES (?,?)').run(id, name);

const HONEST_STATUS = {
  status: 'NOT_LAUNCHED', network: 'local-experimental',
  community_audited: false, mainnet_launched: false, value_usd: 0,
  official_chain: 'NXST (Cosmos SDK) not launched; planned max supply 1000000000; no listing or liquidity; value US$ 0',
  legacy_experiment: 'NST is an old local experiment only, with no value and no real asset',
  message: 'Mainnet not launched. Activation is disabled; no genesis exists for a launched network.'
};

function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' }); res.end(JSON.stringify(obj)); }

function status() {
  // Historical rows only: 'passed' flags from the old experiment are unverified
  // and must never be read as an audit, a genesis, or launch readiness.
  const gates = db.prepare('SELECT * FROM gates').all();
  const missing = gates.filter(g => g.required && !g.passed).map(g => g.id);
  return {
    ...HONEST_STATUS,
    mode: 'not-launched',
    genesis: null,
    ready: false,
    activation_enabled: false,
    gates, missing,
    gates_note: 'Historical unverified records only; not evidence of audit or launch readiness.'
  };
}

const server = http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'OPTIONS') return json(res, 204, {});
  // Route names below are kept only so old callers get an honest refusal
  // instead of a false claim: mainnet not launched, activation disabled.
  if (p === '/api/mainnet/status') return json(res, 200, status());
  if (p === '/api/mainnet/genesis') return json(res, 410, { ...HONEST_STATUS, genesis: null, error: 'gone: no launched-network genesis exists' });
  if (p === '/api/mainnet/evidence' && req.method === 'POST') {
    return json(res, 410, { ...HONEST_STATUS, error: 'gone: launch gates are disabled, mainnet not launched' });
  }
  if (p === '/api/mainnet/attest' && req.method === 'POST') {
    return json(res, 410, { ...HONEST_STATUS, error: 'gone: attestations disabled; not community-audited, no independent audit completed' });
  }
  if (p === '/api/mainnet/activate' && req.method === 'POST') {
    return json(res, 410, { ...HONEST_STATUS, mode: 'not-launched', error: 'gone: activation disabled, mainnet not launched' });
  }
  json(res, 404, { error: 'rota nao encontrada' });
});
server.listen(3024, () => console.log('Launch gate DISABLED (mainnet not launched): http://localhost:3024 | status: NOT_LAUNCHED'));
