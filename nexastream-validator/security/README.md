# Segurança

Guia completo: `../documentation/SECURITY.md`.
Aqui: `backup-node.sh` (backup cifrado com GPG; recusa rodar sem gpg).
Resumo: nunca a mesma chave de consenso em duas máquinas ativas
(double-sign = 5% + tombstone), keyring `os`/`file` (nunca `test` fora de
ensaio), RPC/REST/gRPC só em localhost, checksum sempre antes de atualizar.
