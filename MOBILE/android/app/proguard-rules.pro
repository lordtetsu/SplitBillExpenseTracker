# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# op-sqlite: JNI entry points are resolved by class/method name from libop-sqlite.so (ADR-MO-004).
-keep class com.op.sqlite.** { *; }

# ML Kit / Firebase components (F-R8-1, MO-068): ComponentDiscovery instantiates every registrar named in the
# merged manifest by reflection through its no-arg constructor. firebase-components' consumer rule keeps the
# classes only, and R8 full mode no longer keeps <init>() implicitly: release logged NoSuchMethodException: <init> [].
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }
