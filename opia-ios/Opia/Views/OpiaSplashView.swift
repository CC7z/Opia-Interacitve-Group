import SwiftUI

struct OpiaSplashView: View {
    let isDark: Bool
    let onFinished: () -> Void

    @State private var ringScale: CGFloat = 0.2
    @State private var coreScale: CGFloat = 0.01
    @State private var labelOpacity: Double = 0.0

    var body: some View {
        ZStack {
            OpiaTheme.bgApp(isDark: isDark)
                .ignoresSafeArea()

            VStack(spacing: 20) {
                ZStack {
                    ForEach(0..<3, id: \.self) { idx in
                        let ratio = 1.0 - Double(idx) * 0.26
                        Circle()
                            .stroke(
                                OpiaTheme.textPrimary(isDark: isDark).opacity(1.0 - Double(idx) * 0.12),
                                lineWidth: 10
                            )
                            .frame(
                                width: 150 * ratio * ringScale,
                                height: 150 * ratio * ringScale
                            )
                    }

                    VStack(spacing: 4) {
                        HStack(spacing: 4) {
                            Rectangle()
                                .fill(LabBranch.fizyopia.accentColor(isDark: isDark))
                                .frame(width: 11, height: 11)
                            Rectangle()
                                .fill(LabBranch.kimyopia.accentColor(isDark: isDark))
                                .frame(width: 11, height: 11)
                        }
                        HStack(spacing: 4) {
                            Rectangle()
                                .fill(LabBranch.biyopia.accentColor(isDark: isDark))
                                .frame(width: 11, height: 11)
                            Rectangle()
                                .fill(LabBranch.geopia.accentColor(isDark: isDark))
                                .frame(width: 11, height: 11)
                        }
                    }
                    .scaleEffect(coreScale)
                }
                .frame(width: 164, height: 164)

                Image(isDark ? "logo-opia-dark" : "logo-opia-light")
                    .resizable()
                    .scaledToFit()
                    .frame(height: 40)
                    .opacity(labelOpacity)

                Text("Dört Dal, Çevrimdışı Laboratuvar")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(OpiaTheme.bgSubtle(isDark: isDark))
                    .cornerRadius(OpiaTheme.cornerRadius)
                    .opacity(labelOpacity)
            }
        }
        .onAppear {
            OpiaHaptics.shared.tap()
            withAnimation(.spring(response: 0.62, dampingFraction: 0.72)) {
                ringScale = 1.0
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                OpiaHaptics.shared.select()
                withAnimation(.spring(response: 0.45, dampingFraction: 0.65)) {
                    coreScale = 1.0
                }
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.28) {
                withAnimation(.easeOut(duration: 0.32)) {
                    labelOpacity = 1.0
                }
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.25) {
                onFinished()
            }
        }
    }
}
