from pathlib import Path
import plistlib
import sys
dest=Path(sys.argv[1])
settings=dict(CFBundleExecutable='Perobah', CFBundleName='Perobah', CFBundleDisplayName='ПероБах!',CFBundleIdentifier='games.perobah.yard',
CFBundleVersion='10',CFBundleShortVersionString='1.4',CFBundlePackageType='APPL',CFBundleInfoDictionaryVersion='6.0',
CFBundleDevelopmentRegion='ru',CFBundleSupportedPlatforms=['iPhoneOS'],MinimumOSVersion='16.0',LSRequiresIPhoneOS=True,UIDeviceFamily=[1,2],UIRequiresFullScreen=True,UILaunchScreen={},UIStatusBarHidden=True,UIViewControllerBasedStatusBarAppearance=False,
UISupportedInterfaceOrientations=['UIInterfaceOrientationLandscapeRight','UIInterfaceOrientationLandscapeLeft'],
NSMicrophoneUsageDescription='Голосовой чат комнаты, только при включённом микрофоне.',
NSLocalNetworkUsageDescription='Подключение к игровой комнате в домашней сети.',
NSAppTransportSecurity={'NSAllowsLocalNetworking': True},CFBundleIconFiles=['Icon.png'])
(dest/'Info.plist').write_bytes(plistlib.dumps(settings))
