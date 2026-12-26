import UIKit
import UserNotifications

@main final class TikirApp: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    var window: UIWindow?
    private let ekran = Ekran()

    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        let w = UIWindow(frame: UIScreen.main.bounds); w.rootViewController = ekran; w.makeKeyAndVisible(); window = w
        return true
    }
    /// tikirtikir://giris (girişten dönüş) ya da tikirtikir://ac (widget)
    func application(_ a: UIApplication, open u: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool { ekran.don(u); return true }
    func applicationDidBecomeActive(_ a: UIApplication) { ekran.izinOku { self.ekran.izinDegisti() } }

    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification) async -> UNNotificationPresentationOptions { [.banner, .list, .sound] }
    @MainActor func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse) async {
        if let k = r.notification.request.content.userInfo["kayit"] as? String { ekran.kayitAc(k) }
    }
}
