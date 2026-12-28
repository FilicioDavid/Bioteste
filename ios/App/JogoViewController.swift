import UIKit
import WebKit

/// Abre o jogo embutido no app e liga a ele a vibração e a tela "Sobre e privacidade".
final class JogoViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    private let pasta = Bundle.main.resourceURL!.appendingPathComponent("jogo", isDirectory: true)
    private let toque = UIImpactFeedbackGenerator(style: .medium)

    // O Safari não tem navigator.vibrate; aqui ele passa para o motor tátil do iPhone.
    private static let ponte = """
    navigator.vibrate = p => {
      webkit.messageHandlers.vibrar.postMessage([].concat(p).map(Number));
      return true;
    };
    document.addEventListener('DOMContentLoaded', () => {
      const b = document.createElement('button');
      b.textContent = 'Sobre e privacidade';
      b.style.cssText = 'display:block;margin:0 auto;padding:16px 20px;min-height:48px;border:0;background:none;color:inherit;font-size:14px;text-decoration:underline';
      b.addEventListener('click', () => webkit.messageHandlers.sobre.postMessage(null));
      document.body.append(b);
    });
    """

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Fundo")

        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        let controle = config.userContentController
        controle.addUserScript(WKUserScript(source: Self.ponte, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controle.add(self, name: "vibrar")
        controle.add(self, name: "sobre")

        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        // O topo respeita a barra de status; nos outros lados a página usa env(safe-area-inset-*).
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        abrirJogo()
    }

    private func abrirJogo() {
        web.loadFileURL(pasta.appendingPathComponent("index.html"), allowingReadAccessTo: pasta)
    }

    func userContentController(_ controle: WKUserContentController, didReceive mensagem: WKScriptMessage) {
        switch mensagem.name {
        case "vibrar": vibrar(mensagem.body as? [Double] ?? [])
        case "sobre": present(UINavigationController(rootViewController: SobreViewController(pasta: pasta)), animated: true)
        default: break
        }
    }

    /// O padrão alterna vibração e pausa, em milissegundos, como em navigator.vibrate.
    private func vibrar(_ padrao: [Double]) {
        var inicio = 0.0
        for (i, ms) in padrao.prefix(20).enumerated() {
            if i % 2 == 0, ms > 0 {
                DispatchQueue.main.asyncAfter(deadline: .now() + inicio / 1000) { [toque] in
                    toque.impactOccurred(intensity: ms < 25 ? 0.6 : 1)
                }
            }
            inicio += ms
        }
    }

    // O iOS pode encerrar o processo da página com o app em segundo plano e deixar a tela em branco.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { abrirJogo() }

    func webView(_ webView: WKWebView, decidePolicyFor acao: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(abrirForaDoApp(acao) ? .cancel : .allow)
    }
}

/// Mostra privacidade.html, que a Apple exige acessível dentro do app.
final class SobreViewController: UIViewController, WKNavigationDelegate {
    private let pasta: URL

    init(pasta: URL) {
        self.pasta = pasta
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Sobre e privacidade"
        navigationItem.rightBarButtonItem = UIBarButtonItem(title: "Fechar", primaryAction: UIAction { [weak self] _ in
            self?.dismiss(animated: true)
        })
        let web = WKWebView(frame: view.bounds)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        view.addSubview(web)
        web.loadFileURL(pasta.appendingPathComponent("privacidade.html"), allowingReadAccessTo: pasta)
    }

    func webView(_ webView: WKWebView, decidePolicyFor acao: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(abrirForaDoApp(acao) ? .cancel : .allow)
    }
}

/// Links da internet abrem no Safari.
private func abrirForaDoApp(_ acao: WKNavigationAction) -> Bool {
    guard let url = acao.request.url, ["http", "https", "mailto"].contains(url.scheme) else { return false }
    UIApplication.shared.open(url)
    return true
}
