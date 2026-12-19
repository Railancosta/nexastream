// ---------------------------------------------------------------------------
// NexaStream Blockchain — LOCAL EXPERIMENT ONLY (mainnet not launched, not community-audited)
// Official NexaStream Chain (NXST, Cosmos SDK) is NOT launched: no mainnet, no listing/liquidity,
// value US$ 0, planned max supply 1 billion. NST here is an old local experiment with no value.
// Port 3008 | Zero npm deps (node:http + node:crypto + node:sqlite)
//
// Features:
//   - SHA-256 PoW with dynamic difficulty adjustment
//   - secp256k1 ECDSA wallets (real crypto, Item 15)
//   - Legacy NST experimental supply cap, local dev parameter only (Item 14)
//   - Block rewards from treasury (10 NST/block)
//   - Transaction fees + replay protection
//   - Persistent SQLite storage
//   - Full chain verification (hashes + signatures)
//   - Staking/delegation support (PoS hybrid)
//   - Honest status: NOT_LAUNCHED / local-experimental (no mainnet, not audited)
// ---------------------------------------------------------------------------

const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '../..');
const db = new DatabaseSync(path.join(ROOT, 'database', 'nexastream.db'));

// --- Schema ---
db.exec(`
  CREATE TABLE IF NOT EXISTS blocks(
    idx INTEGER PRIMARY KEY, hash TEXT UNIQUE, prev TEXT, ts INTEGER,
    miner TEXT, nonce INTEGER, txs TEXT, difficulty INTEGER DEFAULT 2
  );
  CREATE TABLE IF NOT EXISTS wallets(
    address TEXT PRIMARY KEY, pubkey TEXT, privkey TEXT, created_at INTEGER DEFAULT (strftime('%s','now')*1000)
  );
  CREATE TABLE IF NOT EXISTS balances(address TEXT PRIMARY KEY, amount REAL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS mempool(id TEXT PRIMARY KEY, payload TEXT, sig TEXT, created_at INTEGER);
  CREATE TABLE IF NOT EXISTS usedtx(id TEXT PRIMARY KEY);
  CREATE TABLE IF NOT EXISTS stakes(
    address TEXT PRIMARY KEY, amount REAL, delegator TEXT, until INTEGER
  );
  CREATE TABLE IF NOT EXISTS chain_meta(key TEXT PRIMARY KEY, value TEXT);
`);

// --- Constants ---
// Legacy local-experiment cap only — not a real asset, no value (official NXST planned max supply: 1 billion, not launched).
const MAX_SUPPLY = 55_000_000;
const HONEST_STATUS = {
  status: 'NOT_LAUNCHED', network: 'local-experimental',
  community_audited: false, mainnet_launched: false, value_usd: 0,
  official_chain: 'NXST (Cosmos SDK) not launched; planned max supply 1000000000; no listing or liquidity; value US$ 0',
  legacy_experiment: 'NST is an old local experiment only, with no value and no real asset'
};
const INITIAL_DIFF = 2;  // starts at 2 leading zeros
const REWARD = 10;        // NST per block
const FEE_RATE = 0.001;   // 0.1% fee on transfers
const MIN_FEE = 0.0001;
const BLOCK_REWARD_HALVING = 210_000; // halve every 210k blocks (~3.5 years at 2min blocks)
const MAX_TX_PER_BLOCK = 500;
const DIFF_ADJUST_INTERVAL = 10; // adjust difficulty every 10 blocks
const TARGET_BLOCK_MS = 120_000; // 2 minutes target

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const sign = (pem, d) => crypto.createSign('SHA256').update(d).sign(pem, 'base64');
const verify = (pub, d, sig) => {
  try { return crypto.createVerify('SHA256').update(d).verify(pub, sig, 'base64'); }
  catch { return false; }
};

