import java.util.Properties

plugins { id("com.android.application") }

// signing secrets live in keystore.properties next to the keystore, never in this file
val ks = Properties().apply {
    val f = rootProject.file("keystore/keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "com.yarntoktok.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.yarntoktok.game"
        minSdk = 26
        targetSdk = 36
        versionCode = 4
        versionName = "1.2.0"
        // GitHub "owner/repo" the app downloads newer game pages from (see gradle.properties)
        val repo = (project.findProperty("updateRepo") as String?).orEmpty()
        require(repo.isEmpty() || Regex("^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$").matches(repo)) { "updateRepo must look like owner/repo" }
        buildConfigField("String", "UPDATE_REPO", "\"" + repo + "\"")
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
