import SwiftUI
import WebKit

struct LabWebView: View {
    let branch: LabBranch
    let isDark: Bool
    let perfMode: PerfMode
    let onSwitchBranch: (LabBranch) -> Unit
    let onToggleTheme: () -> Unit
    let onSyncThemeFromWeb: (Bool) -> Unit
    let onOpenSettings: () -> Unit
    let onNavigateHome: () -> Unit

    @State private var isLoading: Bool = true

    var body: some View {
        VStack(spacing: 0) {
            // Kompakt Yerel Dal Geçiş ve Kontrol Çubuğu
            HStack(spacing: 6) {
                Button {
                    OpiaHaptics.shared.tap()
                    onNavigateHome()
                } label: {
                    Text("Ana Sayfa")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 7)
                        .background(OpiaTheme.bgSubtle(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(LabBranch.allCases) { item in
                            let selected = item == branch
                            Button {
                                if !selected {
                                    OpiaHaptics.shared.select()
                                    onSwitchBranch(item)
                                }
                            } label: {
                                Text(item.title)
                                    .font(.system(size: 12, weight: .heavy))
                                    .foregroundColor(
                                        selected ? .white : OpiaTheme.textSecondary(isDark: isDark)
                                    )
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 7)
                                    .background(
                                        selected
                                            ? item.accentColor(isDark: isDark)
                                            : OpiaTheme.bgSubtle(isDark: isDark)
                                    )
                                    .cornerRadius(OpiaTheme.cornerRadius)
                            }
                        }
                    }
                }

                Button {
                    OpiaHaptics.shared.tap()
                    onToggleTheme()
                } label: {
                    Text(isDark ? "Aydınlık" : "Karanlık")
                        .font(.system(size: 11.5, weight: .bold))
                        .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                        .padding(.horizontal, 9)
                        .padding(.vertical, 7)
                        .background(OpiaTheme.bgSubtle(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }

                Button {
                    OpiaHaptics.shared.tap()
                    onOpenSettings()
                } label: {
                    Text("Ayar")
                        .font(.system(size: 11.5, weight: .heavy))
                        .foregroundColor(branch.softFgColor(isDark: isDark))
                        .padding(.horizontal, 9)
                        .padding(.vertical, 7)
                        .background(branch.softBgColor(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
            .background(OpiaTheme.bgSurface(isDark: isDark))

            ZStack {
                OpiaWKWebView(
                    branch: branch,
                    isDark: isDark,
                    perfMode: perfMode,
                    isLoading: $isLoading,
                    onSyncThemeFromWeb: onSyncThemeFromWeb,
                    onNavigateHome: onNavigateHome
                )

                if isLoading {
                    VStack(spacing: 8) {
                        Text("\(branch.title) Yükleniyor")
                            .font(.system(size: 15, weight: .heavy))
                            .foregroundColor(branch.softFgColor(isDark: isDark))
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(branch.softBgColor(isDark: isDark))
                            .cornerRadius(OpiaTheme.cornerRadius)

                        Text(branch.discipline)
                            .font(.system(size: 13))
                            .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(OpiaTheme.bgApp(isDark: isDark))
                    .transition(.opacity)
                }
            }
        }
        .background(OpiaTheme.bgApp(isDark: isDark))
    }
}

private struct OpiaWKWebView: UIViewRepresentable {
    let branch: LabBranch
    let isDark: Bool
    let perfMode: PerfMode
    @Binding var isLoading: Bool
    let onSyncThemeFromWeb: (Bool) -> Unit
    let onNavigateHome: () -> Unit

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(LocalLabSchemeHandler(), forURLScheme: LocalLabSchemeHandler.scheme)
        config.allowsInlineMediaPlayback = true

        let contentController = WKUserContentController()
        contentController.add(context.coordinator, name: "opiaNative")

        if let bridgeURL = Bundle.main.url(forResource: "opia-native-bridge", withExtension: "js", subdirectory: "Labs"),
           let bridgeSource = try? String(contentsOf: bridgeURL, encoding: .utf8) {
            let script = WKUserScript(source: bridgeSource, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
            contentController.addUserScript(script)
        }

        config.userContentController = contentController

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.scrollView.bounces = false
        webView.isOpaque = false
        webView.backgroundColor = .clear

        context.coordinator.loadedBranch = branch
        webView.load(URLRequest(url: branch.localSchemeURL))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        context.coordinator.parent = self
        if context.coordinator.loadedBranch != branch {
            context.coordinator.loadedBranch = branch
            DispatchQueue.main.async {
                isLoading = true
            }
            webView.load(URLRequest(url: branch.localSchemeURL))
            return
        }

        let themeStr = isDark ? "dark" : "light"
        webView.evaluateJavaScript(
            "if(window.__opiaApplyNativeTheme){window.__opiaApplyNativeTheme('\(themeStr)');}",
            completionHandler: nil
        )
        webView.evaluateJavaScript(
            "if(window.KimyOpiaPerf && window.KimyOpiaPerf.setMode){window.KimyOpiaPerf.setMode('\(perfMode.rawValue)');}",
            completionHandler: nil
        )
    }

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        var parent: OpiaWKWebView
        var loadedBranch: LabBranch?

        init(_ parent: OpiaWKWebView) {
            self.parent = parent
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let body = message.body as? [String: Any],
                  let type = body["type"] as? String else { return }

            switch type {
            case "haptic":
                let kind = (body["kind"] as? String) ?? "tap"
                OpiaHaptics.shared.dispatchFromWeb(kind: kind)
            case "themeChanged":
                let dark = (body["theme"] as? String) == "dark"
                DispatchQueue.main.async {
                    self.parent.onSyncThemeFromWeb(dark)
                }
            case "openHome":
                DispatchQueue.main.async {
                    self.parent.onNavigateHome()
                }
            default:
                break
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            let themeStr = parent.isDark ? "dark" : "light"
            webView.evaluateJavaScript(
                "try{localStorage.setItem('opia-theme','\(themeStr)');}catch(e){} if(window.__opiaApplyNativeTheme){window.__opiaApplyNativeTheme('\(themeStr)');}",
                completionHandler: nil
            )
            DispatchQueue.main.async {
                withAnimation(.easeOut(duration: 0.2)) {
                    self.parent.isLoading = false
                }
                OpiaHaptics.shared.tap()
            }
        }
    }
}
