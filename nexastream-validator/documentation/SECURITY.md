# Segurança do operador

> Pré-mainnet: nenhuma chave deste pacote vale dinheiro hoje (NXST = US$ 0),
> mas os hábitos abaixo são os que evitam slash quando valer.

## Double-signing (o erro fatal)

- **Nunca** rode dois nós com a mesma `priv_validator_key.json` ativa —
  nem “só para testar”, nem backup ligado “por precaução”.
- Double-sign provado no ensaio: evidência em bloco, **slash de 5%**
  queimado, jail + **tombstone permanente** (nunca mais valida).
- `priv_validator_state.json` guarda altura/round/step assinados: backup e
  restauração devem preservar esse arquivo junto da chave, com o nó parado.
- Alta disponibilidade séria = signer remoto (TMKMS/HSM) com proteção de
  estado, não duas cópias da chave. HSM/TMKMS: integração futura documentada,
  **não** incluída neste pacote.

## Chaves

- Chave de consenso (`priv_validator_key.json`, Ed25519) ≠ chave de conta
  (keyring secp256k1, mnemônico BIP39). Proteja as duas separadamente.
- Keyring: use backend `os` ou `file` (cifrado). Backend `test` é inseguro,
  só para ensaio descartável. Nunca chave em texto aberto, nunca no chat,
  nunca em repositório.
- Backup: `security/backup-node.sh` (tar + GPG AES256, senha interativa).
  Teste a restauração em máquina separada **sem ligar** o nó restaurado
  enquanto o original estiver ativo.

## Rede / firewall

| Porta | Serviço | Exposição |
|---|---|---|
| 26656/tcp | P2P CometBFT | Pública (validador/full node) |
| 26657/tcp | RPC CometBFT | **Somente localhost** ou proxy autenticado |
| 1317/tcp | REST Cosmos | **Somente localhost** ou proxy autenticado |
| 9090/tcp | gRPC | **Somente localhost** |
| 26658/tcp | ABCI | Nunca pública |

Rate-limit e autenticação ficam no reverse-proxy do operador; o dashboard
deste pacote é somente-leitura e não deve ser exposto sem autenticação.

## Atualizações verificadas

1. Baixe binário + `SHA256SUMS` da release oficial.
2. Confira o SHA-256 (instaladores fazem isso e falham fechado).
3. Para o nó, troque o binário, suba e confira `nxstd version` + altura.
4. Nunca atualize dois validadores da mesma chave; nunca pule o checksum
   “porque veio de um link conhecido”.
