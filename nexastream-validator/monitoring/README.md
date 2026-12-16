# Monitoramento

- `check-node.sh [RPC]`: status + peers, somente leitura, sem chaves.
- Dashboard: `../dashboard/index.html` (altura, sync, peers, validadores).
- Sinais que importam: altura avançando, `catching_up=false`, peers > 0,
  blocos assinados/missed do seu validador, disco livre, relógio NTP.
- Alertas automáticos externos (e-mail/Telegram/PagerDuty) são do
  operador: agende `check-node.sh` no cron/systemd-timer e alerte na
  falha. Este pacote não envia dados para nenhum serviço de terceiros.
- Logs: `journalctl --user -u nxstd -f` (se usar a unit do instalador).
