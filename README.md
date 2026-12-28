# Bioteste · Bancada

Simulador didático da rotina de um laboratório de análises clínicas, em português.
Casos e pacientes fictícios: microbiologia (com antibiograma), hematologia, bioquímica,
urinálise e parasitologia, além de urgências aleatórias com cronômetro.

Site estático: um único `index.html`, sem build. Na Vercel, use o preset "Other".

O app Android fica em [`android/`](android/README.md) e os textos e imagens da loja em [`loja/`](loja/ficha.md).

## iPhone

O site também se instala como app: no Safari, Compartilhar → "Adicionar à Tela de Início".
As linhas de `manifest`, `apple-*`, `theme-color` e `iphone/iphone.js` no `<head>` do `index.html`
fazem isso funcionar; mantenha-as ao gerar o arquivo de novo. `sw.js` guarda uma cópia para abrir sem internet.
