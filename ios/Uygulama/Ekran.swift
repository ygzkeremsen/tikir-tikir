import AuthenticationServices
import UIKit
import UniformTypeIdentifiers
import UserNotifications
import WebKit
import WidgetKit

/// Uygulamanın web dosyaları pakette durur ve tikir://app adresinden açılır. Dış sayfalar bu pencerede hiç açılmaz.
final class Ekran: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, ASWebAuthenticationPresentationContextProviding {
    static let kok = "tikir://app/"
    private var web: WKWebView!
    private var izin = "default", sonIzin = "", hazir = false, tema = ""
    private var bekleyen: String?
    private var giris: ASWebAuthenticationSession?

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    /// Android'deki köprünün aynısı. izin() hemen cevap vermeli, bu yüzden son durum sayfada tutulur.
    private static let kopru = """
    (() => { const y = (is, ...v) => webkit.messageHandlers.tikir.postMessage({ is, v: v.map(String) }); let d = 'default';
    Object.defineProperty(window, 'TikirIOS', { value: Object.freeze({ ios: true, _izin: x => { d = x }, izin: () => d, izinIste: () => y('izinIste'), izinAyari: () => y('izinAyari'),
    planla: j => y('planla', j), widget: j => y('widget', j), widgetEkle: () => false, tema: t => y('tema', t || ''), metin: m => y('metin', m), paylas: (a, t, b, m) => y('paylas', a, t, b, m || '') }) }) })();
    """

