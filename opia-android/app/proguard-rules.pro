# Keep Opia JavascriptInterface bridge cleanly intact
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
