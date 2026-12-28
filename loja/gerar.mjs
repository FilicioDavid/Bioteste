// Gera o ícone do app e as imagens da loja. Uso: node loja/gerar.mjs (precisa do Playwright).
// Rode de novo quando a interface do jogo mudar, para refazer as capturas de tela.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const raiz = fileURLToPath(new URL('..', import.meta.url));
const saida = raiz + 'loja/imagens/';
const res = raiz + 'android/app/src/main/res/';

// Placa de ágar-sangue com colônias formando um "B", em uma grade de 108 (medida do ícone adaptável).
const ROXO = '#3d1d5c';
const COLONIAS = [
  [46.5, 40], [46.5, 47], [46.5, 54], [46.5, 61], [46.5, 68],
  [53.5, 40], [53.5, 54], [53.5, 68],
  [60, 43.5], [60, 50.5], [61.5, 57.5], [61, 64.5]
];
const circulos = [
  [54, 54, 30, '#ffffff'], [54, 54, 27, '#a3202c'],
  ...COLONIAS.map(([x, y]) => [x, y, 3.1, '#fff1d6'])
];
const svg = (caixa, fundo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa}">${fundo}${circulos
  .map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}</svg>`;
const vetor = (lista) => `<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado por loja/gerar.mjs -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
${lista.map(([x, y, r, c]) => `    <path
        android:fillColor="${c}"
        android:pathData="M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z" />`).join('\n')}
</vector>
`;
writeFileSync(res + 'drawable/ic_frente.xml', vetor(circulos));
writeFileSync(res + 'drawable/ic_mono.xml', vetor(circulos.slice(2)));
writeFileSync(res + 'mipmap-anydpi/ic_launcher.xml', `<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado por loja/gerar.mjs -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/icone_fundo" />
    <foreground android:drawable="@drawable/ic_frente" />
    <monochrome android:drawable="@drawable/ic_mono" />
</adaptive-icon>
`);
writeFileSync(res + 'values/icone.xml', `<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado por loja/gerar.mjs -->
<resources>
    <color name="icone_fundo">${ROXO}</color>
</resources>
`);

const navegador = await chromium.launch();
const fontes = pathToFileURL(raiz + 'android/web/fonts/fontes.css').href;

async function arte(nome, width, height, corpo) {
  const p = await navegador.newPage({ viewport: { width, height } });
  // Uma página em disco pode carregar as fontes locais.
  await p.goto(pathToFileURL(raiz + 'privacidade.html').href);
  await p.setContent(`<link rel="stylesheet" href="${fontes}"><style>*{margin:0;box-sizing:border-box}svg{display:block}</style>${corpo}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: saida + nome });
  await p.close();
}
await arte('icone-512.png', 512, 512, svg('18 18 72 72', `<rect x="18" y="18" width="72" height="72" fill="${ROXO}"/>`));
await arte('destaque-1024x500.png', 1024, 500, `
  <div style="width:1024px;height:500px;background:${ROXO};color:#fff;display:flex;align-items:center;gap:64px;padding:0 72px;font-family:'IBM Plex Sans'">
    <div style="flex:none;width:340px">${svg('23 23 62 62', '')}</div>
    <div><p style="font-size:76px;line-height:1;font-weight:700;letter-spacing:-.02em">Bioteste<br>Bancada</p>
    <p style="font-size:29px;line-height:1.35;margin-top:24px">Simulador de rotina de laboratório de análises clínicas</p></div>
  </div>`);

// Capturas do jogo real, em 9:16: celular 1080 x 1920 e tablet 1620 x 2880.
const TELAS = [
  { nome: 'celular', viewport: { width: 360, height: 640 }, escala: 3 },
  { nome: 'tablet', viewport: { width: 810, height: 1440 }, escala: 2 }
];
const cenas = [
  ['1-bancada', async p => {}],
  ['2-etapas', async p => p.locator('.steps').first().evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 90))],
  ['3-urgencia', async p => { await p.evaluate(() => scrollTo(0, 0)); await p.click('#urgnow'); }],
  ['4-trauma', async p => { await abrir(p); await p.click('#mtr:visible, #ntr:visible'); }],
  ['5-atendimento', async p => { await p.click('#tstart'); await p.waitForTimeout(1500); }]
];
async function abrir(p) {
  // O tutorial da primeira visita cobriria as capturas.
  await p.goto(pathToFileURL(raiz + 'index.html').href);
  await p.keyboard.press('Escape');
  await p.addStyleTag({ url: fontes });
  await p.evaluate(() => document.fonts.ready);
}
for (const t of TELAS) {
  const c = await navegador.newContext({ viewport: t.viewport, deviceScaleFactor: t.escala, hasTouch: true, isMobile: true, colorScheme: 'light', reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
  await abrir(p);
  for (const [nome, preparar] of cenas) {
    await preparar(p);
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${saida}${t.nome}-${nome}.png` });
  }
  await c.close();
}
await navegador.close();
