# Sala de Agentes no openSUSE (.rpm)

Versão openSUSE publicada no GitHub: `sala-de-agentes-1.0.0-labs37.noarch.rpm` (em base64 neste
repo, porque o envio por aqui só aceita texto). Baixe a pasta `opensuse/`
(ou clone o repo) e:

```sh
base64 -d sala-de-agentes-1.0.0-labs37.noarch.rpm.b64 > sala-de-agentes-1.0.0-labs37.noarch.rpm
sha256sum -c SHA256SUMS
sudo zypper install ./sala-de-agentes-1.0.0-labs37.noarch.rpm
```

Também serve pra Fedora/RHEL e derivados (mesmo formato .rpm, `noarch`).
Instala o site inteiro no aparelho, com ícone no menu; abrir sobe um servidor
só local (`127.0.0.1:8766`) e abre no navegador: offline, sem depender do
GitHub Pages. A chave de IA continua só na aba. Dependências: `python3` e
`xdg-utils`. Desinstalar: `sudo zypper remove sala-de-agentes`.

Honestidade: `.rpm` solto, ainda sem repositório no openSUSE Build Service —
não aparece na busca do YaST pra todo mundo; quem baixa daqui instala.
O pacote foi montado em Python puro (`opensuse/build-rpm.py`, sem rpmbuild) e
conferido com leitor de RPM; confirmação instalando num openSUSE de verdade
fica pra comunidade. Tem também o `sala-de-agentes.spec` pra montar com `rpmbuild`.
