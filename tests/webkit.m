// An off-screen, in-process WebKit document for testing the unmodified local build.
// Use WebView's public macOS API for synchronous key events and resource interception.
#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

static NSString *origin;

@interface Browser : NSObject <WebFrameLoadDelegate, WebResourceLoadDelegate>
@property WebView *view;
@property BOOL loaded, offline, watchRequests, unexpectedRequest;
@end

@implementation Browser
- (void)webView:(WebView *)view didFinishLoadForFrame:(WebFrame *)frame {
    if (frame == view.mainFrame) self.loaded = YES;
}

- (NSURLRequest *)webView:(WebView *)sender resource:(id)resource
          willSendRequest:(NSURLRequest *)request redirectResponse:(NSURLResponse *)response
           fromDataSource:(WebDataSource *)source {
    NSURL *url = request.URL;
    if ([url.scheme isEqualToString:@"data"] || [url.absoluteString isEqualToString:@"about:blank"])
        return request;
    // Only the fixed release key on known assets is allowed during initial loading.
    // During privacy checks all subsequent requests remain forbidden.
    BOOL releaseAsset = [url.query isEqualToString:@"v=1.0.0"] &&
        [@[@"/style.css", @"/content.js", @"/checkin.js", @"/feedback.js", @"/adapt.js", @"/fonts.css", @"/quiet.css", @"/quiet.js", @"/shelf.js", @"/episodes.js", @"/themes.js", @"/app.js"]
         containsObject:url.path];
    if (self.watchRequests || ![url.absoluteString hasPrefix:origin] ||
        (url.query.length && !releaseAsset) || ![request.HTTPMethod isEqualToString:@"GET"]) {
        self.unexpectedRequest = YES;
        return nil;
    }
    return self.offline ? nil : request;
}

// Only Tab and Enter, delivered directly to this document, never to the desktop.
+ (BOOL)isSelectorExcludedFromWebScript:(SEL)sel { return sel != @selector(press:); }
+ (NSString *)webScriptNameForSelector:(SEL)sel { return @"press"; }
- (void)press:(NSString *)key {
    BOOL tab = [key isEqualToString:@"\t"];
    if (!tab && ![key isEqualToString:@"\r"]) return;
    id document = self.view.mainFrame.frameView.documentView;
    for (NSNumber *type in @[@(NSEventTypeKeyDown), @(NSEventTypeKeyUp)]) {
        NSEvent *event = [NSEvent keyEventWithType:type.integerValue location:NSZeroPoint
            modifierFlags:0 timestamp:0 windowNumber:0 context:nil characters:key
            charactersIgnoringModifiers:key isARepeat:NO keyCode:tab ? 48 : 36];
        if (event.type == NSEventTypeKeyDown) [document keyDown:event];
        else [document keyUp:event];
    }
}

- (BOOL)waitForLoad {
    NSDate *limit = [NSDate dateWithTimeIntervalSinceNow:8];
    while (!self.loaded && limit.timeIntervalSinceNow > 0)
        [NSRunLoop.currentRunLoop runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.01]];
    self.loaded = NO;
    return limit.timeIntervalSinceNow > 0;
}

- (BOOL)check:(NSString *)name script:(NSString *)script {
    if (![self waitForLoad]) {
        fprintf(stderr, "FAIL %s: load timed out\n", name.UTF8String);
        return NO;
    }
    self.offline = [name isEqualToString:@"T07"] || [name hasPrefix:@"T17"];
    self.watchRequests = [name hasPrefix:@"T06"] || [name hasPrefix:@"T16"] ||
                         [name hasPrefix:@"T18"] || [name hasPrefix:@"T19"] || [name hasPrefix:@"T20"] ||
                         [name hasPrefix:@"T21"] || [name hasPrefix:@"T22"] || [name hasPrefix:@"T23"] ||
                         [name hasPrefix:@"T24"] || [name hasPrefix:@"T25"] ||
                         [name hasPrefix:@"T26"] || [name hasPrefix:@"T27"] || [name hasPrefix:@"T28"] ||
                         [name hasPrefix:@"T29"] || [name hasPrefix:@"T30"] || [name hasPrefix:@"T31"];
    [self.view.windowScriptObject setValue:self forKey:@"driver"];
    NSString *source = [NSString stringWithFormat:@"(() => { try {\n%@\n%@(); return 'OK'; } "
        "catch(e) { return String(e) + ' line ' + e.line; } })()", script, name];
    NSString *result = [self.view stringByEvaluatingJavaScriptFromString:source];
    self.watchRequests = NO;
    if (self.unexpectedRequest) result = @"unexpected network request";
    if ([result isEqualToString:@"OK"]) return YES;
    fprintf(stderr, "FAIL %s: %s\n", name.UTF8String, result.length ? result.UTF8String : "JS error");
    return NO;
}

