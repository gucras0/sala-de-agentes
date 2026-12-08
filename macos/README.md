# Sala de Agentes no macOS

Versão macOS publicada no GitHub: `sala-de-agentes_1.0.0+labs39_macos.zip` (em base64 neste repo, porque o
envio por aqui só aceita texto). Baixe a pasta `macos/` (ou clone o repo) e:

```sh
base64 -d sala-de-agentes_1.0.0+labs39_macos.zip.b64 > sala-de-agentes_1.0.0+labs39_macos.zip
sha256sum -c SHA256SUMS   # no macOS: shasum -a 256 -c SHA256SUMS
```

Extraia o .zip, arraste `Sala de Agentes.app` pra Aplicativos e, na 1ª vez, clique com o botão direito > Abrir (app sem assinatura da Apple). Usa o `python3` do sistema.

**Versão uniforme `labs39`:** site, pacotes desktop, plugin Minecraft, mod Minetest/Luanti e replay estão todos na mesma versão `labs39` — o pacote publicado é o site atual, sem snapshot antigo.

Abrir sobe um servidor só neste aparelho (`127.0.0.1:8766`) e abre o site no
navegador: funciona offline, sem depender do GitHub Pages. A chave de IA
continua só na aba. Pra remontar do código-fonte: `python3 desktop/build-desktop.py`
(gera Windows + macOS, já com nome `labs39`).
