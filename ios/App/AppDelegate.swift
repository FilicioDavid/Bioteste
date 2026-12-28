import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let janela = UIWindow(frame: UIScreen.main.bounds)
        janela.rootViewController = JogoViewController()
        janela.makeKeyAndVisible()
        window = janela
        return true
    }
}
