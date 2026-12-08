# Versões desktop: Windows, macOS e Linux

- **Linux (.deb, Synaptic/apt):** [`../linux/`](../linux/README.md)
- **openSUSE/Fedora (.rpm):** [`../opensuse/`](../opensuse/README.md)
- **Windows (.zip + .bat):** [`../windows/`](../windows/README.md)
- **macOS (.app em .zip):** [`../macos/`](../macos/README.md)

Os quatro instalam o site inteiro no aparelho e abrem no navegador via servidor
só local (`127.0.0.1:8766`): offline, sem depender do GitHub Pages, chave de
IA só na aba. Pacotes vão em base64 no repo (envio só aceita texto), cada um
com `SHA256SUMS`.

**Versão honesta:** o pacote publicado é um snapshot `labs37`; o site já está em `labs38` (atualização de textos da interface nas 37 línguas). O pacote funciona igual, só com os textos da época. Pra conteúdo atual, remonte do código-fonte (abaixo) — o script já gera com nome `labs38`.

Remontar do código-fonte: `python3 desktop/build-desktop.py`
(Windows/macOS), `python3 linux/build-deb.py` (Linux `.deb`) e
`python3 opensuse/build-rpm.py` (openSUSE/Fedora `.rpm`). Android/iOS: pelo
navegador, sem instalar. TempleOS ficou de fora: não tem rede.

Honestidade: pacotes soltos, sem repositório APT/OBS e sem assinatura
Windows/Apple. Instalar numa máquina de verdade ainda é teste da
comunidade — quebrou, abra um ticket com aparelho + passo onde parou.
