#!/bin/sh
# Copia o jogo da raiz do repositório para dentro do app, com as fontes embutidas.
# Uso: preparar.sh <raiz do repositório> <pasta de saída>
set -eu
raiz=$1 saida=$2
rm -rf "$saida"
mkdir -p "$saida/iphone"
cp "$raiz/alerta.mp3" "$raiz/privacidade.html" "$saida/"
cp "$raiz/iphone/iphone.js" "$saida/iphone/"
cp -R "$raiz/android/web/fonts" "$saida/fonts"
# O manifesto e o ícone da Tela de Início só servem no site.
perl -0pe '
  s/<link\b[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\s*//g;
  s/<link rel="(manifest|apple-touch-icon)"[^>]*>\s*//g;
  s/<head>/<head>\n<link rel="stylesheet" href="fonts\/fontes.css">/;
' "$raiz/index.html" > "$saida/index.html"
if grep -nEo "(src|href)=[\"']https?:[^\"']*|url\([\"']?https?:[^)]*" "$saida/index.html"; then
  echo "error: o app funciona sem internet, mas o index.html usa os endereços acima" >&2
  exit 1
fi
