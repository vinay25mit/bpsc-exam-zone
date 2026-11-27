# Keep WebView & AndroidX classes intact for release shrinking
-keep class com.adhikariprep.app.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
