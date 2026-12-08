# Sala de Agentes no Windows

Versão Windows publicada no GitHub: `sala-de-agentes_1.0.0+labs37_windows.zip` (em base64 neste repo, porque o
envio por aqui só aceita texto). Baixe a pasta `windows/` (ou clone o repo) e:

No PowerShell do Windows:

```powershell
[IO.File]::WriteAllBytes("sala-de-agentes_1.0.0+labs37_windows.zip",[Convert]::FromBase64String((Get-Content -Raw sala-de-agentes_1.0.0+labs37_windows.zip.b64)))
Get-FileHash sala-de-agentes_1.0.0+labs37_windows.zip -Algorithm SHA256   # compare com o SHA256SUMS
```

No Linux/macOS: `base64 -d sala-de-agentes_1.0.0+labs37_windows.zip.b64 > sala-de-agentes_1.0.0+labs37_windows.zip` e `sha256sum -c SHA256SUMS` (macOS: `shasum -a 256 -c SHA256SUMS`).

Extraia o .zip e clique duas vezes em `Iniciar-sala-de-agentes.bat`. Precisa do Python (python.org); sem ele abre direto do arquivo, parcial. Sem instalador assinado: o Windows pode pedir confirmação na 1ª vez.

**Versão honesta:** o pacote publicado é um snapshot `labs37`; o site já está em `labs38` (atualização de textos da interface nas 37 línguas). O pacote funciona igual, só com os textos da época. Pra conteúdo atual, remonte do código-fonte (abaixo) — o script já gera com nome `labs38`.

Abrir sobe um servidor só neste aparelho (`127.0.0.1:8766`) e abre o site no
navegador: funciona offline, sem depender do GitHub Pages. A chave de IA
continua só na aba. Pra remontar do código-fonte: `python3 desktop/build-desktop.py`
(gera Windows + macOS, já com nome `labs38`).
