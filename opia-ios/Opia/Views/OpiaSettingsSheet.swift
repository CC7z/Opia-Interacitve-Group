import SwiftUI

struct OpiaSettingsSheet: View {
    @ObservedObject var prefs: OpiaPreferences
    let onOpenGuide: () -> Void
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let isDark = prefs.isDarkTheme
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text("Uygulama Ayarları")
                    .font(.system(size: 18, weight: .heavy))
                    .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                Spacer()
                Button {
                    OpiaHaptics.shared.tap()
                    dismiss()
                } label: {
                    Text("Kapat")
                        .font(.system(size: 12.5, weight: .bold))
                        .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                        .padding(.horizontal, 12)
                        .padding(.vertical, 7)
                        .background(OpiaTheme.bgSubtle(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }
            }

            // Tema
            Toggle(isOn: Binding(
                get: { prefs.isDarkTheme },
                set: { val in
                    OpiaHaptics.shared.select()
                    prefs.isDarkTheme = val
                }
            )) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Karanlık Tema")
                        .font(.system(size: 14.5, weight: .bold))
                        .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                    Text("Tüm laboratuvarlarda ortak görünüm")
                        .font(.system(size: 12))
                        .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(OpiaTheme.bgSubtle(isDark: isDark))
            .cornerRadius(OpiaTheme.cornerRadius)

            // Titreşim + Test
            VStack(alignment: .leading, spacing: 10) {
                Toggle(isOn: Binding(
                    get: { prefs.hapticsEnabled },
                    set: { val in
                        prefs.hapticsEnabled = val
                        OpiaHaptics.shared.enabled = val
                        if val { OpiaHaptics.shared.success() }
                    }
                )) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Dokunsal Titreşim")
                            .font(.system(size: 14.5, weight: .bold))
                            .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                        Text("Core Haptics tepkime ve kontrol geri bildirimi")
                            .font(.system(size: 12))
                            .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                    }
                }

                Button {
                    OpiaHaptics.shared.reaction()
                } label: {
                    Text("Titreşimi Test Et")
                        .font(.system(size: 12.5, weight: .bold))
                        .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .background(OpiaTheme.bgSurface(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(OpiaTheme.bgSubtle(isDark: isDark))
            .cornerRadius(OpiaTheme.cornerRadius)

            // Performans Kademesi
            VStack(alignment: .leading, spacing: 8) {
                Text("Performans Kademesi")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))

                HStack(spacing: 6) {
                    ForEach(PerfMode.allCases) { mode in
                        let active = mode == prefs.perfMode
                        Button {
                            OpiaHaptics.shared.tap()
                            prefs.perfMode = mode
                        } label: {
                            Text(mode.label)
                                .font(.system(size: 12, weight: .bold))
                                .foregroundColor(
                                    active
                                        ? OpiaTheme.primaryFg(isDark: isDark)
                                        : OpiaTheme.textSecondary(isDark: isDark)
                                )
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 10)
                                .background(
                                    active
                                        ? OpiaTheme.textPrimary(isDark: isDark)
                                        : OpiaTheme.bgSubtle(isDark: isDark)
                                )
                                .cornerRadius(OpiaTheme.cornerRadius)
                        }
                    }
                }
            }

            Button {
                OpiaHaptics.shared.select()
                dismiss()
                onOpenGuide()
            } label: {
                Text("Tanıtım Rehberini Yeniden Başlat")
                    .font(.system(size: 13.5, weight: .heavy))
                    .foregroundColor(OpiaTheme.primaryFg(isDark: isDark))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 13)
                    .background(OpiaTheme.textPrimary(isDark: isDark))
                    .cornerRadius(OpiaTheme.cornerRadius)
            }

            Spacer(minLength: 0)
        }
        .padding(20)
        .background(OpiaTheme.bgSurface(isDark: isDark).ignoresSafeArea())
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.hidden)
    }
}