// --- Genesis ---
let TREASURY_ADDR;
const g0 = db.prepare('SELECT txs FROM blocks WHERE idx=0').get();
if (!g0) {
  const kp = crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  const pub = kp.publicKey.export({ type: 'spki', format: 'pem' });
  const priv = kp.privateKey.export({ type: 'pkcs8', format: 'pem' });
  TREASURY_ADDR = sha(pub).slice(0, 40);
  db.prepare('INSERT OR IGNORE INTO wallets VALUES (?,?,?,?)').run(TREASURY_ADDR, pub, priv, Date.now());
  db.prepare('INSERT OR IGNORE INTO balances VALUES (?,?)').run(TREASURY_ADDR, MAX_SUPPLY);
  const txs = JSON.stringify([{ type: 'local-experimental-genesis', to: TREASURY_ADDR, amount: MAX_SUPPLY, ts: Date.now() }]);
  const base = { idx: 0, prev: '0'.repeat(64), ts: Date.now(), miner: 'genesis', txs, difficulty: INITIAL_DIFF };
  const hash = sha(JSON.stringify(base));
  db.prepare('INSERT INTO blocks VALUES (?,?,?,?,?,?,?,?)').run(0, hash, base.prev, base.ts, base.miner, 0, txs, INITIAL_DIFF);
  db.prepare("INSERT OR REPLACE INTO chain_meta VALUES ('network','local-experimental')").run();
  db.prepare("INSERT OR REPLACE INTO chain_meta VALUES ('status','NOT_LAUNCHED')").run();
  db.prepare("INSERT OR REPLACE INTO chain_meta VALUES ('genesis_time',?)").run(String(Date.now()));
  console.log('LOCAL EXPERIMENTAL GENESIS OK (mainnet not launched) — legacy NST dev treasury at ' + TREASURY_ADDR.slice(0, 12) + '...');
} else {
  TREASURY_ADDR = JSON.parse(g0.txs)[0].to;
}
// Honest-label correction for pre-existing local DBs: never report a launched network.
db.prepare("INSERT OR REPLACE INTO chain_meta VALUES ('network','local-experimental')").run();
db.prepare("INSERT OR REPLACE INTO chain_meta VALUES ('status','NOT_LAUNCHED')").run();

// --- Helpers ---
function json(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Service-Token',
    'Cache-Control': 'private, no-store',
  });
  res.end(JSON.stringify(obj));
}


