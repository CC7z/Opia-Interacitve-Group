import SwiftUI

private struct IosGuideStep: Identifiable {
    let id: Int
    let stepTitle: String
    let headline: String
    let description: String
    let tips: [String]
    let branch: LabBranch?
}

private let IOS_GUIDE_STEPS: [IosGuideStep] = [
    IosGuideStep(
        id: 0,
        stepTitle: "Genel Bakış",
        headline: "Opia Mobil Ekosistemine Hoş Geldiniz",
        description: "FizyOpia, KimyOpia, BiyOpia ve GeOpia tek çevrimdışı uygulamada buluşur. İnternet olmadan Core Haptics dokunsal geri bildirimle tüm deneylere erişebilirsiniz.",
        tips: [
            "Üst geçiş çubuğundan dallar arasında anında geçiş yapın",
            "Aydınlık ve karanlık tema tüm laboratuvarlara eşzamanlı uygulanır",
            "Otomatik performans yöneticisi cihazınıza göre kare hızını korur"
        ],
        branch: nil
    ),
    IosGuideStep(
        id: 1,
        stepTitle: "FizyOpia",
        headline: "Fizik Devreleri ve Vektör Analizi",
        description: "Gerçek zamanlı devre elemanları, osiloskop probları, atış mekaniği ve optik kırılma düzeneklerini parmak hareketlerinizle kurun.",
        tips: [
            "İki parmakla tuvale yakınlaşın ve elemanları sürükleyin",
            "Kaydırıcı hareketlerinde hassas titreşim geri bildirimini hissedin",
            "Aşırı yük veya kısa devrede anlık uyarı alın"
        ],
        branch: .fizyopia
    ),
    IosGuideStep(
        id: 2,
        stepTitle: "KimyOpia",
        headline: "Canlı İyon Havuzu ve Titrasyon",
        description: "Cam kapları mıknatısla kenetleyin, asit ve baz ekleyin, ispirto ocağı ile ısıtın ve tepkime kaydını canlı izleyin.",
        tips: [
            "Yeni kimyasal tepkimelerde ritmik titreşim uyarısı çalışır",
            "Envanter çekmecesi alt kısımdan tek dokunuşla açılır",
            "Boşta işlemci kullanmayan verimli fizik döngüsü"
        ],
        branch: .kimyopia
    ),
    IosGuideStep(
        id: 3,
        stepTitle: "BiyOpia",
        headline: "Mikroskop, Hücre ve Bioenerji",
        description: "Saf su ve tuzlu su reaktifleriyle hücre davranışlarını, fotosentez hızını ve enzim kinetiğini doğrudan gözlemleyin.",
        tips: [
            "Araç kuşağı ekran altından yatay kaydırılabilir",
            "Dinamik tuval ölçekleme ile yüksek kare hızı korunur",
            "Deney istasyonları arasında tek dokunuşla geçiş yapın"
        ],
        branch: .biyopia
    ),
    IosGuideStep(
        id: 4,
        stepTitle: "GeOpia",
        headline: "2B Öklid, 3B Açınım ve Grafikler",
        description: "Katı cisimleri 3 boyutta döndürüp 2 boyutlu açınımlarını açın, üçgen ve çokgenler inşa edin veya kutu bloklu grafikler çizin.",
        tips: [
            "Açınım kaydırıcısı 0 dereceden 90 dereceye pürüzsüz açılır",
            "3B sahneyi tek parmakla döndürün, iki parmakla yakınlaştırın",
            "Kalem seti ile soru fotoğrafı üzerine doğrudan çizim yapın"
        ],
        branch: .geopia
    )
]

struct OnboardingGuideView: View {
    let isDark: Bool
    let onFinish: () -> Void

    @State private var currentPage: Int = 0
    @State private var pulse: Bool = false

    private var activeBranch: LabBranch? {
        IOS_GUIDE_STEPS[currentPage].branch
    }

