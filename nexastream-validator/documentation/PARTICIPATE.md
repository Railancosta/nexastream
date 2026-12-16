# Participar como validador independente

> **Zero primeiro:** mainnet não lançada, genesis de produção não criado,
> **0 voluntários confirmados**, NXST nasce valendo **US$ 0**, sem listagem,
> sem liquidez, sem APY. Quem entra, entra por adoção/missão e pela
> governança — recompensa inicial é ~0 porque quase não há transações.

## Programa de voluntários (aprovado pelo dono em 2026-12-12)

- Coorte genesis: até **10 voluntários**, grant de **100.000 NXST** cada
  (do fundo de staking; teto total do programa 3.700.000 NXST = 0,37% do
  supply fixo de 1 bilhão; tokenomics inalterada).
- Cada voluntário auto-delega **90.000 NXST** no gentx e mantém 10.000
  líquidos; o fundador também auto-delega 90.000 (poder de voto igual).
- Meta: **3 voluntários no mínimo** (fundador + 3 = rede sobrevive a 1
  offline), 6 ideal, 9 excelente. Comissão mínima de 5%.
- Delegação de reforço revogável após 30 dias com uptime ≥ 95% (detalhes e
  tetos no PROGRAM.md do repositório da chain).
- Ninguém do projeto pede mnemônico, chave privada, senha ou dinheiro.
  Quem pedir é golpe.

## Papéis (não confunda)

1. **Light node** (celular/Termux/Pi): monitora e delega. Não assina blocos.
2. **Full node**: sincroniza tudo, não precisa de stake, sem slashing.
3. **Validador PoS**: assina blocos; entra no conjunto ativo se o stake
   total estiver entre os 100 maiores (`max_validators=100`); sujeito a
   slashing (downtime: jail 600s + 1%; double-sign: 5% + tombstone).
4. **Minerador PoW**: distribui a reserva de mineração; não produz blocos.

## Caminho até a mainnet (estado real)

1. ✅ Fonte congelada v0.2.0, builds reproduzíveis, ensaio 4 validadores,
   cerimônia de genesis ensaiada, este pacote universal.
2. ⏳ Recrutar ≥ 3 voluntários com máquinas 24/7 e chaves próprias.
3. ⏳ Fundador gera as próprias chaves de produção (sozinho, fora do chat).
4. ⏳ Cerimônia de genesis `nexastream-1` com gentxs dos voluntários.
5. ⏳ Publicar genesis + peers + release de binários; subir RPC/explorer.
6. ⏳ Portão de 15 testes de produção com validadores independentes reais.

Só depois disso se declara mainnet lançada. Ensaio local hoje:
`nxstd multi-node --help` no binário, ou o procedimento em `tests/README.md`.