- (BOOL)run:(NSString *)name width:(int)width script:(NSString *)script {
    int height = width == 320 ? 568 : width == 390 ? 844 : 900;
    self.view = [[WebView alloc] initWithFrame:NSMakeRect(0, 0, width, height)];
    self.view.preferences.privateBrowsingEnabled = YES;
    self.view.frameLoadDelegate = self;
    self.view.resourceLoadDelegate = self;
    self.view.maintainsBackForwardList = YES;
    NSURL *url = [NSURL URLWithString:[origin stringByAppendingString:@"index.html"]];
    [self.view.mainFrame loadRequest:[NSURLRequest requestWithURL:url]];
    BOOL ok = [self check:name script:script];
    if (ok && [name hasPrefix:@"T06"]) {
        [self.view reload:nil];
        NSString *afterReload = [name isEqualToString:@"T06"] ? @"afterClear" : @"T06active";
        ok = [self check:afterReload script:script];
        if (ok) {
            NSURL *away = [NSURL URLWithString:[origin stringByAppendingString:@"away.html"]];
            [self.view.mainFrame loadRequest:[NSURLRequest requestWithURL:away]];
            ok = [self waitForLoad] && [self.view goBack] && [self check:@"afterBack" script:script];
        }
    }
    [self.view.windowScriptObject setValue:nil forKey:@"driver"];
    [self.view close];
    return ok;
}
@end

int main(int argc, char **argv) {
    @autoreleasepool {
        if (argc != 2) return 2;
        origin = [NSString stringWithUTF8String:argv[1]];
        if (![origin hasPrefix:@"http://127.0.0.1:"]) return 2;
        NSString *script = [NSString stringWithContentsOfFile:@"tests/browser.js"
            encoding:NSUTF8StringEncoding error:NULL];
        if (!script.length || ![NSFileManager.defaultManager fileExistsAtPath:@"docs/index.html"]) {
            fprintf(stderr, "Missing tests/browser.js or docs/index.html\n");
            return 2;
        }
        int failed = 0;
        for (NSNumber *width in @[@320, @390, @1440]) {
            for (NSString *name in @[@"T01", @"T01topic", @"T02skip", @"T02unsure", @"T03",
                                     @"T03back", @"T04", @"T04edit", @"T04rethink", @"T05", @"T05direct",
                                     @"T06", @"T06active", @"T07", @"T08", @"T09",
                                     @"T11impact", @"T11safety", @"T12",
                                     @"T15grid", @"T15list", @"T16quiz", @"T16result", @"T16safety", @"T17zoom",
                                     @"T18modes", @"T18empty", @"T19swap", @"T19edit", @"T20safety", @"T21combined",
                                     @"T22advance", @"T23double", @"T24resources", @"T25show",
                                     @"T26urgent", @"T27return", @"T28quiet", @"T29shelf",
                                     @"T30reply", @"T31guard"]) {
                @autoreleasepool {
                    BOOL ok = [[Browser new] run:name width:width.intValue script:script];
                    printf("%4dpx  %-10s %s\n", width.intValue, name.UTF8String, ok ? "PASS" : "FAIL");
                    failed += !ok;
                }
            }
        }
        return failed ? 1 : 0;
    }
}
