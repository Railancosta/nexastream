# Windows 10/11

`installer\install-windows.ps1 -Check` e depois sem `-Check`.
Instala em `%LOCALAPPDATA%\NexaStream\bin`, sem admin. Binário
cross-compilado, sem assinatura de código (SmartScreen pode avisar) e
**não testado em Windows real** nesta entrega; confira o SHA-256.
Detector: `core\detect-hardware.ps1`.
