# Opia iOS (SwiftUI + Core Haptics + Çevrimdışı Laboratuvarlar)

Bu klasör, 4 Opia laboratuvarını (**FizyOpia**, **KimyOpia**, **BiyOpia**, **GeOpia**) internet gerektirmeden yerel iOS arayüzüyle çalıştıran eksiksiz SwiftUI Xcode projesini içerir.

## Özellikler
- **Yerel Açılış Animasyonu:** Core Animation ve spring fizik eğrileriyle eş merkezli Opia açılış ekranı.
- **5 Adımlı Tanıtım Rehberi:** İlk açılışta her bilim dalı için özel vektörel çizimler ve rehber kartları.
- **Core Haptics ve Titreşim Köprüsü:** Slider kaydırma, buton dokunuşu, kap kenetlenmesi ve yeni kimyasal tepkimelerde gerçek cihaz titreşimi.
- **Hızlı Dal Geçiş Çubuğu:** Aktif çalışma düzeninde dört laboratuvar arasında anlık geçiş.
- **Çevrimdışı Paketleme:** Tüm simülasyon dosyaları `Opia/Resources/Labs/` altında `opia-lab://` özel şema işleyicisi ile tamamen yerel sunulur.

## macOS Üzerinde Derleme Adımları
1. `opia-ios/Opia.xcodeproj` dosyasını macOS üzerinde Xcode 15+ ile açın.
2. Signing & Capabilities bölümünden kendi Apple Developer Team hesabınızı seçin.
3. iPhone veya iPad simülatörü ya da fiziksel cihaz seçip `Cmd + R` ile çalıştırın; App Store / TestFlight için `Product -> Archive` kullanın.
4. Laboratuvarların kaynak kodlarını web projelerinde güncelledikten sonra kök dizinden `python opia-android/scripts/sync_labs.py` komutunu çalıştırarak iOS ve Android paketlerini aynı anda güncelleyebilirsiniz.
