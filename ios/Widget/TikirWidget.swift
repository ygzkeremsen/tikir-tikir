import SwiftUI
import WidgetKit

struct Odeme: Identifiable { let id: Int, ad: String, gun: Date, tutar: String }
struct Durum: TimelineEntry { let date: Date; var en = false, kilit = false, toplam: String? = nil, liste: [Odeme] = [] }

/// Veriyi uygulama yazar; gün hesabı burada her gece yeniden yapılır.
struct Kaynak: TimelineProvider {
    private func oku(_ gun: Date) -> Durum {
        var d = Durum(date: gun)
        guard let s = Ortak.depo.string(forKey: "widget"), let o = (try? JSONSerialization.jsonObject(with: Data(s.utf8))) as? [String: Any] else { return d }
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
        let bugun = Calendar.current.startOfDay(for: gun)
        d.en = o["dil"] as? String == "en"; d.kilit = o["gizli"] as? Bool ?? false; d.toplam = o["toplam"] as? String
        d.liste = Array((o["liste"] as? [[String: Any]] ?? []).enumerated().compactMap { i, x in
            guard let g = f.date(from: x["gun"] as? String ?? ""), g >= bugun else { return nil }
            return Odeme(id: i, ad: x["ad"] as? String ?? "", gun: g, tutar: x["tutar"] as? String ?? "")
        }.prefix(6))
        return d
    }
    static func ornek() -> Durum {
        let b = Calendar.current.startOfDay(for: Date()), g = { Calendar.current.date(byAdding: .day, value: $0, to: b)! }
        return Durum(date: Date(), en: Locale.current.language.languageCode?.identifier != "tr", toplam: "₺555", liste: [Odeme(id: 0, ad: "Netflix", gun: g(1), tutar: "₺389,99"), Odeme(id: 1, ad: "Spotify", gun: g(3), tutar: "₺115"), Odeme(id: 2, ad: "iCloud+", gun: g(6), tutar: "₺49,99")])
    }
    func placeholder(in c: Context) -> Durum { Self.ornek() }
    func getSnapshot(in c: Context, completion: @escaping (Durum) -> Void) { completion(c.isPreview ? Self.ornek() : oku(Date())) }
    func getTimeline(in c: Context, completion: @escaping (Timeline<Durum>) -> Void) {
        let b = Calendar.current.startOfDay(for: Date())
        completion(Timeline(entries: [oku(Date())] + (1...6).compactMap { Calendar.current.date(byAdding: .day, value: $0, to: b).map(oku) }, policy: .atEnd))
    }
}

struct Gorunum: View {
    @Environment(\.widgetFamily) private var boy
    let d: Durum
    private let yesil = Color(red: 111 / 255, green: 224 / 255, blue: 168 / 255)
    private func gun(_ g: Date) -> String {
        let k = Calendar.current.dateComponents([.day], from: Calendar.current.startOfDay(for: d.date), to: g).day ?? 0
        if k == 0 { return d.en ? "Today" : "Bugün" }; if k == 1 { return d.en ? "Tomorrow" : "Yarın" }; if k < 7 { return d.en ? "In \(k) days" : "\(k) gün sonra" }
        let f = DateFormatter(); f.locale = Locale(identifier: d.en ? "en" : "tr"); f.dateFormat = d.en ? "MMM d" : "d MMM"; return f.string(from: g)
    }
    private var bos: String { d.kilit ? (d.en ? "Locked. Tap to open." : "Kilitli. Açmak için dokun.") : d.toplam == nil ? (d.en ? "Open the app to see your payments." : "Ödemelerini görmek için uygulamayı aç.") : d.en ? "No upcoming payments." : "Yaklaşan ödeme yok." }
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let t = d.toplam, !d.kilit { HStack(alignment: .firstTextBaseline) { Text(d.en ? "Per month" : "Aylık").font(.caption).foregroundStyle(.white.opacity(0.75)); Spacer(); Text(t).font(.title3.bold()).foregroundStyle(yesil).minimumScaleFactor(0.6).lineLimit(1) } }
            if d.liste.isEmpty || d.kilit { Spacer(); Text(bos).font(.footnote); Spacer() }
            else {
                ForEach(d.liste.prefix(boy == .systemSmall ? 2 : boy == .systemMedium ? 3 : 6)) { o in
                    if boy == .systemSmall { VStack(alignment: .leading, spacing: 0) { Text(o.ad).font(.footnote.weight(.semibold)).lineLimit(1); Text("\(gun(o.gun)) \(o.tutar)").font(.caption2).foregroundStyle(.white.opacity(0.75)).lineLimit(1).minimumScaleFactor(0.8) } }
                    else { HStack { Text(o.ad).font(.footnote.weight(.semibold)).lineLimit(1); Spacer(); Text("\(gun(o.gun))  \(o.tutar)").font(.footnote).foregroundStyle(.white.opacity(0.8)).lineLimit(1) } }
                }
                Spacer(minLength: 0)
            }
        }.foregroundStyle(.white).containerBackground(Color(red: 6 / 255, green: 43 / 255, blue: 77 / 255), for: .widget).widgetURL(URL(string: "tikirtikir://ac"))
    }
}

@main struct TikirWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "odemeler", provider: Kaynak()) { Gorunum(d: $0) }
            .configurationDisplayName("Tıkır Tıkır").description("Yaklaşan ödemelerin ve aylık toplamın.").supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}
