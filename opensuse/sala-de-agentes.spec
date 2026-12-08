Name:           sala-de-agentes
Version:        1.0.0
Release:        labs38
Summary:        Sala de Agentes offline no aparelho
License:        MIT
URL:            https://humanrights.bio.link/
BuildArch:      noarch
Requires:       python3, xdg-utils

%description
Sala de Agentes: site completo instalado no aparelho, servidor local em
127.0.0.1:8766 e abre no navegador. Chave de IA so na aba.
Site em labs38, 37 linguas. O .rpm publicado no GitHub e snapshot
labs37; este spec remonta do codigo-fonte atual.

# Uso: na raiz do repo clonado, rpmbuild -bb opensuse/sala-de-agentes.spec
# (o %install le os arquivos do repo a partir da pasta opensuse/).
%install
mkdir -p %{buildroot}/usr/share/sala-de-agentes %{buildroot}/usr/bin \
  %{buildroot}/usr/share/applications %{buildroot}/usr/share/doc/sala-de-agentes
cp -a ../index.html ../manifest.webmanifest ../sw.js ../assets ../docs \
  ../minecraft %{buildroot}/usr/share/sala-de-agentes/
cp -a ../README*.md ../CHANGELOG.md ../LICENSE \
  %{buildroot}/usr/share/sala-de-agentes/
cat > %{buildroot}/usr/bin/sala-de-agentes <<'EOF'
#!/bin/sh
# Sala de Agentes: servidor local so neste aparelho (127.0.0.1:8766) + navegador.
URL="http://127.0.0.1:8766/"
if ! python3 -c "import urllib.request; urllib.request.urlopen('$URL',timeout=1)" 2>/dev/null; then
  nohup python3 -m http.server 8766 --bind 127.0.0.1 --directory /usr/share/sala-de-agentes >/dev/null 2>&1 &
  sleep 1
fi
exec xdg-open "$URL"
EOF
chmod 755 %{buildroot}/usr/bin/sala-de-agentes
cat > %{buildroot}/usr/share/applications/sala-de-agentes.desktop <<'EOF'
[Desktop Entry]
Type=Application
Name=Sala de Agentes
Comment=Sala de Agentes offline no aparelho
Exec=sala-de-agentes
Icon=applications-education
Terminal=false
Categories=Education;
EOF
cp -a ../LICENSE %{buildroot}/usr/share/doc/sala-de-agentes/copyright
cp -a ../CHANGELOG.md %{buildroot}/usr/share/doc/sala-de-agentes/changelog.md

%files
/usr/share/sala-de-agentes
/usr/bin/sala-de-agentes
/usr/share/applications/sala-de-agentes.desktop
/usr/share/doc/sala-de-agentes
