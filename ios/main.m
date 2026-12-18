#ifdef PB_CROSS
#include "Interfaces.h"
#else
#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#endif

@interface GameDelegate : UIResponder <UIApplicationDelegate,WKNavigationDelegate>
@property(nonatomic,strong) UIWindow *window;
@end
@implementation GameDelegate
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)options {
    self.window=[[UIWindow alloc] initWithFrame:[[UIScreen mainScreen] bounds]];
    UIViewController *controller=[[UIViewController alloc] init];
    WKWebViewConfiguration *config=[[WKWebViewConfiguration alloc] init];
    [config setAllowsInlineMediaPlayback:YES];
    WKWebView *web=[[WKWebView alloc] initWithFrame:[self.window bounds] configuration:config];
    [web setNavigationDelegate:self];
    [web setAutoresizingMask:18];
    [[web scrollView] setBounces:NO];
    [controller setView:web];
    [self.window setRootViewController:controller];
    [self.window makeKeyAndVisible];
    NSURL *game=[[NSBundle mainBundle] URLForResource:@"index" withExtension:@"html"];
    [web loadFileURL:game allowingReadAccessToURL:game];
    return YES;
}
- (void)webView:(WKWebView *)web decidePolicyForNavigationAction:(WKNavigationAction *)action decisionHandler:(void (^)(WKNavigationActionPolicy))handler {
    NSURL *url=[[action request] URL];
    if([url isFileURL]){handler(WKNavigationActionPolicyAllow);return;}
    NSString *s=[url absoluteString];
    if([s isEqualToString:@"https://larpewryipewr.github.io/easylaunch/#qitin"] || [s isEqualToString:@"https://easycode-lab.ru/projects/easycode44712237"] || [s isEqualToString:@"https://t.me/v1xe1"] || [s isEqualToString:@"https://github.com/larpewryipewr/perobah"]){
        [[UIApplication sharedApplication] openURL:url options:[NSDictionary dictionary] completionHandler:0];
    }
    handler(WKNavigationActionPolicyCancel);
}
@end
int main(int argc,char **argv){
    @autoreleasepool {return UIApplicationMain(argc,argv,0,@"GameDelegate");}
}
