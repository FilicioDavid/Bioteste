package app.bioteste.bancada;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;

public class MainActivity extends Activity {
    // Domínio reservado pelo Android para conteúdo embutido. Mudar isto apaga o progresso salvo.
    private static final String ORIGEM = "https://appassets.androidplatform.net/";

    private WebView jogo;
    private TextToSpeech voz;
    private volatile boolean vozPronta;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);

        FrameLayout moldura = new FrameLayout(this);
        moldura.setBackgroundColor(getColor(R.color.roxo));
        moldura.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });

        jogo = criarWebView();
        jogo.addJavascriptInterface(new Ponte(), "BiotesteApp");
        moldura.addView(jogo);
        setContentView(moldura);
        jogo.loadUrl(ORIGEM + "index.html");

        voz = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || voz == null) return;
            int idioma = voz.setLanguage(new Locale("pt", "BR"));
            vozPronta = idioma >= TextToSpeech.LANG_AVAILABLE;
        });

        SharedPreferences prefs = getPreferences(MODE_PRIVATE);
        if (!prefs.getBoolean("aviso", false)) {
            new AlertDialog.Builder(this)
                    .setTitle(R.string.aviso_titulo)
                    .setMessage(R.string.aviso_texto)
                    .setCancelable(false)
                    .setPositiveButton(R.string.entendi,
                            (d, w) -> prefs.edit().putBoolean("aviso", true).apply())
                    .show();
        }
    }

    private WebView criarWebView() {
        WebView w = new WebView(this);
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setDomStorageEnabled(true);
        w.getSettings().setMediaPlaybackRequiresUserGesture(false);
        w.getSettings().setAllowFileAccess(false);
        w.getSettings().setAllowContentAccess(false);
        w.setWebViewClient(new Cliente());
        return w;
    }

    private void mostrarSobre() {
        WebView texto = criarWebView();
        texto.loadUrl(ORIGEM + "privacidade.html");
        new AlertDialog.Builder(this)
                .setView(texto)
                .setPositiveButton(R.string.fechar, null)
                .setOnDismissListener(d -> texto.destroy())
                .show();
    }

    @Override
    protected void onPause() {
        jogo.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        jogo.onResume();
    }

    @Override
    protected void onDestroy() {
        voz.shutdown();
        jogo.destroy();
        super.onDestroy();
    }

    /** Entrega os arquivos embutidos e abre links externos no navegador. */
    private class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest pedido) {
            String url = pedido.getUrl().toString();
            if (!url.startsWith(ORIGEM)) return null;
            String caminho = pedido.getUrl().getPath().substring(1);
            try {
                return new WebResourceResponse(tipo(caminho), null, getAssets().open(caminho));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest pedido) {
            Uri url = pedido.getUrl();
            if (url.toString().startsWith(ORIGEM)) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url));
            } catch (ActivityNotFoundException ignorado) {
                // Aparelho sem app para este tipo de link.
            }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detalhe) {
            // O sistema encerrou o WebView por falta de memória; o progresso está no localStorage.
            recreate();
            return true;
        }
    }

    private static String tipo(String caminho) {
        switch (caminho.substring(caminho.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            case "mp3": return "audio/mpeg";
            case "ogg": return "audio/ogg";
            case "wav": return "audio/wav";
            default: return "application/octet-stream";
        }
    }

    /** Chamada por android/web/app.js. */
    private class Ponte {
        @JavascriptInterface
        public void falar(String texto, float velocidade, float tom) {
            if (!vozPronta) return;
            voz.setSpeechRate(velocidade);
            voz.setPitch(tom);
            voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "jogo");
        }

        @JavascriptInterface
        public void calar() {
            voz.stop();
        }

        @JavascriptInterface
        public void sobre() {
            runOnUiThread(MainActivity.this::mostrarSobre);
        }
    }
}