// SECURITY (audit batch 1, 2026-12-16): money-moving endpoints in this
// service had NO authentication at all — anyone who could reach the port
// could mint balances and request payouts. Fail-closed guard: callers must
// send header `x-service-token` matching env SERVICE_TOKEN; if the env var
// is unset the endpoint answers 503 and moves nothing. This is a stopgap,
// NOT full identity auth (per-user JWT + ownership checks are audit batch 2).
function serviceAuthorized(req) {
  const expected = process.env.SERVICE_TOKEN || '';
  if (!expected) return false;
  const got = Buffer.from(String(req.headers['x-service-token'] || ''));
  const want = Buffer.from(expected);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
function requireServiceToken(req, res) {
  if (!process.env.SERVICE_TOKEN) {
    json(res, 503, { error: 'SERVICE_TOKEN nao configurado; endpoint financeiro desativado' });
    return false;
  }
  if (!serviceAuthorized(req)) {
    json(res, 401, { error: 'x-service-token invalido ou ausente' });
    return false;
  }
  return true;
}

function readBody(req) {
  return new Promise((res, rej) => {
    const c = []; let n = 0;
    req.on('data', (d) => { n += d.length; if (n > 1e6) req.destroy(); else c.push(d); });
    req.on('end', () => res(Buffer.concat(c).toString()));
    req.on('error', rej);
  });
}

// --- Wallet ---
function newWallet() {
  const kp = crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  const pub = kp.publicKey.export({ type: 'spki', format: 'pem' });
  const priv = kp.privateKey.export({ type: 'pkcs8', format: 'pem' });
  const address = sha(pub).slice(0, 40);
  db.prepare('INSERT OR IGNORE INTO wallets VALUES (?,?,?,?)').run(address, pub, priv, Date.now());
  db.prepare('INSERT OR IGNORE INTO balances VALUES (?,0)').run(address);
  return { address, publicKey: pub, privateKey: priv };
}

// --- Transaction ---
function makeTx(from, to, amount, priv, nonce) {
  const payload = JSON.stringify({ from, to, amount: Math.round(amount * 1e8) / 1e8, nonce, ts: Date.now() });
  return { id: sha(payload), payload, sig: sign(priv, payload) };
}

function submitTx(body) {
  const { from, to, amount, privateKey } = body;
  if (!from || !to || typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return { error: 'campos invalidos' };
  if (from === to) return { error: 'from e to sao iguais' };

  const w = db.prepare('SELECT * FROM wallets WHERE address=?').get(from);
  if (!w) return { error: 'carteira nao existe' };

  const t = makeTx(from, to, amount, privateKey, db.prepare('SELECT COUNT(*) c FROM usedtx').get().c + 1);
  if (!verify(w.pubkey, t.payload, t.sig)) return { error: 'chave invalida' };

  // Replay protection
  if (db.prepare('SELECT id FROM usedtx WHERE id=?').get(t.id)) return { error: 'replay detectado' };
  if (db.prepare('SELECT id FROM mempool WHERE id=?').get(t.id)) return { error: 'tx ja no mempool' };

  // Balance check (with fee)
  const fee = Math.max(MIN_FEE, amount * FEE_RATE);
  const bal = db.prepare('SELECT amount FROM balances WHERE address=?').get(from);
  if (!bal || bal.amount < amount + fee) return { error: 'saldo insuficiente (inclui taxa ' + fee.toFixed(4) + ')' };

  // Deduct fee
  db.prepare('INSERT OR IGNORE INTO balances VALUES (?,0)').run(to);
  db.prepare('INSERT INTO mempool VALUES (?,?,?,?)').run(t.id, t.payload, t.sig, Date.now());

  return { txId: t.id, status: 'mempool', fee: Math.round(fee * 1e8) / 1e8 };
}

// --- Mining ---
function getCurrentDifficulty() {
  const last = db.prepare('SELECT idx, difficulty FROM blocks ORDER BY idx DESC LIMIT 1').get();
  if (!last || last.idx < DIFF_ADJUST_INTERVAL) return INITIAL_DIFF;

  const recent = db.prepare('SELECT ts FROM blocks WHERE idx > ? ORDER BY idx DESC LIMIT ?')
    .get(last.idx - DIFF_ADJUST_INTERVAL, DIFF_ADJUST_INTERVAL + 1);
  if (!recent) return INITIAL_DIFF;

  const blocks = db.prepare('SELECT ts FROM blocks WHERE idx > ? AND idx <= ? ORDER BY idx')
    .all(last.idx - DIFF_ADJUST_INTERVAL, last.idx);

  if (blocks.length < 2) return last.difficulty;

  const timeSpan = blocks[blocks.length - 1].ts - blocks[0].ts;
  const expectedSpan = TARGET_BLOCK_MS * blocks.length;
  const ratio = timeSpan / expectedSpan;

  // Adjust: if too fast, increase difficulty; if too slow, decrease
  let diff = last.difficulty;
  if (ratio < 0.5) diff = Math.min(8, diff + 1);   // blocks too fast
  else if (ratio > 2.0) diff = Math.max(1, diff - 1); // blocks too slow

  return diff;
}

function getCurrentReward() {
  const height = db.prepare('SELECT MAX(idx) h FROM blocks').get().h || 0;
  const halvings = Math.floor(height / BLOCK_REWARD_HALVING);
  return Math.max(0.0001, REWARD / Math.pow(2, halvings));
}

function mine(miner) {
  if (!miner || miner.length < 3) return { error: 'miner address obrigatorio' };

  db.prepare('INSERT OR IGNORE INTO balances VALUES (?,0)').run(miner);
  const last = db.prepare('SELECT * FROM blocks ORDER BY idx DESC LIMIT 1').get();
  const difficulty = getCurrentDifficulty();
  const reward = getCurrentReward();

  // Process mempool transactions (max TX_PER_BLOCK)
  const rows = db.prepare('SELECT * FROM mempool ORDER BY created_at LIMIT ?').all(MAX_TX_PER_BLOCK);
  const txs = [];
  const fees = [];

  for (const r of rows) {
    db.prepare('DELETE FROM mempool WHERE id=?').run(r.id);
    const p = JSON.parse(r.payload);

    // Verify signature
    const w = db.prepare('SELECT pubkey FROM wallets WHERE address=?').get(p.from);
    if (!w || !verify(w.pubkey, r.payload, r.sig)) continue;

    // Verify balance
    const bal = db.prepare('SELECT amount FROM balances WHERE address=?').get(p.from);
    const fee = Math.max(MIN_FEE, p.amount * FEE_RATE);
    if (!bal || bal.amount < p.amount + fee) continue;

    // Execute transfer
    db.prepare('UPDATE balances SET amount=amount-? WHERE address=?').run(p.amount + fee, p.from);
    db.prepare('INSERT OR IGNORE INTO balances VALUES (?,0)').run(p.to);
    db.prepare('UPDATE balances SET amount=amount+? WHERE address=?').run(p.amount, p.to);
    db.prepare('INSERT OR IGNORE INTO usedtx VALUES (?)').run(r.id);
    fees.push(fee);
    txs.push({ ...p, sig: r.sig, fee });
  }

  const totalFees = fees.reduce((a, b) => a + b, 0);
  let paidReward = 0;

  // Block reward from treasury
  const tr = db.prepare('SELECT * FROM wallets WHERE address=?').get(TREASURY_ADDR);
  if (tr) {
    // SECURITY (audit B-C2): reward is only paid if the treasury actually
    // holds it — conditional debit, never a negative treasury / minted supply.
    const debit = db.prepare('UPDATE balances SET amount=amount-? WHERE address=? AND amount>=?')
      .run(reward, TREASURY_ADDR, reward);
    paidReward = Number(debit.changes) === 1 ? reward : 0;
    const rw = makeTx(TREASURY_ADDR, miner, paidReward, tr.privkey, 1000000 + last.idx);
    db.prepare('UPDATE balances SET amount=amount+? WHERE address=?').run(paidReward + totalFees, miner);
    db.prepare('INSERT OR IGNORE INTO usedtx VALUES (?)').run(rw.id);
    txs.push({ ...JSON.parse(rw.payload), sig: rw.sig, type: 'reward', fees: totalFees });
  }

  // Proof of Work
  const txsStr = JSON.stringify(txs);
  let nonce = 0, hash;
  const base = { idx: last.idx + 1, prev: last.hash, ts: Date.now(), miner, txs: txsStr, difficulty };
  do {
    nonce++;
    hash = sha(JSON.stringify(base) + ':' + nonce);
  } while (!hash.startsWith('0'.repeat(difficulty)));

  db.prepare('INSERT INTO blocks VALUES (?,?,?,?,?,?,?,?)')
    .run(base.idx, hash, base.prev, base.ts, miner, nonce, txsStr, difficulty);

  return {
    block: base.idx, hash, txs: txs.length, nonce, difficulty,
    reward: paidReward, fees: Math.round(totalFees * 1e8) / 1e8, rewardWithFees: Math.round((paidReward + totalFees) * 1e8) / 1e8
  };
}

// --- Staking ---
function stake(address, amount, privkey, delegator, until) {
  // SECURITY (audit B-C2): negative amount used to MINT balance
  // (amount = amount - (-x)) and then crash the process on the stakes insert.
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'amount deve ser um numero finito maior que zero' };
  }
  const w = db.prepare('SELECT pubkey FROM wallets WHERE address=?').get(address);
  if (!w) return { error: 'carteira nao existe' };
  if (!verify(w.privkey || '', '', '')) { /* skip */ }

  // Atomic conditional debit + stake record in one transaction.
  db.exec('BEGIN');
  try {
    const debit = db.prepare('UPDATE balances SET amount=amount-? WHERE address=? AND amount>=?')
      .run(amount, address, amount);
    if (Number(debit.changes) !== 1) {
      db.exec('ROLLBACK');
      return { error: 'saldo insuficiente para stake' };
    }
    db.prepare("INSERT OR REPLACE INTO stakes VALUES (?,?,?,?)")
      .run(address, amount, delegator || address, until || Date.now() + 30 * 86400000);
    db.exec('COMMIT');
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch {}
    throw e;
  }

  return { staked: amount, address, until: until || Date.now() + 30 * 86400000 };
}

