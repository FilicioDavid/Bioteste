# App Android do Bioteste Bancada

Um WebView que abre o jogo da raiz do repositório, embutido no app. Não há cópia do jogo aqui:
a cada geração, a tarefa `prepararJogo` pega o `index.html` e os sons da raiz, troca o Google Fonts
pelas fontes de `web/fonts` e inclui `web/app.js`. O app funciona sem internet, e a geração falha se
o `index.html` passar a carregar fontes, scripts ou imagens de outro site.

## Publicar uma versão nova

1. Aumente `versionCode` e `versionName` em `app/build.gradle`.
2. Coloque a chave de envio e o arquivo `chave.properties` nesta pasta (os dois ficam fora do git):

   ```
   arquivo=bioteste-envio.jks
   senha=...
   apelido=envio
   ```
3. Rode `gradle bundleRelease` (JDK 17 ou mais novo, Gradle 8.13 ou 8.14, Android SDK 36).
4. Envie `app/build/outputs/bundle/release/app-release.aab` ao Play Console.

O identificador `app.bioteste.bancada` não pode mudar depois do primeiro envio. O endereço `ORIGEM`
em `MainActivity.java` também não: o progresso dos jogadores fica preso a ele.
