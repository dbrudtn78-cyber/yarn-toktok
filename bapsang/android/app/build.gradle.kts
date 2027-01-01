import java.util.Properties

plugins { id("com.android.application") }

// signing secrets live in keystore.properties next to the keystore, never in this file
val ks = Properties().apply {
    val f = rootProject.file("keystore/keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.duribapsang.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.duribapsang.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = "1.2.0"
        // addresses the app downloads newer pages from, tried in order (see gradle.properties); empty = updates off
        val urls = (project.findProperty("updateUrls") as String?).orEmpty()
        require(urls.isEmpty() || urls.split(",").all { Regex("^https://raw\\.githubusercontent\\.com/[A-Za-z0-9-]+/[A-Za-z0-9._/-]+/index\\.html$").matches(it) }) {
            "updateUrls must be raw.githubusercontent.com addresses of index.html, separated by commas"
        }
        buildConfigField("String", "UPDATE_URLS", "\"" + urls + "\"")
    }

    buildFeatures { buildConfig = true }

    signingConfigs {
        create("release") {
            if (ks.isNotEmpty()) {
                storeFile = rootProject.file("keystore/" + ks.getProperty("storeFile"))
                storePassword = ks.getProperty("storePassword")
                keyAlias = ks.getProperty("keyAlias")
                keyPassword = ks.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
