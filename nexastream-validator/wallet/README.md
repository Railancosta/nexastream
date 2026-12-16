# Carteira (comandos reais do nxstd v0.2.0)

Verificado em `nxstd keys --help` / `nxstd query bank --help` do binário
congelado. Pré-mainnet: nenhum saldo real existe; comandos abaixo só terão
efeito quando houver rede (ensaio local ou mainnet futura).

```sh
nxstd keys add minha-chave                 # gera mnemônico BIP39 (anote offline!)
nxstd keys add minha-chave --recover       # recupera de mnemônico existente
nxstd keys list                            # lista chaves do keyring
nxstd keys show minha-chave                # endereço nxst1...
nxstd query bank balances nxst1... --node tcp://localhost:26657
nxstd tx bank send minha-chave nxst1DESTINO 1000000unxst \
  --chain-id nexastream-1 --node tcp://localhost:26657 --gas auto
```

- Backends de keyring: `os` (padrão), `file` (cifrado), `kwallet`, `pass`;
  `test` é inseguro e só para ensaio descartável.
- Denom: `unxst` (1 NXST = 1.000.000 unxst). Prefixo `nxst`, coin type 118.
- Transferências de valor pagam a Founder Protocol Fee de 1% (acréscimo do
  remetente; destinatário recebe integral). Staking/delegação não pagam.
- Ninguém do projeto pede mnemônico/chave/senha. Quem pedir é golpe.
