import SwiftUI

@main
struct OpiaApp: App {
    @StateObject private var prefs = OpiaPreferences()

    var body: some Scene {
        WindowGroup {
            ContentView(prefs: prefs)
        }
    }
}
