# 털실 톡톡

뜨개 픽셀 그림을 아래부터 풀어내는 실 정리 퍼즐 게임. 하트 없이 계속 플레이할 수 있고, 2000개 레벨이 있어요.

- 게임 전체: `index.html` 한 파일 (+ 글꼴 `jua.woff2`)
- 안드로이드 앱: `android/` (게임 파일을 앱 안에 넣은 WebView 앱)

## 자동 업데이트 방식

앱은 켜질 때와 15분 넘게 쉬었다 돌아올 때마다 이 저장소의 `index.html`을 확인해요.

- 앱에 있는 것보다 **빌드 번호**(`<meta name="yarn-toktok-build">`)가 더 크면 내려받아 저장해요.
- 앱을 켤 때는 새 버전으로 바로 열려요. 게임 중에 받으면 다음 레벨로 넘어갈 때 바뀌어요.
- 인터넷이 없으면 마지막으로 받은 버전이나 앱에 들어 있는 버전으로 그대로 돌아가요.
- 진행도는 폰에 그대로 남아요.

## 게임 수정하고 반영하기

1. `index.html` 수정
2. `python3 tools/stamp.py` (빌드 번호를 현재 시각으로 올림. 이걸 안 하면 앱이 새 버전으로 인식하지 않아요)
3. `main` 브랜치에 push. 몇 분 안에 앱에 반영돼요.

앱 이름, 아이콘, 진동처럼 앱 자체를 바꿀 때만 새 APK가 필요해요.

## APK 빌드

```
cd android
python3 tools/build_assets.py
gradle assembleRelease bundleRelease
```

- `android/app/build.gradle.kts`의 `versionCode`를 올려야 기존 앱 위에 덮어 설치돼요.
- 서명 키(`android/keystore/release.jks`, `keystore.properties`)는 저장소에 없어요. 따로 보관한 키를 그 위치에 넣고 빌드해요. **키가 다르면 덮어 설치가 안 돼요.**

## 라이선스

글꼴 Jua는 SIL Open Font License 1.1 (`licenses/Jua-OFL.txt`).
