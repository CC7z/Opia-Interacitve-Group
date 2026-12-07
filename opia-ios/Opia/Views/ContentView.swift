import SwiftUI

enum OpiaRoute: Equatable {
    case splash
    case onboarding
    case home
    case lab(LabBranch)
}

struct ContentView: View {
    @ObservedObject var prefs: OpiaPreferences
    @State private var route: OpiaRoute = .splash
    @State private var showSettings: Bool = false

    var body: some View {
        let isDark = prefs.isDarkTheme
        ZStack {
            switch route {
            case .splash:
                OpiaSplashView(isDark: isDark) {
                    withAnimation(.easeInOut(duration: 0.28)) {
                        route = prefs.onboardingCompleted ? .home : .onboarding
                    }
                }
            case .onboarding:
                OnboardingGuideView(isDark: isDark) {
                    prefs.onboardingCompleted = true
                    withAnimation(.easeInOut(duration: 0.25)) {
                        route = .home
                    }
                }
            case .home:
                OpiaHomeView(
                    isDark: isDark,
                    lastBranch: prefs.lastBranch,
                    onSelectBranch: { branch in
                        prefs.lastBranchRaw = branch.rawValue
                        withAnimation(.easeInOut(duration: 0.22)) {
                            route = .lab(branch)
                        }
                    },
                    onToggleTheme: {
                        prefs.isDarkTheme.toggle()
                    },
                    onOpenGuide: {
                        withAnimation(.easeInOut(duration: 0.22)) {
                            route = .onboarding
                        }
                    },
                    onOpenSettings: {
                        showSettings = true
                    }
                )
            case .lab(let branch):
                LabWebView(
                    branch: branch,
                    isDark: isDark,
                    perfMode: prefs.perfMode,
                    onSwitchBranch: { nextBranch in
                        prefs.lastBranchRaw = nextBranch.rawValue
                        route = .lab(nextBranch)
                    },
                    onToggleTheme: {
                        prefs.isDarkTheme.toggle()
                    },
                    onSyncThemeFromWeb: { webDark in
                        if prefs.isDarkTheme != webDark {
                            prefs.isDarkTheme = webDark
                        }
                    },
                    onOpenSettings: {
                        showSettings = true
                    },
                    onNavigateHome: {
                        withAnimation(.easeInOut(duration: 0.22)) {
                            route = .home
                        }
                    }
                )
            }
        }
        .preferredColorScheme(isDark ? .dark : .light)
        .sheet(isPresented: $showSettings) {
            OpiaSettingsSheet(prefs: prefs) {
                withAnimation(.easeInOut(duration: 0.22)) {
                    route = .onboarding
                }
            }
        }
        .onAppear {
            OpiaHaptics.shared.enabled = prefs.hapticsEnabled
        }
    }
}
