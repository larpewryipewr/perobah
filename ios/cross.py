"""Link to the named iOS system frameworks using LLVM 19 on Linux."""
from pathlib import Path
import sys, subprocess as sp
dest=Path(sys.argv[1])
tmp=dest.parent.parent
obj=str(tmp/'main.o')
sp.run(['clang-19','-target','arm64-apple-ios16.0','-DPB_CROSS','-fblocks','-fobjc-arc','-O2','-fno-stack-protector','-c','ios/main.m','-o',obj],check=True)
libs={
 '/usr/lib/libSystem.B.dylib':['dyld_stub_binder','___stack_chk_fail','___stack_chk_guard'],
 '/usr/lib/libobjc.A.dylib':['_objc_unsafeClaimAutoreleasedReturnValue','_OBJC_METACLASS_$_NSObject','_objc_msgSend','_objc_retain','_objc_release','_objc_retainAutoreleasedReturnValue','_objc_autoreleaseReturnValue','_objc_retainAutoreleaseReturnValue','_objc_autoreleasePoolPush','_objc_autoreleasePoolPop','_objc_storeStrong','_objc_alloc','_objc_alloc_init','_objc_opt_self','_objc_retainAutorelease','_objc_autorelease','_objc_empty_cache','__objc_empty_cache'],
}
for framework,classes in [('UIKit','UIApplication UIWindow UIScreen UIViewController UIResponder'),('Foundation','NSBundle NSDictionary'),('WebKit','WKWebViewConfiguration WKWebView')]:
 symbols=['_OBJC_CLASS_$_'+x for x in classes.split()]
 if framework=='UIKit':symbols+=['_UIApplicationMain','_OBJC_METACLASS_$_UIResponder']
 if framework=='Foundation':libs['/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation']=['___CFConstantStringClassReference']
 libs['/System/Library/Frameworks/'+framework+'.framework/'+framework]=symbols
files=[]
for i,(lib,syms) in enumerate(libs.items()):
 p=tmp/(str(i)+'.tbd')
 p.write_text("""--- !tapi-tbd
tbd-version: 4
targets: [ arm64-ios ]
install-name: '%s'
exports:
  - targets: [ arm64-ios ]
    symbols: [ %s ]
...
"""%(lib,', '.join("'"+k+"'" for k in syms)))
 files.append(str(p))
sp.run(['ld64.lld-19','-arch','arm64','-platform_version','ios','16.0','17.0','-no_adhoc_codesign',obj,*files,'-o',str(dest/'Perobah')],check=True)