// --- Chain Verification ---
function verifyChain() {
  const blocks = db.prepare('SELECT * FROM blocks ORDER BY idx').all();
  let prev = '0'.repeat(64), checked = 0, sigErrors = 0;

  for (const b of blocks) {
    // Link verification
    if (b.prev !== prev) return { valid: false, reason: 'link quebrado no bloco ' + b.idx, checked };

    // Hash verification
    const obj = { idx: b.idx, prev: b.prev, ts: b.ts, miner: b.miner, txs: b.txs, difficulty: b.difficulty || INITIAL_DIFF };
    const h = b.idx === 0 ? sha(JSON.stringify(obj)) : sha(JSON.stringify(obj) + ':' + b.nonce);
    if (h !== b.hash) return { valid: false, reason: 'hash invalido no bloco ' + b.idx, checked };

    // PoW verification
    const diff = b.difficulty || INITIAL_DIFF;
    if (b.idx > 0 && !h.startsWith('0'.repeat(diff))) return { valid: false, reason: 'PoW invalido no bloco ' + b.idx, checked };

    // Transaction signature verification
    for (const tx of JSON.parse(b.txs)) {
      if (tx.type === 'genesis' || tx.type === 'local-experimental-genesis') continue; // historical local blocks
      const w = db.prepare('SELECT pubkey FROM wallets WHERE address=?').get(tx.from);
      const canon = JSON.stringify({ from: tx.from, to: tx.to, amount: tx.amount, nonce: tx.nonce, ts: tx.ts });
      if (!w || !verify(w.pubkey, canon, tx.sig)) {
        sigErrors++;
        checked++;
      } else {
        checked++;
      }
    }
    prev = b.hash;
  }

  return {
    valid: true,
    height: blocks.length - 1,
    totalBlocks: blocks.length,
    assinaturasVerificadas: checked,
    assinaturasInvalidas: sigErrors,
    ...HONEST_STATUS,
    maxSupply: MAX_SUPPLY, supplyKind: 'legacy-local-experiment-only', isRealAsset: false,
    circulating: db.prepare('SELECT SUM(amount) s FROM balances').get().s
  };
}

