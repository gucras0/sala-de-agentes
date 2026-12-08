# Sala de Agentes no Windows

Versão Windows publicada no GitHub: `sala-de-agentes_1.0.0+labs37_windows.zip` (em base64 neste repo, porque o
envio por aqui só aceita texto). Baixe a pasta `windows/` (ou clone o repo) e:

```sh
base64 -d sala-de-agentes_1.0.0+labs37_windows.zip.b64 > sala-de-agentes_1.0.0+labs37_windows.zip
sha256sum -c SHA256SUMS   # no macOS: shasum -a 256 -c SHA256SUMS
```

Extraia o .zip e clique duas vezes em `Iniciar-sala-de-agentes.bat`. Precisa do Python (python.org); sem ele abre direto do arquivo, parcial. Sem instalador assinado: o Windows pode pedir confirmação na 1ª vez.

Abrir sobe um servidor só neste aparelho (`127.0.0.1:8766`) e abre o site no
navegador: funciona offline, sem depender do GitHub Pages. A chave de IA
continua só na aba. Pra remontar os pacotes do código-fonte:
`python3 desktop/build-desktop.py` (Windows + macOS) e
`python3 linux/build-deb.py` (Linux .deb).
