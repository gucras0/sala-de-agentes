Name:           sala-de-agentes
Version:        1.0.0
Release:        labs37
Summary:        Sala de Agentes offline no aparelho
License:        MIT
URL:            https://humanrights.bio.link/
BuildArch:      noarch
Requires:       python3, xdg-utils

%description
Sala de Agentes: site completo instalado no aparelho, servidor local em
127.0.0.1:8766 e abre no navegador. Chave de IA so na aba.

%install
mkdir -p %{buildroot}/usr/share/sala-de-agentes %{buildroot}/usr/bin
cp -a ../index.html ../assets %{buildroot}/usr/share/sala-de-agentes/ 2>/dev/null || true

%files
/usr/share/sala-de-agentes
/usr/bin/sala-de-agentes