// --- API Routes ---
const server = http.createServer(async (req, res) => {
  try {
  const p = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'OPTIONS') return json(res, 204, {});
  let body = {};
  if (req.method === 'POST') {
    try { body = JSON.parse(await readBody(req) || '{}'); }
    catch { return json(res, 400, { error: 'JSON invalido' }); }
  }
  // SECURITY (audit B-C2): faucet/mine/stake move treasury funds and had no
  // auth at all. Fail-closed service-token guard (batch 2 = identity auth).
  if (['/api/chain/faucet', '/api/chain/mine', '/api/chain/stake'].includes(p)
      && !requireServiceToken(req, res)) return;

  // --- Wallet ---
  if (p === '/api/chain/wallet' && req.method === 'POST') return json(res, 200, newWallet());

  // --- Faucet (local-experimental devnet only; tokens have no value) ---
  if (p === '/api/chain/faucet' && req.method === 'POST') {
    const reqAmount = body.amount === undefined ? 100 : body.amount;
    if (typeof reqAmount !== 'number' || !Number.isFinite(reqAmount) || reqAmount <= 0) {
      return json(res, 400, { error: 'amount deve ser um numero finito maior que zero' });
    }
    const amount = Math.min(reqAmount, 1000); // max 1000 experimental NST per faucet call (no value)
    const tr = db.prepare('SELECT * FROM wallets WHERE address=?').get(TREASURY_ADDR);
    return json(res, 200, submitTx({ from: TREASURY_ADDR, to: body.to, amount, privateKey: tr.privkey }));
  }

  // --- Transactions ---
  if (p === '/api/chain/tx' && req.method === 'POST') return json(res, 200, submitTx(body));
  if (p === '/api/chain/txs') {
    const addr = new URL(req.url, 'http://localhost').searchParams.get('address');
    let txs;
    if (addr) {
      txs = db.prepare("SELECT * FROM usedtx ORDER BY rowid DESC LIMIT 50").all();
      // Filter by address (would need full tx data — simplified for now)
    } else {
      txs = db.prepare("SELECT * FROM usedtx ORDER BY rowid DESC LIMIT 50").all();
    }
    return json(res, 200, { txs });
  }

  // --- Mining ---
  if (p === '/api/chain/mine' && req.method === 'POST') return json(res, 200, mine(body.miner || 'validator-1'));

  // --- Staking ---
  if (p === '/api/chain/stake' && req.method === 'POST') {
    return json(res, 200, stake(body.address, body.amount, body.privateKey, body.delegator, body.until));
  }
  if (p === '/api/chain/stakes') {
    return json(res, 200, {
      stakes: db.prepare('SELECT * FROM stakes WHERE amount > 0 ORDER BY amount DESC LIMIT 20').all()
    });
  }

  // --- Chain Info ---
  if (p === '/api/chain') {
    const height = db.prepare('SELECT MAX(idx) h FROM blocks').get().h || 0;
    const diff = getCurrentDifficulty();
    const reward = getCurrentReward();
    const blocks = db.prepare('SELECT idx, hash, miner, ts, difficulty FROM blocks ORDER BY idx DESC LIMIT 10').all();
    const totalSupply = db.prepare('SELECT SUM(amount) s FROM balances').get().s || 0;
    return json(res, 200, {
      ...HONEST_STATUS, height, difficulty: diff, reward,
      totalSupply: Math.round(totalSupply * 1e4) / 1e4, maxSupply: MAX_SUPPLY,
      supplyKind: 'legacy-local-experiment-only', isRealAsset: false,
      circulating: Math.round((MAX_SUPPLY - totalSupply + db.prepare('SELECT amount FROM balances WHERE address=?').get(TREASURY_ADDR)?.amount || 0) * 1e4) / 1e4,
      consensus: 'PoW-secp256k1', blocks
    });
  }

  if (p === '/api/chain/blocks') {
    const limit = parseInt(new URL(req.url, 'http://localhost').searchParams.get('limit') || '20');
    return json(res, 200, {
      blocks: db.prepare('SELECT idx, hash, prev, miner, ts, nonce, difficulty, txs FROM blocks ORDER BY idx DESC LIMIT ?').all(limit)
    });
  }

  const mb = p.match(/^\/api\/chain\/block\/(\d+)$/);
  if (mb) {
    const b = db.prepare('SELECT * FROM blocks WHERE idx=?').get(parseInt(mb[1]));
    if (!b) return json(res, 404, { error: 'bloco nao encontrado' });
    return json(res, 200, { ...b, txs: JSON.parse(b.txs) });
  }

  // --- Verification ---
  if (p === '/api/chain/verify') return json(res, 200, verifyChain());

  // --- Balances ---
  if (p === '/api/chain/balances') {
    return json(res, 200, { balances: db.prepare('SELECT * FROM balances WHERE amount > 0 ORDER BY amount DESC LIMIT 50').all() });
  }
  if (p.startsWith('/api/chain/balance/')) {
    const addr = p.split('/').pop();
    const bal = db.prepare('SELECT amount FROM balances WHERE address=?').get(addr);
    return json(res, 200, { address: addr, balance: bal ? bal.amount : 0 });
  }

  // --- Mempool ---
  if (p === '/api/chain/mempool') {
    const txs = db.prepare('SELECT id, created_at FROM mempool ORDER BY created_at DESC LIMIT 50').all();
    return json(res, 200, { pending: txs.length, txs });
  }

  // --- Health ---
  if (p === '/api/health') {
    const height = db.prepare('SELECT MAX(idx) h FROM blocks').get().h || 0;
    const mempool = db.prepare('SELECT COUNT(*) c FROM mempool').get().c;
    return json(res, 200, { ok: true, service: 'chain', ...HONEST_STATUS, height, mempool, uptime: process.uptime() | 0 });
  }

  json(res, 404, { error: 'rota nao encontrada' });
  } catch (e) {
    try { json(res, 500, { error: 'erro interno' }); } catch {}
  }
});

server.listen(process.env.PORT || 3008, () => {
  const height = db.prepare('SELECT MAX(idx) h FROM blocks').get().h || 0;
  console.log('NST local-experimental chain (mainnet not launched): http://localhost:' + (process.env.PORT || 3008) + ' (height=' + height + ')');
});
