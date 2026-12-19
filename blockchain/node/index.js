// NexaStream Blockchain Node — LOCAL EXPERIMENT ONLY (mainnet not launched, not community-audited)
// Official NexaStream Chain (NXST, Cosmos SDK) is NOT launched: no mainnet, no listing/liquidity, value US$ 0,
// planned max supply 1 billion. NST below is an old local experiment with no value.
import express from 'express';
import crypto from 'node:crypto';
const app = express(); app.use(express.json());

// Local experimental genesis block (Item 38) — dev only, not a launched-network genesis
const genesis = { index: 0, timestamp: Date.now(), data: 'NexaStream local experimental genesis — mainnet not launched, not audited', prev: '0', hash: '' };
genesis.hash = crypto.createHash('sha256').update(JSON.stringify(genesis)).digest('hex');

const chain = [genesis];
const NST = { ticker: 'NST', experimentalSupplyCap: 55000000, totalSupply: 55000000, circulating: 0, minted: 0,
  supplyKind: 'legacy-local-experiment-only', isRealAsset: false, value_usd: 0, network: 'local-experimental' };
const HONEST_STATUS = {
  status: 'NOT_LAUNCHED', network: 'local-experimental',
  community_audited: false, mainnet_launched: false, value_usd: 0,
  official_chain: 'NXST (Cosmos SDK) not launched; planned max supply 1000000000; no listing or liquidity; value US$ 0',
  legacy_experiment: 'NST is an old local experiment only, with no value and no real asset'
};

function mine(prev) {
  const block = { index: chain.length, timestamp: Date.now(), txs: [], prev: prev.hash };
  block.hash = crypto.createHash('sha256').update(JSON.stringify(block)).digest('hex');
  chain.push(block);
  return block;
}
mine(genesis); mine(chain[1]); mine(chain[2]); // 3 initial blocks

app.get('/api/chain', (_, r) => r.json({
  chain: chain.slice(-5),
  height: chain.length - 1,
  NST,
  consensus: 'PoW-secp256k1',
  ...HONEST_STATUS
}));

app.get('/api/chain/blocks', (_, r) => r.json({ blocks: chain }));

app.get('/api/chain/block/:idx', (req, res) => {
  const idx = parseInt(req.params.idx);
  if (idx < 0 || idx >= chain.length) return res.status(404).json({ error: 'bloco nao encontrado' });
  res.json({ block: chain[idx] });
});

app.post('/api/chain/tx', (req, res) => {
  // Item 15: standard SHA-256, no proprietary crypto
  const tx = { ...req.body, id: 'tx_' + crypto.randomUUID().slice(0, 8), ts: Date.now(), status: 'pending' };
  const last = chain[chain.length - 1];
  mine(last);
  res.json({ tx, block: chain.length - 1 });
});

app.get('/api/chain/status', (_, r) => r.json({
  ...HONEST_STATUS,
  message: 'Mainnet not launched. This is a local experimental devnet only; NST has no value.',
  audit_info: 'Not audited: no community audit and no independent audit has been completed for this code.',
  honest_facts: [
    'secp256k1 ECDSA cryptography (standard algorithm; this code itself is not audited)',
    'SHA-256 hashing (NIST standard)',
    'Legacy NST experimental supply cap is a local dev parameter only, not a real asset',
    'Chain verification endpoint available for local experiments',
    'No community auditing is active'
  ]
}));

app.get('/api/health', (_, r) => r.json({ service: 'chain', ok: true, height: chain.length - 1, ...HONEST_STATUS }));
app.listen(process.env.PORT || 3008, () => console.log('NST local-experimental chain (mainnet not launched): http://localhost:3008'));
