# Nexastream na Google Play — prontidão corrigida (19/12/2026)

## Situação real (prints do dono)

Já existe app **Nexastream** no Play Console, pacote **`com.rork.nexastream`**,
em **teste fechado**. A versão recusada é **1793798622 (1.0)**, “Rork internal
build”, recusada em 04/11/2026. Motivo exato: **“Padrões de segurança infantil
inválidos”**, porque o app está na categoria Social; a declaração apontava
para `https://mesh-brasil-backend.rork.app/privacidade` e contato
`railancosta0@gmail.com`, considerados inválidos/insuficientes.

## Candidato técnico preparado (NADA foi enviado/publicado)

- `play-rork/nexastream-rork-2.1.0-1793798623-candidate.aab`
  - package `com.rork.nexastream` (mesmo da ficha), versionName 2.1.0,
    **versionCode 1793798623** (> 1793798622 recusado), minSdk 24, **targetSdk 36**
  - WebView carregando https://nexastream.org/, mesmas 6 permissões da v2.0
    sideload; voltar preditivo (API 36) como único ajuste de código
  - SHA-256: `69b8fa3ad276c5eda6d747c0a185147c47ca7b3e0dc79d8e836f61e4d69f1524`
  - Validado: `bundletool validate`, manifesto conferido, APK universal
    gerado do bundle confere pacote/versão/targetSdk/ícone.
- **Logo preservado exatamente**: foreground do ícone adaptativo extraído do
  APK antigo (`MeshBrasil_1_fj1y.apk`, `res/CH.png`, triângulo play
  colorido 432×432) e incluído byte a byte —
  SHA-256 `f489347ea45c7b7ebdf04073e830a9d22889002ab7eaadd623a5b0adc3597a2b`
  idêntico no APK antigo, na fonte e dentro do AAB. Fundo `#0a0710`
  (mesma cor `ic_launcher_background` do app atual). Ícones legados
  (pré-Android 8) derivados por redução dessa mesma imagem.
- O candidato intermediário 1792373419 foi renomeado para
  `nexastream-rork-2.1.0-1792373419-DO-NOT-UPLOAD-LOW-VERSIONCODE.aab`,
  porque ficou abaixo da versão recusada 1793798622.
- O AAB anterior de pacote `com.nexastream.app` foi renomeado para
  `play/nexastream-2.1.0-WRONG-PACKAGE-com.nexastream.app-DO-NOT-UPLOAD.aab`
  — NÃO serve para esta ficha. APK 2.0 do site e nexastream.org/GitHub
  intactos.

## ⚠️ Upload key — bloqueio principal

O APK antigo é assinado por **`CN=Rork Kotlin Play Upload`** (cert SHA-256
`bc082cb32002b0a527a22542288e67a231ac2ac1c27e595102ec55a683d8599c`), ou seja,
a upload key registrada provavelmente é da Rork, NÃO a nossa
`nexastream.keystore` (cert `321ff469…ce10`, com que este candidato foi
assinado só como prova técnica). **Não presumir que o upload será aceito.**
Antes de qualquer upload, o dono precisa conferir no Play Console
(Configurações → Integridade do app) o certificado de upload esperado:

- Se conferir com a nossa chave → upload normal.
- Se for a chave da Rork e houver Play App Signing → pedir **reset da
  upload key** ao suporte do Google (dono da conta faz; pode levar dias) e
  registrar a nossa chave como nova upload key; ou a Rork assinar/enviar.
- Sem Play App Signing e sem a chave original, atualizar a ficha é
  impossível — restaria app novo (outro pacote), perdendo a ficha atual.

## Outros bloqueios de política (antes de reenviar)

1. **Child Safety Standards** — página local preparada em
   `play-rork/child-safety.html` para futura publicação em
   `https://nexastream.org/child-safety.html`; declaração/checklist em
   `play-rork/CHILD_SAFETY_PLAY_DECLARATION_AND_CHECKLIST.md`. Não certificar
   ainda: denúncia atual é localStorage/sem categoria CSAE, bloqueio backend
   incompleto, moderação/NCMEC e regra 18+ não comprovados no produto.