    private var activeAccent: Color {
        activeBranch?.accentColor(isDark: isDark) ?? OpiaTheme.textPrimary(isDark: isDark)
    }

    var body: some View {
        VStack(spacing: 14) {
            HStack {
                Image(isDark ? "logo-opia-dark" : "logo-opia-light")
                    .resizable()
                    .scaledToFit()
                    .frame(height: 28)

                Spacer()

                Button {
                    OpiaHaptics.shared.tap()
                    onFinish()
                } label: {
                    Text("Atla")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(OpiaTheme.bgSubtle(isDark: isDark))
                        .cornerRadius(OpiaTheme.cornerRadius)
                }
            }

            // İlerleme çubuğu
            HStack(spacing: 6) {
                ForEach(IOS_GUIDE_STEPS) { step in
                    let isActive = step.id == currentPage
                    let isPastOrCurrent = step.id <= currentPage
                    let barColor = isPastOrCurrent
                        ? (step.branch?.accentColor(isDark: isDark) ?? activeAccent)
                        : OpiaTheme.bgSubtle(isDark: isDark)

                    Rectangle()
                        .fill(barColor)
                        .frame(height: 5)
                        .frame(maxWidth: isActive ? .infinity : 44)
                        .cornerRadius(2)
                        .animation(.spring(response: 0.3, dampingFraction: 0.8), value: currentPage)
                }
            }

            TabView(selection: $currentPage) {
                ForEach(IOS_GUIDE_STEPS) { step in
                    guideCard(step: step)
                        .tag(step.id)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .onChange(of: currentPage) { _ in
                OpiaHaptics.shared.tick()
            }

            HStack {
                if currentPage > 0 {
                    Button {
                        OpiaHaptics.shared.tap()
                        withAnimation(.easeInOut(duration: 0.22)) {
                            currentPage -= 1
                        }
                    } label: {
                        Text("Geri")
                            .font(.system(size: 14, weight: .bold))
                            .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                            .padding(.horizontal, 18)
                            .padding(.vertical, 12)
                            .background(OpiaTheme.bgSubtle(isDark: isDark))
                            .cornerRadius(OpiaTheme.cornerRadius)
                    }
                }

                Spacer()

                let isLast = currentPage == IOS_GUIDE_STEPS.count - 1
                Button {
                    if isLast {
                        OpiaHaptics.shared.success()
                        onFinish()
                    } else {
                        OpiaHaptics.shared.select()
                        withAnimation(.easeInOut(duration: 0.22)) {
                            currentPage += 1
                        }
                    }
                } label: {
                    Text(isLast ? "Laboratuvarlara Başla" : "Devam Et")
                        .font(.system(size: 14, weight: .heavy))
                        .foregroundColor(.white)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 12)
                        .background(activeAccent)
                        .cornerRadius(OpiaTheme.cornerRadius)
                }
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 16)
        .background(OpiaTheme.bgApp(isDark: isDark).ignoresSafeArea())
        .onAppear {
            withAnimation(.easeInOut(duration: 2.2).repeatForever(autoreverses: true)) {
                pulse = true
            }
        }
    }

    @ViewBuilder
    private func guideCard(step: IosGuideStep) -> some View {
        let accent = step.branch?.accentColor(isDark: isDark) ?? OpiaTheme.textPrimary(isDark: isDark)
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text(step.stepTitle)
                    .font(.system(size: 12, weight: .heavy))
                    .foregroundColor(step.branch?.softFgColor(isDark: isDark) ?? OpiaTheme.textPrimary(isDark: isDark))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(step.branch?.softBgColor(isDark: isDark) ?? OpiaTheme.bgSubtle(isDark: isDark))
                    .cornerRadius(OpiaTheme.cornerRadius)

                Spacer()

                if let branch = step.branch {
                    Image(branch.logoName(isDark: isDark))
                        .resizable()
                        .scaledToFit()
                        .frame(height: 28)
                }
            }

            // İllüstrasyon Sahnesi
            ZStack {
                OpiaTheme.bgApp(isDark: isDark)
                illustrationView(for: step.branch, accent: accent)
            }
            .frame(height: 140)
            .cornerRadius(OpiaTheme.cornerRadius)

            Text(step.headline)
                .font(.system(size: 21, weight: .heavy))
                .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))

