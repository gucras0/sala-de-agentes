# Sala de Agentes no Linux (.deb)

Pacote `.deb` pra Debian, Ubuntu, Mint e derivados,
instalável pelo Synaptic ou pelo `apt`. O site inteiro vai instalado no aparelho
(`/usr/share/sala-de-agentes`), com ícone no menu de aplicativos. Clicar no ícone
(ou rodar `sala-de-agentes` no terminal) sobe um servidor só neste aparelho
(`127.0.0.1:8766`) e abre no navegador — funciona offline, sem depender
do GitHub Pages. Se já estiver no ar, só reabre. A chave de IA continua só na aba.

Dependências: só `python3` e `xdg-utils`, que já vêm no Debian/Ubuntu.
Arquitetura `all`: serve pra qualquer máquina.

## Instalar

O binário vai em base64 neste repositório (o envio por aqui só aceita texto).
Baixe a pasta `linux/` (ou clone o repo) e decodifique:

```sh
base64 -d sala-de-agentes_1.0.0+labs37_all.deb.b64 > sala-de-agentes_1.0.0+labs37_all.deb
sha256sum -c SHA256SUMS
```

Depois, um dos dois jeitos:

- **Synaptic:** menu **Arquivo → Adicionar pacotes baixados**, escolher o `.deb`.
- **Terminal:** `sudo apt install ./sala-de-agentes_1.0.0+labs37_all.deb`

Pra desinstalar: `sudo apt remove sala-de-agentes` (ou pelo Synaptic).

**Versão honesta:** o pacote publicado é um snapshot `labs37`; o site já está em `labs38` (atualização de textos da interface nas 37 línguas). O pacote funciona igual, só com os textos da época. Pra conteúdo atual, remonte do código-fonte (abaixo) — o script já gera com nome `labs38`.

Honestidade: é um `.deb` solto — ainda não está num repositório APT nem no
Debian, então ele não aparece na busca do Synaptic pra todo mundo; quem baixa
daqui instala em qualquer Debian/Ubuntu/Mint.

## Montar o .deb do código-fonte

Na raiz do repositório clonado:

```sh
python3 linux/build-deb.py
```

Isso gera `sala-de-agentes_1.0.0+labs38_all.deb` na pasta `linux/`, a partir dos
arquivos atuais do repo (sem testes, sem `.github`, sem worker e sem os
pacotes das outras plataformas). Precisa de
`dpkg-deb` (pacote `dpkg-dev` ou o próprio `dpkg`).