2. **Pagamentos**: Premium US$ 2,50/mês e assinaturas de criadores são bens
   digitais no app; Play exige **Google Play Billing** e proíbe empurrar
   pagamento externo/crypto-only dentro do app. Decidir: integrar Billing,
   ocultar compra no app, ou não publicar. Declarar recursos
   financeiros/cripto.
3. **UGC/vídeo**: moderação, denúncia, bloqueio, termos; classificação
   IARC tende a Mature 17+; conteúdo adulto acessível = risco de rejeição/
   remoção (Play proíbe pornografia) — garantir separação da parte adulta.
4. **WebView wrapper**: risco de rejeição por funcionalidade mínima
   (“só um site”); mitigar com recursos nativos se rejeitar de novo.
5. **Data safety + privacidade + exclusão de conta** (no app e via web)
   coerentes com o que o site coleta; declarar anúncios se ExoClick
   aparecer no app.
6. **Ficha**: ícone da loja 512×512 (gerar do mesmo logo), feature graphic,
   screenshots, descrições atualizadas.
7. **Teste fechado**: confirmar requisitos da conta (12 testadores/14 dias
   se conta pessoal nova) antes de pedir produção; testar o AAB em
   aparelho real (aqui só verificação estrutural, sem emulador/aparelho).

Nenhum acesso ao Play Console, upload, publicação ou alteração de
site/GitHub foi feito.

## Atualização 2.2.0 igual ao website — preparada 19/12/2026 (NADA enviado)

Contexto novo: o AAB da Rork **1793798623 (1.0)** foi enviado para revisão
no Play Console em 19/12/2026 (~12:51 America/Sao_Paulo, 9 mudanças,
Produção em análise em 178 países/regiões) com a upload key antiga da Rork
após o reset ter sido cancelado. Portanto a próxima atualização precisa de
versionCode **maior que 1793798623**.

- `play-rork/nexastream-website-2.2.0-1793798624.aab` (154.420 bytes)
  - package `com.rork.nexastream`, versionName **2.2.0**,
    **versionCode 1793798624**, minSdk 24, **targetSdk 36**
  - WebView carregando https://nexastream.org/ (site ao vivo, igual para
    todos os usuários): upload/câmera (`onShowFileChooser` +
    `onPermissionRequest` só p/ nexastream.org), vídeo fullscreen
    (`onShowCustomView`), downloads (`DownloadListener`), voltar
    (`onBackPressed` + `OnBackInvokedCallback` preditivo API 33+/36),
    tela offline com retry (`onReceivedError`)
  - SHA-256: `4b2c3680ab5801edb771e5a9675ad0f44fd11ad467cbe98dcd970508fd3cb0cb`
  - Verificado: `bundletool validate` OK; `bundletool dump manifest`
    (pacote/versão/min24/target36); APK universal gerado do bundle +
    `aapt2 dump badging` conferem pacote, 1793798624, 2.2.0, target 36,
    label NexaStream e ícone adaptativo
  - **Logo byte-for-byte**: foreground dentro do AAB
    (`base/res/drawable-xxxhdpi-v4/ic_launcher_foreground.png`) SHA-256
    `f489347ea45c7b7ebdf04073e830a9d22889002ab7eaadd623a5b0adc3597a2b`,
    idêntico à fonte e ao APK antigo da Rork (triângulo colorido)
  - Permissões (6, mesmas da v2.0/2.1.0): INTERNET, ACCESS_NETWORK_STATE,
    CAMERA, RECORD_AUDIO, READ_MEDIA_IMAGES, READ_MEDIA_VIDEO
  - Assinado com a chave própria do projeto (`CN=NexaStream, O=NexaStream,
    C=BR`, cert SHA-256 `321ff469…ce10`); `build_aab.sh` atualizado para
    2.2.0/1793798624
- **Bloqueio de upload (inalterado)**: a upload key ativa no Play Console
  continua sendo a da Rork (`CN=Rork Kotlin Play Upload`,
  `bc082cb3…99c`) — este AAB assinado com a chave própria **será recusado**
  até o dono pedir novo **reset da upload key** (com novo período de
  espera/bloqueio de uploads imposto pelo Google) e registrar a chave
  própria. Nenhum reset, acesso ao Console, upload ou publicação foi feito
  nesta preparação.
