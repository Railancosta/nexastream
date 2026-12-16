# Rede P2P

- Porta P2P do CometBFT: **26656/tcp** (única porta pública do validador).
- RPC 26657, REST 1317 e gRPC 9090: somente localhost ou proxy autenticado.
- Descoberta de peers: `persistent_peers` / `seeds` em
  `~/.nxst/config/config.toml` — **hoje não há seed/peer público oficial**,
  porque a mainnet não foi lançada. Qualquer lista de peers anterior ao
  genesis oficial é ensaio/bootstrap descartável, não a rede oficial.
- Identidade do nó: `nxstd comet show-node-id --home ~/.nxst`.
- Milhares de full/light nodes são bem-vindos e não diluem o consenso:
  só o conjunto ativo de validadores (até 100, por stake) assina blocos.
- CGNAT (comum em celular/operadora) impede receber conexões P2P de
  entrada; outro motivo para celular ser light node, não validador.
