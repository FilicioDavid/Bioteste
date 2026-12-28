# App iPhone do Bioteste Bancada

Um app em Swift que abre o jogo da raiz do repositório, embutido e sem internet. `preparar.sh` copia o jogo
a cada geração, então não há cópia dele aqui. O app acrescenta vibração, que o Safari não tem, e a tela
"Sobre e privacidade". Exige iOS 17.5 ou mais novo, porque o jogo usa cores `light-dark()`.

Não é preciso ter Mac: o workflow "App iPhone" (`.github/workflows/iphone.yml`) gera tudo em um Mac do GitHub.
Em cada pull request ele testa o app no simulador e guarda as capturas de tela nos arquivos `capturas`.

## Preparar o primeiro envio

1. Inscreva-se no [Apple Developer Program](https://developer.apple.com/br/support/enrollment/) (US$ 99 por ano).
2. Em [Identifiers](https://developer.apple.com/account/resources/identifiers/list), registre o App ID `app.bioteste.bancada`.
3. No [App Store Connect](https://appstoreconnect.apple.com/apps), crie o app com esse identificador.
4. Em Usuários e Acesso → Integrações, crie uma chave de API com acesso de Admin e baixe o arquivo `.p8`.
5. Em [Settings → Secrets → Actions](https://github.com/FilicioDavid/Bioteste/settings/secrets/actions), crie:

   | Segredo | Valor |
   | --- | --- |
   | `ASC_CHAVE` | conteúdo do arquivo `.p8` |
   | `ASC_CHAVE_ID` | ID da chave |
   | `ASC_EMISSOR` | Issuer ID, na mesma página |
   | `APPLE_EQUIPE` | Team ID, em developer.apple.com/account |

Nunca ponha a chave no git nem em mensagens: o repositório é público.

## Enviar uma versão

1. Aumente `MARKETING_VERSION` em `project.yml` se a versão anterior já foi publicada.
2. Na aba Actions, abra "App iPhone" e toque em "Run workflow" na `main`.
3. Em alguns minutos o build aparece no TestFlight, dentro do App Store Connect. Teste no iPhone e envie para revisão.

O identificador `app.bioteste.bancada` não pode mudar depois do primeiro envio. Textos da loja: `loja/ficha-apple.md`.