- Bloqueios de política já listados acima continuam valendo antes de
  enviar (Play Billing vs crypto-only, UGC/moderação, separação adulta,
  WebView/funcionalidade mínima, Data safety, teste em aparelho real).

## Correção do shell 2.2.0 — 19/12/2026 (NADA enviado, sem reset)

Rebuild do mesmo `nexastream-website-2.2.0-1793798624.aab` (package
`com.rork.nexastream`, versionName 2.2.0, versionCode 1793798624,
minSdk 24, targetSdk 36) com o defeito conhecido corrigido:

- **`onPermissionRequest` com trava de origem**: câmera/mic só são
  concedidos se `request.getOrigin()` for `https://nexastream.org` ou
  subdomínio (`*.nexastream.org`); qualquer outra origem recebe
  `deny()`. Só recursos `VIDEO_CAPTURE`/`AUDIO_CAPTURE` são concedidos.
  (A nota anterior dizia "só p/ nexastream.org", mas o código concedia
  sem conferir — agora confere.)
- **Deep links**: intent-filter `VIEW`/`DEFAULT`/`BROWSABLE` para
  `https://nexastream.org` e `https://*.nexastream.org`; a Activity
  (`singleTop`, `onCreate` + `onNewIntent`) abre a URL do link após
  validar a origem. Sem `autoVerify` — App Links verificados exigem
  `/.well-known/assetlinks.json` no site (mudança de site, fora deste
  rebuild); até lá o Android mostra o seletor de apps.
- **Compartilhamento Android**: recebe `ACTION_SEND` text/plain (abre
  só se houver link nexastream.org no texto) e expõe ao site a ponte
  `window.NexaStreamAndroid.share(title, url)`, que abre a folha de
  compartilhamento nativa apenas para URLs nexastream.org. O site ainda
  precisa chamar a ponte para o botão de compartilhar usá-la.
- Logo byte-for-byte preservado: foreground SHA-256
  `f489347ea45c7b7ebdf04073e830a9d22889002ab7eaadd623a5b0adc3597a2b`
  na fonte, dentro do AAB e dentro do APK de teste.
- Permissões inalteradas (6): INTERNET, ACCESS_NETWORK_STATE, CAMERA,
  RECORD_AUDIO, READ_MEDIA_IMAGES, READ_MEDIA_VIDEO.
- Assinado com a chave própria existente (`CN=NexaStream, O=NexaStream,
  C=BR`, cert SHA-256
  `321ff4693c657587cbc3c15ffe117ef16ae4d8c545c0247e2ec9eeb71a74ce10`).
  O bloqueio de upload continua: a upload key ativa no Play Console é
  a da Rork; este AAB segue recusável até reset feito pelo dono.
- Artefatos (sobrescritos/gerados localmente, nenhum upload):
  - `nexastream-website-2.2.0-1793798624.aab` (156.084 bytes)
    SHA-256 `cb394bbe699747e9f29001acf56b22005d0438f50817f3c010750fc9c3ab7021`
    (substitui o hash `4b2c3680…` da preparação anterior)
  - `nexastream-website-2.2.0-test.apk` (160.761 bytes, universal
    gerado do bundle via `bundletool build-apks --mode=universal`,
    instalável p/ teste em aparelho)
    SHA-256 `7f59f4d46eb4f85e00c1c7f843a51938373c5cbb1e0e74b0aec49df4b0940528`
- Verificado: `bundletool validate` OK; `bundletool dump manifest`
  (pacote/2.2.0/1793798624/min24/target36, 6 permissões, intent-filters
  MAIN/LAUNCHER + VIEW/BROWSABLE https nexastream.org/*.nexastream.org
  + SEND text/plain); `aapt2 dump badging` no APK confere pacote,
  versão, SDKs, label NexaStream e ícone adaptativo; `apksigner verify
  --print-certs` confere o certificado acima. Teste em aparelho real
  ainda pendente (aqui só verificação estrutural).
