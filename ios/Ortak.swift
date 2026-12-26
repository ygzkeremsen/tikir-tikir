import Foundation

/// Uygulama ile widget arasındaki ortak alan. Veriyi uygulama yazar, widget okur.
enum Ortak {
    static let depo = UserDefaults(suiteName: "group.com.tikirtikir.app") ?? .standard
}
