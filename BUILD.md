# Сборка ПероБах! 1.3

## Веб-клиент

Из корня проекта с Node.js 22.12+ выполни `npm ci`, затем `npm test` и `npm run build`. Результат в assets/index.html содержит графику, шрифты, игровые модули и клиентскую конфигурацию. Исходные модели находятся в art.js, newArt.js и district.js, геометрия уровней в places.js, district.js и game.js. Миниатюры из thumbnails.js уже сохранены в cards.json и icons.json.

Локальная сборка по умолчанию работает с ботами и своим WebSocket-сервером. Для Photon и Firebase создай за пределами репозитория файл config.local.json с клиентскими параметрами из консолей соответствующих проектов.

    {
      "PB_FIREBASE_KEY": "apiKey",
      "PB_FIREBASE_PROJECT": "projectId",
      "PB_FIREBASE_APP": "appId веб-приложения Firebase",
      "PB_PHOTON_ID": "App ID приложения Photon Realtime"
    }

Укажи реальные значения вместо подписей и выполни `PB_CONFIG=../config.local.json npm run build`. Вместо файла можно задать одноимённые переменные окружения. Для GitHub Actions их можно добавить как переменные репозитория в **Settings → Secrets and variables → Actions → Variables**. Все эти параметры будут видны в клиентском приложении. Не используй пароли, закрытые ключи, серверные токены или сервисные аккаунты. Проверь ограничения ключа в Google Cloud, квоты и [правила доступа](FIREBASE.md).

## iOS 16+ на ARM64

После сборки клиента на Mac с Xcode и установленным SDK iPhoneOS выполни `bash ios/build.sh`. Получится build/ios/Perobah-1.3-iOS-unsigned.ipa. В GitHub Actions выбери Perobah iOS, затем Run workflow. После успешного запуска скачай артефакт Perobah-iOS-unsigned.

Архив содержит приложение для устройства, а не для симулятора. Для установки нужны сертификат Apple, разрешённый Bundle ID и соответствующий provisioning profile. Для подписанной сборки можно создать в Xcode проект iOS App на Objective-C с UIKit. Выбери свою Team и автоматическую подпись. Замени шаблон точки входа и делегата на ios/main.m, отключи конфигурацию сцен и основной storyboard, добавь WebKit и включи assets/index.html в Copy Bundle Resources. Перенеси параметры ориентации, локальной сети и микрофона из ios/info.py, настрой AppIcon, выбери своё устройство и запусти Product → Run. В репозитории нет профиля и сертификата. Публикация в App Store требует отдельной подготовки.

В Linux скрипт может собрать экспериментальный неподписанный IPA с Python 3, clang-19, ld64.lld-19 и zip. Для этого предусмотрены ios/cross.py и объявление используемых интерфейсов в ios/Interfaces.h. Для выпуска и проверки на устройстве используй Xcode.

## Windows и Fedora

Установи Go 1.24.4+. После сборки клиента выполни в Linux или macOS следующие команды.

    go test ./...
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -buildvcs=false -trimpath -ldflags="-s -w" -o Perobah .
    CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -buildvcs=false -trimpath -ldflags="-s -w" -o Perobah.exe .

Программа запускает локальный сервер и открывает игру в браузере. Для LAN скопируй сценарий из launch рядом с программой. Для комнаты в доверенной локальной сети запусти с флагами `-server -lan -port 8765`. Без флага -lan сервер привязан к этой машине. Для публичного сервера настрой HTTPS и WSS. Сервер пересылает состояние от ведущего комнаты. При выходе ведущего матч завершается.

## Android 8+

Нужны JDK 17 или 21, zip, Android SDK с платформой android-35 и Build Tools 35.0.0. Укажи каталог SDK в ANDROID_HOME. После сборки веб-клиента выполни `KEYSTORE=/путь/к/своему/ключу.p12 bash android/build.sh`. Подпись запрашивает пароль. Результат сохраняется в Perobah.apk. Для обновления уже установленной игры нужен тот же ключ. Удаление приложения может привести к потере локального гостевого профиля.

## Зависимости

В HTML встраиваются тексты лицензий Three.js и шрифтов Russo One и Montserrat. Сервер использует Gorilla WebSocket, см. WebSocket-LICENSE.txt. Для сетевых комнат доступен [Photon Realtime](https://www.photonengine.com/terms) версии 4.4.0. При входе Google в браузере загружаются модули Firebase с gstatic.com.


## Публикация на GitHub Pages

В корне репозитория лежат главная страница index.html, ресурсы site/ и автономная игра play.html. Для официальной игры собери клиент с разрешёнными для распространения параметрами Firebase и Photon. Любой пользователь сможет прочитать их в игре. Для отдельной копии используй свой проект.

    PB_CONFIG=../config.local.json npm run build
    cp assets/index.html play.html

Для варианта без облака выполни npm run build без параметров. CI проверяет исходники и упаковывает опубликованный play.html в IPA. При выпуске всегда обновляй play.html. Никогда не загружай ключ подписи, пароль или файл локальных настроек.
