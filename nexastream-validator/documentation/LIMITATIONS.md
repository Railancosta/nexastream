# Limitações honestas

- **Mainnet não lançada.** Genesis `nexastream-1` não criado, 0 voluntários,
  0 peers públicos, NXST = US$ 0, sem APY/recompensa prometida.
- **Celular ≠ validador 24/7.** Android suspende/mata processos em segundo
  plano, economia de bateria, calor, CGNAT e armazenamento limitado tornam
  smartphone inadequado como validador de consenso sério. No Termux ele é
  light node/aprendizado/delegação. O fundador tem só um Android e não pode
  mantê-lo ligado 24h — por isso a rede depende de voluntários.
- **ARMv7/ARMv6 (32-bit): sem binário oficial.** O CometBFT/Cosmos moderno
  e dependências assumem 64-bit; viabilidade em 32-bit não foi provada e
  não é prometida. Raspberry Pi suportado = modelo com SO **64-bit**
  (arm64), SSD recomendado; cartão SD desgasta e é lento para histórico.
- **GPU não acelera o consenso.** CometBFT PoS é CPU/rede/disco. GPU só
  faria sentido na mineração PoW SHA-256 separada — que hoje rende NXST a
  US$ 0 e nunca deve rodar em nuvem gratuita (termos proíbem mineração).
- **Windows/macOS/Android: binários cross-compilados, não testados em
  aparelho real** nesta entrega (ver `releases/BUILD_MATRIX.md`). Assinatura
  de código (SmartScreen/Gatekeeper) não existe; confira o SHA-256.
- **Sem nuvem obrigatória ≠ sem custo.** Energia, banda e tempo são do
  operador. Não existe computação descentralizada gratuita e ilimitada.
- **Dashboard/monitoramento são somente-leitura.** Alertas automáticos
  (e-mail/Telegram) são do operador; `monitoring/` traz o básico local.
- **HSM/TMKMS, signer remoto e failover automático**: documentados como
  caminho, não implementados neste pacote.
