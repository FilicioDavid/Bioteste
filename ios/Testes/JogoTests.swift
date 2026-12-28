import XCTest

/// Percorre o jogo no simulador e guarda as capturas usadas na App Store.
final class JogoTests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() {
        continueAfterFailure = false
        app.launch()
    }

    private func achar(_ texto: String) -> XCUIElement {
        app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS[c] %@", texto)).firstMatch
    }

    // Botões com aria-pressed, como os da barra de baixo, aparecem para o teste como interruptores.
    private func botao(_ texto: String) -> XCUIElement {
        let tipos: [XCUIElement.ElementType] = [.button, .switch, .toggle, .toggleButton]
        return app.webViews.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS[c] %@ AND elementType IN %@", texto, tipos.map(\.rawValue)))
            .firstMatch
    }

    private func tocar(_ texto: String) {
        let b = botao(texto)
        XCTAssertTrue(b.waitForExistence(timeout: 20), "Botão não encontrado: \(texto)")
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
        XCTAssertTrue(botao("Pular").waitForExistence(timeout: 90), "O tutorial não abriu")
        XCTAssertFalse(achar("Instale no iPhone").exists, "O aviso de instalação não deve aparecer no app")
        tocar("Pular")
        capturar("1-bancada")

        app.webViews.firstMatch.swipeUp()
        capturar("2-etapas")
        app.webViews.firstMatch.swipeDown()
        app.webViews.firstMatch.swipeDown()

        tocar("Chamar urgência agora")
        XCTAssertTrue(botao("Assumir agora").waitForExistence(timeout: 10))
        capturar("3-urgencia")
        tocar("Deixar na fila")

        tocar("Resgate")
        capturar("4-trauma")

        // O progresso e os ajustes precisam sobreviver ao fechamento do app.
        app.terminate()
        app.launch()
        XCTAssertTrue(botao("Resgate").waitForExistence(timeout: 60))
        XCTAssertFalse(botao("Pular").exists, "O tutorial voltou: o progresso não foi salvo")
    }

    func testSobreEPrivacidade() {
        if botao("Pular").waitForExistence(timeout: 60) { botao("Pular").tap() }
        tocar("Sobre e privacidade")
        XCTAssertTrue(app.navigationBars["Sobre e privacidade"].waitForExistence(timeout: 10))
        capturar("9-sobre")
        app.buttons["Fechar"].tap()
        XCTAssertTrue(botao("Resgate").waitForExistence(timeout: 10))
    }
}
