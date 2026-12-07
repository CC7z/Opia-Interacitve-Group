import Foundation
import WebKit

final class LocalLabSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "opia-lab"

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url,
              let branch = url.host,
              !branch.isEmpty,
              let labsRoot = Bundle.main.resourceURL?.appendingPathComponent("Labs") else {
            urlSchemeTask.didFailWithError(NSError(domain: "OpiaScheme", code: 404))
            return
        }

        let relativePath = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let targetFile = relativePath.isEmpty ? "index.html" : relativePath
        let fileURL = labsRoot
            .appendingPathComponent(branch)
            .appendingPathComponent(targetFile)

        guard FileManager.default.fileExists(atPath: fileURL.path),
              let data = try? Data(contentsOf: fileURL) else {
            urlSchemeTask.didFailWithError(NSError(domain: "OpiaScheme", code: 404))
            return
        }

        let mime = mimeType(for: fileURL.pathExtension.lowercased())
        let response = URLResponse(
            url: url,
            mimeType: mime,
            expectedContentLength: data.count,
            textEncodingName: mime.hasPrefix("text/") || mime.contains("javascript") ? "utf-8" : nil
        )
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        // Synchronous bundle reads complete immediately
    }

    private func mimeType(for ext: String) -> String {
        switch ext {
        case "html", "htm": return "text/html"
        case "js", "mjs": return "application/javascript"
        case "css": return "text/css"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "svg": return "image/svg+xml"
        case "json": return "application/json"
        default: return "application/octet-stream"
        }
    }
}
