# NexaStream — Official dApp & Global Web3 Video Platform

> ## 🌐 Official dApp / Official Website
>
> **👉 [https://nexastream.org/](https://nexastream.org/) 👈**
>
> This is the **only official NexaStream dApp website**. Watch, upload, Shorts,
> Creator Studio, wallet, crypto payments, Premium, P2P Core, Global OS
> Universe and the NexaStream Chain (NXST) pages all live there.
> Any other site claiming to be NexaStream, or claiming to sell NXST today,
> is **not official**.

**NexaStream** is a global video platform built for creators: monetization
from day one, a transparent **50/50 revenue split**, **crypto-only payments**,
and a peer-to-peer core designed so the platform does not depend on paid
central servers, storage or CDN.

- **Official dApp:** https://nexastream.org/
- **Android app (APK v2.0):** https://nexastream.org/nexastream-app.apk
- **Run a Validator:** https://nexastream.org/#validator
- **GitHub repository:** https://github.com/Railancosta/nexastream
- **Languages:** English (international) · Português · Español
- **Currency:** USD ($) — payments in crypto

---

## 💸 Creator economics — 50/50, from day one

| Revenue | Creator | Owner |
| --- | ---: | ---: |
| Advertising | **50%** | 50% |
| Channel subscriptions (each creator sets their own monthly price) | **50%** | 50% |

- No 10% platform fund. The split is a pure **50/50 on all platform profits**
  (ads + subscriptions combined).
- No minimum threshold to start monetizing.
- **Tips** go directly to the creator's payout wallet.
- **NexaStream Premium — $2.50/month (optional):** $1.25 to the owner and
  $1.25 to a creators' pool distributed by subscriber watch time.
  Renewal is manual every 30 days; there is no auto-charge.
- **Payments are crypto-only** — no PayPal, no Pix, no Stripe, no cards.
  The live site supports ETH and Ethereum Mainnet USDT / USDC / DAI through
  an injected wallet (e.g. MetaMask), with real ERC-20 `transfer` calldata
  and CoinGecko pricing. BTC, SOL and other non-Ethereum coins are
  explicitly **not** sendable from the site today.
- The in-site crypto market view lists the **top 1,000 coins from
  CoinGecko's** free API, labeled as CoinGecko.

> **Honest status:** on-chain 50/50 settlement is **not live yet**. The
> Ethereum RevenueSplitter contract was built and tested locally but never
> deployed; settlement is migrating to a native NexaStream Chain module
> that activates at NXST mainnet (see below). Until then, settlement is by
> direct wallet transactions / ledger records, and the site says so.

---

## 🎬 What is live on the official dApp today

- **Feed, Shorts, watch pages, search, categories** — local uploads mixed
  with the live backend catalog; direct `/watch?v=…` links auto-open the
  video.
- **Accounts & channels** — email/password, Sign-In With Ethereum,
  passkeys/WebAuthn, and OAuth flows (Google / Microsoft / X / Discord /
  Facebook / GitHub Device Flow) where provider IDs are configured.
- **Uploads** — chunked, with per-chunk and whole-file SHA-256, real CIDv1
  generation, pause/resume, stored in IndexedDB.
- **Creator Studio** — real local 14-day metrics, per-video edit/delete,
  subscriptions & bell, per-creator 50/50 ledger (starts at $0.00 — no
  invented revenue).
- **Revenue & Payouts** — combined ads, Premium, subscriptions,
  Marketplace and Pro amounts from the real local ledger, Premium
  watch-time allocation, wallet settings and payout requests.
- **Advertising** — ExoClick VAST pre-roll / mid-roll / Shorts break with a
  neutral "Ad" label, countdown and skip after 5 seconds of actual
  playback. Impressions are logged only when an ad actually starts.
- **Go Live (local preview)** — real camera preview, local chat and
  MediaRecorder recording publishable afterward. Public broadcast still
  needs ingest/signaling infrastructure; the site labels it honestly.
- **Wallet** — injected-wallet connection, real address/balance reads from
  public RPCs, and an in-app BIP39 wallet (phrase shown once, never
  stored; key material encrypted with PBKDF2-SHA-256 + AES-256-GCM).
  NST tokens in the app are **test-only and have no value**.
- **Marketplace & DAO** — promotions and voting weighted by NST test
  balances, labeled as testnet. Partnerships are currently **zero** — we
  do not invent partners.
- **Global OS Universe** — a catalog of **156 operating systems** with
  official download/homepage links only. Free operating systems never
  require cryptocurrency or mandatory fees on NexaStream.
- **Mobile** — five-button bottom navigation (Home, Shorts, Upload,
  Subscriptions, Profile), responsive layout, accessibility support
  (keyboard, ARIA live regions, reduced motion, low-data mode).
- **Analytics & SEO** — GoatCounter analytics, sitemap + video sitemap,
  Open Graph / Twitter Cards / JSON-LD, Google Search Console and Bing
  Webmaster Tools verified.

### 📱 Android app v2.0

A lightweight WebView shell (66,419 bytes, package `com.nexastream.app`,
Android 7.0+) that loads the live https://nexastream.org/ — every website
function is in the app and always current. It is sideloaded, not on Google
Play, and does not replace the old `com.rork.nexastream` package.
SHA-256: `a8da82ad6c47dc865169959948c0a75ddd8b82b03dbf5c2981e95b99f035f13d`

---

## 🕸️ 100% P2P core — and its honest limits

The platform core is **BitTorrent/WebRTC peer-to-peer**: peers share storage
and bandwidth, so infrastructure cost to the owner stays at zero as the
network grows. The in-browser node includes WebSocket trackers, SHA-256/CID
announcements, 256 KB piece replication with receiver hash verification,
catalog gossip, swarm-first playback and auto-seeding.

Limits we state openly:

- A video exists only while **at least one seeder is online**.
- A new upload needs the creator online until other peers store it.
- There is **no central backup**.
- Public trackers are third-party services and may limit usage.
- Client-side code is visible by nature — the value is the combination,
  execution and network effect, not hidden code.
- Real two-device swarm playback is **not yet proven**; the network starts
  empty. We do not promise 100 million or 1 billion simultaneous users.

Hosting today is **GitHub Pages** (this repository, custom domain
nexastream.org) with promotion in small waves, respecting its soft
~100 GB/month bandwidth limit.

---

## ⛓️ NexaStream Chain (NXST) — in development, NOT launched

NexaStream is building its own blockchain: **NexaStream Chain**, a
**Cosmos SDK + CometBFT Proof-of-Stake** network with IBC interoperability.
Its native coin **NXST** is designed for gas, creator tips, channel
subscriptions and Premium.

> **Honest status — read this first.**
> - Public testnet and **mainnet have NOT launched yet**
>   (production chain-id approved: `nexastream-1`).
> - NXST is **not listed on any DEX or CEX**, has **no live pools, no
>   liquidity and no market price**, and starts worth **$0**.
> - There is **no official NXST sale**. Beware of anyone claiming to sell
>   NXST today.
> - **0 volunteer validators are confirmed so far** — recruitment is open
>   (below). Nothing here is financial advice or a promise of appreciation.

### Tokenomics (founder-approved, 2026-12-12, reaffirmed 2026-12-14)

Fixed maximum supply: **1,000,000,000 NXST**, zero inflation.

| Allocation | % |
| --- | ---: |
| Ecosystem & creators | 25% |
| Liquidity (DEX pools) | 20% |
| Treasury | 15% |
| Founder & team (4-year vesting, 1-year cliff) | 15% |
| Validators & staking | 10% |
| Mining reserve (100,000,000 NXST) | 10% |
| Community | 5% |
| **Total** | **100%** |

- **Network fee split:** 70% validators · 20% treasury-ecosystem · 10% burned.
- **Founder Protocol Fee — 1%:** sender-paid surcharge on native-chain
  value transfers; the recipient receives the full amount. Hard-capped at
  1%; staking, governance, rewards, vesting, faucet and bridge transfers
  are exempt. The wrapped ERC-20 carries **no transfer tax** (DEX/CEX
  compatibility).
- **Founder Reward Fee — 1%:** exactly 1% of gross staking/mining rewards
  to the Founder Treasury; the beneficiary keeps 99%. Never on principal.
- **Native permissionless DEX:** constant-product AMM module, anyone can
  create a pair and add liquidity (default 0.30% pool fee to LPs). Built
  and proven on the local multi-validator network; **no live pools yet**.
- **Hybrid mining:** SHA-256 hashcash distributing the 100M NXST reserve
  inside the fixed supply — 50 NXST per solution in era 0 (49.5 after the
  1% Founder Reward Fee), halving every 1,000,000 solutions. Earnings are
  never guaranteed.
- **Expansion research:** 4,646 global DEX deployments classified for the
  roadmap; first external network planned is **Base** (Uniswap + Aerodrome,
  wrapped NXST/USDC). Research coverage is **not** a listing.
- Locally proven so far: genesis with exact 1B supply, native transactions,
  P2P networking, RPC/REST, wallets, persistent storage, replay protection,
  native DEX, mining, revenue module, staking/slashing/jailing, encrypted
  backup/restore, fresh-node sync, founder-fee accounting, reproducible
  release builds (v0.2.0) and a rehearsed genesis ceremony. **No
  independent audit exists yet.**

### 🙋 Run a Validator — genesis volunteers wanted

The chain is designed to run on **volunteer machines, not big-tech cloud**.
CometBFT needs more than 2/3 of voting power online: with equal validators,
4 tolerate 1 offline (including the founder). Target: **3 volunteers
minimum, 6 ideal, 9 excellent**.

Approved early-validator incentives (from the staking fund, supply
unchanged): genesis cohort up to 10 volunteers, **100,000 NXST grant** each
at genesis, 90,000 self-delegated with equal voting power, uptime
reinforcement delegation, program cap 3,700,000 NXST (0.37% of supply).

Minimum hardware: Linux x86_64/ARM64 with systemd, 2 GB RAM minimum
(4 GB comfortable), 50 GB+ free disk (SSD recommended), stable connection
with TCP 26656 reachable, 24/7 uptime. A phone is fine for learning, not
for validating.

👉 Details and how to apply: **https://nexastream.org/#validator**
(or open a GitHub issue titled "Genesis validator application" with your
moniker, country, hardware and experience).

**Never** send anyone your mnemonic, private key, password or money to
become a validator. We will never ask for them.

---

## 🗂️ Repository structure

This repository is both the **official dApp source** (GitHub Pages serves
`index.html` + `watch/index.html` at nexastream.org) and the wider
NexaStream codebase:

```
nexastream/
├── index.html            # Official dApp — https://nexastream.org/
├── watch/index.html      # Copy of index.html so /watch?v=… deep links work
├── nexastream-app.apk    # Android app v2.0 (WebView shell)
├── CNAME                 # Custom domain: nexastream.org
├── robots.txt · sitemap.xml · video-sitemap.xml
├── apps/                 # Web / site applications
├── services/             # Auth, core, videos, content, chain, explorer, monitor
├── blockchain/           # Blockchain implementation
├── contracts/            # Smart contracts
├── p2p/                  # Peer-to-peer networking
├── workers/api/          # API worker
├── sdk/                  # Developer SDK
├── database/ · infrastructure/ · monitoring/ · security/ · audit/
├── docs/                 # Documentation (see DEPLOYMENT.md)
├── scripts/ · tests/ · assets/ · public/
└── .github/workflows/    # CI / deployment workflows
```

> The live dApp is a single-page application. `index.html` and
> `watch/index.html` must always be published together, byte-identical,
> preserving the GoatCounter analytics tag and the `/watch` auto-open fix.

## 🚀 Getting started (developers)

```bash
git clone https://github.com/Railancosta/nexastream.git
cd nexastream
cp .env.example .env   # then edit .env — never commit it
```

- Node.js 18+ (20 LTS recommended), npm, ffmpeg (transcoding), Git.
- `JWT_SECRET` must be a unique, complex value (minimum 32 characters) —
  never use defaults in production.
- See **[DEPLOYMENT.md](DEPLOYMENT.md)** for service and deployment
  instructions.

Security basics already in place: JWT with expiration, password hashing,
prepared statements, input sanitization, restrictive CORS, rate limiting,
upload validation and security headers. Production requires your own
`JWT_SECRET`, `ALLOWED_ORIGINS=https://nexastream.org,https://www.nexastream.org`
and HTTPS.

---

## 🔐 Official links & anti-scam

- **Official dApp / website:** https://nexastream.org/
- **Official GitHub:** https://github.com/Railancosta/nexastream
- **Android APK:** https://nexastream.org/nexastream-app.apk
- **Run a Validator:** https://nexastream.org/#validator

NXST does not trade anywhere today. There is no official sale, presale or
airdrop claim. Never share your seed phrase or private keys — NexaStream
will never ask for them. Founder and creator keys are generated and held
only by their owners; wallet actions are always user-signed.

## 🤝 Contributing

1. Fork the repository.
2. Create a branch (`git checkout -b feature/your-feature`).
3. Commit your changes with a clear message.
4. Push and open a Pull Request.

Genesis validator applications: open an issue titled
**"Genesis validator application"**.

## 📄 License

No license file has been published in this repository yet, so default
copyright applies until the owner adds one. (Earlier README versions linked
a `LICENSE` file that does not exist in the repo — that link has been
removed rather than left broken.)

## 📞 Contact

- **Website / dApp:** https://nexastream.org/
- **GitHub:** https://github.com/Railancosta/nexastream

---

*Last updated: December 15, 2026 — big official dApp update: new README,
official dApp section on nexastream.org, and repository About/website
pointing to the official dApp. Status statements above reflect what is
verified live versus in development; simulated, local, rehearsal and
production states are always labeled as such.*
