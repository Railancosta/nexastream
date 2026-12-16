# Staking e validadores (comandos reais do nxstd v0.2.0)

Verificado em `nxstd tx staking --help` e `nxstd query staking --help`.
**Delegar ≠ validar:** delegador empresta poder de voto e compartilha
recompensa/risco; validador opera máquina 24/7 e assina blocos.
Sem APY prometido: recompensa vem só de taxas reais (70% validadores/
delegadores, 20% community pool, 10% queima; Founder Reward Fee de 1%
sobre a recompensa bruta). Com 0 transações, recompensa = 0.

```sh
# Consultas
nxstd query staking validators --node tcp://localhost:26657
nxstd query staking validator nxstvaloper1... --node tcp://localhost:26657
nxstd query staking delegations nxst1... --node tcp://localhost:26657
nxstd query staking params --node tcp://localhost:26657

# Delegar / retirar (unbonding de 21 dias)
nxstd tx staking delegate nxstvaloper1... 90000000000unxst \
  --from minha-chave --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto
nxstd tx staking unbond nxstvaloper1... 1000000unxst \
  --from minha-chave --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto

# Virar validador (exige nó sincronizado + stake; arquivo JSON conforme --help)
nxstd comet show-validator --home ~/.nxst
nxstd tx staking create-validator validator.json \
  --from minha-chave --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto

# Recompensas/comissão
nxstd tx distribution withdraw-all-rewards --from minha-chave \
  --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto
nxstd tx distribution withdraw-validator-commission nxstvaloper1... \
  --from minha-chave --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto
```

Slashing: downtime (janela 10.000 blocos, <50% assinados) = jail 600s + 1%;
double-sign = 5% + tombstone permanente. Ver `documentation/SECURITY.md`.
