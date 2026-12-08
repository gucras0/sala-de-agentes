# Sala de Agentes no openSUSE (.rpm)

Versão openSUSE publicada no GitHub: `sala-de-agentes-1.0.0-labs37.noarch.rpm` (em base64 neste
repo, porque o envio por aqui só aceita texto). Baixe a pasta `opensuse/`
(ou clone o repo) e:

```sh
base64 -d sala-de-agentes-1.0.0-labs37.noarch.rpm.b64 > sala-de-agentes-1.0.0-labs37.noarch.rpm
sha256sum -c SHA256SUMS
sudo zypper install ./sala-de-agentes-1.0.0-labs37.noarch.rpm
```

Também serve pra Fedora/RHEL e derivados (mesmo formato .rpm, `noarch`):
no Fedora, `sudo dnf install ./sala-de-agentes-1.0.0-labs37.noarch.rpm`.
Instala o site inteiro no aparelho, com ícone no menu; abrir sobe um servidor
só local (`127.0.0.1:8766`) e abre no navegador: offline, sem depender do
GitHub Pages. A chave de IA continua só na aba. Dependências: `python3` e
`xdg-utils`. Desinstalar: `sudo zypper remove sala-de-agentes`.

**Versão honesta:** o pacote publicado é um snapshot `labs37`; o site já está em `labs38` (atualização de textos da interface nas 37 línguas). O pacote funciona igual, só com os textos da época. Pra conteúdo atual, remonte do código-fonte (abaixo) — o script já gera com nome `labs38`.

Remontar do código-fonte: `python3 opensuse/build-rpm.py` gera
`sala-de-agentes-1.0.0-labs38.noarch.rpm` (e o `sala-de-agentes.spec`
acompanha, pra quem prefere `rpmbuild`).

Honestidade: `.rpm` solto, ainda sem repositório no openSUSE Build Service —
não aparece na busca do YaST pra todo mundo; quem baixa daqui instala.
O pacote publicado foi montado em Python puro (`opensuse/build-rpm.py`, sem
rpmbuild) e conferido com leitor de RPM; confirmação instalando num
openSUSE de verdade fica pra comunidade.
