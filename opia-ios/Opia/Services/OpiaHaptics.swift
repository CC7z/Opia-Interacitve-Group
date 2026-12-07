import CoreHaptics
import UIKit

final class OpiaHaptics {
    static let shared = OpiaHaptics()

    var enabled: Bool = true
    private var engine: CHHapticEngine?
    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private let selectionGen = UISelectionFeedbackGenerator()
    private let notificationGen = UINotificationFeedbackGenerator()

    private init() {
        prepareEngine()
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(restartEngine),
            name: UIApplication.willEnterForegroundNotification,
            object: nil
        )
    }

    private func prepareEngine() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            engine = try CHHapticEngine()
            engine?.stoppedHandler = { [weak self] _ in
                self?.restartEngine()
            }
            engine?.resetHandler = { [weak self] in
                self?.restartEngine()
            }
            try engine?.start()
        } catch {
            engine = nil
        }
    }

    @objc private func restartEngine() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        try? engine?.start()
    }

    func tap() {
        guard enabled else { return }
        lightImpact.prepare()
        lightImpact.impactOccurred(intensity: 0.65)
    }

    func tick() {
        guard enabled else { return }
        selectionGen.prepare()
        selectionGen.selectionChanged()
    }

    func select() {
        guard enabled else { return }
        mediumImpact.prepare()
        mediumImpact.impactOccurred(intensity: 0.78)
    }

    func medium() {
        guard enabled else { return }
        mediumImpact.prepare()
        mediumImpact.impactOccurred(intensity: 0.92)
    }

    func snap() {
        guard enabled else { return }
        if playPattern([
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.6),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.85)
                ],
                relativeTime: 0
            ),
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.9),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.95)
                ],
                relativeTime: 0.045
            )
        ]) { return }
        mediumImpact.impactOccurred()
    }

    func reaction() {
        guard enabled else { return }
        if playPattern([
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.55),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.6)
                ],
                relativeTime: 0
            ),
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.85),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.7)
                ],
                relativeTime: 0.055
            ),
            CHHapticEvent(
                eventType: .hapticTransient,
                parameters: [
                    CHHapticEventParameter(parameterID: .hapticIntensity, value: 0.5),
                    CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.4)
                ],
                relativeTime: 0.115
            )
        ]) { return }
        notificationGen.notificationOccurred(.success)
    }

    func success() {
        guard enabled else { return }
        notificationGen.prepare()
        notificationGen.notificationOccurred(.success)
    }

    func warning() {
        guard enabled else { return }
        notificationGen.prepare()
        notificationGen.notificationOccurred(.warning)
    }

    func dispatchFromWeb(kind: String) {
        switch kind {
        case "tick": tick()
        case "select": select()
        case "medium": medium()
        case "snap": snap()
        case "reaction": reaction()
        case "success": success()
        case "warning": warning()
        default: tap()
        }
    }

    private func playPattern(_ events: [CHHapticEvent]) -> Bool {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let engine = engine else {
            return false
        }
        do {
            try engine.start()
            let pattern = try CHHapticPattern(events: events, parameters: [])
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            return false
        }
    }
}
