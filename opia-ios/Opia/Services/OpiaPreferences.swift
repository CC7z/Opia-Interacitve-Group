import Foundation

enum PerfMode: String, CaseIterable, Identifiable {
    case auto = "AUTO"
    case high = "HIGH"
    case balanced = "BALANCED"
    case low = "LOW"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .auto: return "Otomatik"
        case .high: return "Yüksek"
        case .balanced: return "Dengeli"
        case .low: return "Tasarruf"
        }
    }
}

final class OpiaPreferences: ObservableObject {
    @Published var isDarkTheme: Bool {
        didSet { defaults.set(isDarkTheme, forKey: Keys.darkTheme) }
    }

    @Published var hapticsEnabled: Bool {
        didSet { defaults.set(hapticsEnabled, forKey: Keys.hapticsEnabled) }
    }

    @Published var onboardingCompleted: Bool {
        didSet { defaults.set(onboardingCompleted, forKey: Keys.onboardingDone) }
    }

    @Published var lastBranchRaw: String? {
        didSet { defaults.set(lastBranchRaw, forKey: Keys.lastBranch) }
    }

    @Published var perfMode: PerfMode {
        didSet { defaults.set(perfMode.rawValue, forKey: Keys.perfMode) }
    }

    private let defaults = UserDefaults.standard

    private enum Keys {
        static let darkTheme = "opia_dark_theme"
        static let hapticsEnabled = "opia_haptics_enabled"
        static let onboardingDone = "opia_onboarding_done"
        static let lastBranch = "opia_last_branch"
        static let perfMode = "opia_perf_mode"
    }

    init() {
        self.isDarkTheme = defaults.bool(forKey: Keys.darkTheme)
        if defaults.object(forKey: Keys.hapticsEnabled) == nil {
            self.hapticsEnabled = true
        } else {
            self.hapticsEnabled = defaults.bool(forKey: Keys.hapticsEnabled)
        }
        self.onboardingCompleted = defaults.bool(forKey: Keys.onboardingDone)
        self.lastBranchRaw = defaults.string(forKey: Keys.lastBranch)
        self.perfMode = PerfMode(rawValue: defaults.string(forKey: Keys.perfMode) ?? "AUTO") ?? .auto
    }

    var lastBranch: LabBranch? {
        guard let raw = lastBranchRaw else { return nil }
        return LabBranch(rawValue: raw)
    }
}
