import XCTest

/// Percorre o jogo no simulador e guarda as capturas usadas na App Store.
final class JogoTests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() {
        continueAfterFailure = false
        app.launch()
    }

    override func tearDown() {
        capturar("fim")
    }

    // O simulador do GitHub é lento e às vezes trava por vários segundos ao iniciar o som.
    private let demora: TimeInterval = 90

    private func achar(_ texto: String) -> XCUIElement {
        app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS[c] %@", texto)).firstMatch
    }

    // Aceita qualquer tipo de elemento: botões com aria-pressed, como os da barra de baixo,
    // não aparecem para o teste como botões.
    private func botao(_ texto: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label ==[c] %@", texto)).firstMatch
    }

    private func tocar(_ texto: String) {
        let b = botao(texto)
        XCTAssertTrue(b.waitForExistence(timeout: demora), "Botão não encontrado: \(texto)")
        let livre = expectation(for: NSPredicate(format: "isHittable == true"), evaluatedWith: b)
        XCTAssertEqual(XCTWaiter().wait(for: [livre], timeout: demora), .completed, "Botão coberto: \(texto)")
        b.tap()
    }

    private func capturar(_ nome: String) {
        Thread.sleep(forTimeInterval: 1.5)
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = nome
        a.lifetime = .keepAlways
        add(a)
    }

    func testPercorrerJogo() {
        XCTAssertTrue(botao("Pular").waitForExistence(timeout: demora), "O tutorial não abriu")
        XCTAssertFalse(achar("Instale no iPhone").exists, "O aviso de instalação não deve aparecer no app")
        tocar("Pular")
        capturar("1-bancada")

        app.webViews.firstMatch.swipeUp()
        capturar("2-etapas")
        app.webViews.firstMatch.swipeDown()
        app.webViews.firstMatch.swipeDown()

        tocar("Chamar urgência agora")
        XCTAssertTrue(botao("Assumir agora").waitForExistence(timeout: demora))
        capturar("3-urgencia")
        tocar("Deixar na fila")
        XCTAssertTrue(botao("Assumir agora").waitForNonExistence(timeout: demora), "O aviso de urgência não fechou")

        tocar("Resgate")
        capturar("4-trauma")

        // O progresso e os ajustes precisam sobreviver ao fechamento do app.
        app.terminate()
        app.launch()
        XCTAssertTrue(botao("Resgate").waitForExistence(timeout: demora))
        XCTAssertFalse(botao("Pular").exists, "O tutorial voltou: o progresso não foi salvo")
    }

    func testSobreEPrivacidade() {
        if botao("Pular").waitForExistence(timeout: 20) { tocar("Pular") }
        tocar("Sobre e privacidade")
        XCTAssertTrue(app.navigationBars["Sobre e privacidade"].waitForExistence(timeout: 10))
        capturar("9-sobre")
        app.buttons["Fechar"].tap()
        XCTAssertTrue(botao("Resgate").waitForExistence(timeout: 10))
    }
}
