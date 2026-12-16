# Versões desktop: Windows, macOS e Linux

- **Linux (.deb, Synaptic/apt):** [`../linux/`](../linux/README.md)
- **openSUSE/Fedora (.rpm):** [`../opensuse/`](../opensuse/README.md)
- **Windows (.zip + .bat):** [`../windows/`](../windows/README.md)
- **macOS (.app em .zip):** [`../macos/`](../macos/README.md)

Os quatro instalam o site inteiro no aparelho e abrem no navegador via servidor
só local (`127.0.0.1:8766`): offline, sem depender do GitHub Pages, chave de
IA só na aba. Pacotes vão em base64 no repo (envio só aceita texto), cada um
com `SHA256SUMS`.

**Pacotes desktop antigos `labs39`:** não são a candidata web labs163 nem a publicada labs162; não foram remontados nesta preparação. Plugin Minecraft, mod Minetest/Luanti e replay também seguem snapshot antigo até prova própria.

Remontar do código-fonte: `python3 desktop/build-desktop.py`
(Windows/macOS), `python3 linux/build-deb.py` (Linux `.deb`) e
`python3 opensuse/build-rpm.py` (openSUSE/Fedora `.rpm`). Android/iOS: pelo
navegador, sem instalar. TempleOS ficou de fora: não tem rede.

Honestidade: pacotes soltos, sem repositório APT/OBS e sem assinatura
Windows/Apple. Instalar numa máquina de verdade ainda é teste da
comunidade — quebrou, abra um ticket com aparelho + passo onde parou.

## Teste da comunidade (passo exato)

O que não dá pra provar daqui — máquina real, chave real, assinatura
Windows/Apple, repositório APT/OBS — é teste da comunidade, assim:

1. Baixe a pasta da sua plataforma, decodifique o `.b64` e confira o
   `SHA256SUMS` (comandos em cada README de plataforma).
2. Instale/abra: Linux Synaptic (Arquivo → Adicionar pacotes baixados)
   ou `sudo apt install ./sala-de-agentes_1.0.0+labs39_all.deb`;
   openSUSE `sudo zypper install ./sala-de-agentes-1.0.0-labs39.noarch.rpm`
   (Fedora: `sudo dnf install ./...rpm`); Windows extrair e clicar em
   `Iniciar-sala-de-agentes.bat`; macOS arrastar o `.app` e, na 1ª vez,
   botão direito → Abrir.
3. Confira: abre `http://127.0.0.1:8766/`, primeira tela em 3 passos,
   IA Labs OFF, idioma troca (pt → gn → en), exemplo sem chave roda e
   o replay do Minecraft abre pelo botão da tela inicial.
4. Cole uma chave real sua (fica só na aba) e mande uma tarefa simples.
5. Quebrou? Abra um ticket com aparelho/sistema + passo exato onde parou
   (sem chave no ticket). Android/iOS: pelo navegador, sem instalar.
