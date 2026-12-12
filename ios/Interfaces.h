// Public ABI subset for the Linux cross build. Xcode uses its own SDK headers.
typedef _Bool BOOL;
#define YES ((_Bool)1)
#define NO ((_Bool)0)
typedef struct CGPoint {double x,y;} CGPoint;
typedef struct CGSize {double width,height;} CGSize;
typedef struct CGRect {CGPoint origin;CGSize size;} CGRect;
typedef long WKNavigationActionPolicy;
enum { WKNavigationActionPolicyAllow=1, WKNavigationActionPolicyCancel=0 };
@protocol UIApplicationDelegate @end
@protocol WKNavigationDelegate @end
__attribute__((objc_root_class))
@interface NSObject
+ (instancetype)alloc;
- (instancetype)init;
@end
@interface NSString:NSObject
- (BOOL)isEqualToString:(NSString *)s;
@end
@interface NSDictionary:NSObject
+ (instancetype)dictionary;
@end
@interface NSURL:NSObject
- (BOOL)isFileURL;
- (NSString *)absoluteString;
@end
@interface NSURLRequest:NSObject
- (NSURL *)URL;
@end
@interface WKNavigationAction:NSObject
- (NSURLRequest *)request;
@end
@interface NSBundle:NSObject
+ (instancetype)mainBundle;
- (NSURL *)URLForResource:(NSString *)name withExtension:(NSString *)ext;
@end
@interface UIResponder:NSObject @end
@interface UIView:UIResponder
- (CGRect)bounds;
- (void)setAutoresizingMask:(unsigned long)m;
@end
@interface UIScrollView:UIView
- (void)setBounces:(BOOL)b;
@end
@interface UIViewController:UIResponder
- (void)setView:(UIView *)view;
@end
@interface UIScreen:NSObject
+ (instancetype)mainScreen;
- (CGRect)bounds;
@end
@interface UIWindow:UIView
- (instancetype)initWithFrame:(CGRect)r;
- (void)setRootViewController:(UIViewController *)c;
- (void)makeKeyAndVisible;
@end
@interface UIApplication:UIResponder
+ (instancetype)sharedApplication;
- (void)openURL:(NSURL *)url options:(NSDictionary *)d completionHandler:(void (^)(BOOL))h;
@end
@interface WKWebViewConfiguration:NSObject
- (void)setAllowsInlineMediaPlayback:(BOOL)b;
@end
@interface WKWebView:UIView
- (instancetype)initWithFrame:(CGRect)r configuration:(WKWebViewConfiguration *)c;
- (void)setNavigationDelegate:(id<WKNavigationDelegate>)d;
- (UIScrollView *)scrollView;
- (id)loadFileURL:(NSURL *)u allowingReadAccessToURL:(NSURL *)path;
@end
extern int UIApplicationMain(int,char **,NSString *,NSString *);
