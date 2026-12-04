# Keep only app entrypoints & Gson reflection; let Flutter & SDK consumer-rules handle the rest for full R8 optimization
-keep class com.myprayertower.myprayertower_app.MainActivity { *; }
-keep class com.myprayertower.myprayertower_app.HomeWidgetProvider { *; }

# Gson / JSON Serialization
-keepattributes Signature
-keepattributes *Annotation*
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}

-dontwarn io.flutter.embedding.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
