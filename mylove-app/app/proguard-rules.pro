# Keep socket.io engine intact (no minification enabled, belt & suspenders)
-keep class io.socket.** { *; }
-keep class com.mylove.app.model.** { *; }
-dontwarn io.socket.**
