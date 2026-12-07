import SwiftUI

enum LabBranch: String, CaseIterable, Identifiable {
    case fizyopia
    case kimyopia
    case biyopia
    case geopia

    var id: String { rawValue }

    var title: String {
        switch self {
        case .fizyopia: return "FizyOpia"
        case .kimyopia: return "KimyOpia"
        case .biyopia: return "BiyOpia"
        case .geopia: return "GeOpia"
        }
    }

    var discipline: String {
        switch self {
        case .fizyopia: return "Fizik ve STEM Laboratuvarı"
        case .kimyopia: return "Sanal Kimya Laboratuvarı"
        case .biyopia: return "İnteraktif Biyoloji Laboratuvarı"
        case .geopia: return "Geometri ve Grafik Atölyesi"
        }
    }

    var summary: String {
        switch self {
        case .fizyopia:
            return "Seri ve paralel elektrik devreleri, mekanik hareket, atışlar, optik kırılma ve vektör analizleri."
        case .kimyopia:
            return "İyon havuzu dengesi, asit baz titrasyonu, çökelme tepkimeleri ve termodinamik ısıtma deneyleri."
        case .biyopia:
            return "Mikroskop slaytları, hücre organelleri, ozmoz reaktif testleri, fotosentez ve kalıtım modelleri."
        case .geopia:
            return "2B Öklid üçgen ve dörtgen inşası, 3B katı cisim menteşeli açınımları ve bloklu fonksiyon grafikleri."
        }
    }

    var highlights: [String] {
        switch self {
        case .fizyopia: return ["Elektrik Devreleri", "Dinamik Vektörler", "Osiloskop Ölçümü"]
        case .kimyopia: return ["Titrasyon ve pH", "İyonik Çökelme", "Faz Değişimi"]
        case .biyopia: return ["Mikroskop İnceleme", "Fotosentez Hızı", "Enzim Kinetiği"]
        case .geopia: return ["3B Cisim Açınımı", "2B Öklid İnşası", "Kutu Bloklu Grafik"]
        }
    }

    func accentColor(isDark: Bool) -> Color {
        switch self {
        case .fizyopia: return isDark ? Color(hex: 0x38BDF8) : Color(hex: 0x0284C7)
        case .kimyopia: return isDark ? Color(hex: 0x84CC16) : Color(hex: 0x65A30D)
        case .biyopia: return isDark ? Color(hex: 0x22C55E) : Color(hex: 0x15803D)
        case .geopia: return isDark ? Color(hex: 0xEF4444) : Color(hex: 0xDC2626)
        }
    }

    func softBgColor(isDark: Bool) -> Color {
        switch self {
        case .fizyopia: return isDark ? Color(hex: 0x0C273B) : Color(hex: 0xE0F2FE)
        case .kimyopia: return isDark ? Color(hex: 0x1F2F12) : Color(hex: 0xECFCCB)
        case .biyopia: return isDark ? Color(hex: 0x102A1B) : Color(hex: 0xDCFCE7)
        case .geopia: return isDark ? Color(hex: 0x351517) : Color(hex: 0xFEE2E2)
        }
    }

    func softFgColor(isDark: Bool) -> Color {
        switch self {
        case .fizyopia: return isDark ? Color(hex: 0xBAE6FD) : Color(hex: 0x0369A1)
        case .kimyopia: return isDark ? Color(hex: 0xBEF264) : Color(hex: 0x3F6212)
        case .biyopia: return isDark ? Color(hex: 0xBBF7D0) : Color(hex: 0x166534)
        case .geopia: return isDark ? Color(hex: 0xFECACA) : Color(hex: 0xB91C1C)
        }
    }

    func logoName(isDark: Bool) -> String {
        let suffix = isDark ? "dark" : "light"
        return "logo-\(rawValue)-\(suffix)"
    }

    var localSchemeURL: URL {
        URL(string: "opia-lab://\(rawValue)/index.html")!
    }
}

extension Color {
    init(hex: UInt32, opacity: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: opacity)
    }
}
