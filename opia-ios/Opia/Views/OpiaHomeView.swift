import SwiftUI

struct OpiaHomeView: View {
    let isDark: Bool
    let lastBranch: LabBranch?
    let onSelectBranch: (LabBranch) -> Unit
    let onToggleTheme: () -> Unit
    let onOpenGuide: () -> Unit
    let onOpenSettings: () -> Unit

    @Environment(\.horizontalSizeClass) private var sizeClass

    private var columns: [GridItem] {
        if sizeClass == .regular {
            return [
                GridItem(.flexible(), spacing: 14),
                GridItem(.flexible(), spacing: 14)
            ]
        }
        return [GridItem(.flexible())]
    }

    var body: some View {
        VStack(spacing: 0) {
            // Üst Başlık
            HStack(spacing: 8) {
                Image(isDark ? "logo-opia-dark" : "logo-opia-light")
                    .resizable()
                    .scaledToFit()
                    .frame(height: 28)

                Spacer()

                headerActionButton(title: "Rehber", isPrimary: false) {
                    OpiaHaptics.shared.tap()
                    onOpenGuide()
                }
                headerActionButton(title: isDark ? "Aydınlık" : "Karanlık", isPrimary: false) {
                    OpiaHaptics.shared.select()
                    onToggleTheme()
                }
                headerActionButton(title: "Ayarlar", isPrimary: true) {
                    OpiaHaptics.shared.tap()
                    onOpenSettings()
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(OpiaTheme.bgSurface(isDark: isDark))

            ScrollView {
                VStack(spacing: 14) {
                    // Karşılama & Hızlı Devam Kartı
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Etkileşimli Laboratuvarlar")
                            .font(.system(size: 22, weight: .heavy))
                            .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))

                        Text("Dört bilim dalının tüm deney motorları bu uygulamada çevrimdışı olarak hazırdır.")
                            .font(.system(size: 14))
                            .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))

                        if let last = lastBranch {
                            Button {
                                OpiaHaptics.shared.select()
                                onSelectBranch(last)
                            } label: {
                                HStack {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text("Kaldığınız Yerden Devam Edin")
                                            .font(.system(size: 11, weight: .heavy))
                                            .foregroundColor(last.softFgColor(isDark: isDark))
                                        Text("\(last.title) aç")
                                            .font(.system(size: 15, weight: .bold))
                                            .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                                    }
                                    Spacer()
                                    Text("Aç")
                                        .font(.system(size: 12, weight: .heavy))
                                        .foregroundColor(.white)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 7)
                                        .background(last.accentColor(isDark: isDark))
                                        .cornerRadius(OpiaTheme.cornerRadius)
                                }
                                .padding(.horizontal, 14)
                                .padding(.vertical, 12)
                                .background(last.softBgColor(isDark: isDark))
                                .cornerRadius(OpiaTheme.cornerRadius)
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(18)
                    .background(OpiaTheme.bgSurface(isDark: isDark))
                    .cornerRadius(OpiaTheme.cornerRadius)

                    LazyVGrid(columns: columns, spacing: 14) {
                        ForEach(LabBranch.allCases) { branch in
                            branchCard(branch)
                        }
                    }
                }
                .padding(16)
            }
        }
        .background(OpiaTheme.bgApp(isDark: isDark).ignoresSafeArea())
    }

    @ViewBuilder
    private func headerActionButton(title: String, isPrimary: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 12, weight: .bold))
                .foregroundColor(
                    isPrimary ? OpiaTheme.primaryFg(isDark: isDark) : OpiaTheme.textPrimary(isDark: isDark)
                )
                .padding(.horizontal, 10)
                .padding(.vertical, 8)
                .background(
                    isPrimary ? OpiaTheme.textPrimary(isDark: isDark) : OpiaTheme.bgSubtle(isDark: isDark)
                )
                .cornerRadius(OpiaTheme.cornerRadius)
        }
    }

    @ViewBuilder
    private func branchCard(_ branch: LabBranch) -> some View {
        let accent = branch.accentColor(isDark: isDark)
        Button {
            OpiaHaptics.shared.select()
            onSelectBranch(branch)
        } label: {
            HStack(spacing: 0) {
                Rectangle()
                    .fill(accent)
                    .frame(width: 6)

                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Image(branch.logoName(isDark: isDark))
                            .resizable()
                            .scaledToFit()
                            .frame(height: 30)

                        Spacer()

                        Text("Çevrimdışı")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(branch.softFgColor(isDark: isDark))
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .background(branch.softBgColor(isDark: isDark))
                            .cornerRadius(OpiaTheme.cornerRadius)
                    }

                    Text(branch.summary)
                        .font(.system(size: 13.5))
                        .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                        .multilineTextAlignment(.leading)

                    HStack(spacing: 6) {
                        ForEach(branch.highlights, id: \.self) { tag in
                            Text(tag)
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                                .padding(.horizontal, 7)
                                .padding(.vertical, 4)
                                .background(OpiaTheme.bgSubtle(isDark: isDark))
                                .cornerRadius(OpiaTheme.cornerRadius)
                                .lineLimit(1)
                        }
                    }

                    HStack {
                        Spacer()
                        Text("Laboratuvarı Başlat")
                            .font(.system(size: 12.5, weight: .heavy))
                            .foregroundColor(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(accent)
                            .cornerRadius(OpiaTheme.cornerRadius)
                    }
                }
                .padding(16)
            }
            .background(OpiaTheme.bgSurface(isDark: isDark))
            .cornerRadius(OpiaTheme.cornerRadius)
        }
        .buttonStyle(.plain)
    }
}
