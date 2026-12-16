# Mineração PoW híbrida (separada do consenso PoS)

Verificado em `nxstd tx nxstmining --help` / `nxstd query nxstmining --help`.
A mineração **não produz blocos**: o consenso é CometBFT PoS. O PoW
SHA-256 apenas distribui a reserva de **100.000.000 NXST** (10% do supply
fixo, sem inflação): 50 NXST brutos por solução, 49,5 ao minerador e 0,5 à
Founder Treasury (1%), halving a cada 1.000.000 de soluções, alvo de 60s.

```sh
nxstd query nxstmining params  --node tcp://localhost:26657
nxstd query nxstmining state   --node tcp://localhost:26657
nxstd query nxstmining challenge nxst1... --node tcp://localhost:26657
nxstd tx nxstmining submit-solution --help   # formato exato da submissão
```

- SHA-256 puro é amigável a GPU/ASIC. Com NXST a US$ 0, minerar hoje é
  contribuição, não renda. Sem promessa de lucro.
- Nunca mine em nuvem gratuita: os termos dos provedores proíbem e a conta
  pode ser suspensa.
- Existe também o binário auxiliar `nxstminer` no fonte congelado
  (`cosmos/cmd/nxstminer`); ele não faz parte desta release de validador.
