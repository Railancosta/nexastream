# Termux

```sh
pkg update && pkg install curl
sh installer/install-android.sh --check
core/detect-hardware.sh --json
```
Sem root. `termux-wake-lock` reduz suspensão, mas não transforma o celular
em servidor 24/7. Bateria/temperatura: pause em bateria baixa é decisão do
operador; nenhum serviço em segundo plano é instalado por este pacote.