    override func viewDidLoad() {
        super.viewDidLoad()
        let k = WKWebViewConfiguration()
        k.setURLSchemeHandler(Dosyalar(), forURLScheme: "tikir")
        k.userContentController.addUserScript(WKUserScript(source: Self.kopru, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        k.userContentController.add(self, name: "tikir")
        web = WKWebView(frame: .zero, configuration: k)
        web.navigationDelegate = self; web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        #if DEBUG
        web.isInspectable = true
        #endif
        web.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(web)
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor), web.leadingAnchor.constraint(equalTo: view.leadingAnchor), web.trailingAnchor.constraint(equalTo: view.trailingAnchor), web.bottomAnchor.constraint(equalTo: view.bottomAnchor)])
        view.backgroundColor = UIColor(named: "Acilis")
        web.scrollView.backgroundColor = Self.zemin; web.backgroundColor = Self.zemin
        #if DEBUG
        if ProcessInfo.processInfo.environment["TIKIR_DENEME"] != nil { // sessiz izin: pencere çıkmadan bildirim kurulumu denenir
            UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .provisional]) { _, _ in self.izinOku { self.ac("") } }; return
        }
        #endif
        izinOku { self.ac("") }
    }
    private static let zemin = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 7 / 255, green: 20 / 255, blue: 34 / 255, alpha: 1) : .white }
    private func ac(_ ek: String) { hazir = false; if let u = URL(string: Self.kok + "index.html" + ek) { web.load(URLRequest(url: u)) } }

    func don(_ u: URL) {
        guard u.scheme == "tikirtikir", u.host == "giris", let c = URLComponents(url: u, resolvingAgainstBaseURL: false) else { return }
        ac((c.percentEncodedQuery.map { "?" + $0 } ?? "") + (c.percentEncodedFragment.map { "#" + $0 } ?? ""))
    }
    func kayitAc(_ k: String) { bekleyen = k; kayitDene() }
    private func kayitDene() {
        guard hazir, let k = bekleyen, k.range(of: "^[A-Za-z0-9_-]{1,40}$", options: .regularExpression) != nil else { return }
        bekleyen = nil; web.evaluateJavaScript("yerliAc('\(k)')")
    }

    // Bildirim izni
    func izinOku(_ bitti: @escaping () -> Void) {
        UNUserNotificationCenter.current().getNotificationSettings { a in DispatchQueue.main.async {
            self.izin = a.authorizationStatus == .notDetermined ? "default" : a.authorizationStatus == .denied ? "denied" : "granted"; bitti()
        } }
    }
    func izinDegisti() {
        guard hazir else { return }
        web.evaluateJavaScript("TikirIOS._izin('\(izin)')" + (sonIzin != izin ? ";window.yerliIzin&&yerliIzin()" : "")); sonIzin = izin
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "tikir", let o = m.body as? [String: Any], let v = o["v"] as? [String] else { return }
        func s(_ i: Int) -> String { i < v.count ? v[i] : "" }
        switch o["is"] as? String {
        case "izinIste": UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in self.izinOku { self.izinDegisti() } }
        case "izinAyari": if let u = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(u) }
        case "planla": planla(s(0))
        case "widget": if Ortak.depo.string(forKey: "widget") != s(0) { Ortak.depo.set(s(0), forKey: "widget"); WidgetCenter.shared.reloadAllTimelines() }
        case "tema": tema = s(0); overrideUserInterfaceStyle = tema == "dark" ? .dark : tema == "light" ? .light : .unspecified
        case "metin": paylas([s(0)])
        case "paylas":
            guard let d = Data(base64Encoded: s(2)) else { return }
            let ad = s(0).replacingOccurrences(of: "[^\\p{L}\\p{N}._-]", with: "_", options: .regularExpression), f = FileManager.default.temporaryDirectory.appendingPathComponent(ad.isEmpty ? "dosya" : ad)
            do { try d.write(to: f, options: .completeFileProtection); paylas(s(3).isEmpty ? [f] : [f, s(3)]) } catch { NSLog("Dosya paylaşılamadı: \(error)") }
        default: break
        }
    }
    private func paylas(_ x: [Any]) {
        let p = UIActivityViewController(activityItems: x, applicationActivities: nil); p.popoverPresentationController?.sourceView = view
        (presentedViewController ?? self).present(p, animated: true)
    }
    /// iPhone en çok 64 bekleyen bildirim tutar; en yakınlar kurulur, uygulama her açılışta listeyi yeniler.
    private func planla(_ j: String) {
        guard let L = (try? JSONSerialization.jsonObject(with: Data(j.utf8))) as? [[String: Any]] else { return }
        let m = UNUserNotificationCenter.current(); m.removeAllPendingNotificationRequests()
        for (i, o) in L.prefix(64).enumerated() {
            guard let at = (o["at"] as? NSNumber)?.doubleValue else { continue }
            let d = Date(timeIntervalSince1970: at / 1000); guard d > Date() else { continue }
            let c = UNMutableNotificationContent(); c.title = o["title"] as? String ?? ""; c.body = o["body"] as? String ?? ""; c.sound = .default; c.userInfo = ["kayit": o["id"] as? String ?? ""]
            m.add(UNNotificationRequest(identifier: "h\(i)", content: c, trigger: UNCalendarNotificationTrigger(dateMatching: Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: d), repeats: false)))
        }
    }

    // Gezinme
    func webView(_ w: WKWebView, decidePolicyFor n: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = n.request.url else { return decisionHandler(.cancel) }
        if u.scheme == "tikir" || u.scheme == "blob" || u.absoluteString == "about:blank" { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if u.scheme == "https", u.path.hasSuffix("/auth/v1/authorize") { girisAc(u) } else { disari(u) }
    }
    func webView(_ w: WKWebView, createWebViewWith k: WKWebViewConfiguration, for n: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { if let u = n.request.url { disari(u) }; return nil }
    private func disari(_ u: URL) { if ["https", "http", "mailto"].contains(u.scheme ?? "") { UIApplication.shared.open(u) } }
    private func girisAc(_ u: URL) {
        let g = ASWebAuthenticationSession(url: u, callbackURLScheme: "tikirtikir") { [weak self] d, _ in self?.giris = nil; if let d { self?.don(d) } }
        g.presentationContextProvider = self; giris = g; g.start()
    }
    func presentationAnchor(for s: ASWebAuthenticationSession) -> ASPresentationAnchor { view.window ?? ASPresentationAnchor() }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        hazir = w.url?.absoluteString.hasPrefix(Self.kok + "index.html") == true || w.url?.absoluteString == Self.kok
        sonIzin = ""; izinDegisti()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.kayitDene() }
        #if DEBUG
        deneme()
        #endif
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { ac("") }

    #if DEBUG
    private var denendi = false
    /// Yalnızca deneme sürümünde: TIKIR_DENEME değişkenindeki kodu çalıştırıp sonucu Belgeler klasörüne yazar (ekran görüntüleri için).
    private func deneme() {
        guard !denendi, let b = ProcessInfo.processInfo.environment["TIKIR_DENEME"], let d = Data(base64Encoded: b), let k = String(data: d, encoding: .utf8) else { return }
        denendi = true
        web.callAsyncJavaScript(k, arguments: [:], in: nil, in: .page) { r in
            let m: String; switch r { case .success(let v): m = "\(v ?? "")"; case .failure(let e): m = "HATA \((e as NSError).userInfo)" }
            UNUserNotificationCenter.current().getPendingNotificationRequests { L in
                let f = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("sonuc.txt")
                try? "\(m)\nbekleyen bildirim: \(L.count)\nwidget: \(Ortak.depo.string(forKey: "widget")?.prefix(120) ?? "yok")\n".write(to: f, atomically: true, encoding: .utf8)
            }
        }
    }
    #endif
}

/// Paketteki www klasörünü tikir://app adresinden sunar.
private final class Dosyalar: NSObject, WKURLSchemeHandler {
    private static let tur = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "webp": "image/webp", "woff2": "font/woff2"]
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        guard let u = t.request.url, let kok = Bundle.main.resourceURL?.appendingPathComponent("www").standardizedFileURL else { return }
        let p = u.path.isEmpty || u.path == "/" ? "/index.html" : u.path, f = kok.appendingPathComponent(p).standardizedFileURL
        let d = f.path.hasPrefix(kok.path + "/") ? try? Data(contentsOf: f) : nil, e = Self.tur[f.pathExtension] ?? "application/octet-stream"
        let b = ["Content-Type": e.hasPrefix("text/") ? e + "; charset=utf-8" : e, "Content-Length": "\(d?.count ?? 0)", "Cache-Control": "no-cache"]
        t.didReceive(HTTPURLResponse(url: u, statusCode: d == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: b)!)
        t.didReceive(d ?? Data()); t.didFinish()
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) { }
}
