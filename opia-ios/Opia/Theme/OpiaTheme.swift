import SwiftUI

enum OpiaTheme {
    static func bgApp(isDark: Bool) -> Color {
        isDark ? Color(hex: 0x101110) : Color(hex: 0xF5F5F2)
    }

    static func bgSurface(isDark: Bool) -> Color {
        isDark ? Color(hex: 0x191B19) : Color(hex: 0xFFFFFF)
    }

    static func bgSubtle(isDark: Bool) -> Color {
        isDark ? Color(hex: 0x232623) : Color(hex: 0xEAEAE4)
    }

    static func textPrimary(isDark: Bool) -> Color {
        isDark ? Color(hex: 0xF4F4F1) : Color(hex: 0x181A18)
    }

    static func textSecondary(isDark: Bool) -> Color {
        isDark ? Color(hex: 0xC8CCC7) : Color(hex: 0x434743)
    }

    static func textMuted(isDark: Bool) -> Color {
        isDark ? Color(hex: 0x8C918C) : Color(hex: 0x686D68)
    }

    static func primaryFg(isDark: Bool) -> Color {
        isDark ? Color(hex: 0x101110) : Color(hex: 0xFFFFFF)
    }

    static let cornerRadius: CGFloat = 4
}