            Text(step.description)
                .font(.system(size: 14))
                .foregroundColor(OpiaTheme.textSecondary(isDark: isDark))

            VStack(alignment: .leading, spacing: 7) {
                ForEach(step.tips, id: \.self) { tip in
                    HStack(alignment: .center, spacing: 8) {
                        Rectangle()
                            .fill(accent)
                            .frame(width: 6, height: 6)
                            .cornerRadius(2)
                        Text(tip)
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundColor(OpiaTheme.textPrimary(isDark: isDark))
                    }
                }
            }

            Spacer(minLength: 0)
        }
        .padding(20)
        .background(OpiaTheme.bgSurface(isDark: isDark))
        .cornerRadius(OpiaTheme.cornerRadius)
    }

    @ViewBuilder
    private func illustrationView(for branch: LabBranch?, accent: Color) -> some View {
        switch branch {
        case .none:
            ZStack {
                Circle()
                    .stroke(OpiaTheme.textPrimary(isDark: isDark).opacity(0.22), lineWidth: 5)
                    .frame(width: 84, height: 84)
                    .scaleEffect(pulse ? 1.06 : 0.94)
                VStack(spacing: 6) {
                    HStack(spacing: 6) {
                        Rectangle().fill(LabBranch.fizyopia.accentColor(isDark: isDark)).frame(width: 16, height: 16)
                        Rectangle().fill(LabBranch.kimyopia.accentColor(isDark: isDark)).frame(width: 16, height: 16)
                    }
                    HStack(spacing: 6) {
                        Rectangle().fill(LabBranch.biyopia.accentColor(isDark: isDark)).frame(width: 16, height: 16)
                        Rectangle().fill(LabBranch.geopia.accentColor(isDark: isDark)).frame(width: 16, height: 16)
                    }
                }
            }
        case .fizyopia:
            HStack(spacing: 6) {
                ForEach(0..<10, id: \.self) { idx in
                    let h = pulse ? (idx % 2 == 0 ? 74.0 : 28.0) : (idx % 2 == 0 ? 32.0 : 68.0)
                    Rectangle()
                        .fill(accent)
                        .frame(width: 8, height: h)
                        .cornerRadius(2)
                }
            }
        case .kimyopia:
            ZStack(alignment: .bottom) {
                Rectangle()
                    .fill(accent.opacity(0.75))
                    .frame(width: 68, height: pulse ? 76 : 44)
                Rectangle()
                    .stroke(OpiaTheme.textPrimary(isDark: isDark), lineWidth: 4)
                    .frame(width: 72, height: 92)
            }
        case .biyopia:
            ZStack {
                Ellipse()
                    .fill(accent.opacity(0.22))
                    .frame(width: 138, height: 74)
                Ellipse()
                    .stroke(accent, lineWidth: 4)
                    .frame(width: 138, height: 74)
                Circle()
                    .fill(accent)
                    .frame(width: pulse ? 34 : 24, height: pulse ? 34 : 24)
                    .offset(x: -22)
            }
        case .geopia:
            ZStack {
                Rectangle()
                    .fill(accent.opacity(0.2))
                    .frame(width: 64, height: 64)
                    .offset(x: pulse ? -16 : -6)
                Rectangle()
                    .stroke(accent, lineWidth: 4)
                    .frame(width: 64, height: 64)
                    .offset(x: pulse ? -16 : -6)
                Rectangle()
                    .stroke(OpiaTheme.textPrimary(isDark: isDark).opacity(0.5), lineWidth: 3)
                    .frame(width: 64, height: 64)
                    .offset(x: pulse ? 16 : 6)
            }
        }
    }
}
