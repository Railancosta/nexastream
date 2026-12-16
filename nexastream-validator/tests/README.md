# Testes

`./run-tests.sh` — sintaxe de scripts, detector JSON, instaladores
`--check`, dashboard sem CDN/dado falso, binário local (se houver) e
SHA256SUMS. Sem rede e sem chaves.

## Ensaio local de 4 validadores (procedimento, não rerodado aqui)

O ensaio já foi provado em 2026-12-12/14 (4 validadores, poder igual,
fundador offline, double-sign com slash de 5%) com a ferramenta da chain.
Para repetir com o binário congelado:

```sh
nxstd multi-node --help   # gera homes de N validadores locais
# subir os 4 nós, conferir altura/peers no dashboard (RPC de um deles),
# derrubar 1 validador e confirmar que a chain continua (>2/3 online).
```

Não é mainnet: chain-id local de ensaio, chaves descartáveis, NXST = US$ 0.
