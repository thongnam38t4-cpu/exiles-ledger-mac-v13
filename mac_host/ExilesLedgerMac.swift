import Cocoa
import WebKit

final class BorderlessWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: BorderlessWindow!
    var webView: WKWebView!
    var statusItem: NSStatusItem!
    var isTopmost = true

    func applicationDidFinishLaunching(_ notification: Notification) {
        let appRes = Bundle.main.resourceURL!.appendingPathComponent("app")
        let htmlURL = appRes.appendingPathComponent("index.html")

        let cfg = WKWebViewConfiguration()
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
        cfg.userContentController.add(self, name: "macHost")

        let initFrame = NSRect(x: 0, y: 0, width: 432, height: 720)
        window = BorderlessWindow(
            contentRect: initFrame,
            styleMask: [.borderless, .resizable],
            backing: .buffered,
            defer: false
        )
        window.isOpaque = false
        window.backgroundColor = .clear
        window.hasShadow = true
        window.level = .floating
        window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        window.isMovableByWindowBackground = false
        window.minSize = NSSize(width: 340, height: 140)
        window.center()

        // Restore saved window position if available
        if let saved = UserDefaults.standard.dictionary(forKey: "ExilesLedgerFrame"),
           let x = saved["x"] as? CGFloat, let y = saved["y"] as? CGFloat,
           let w = saved["w"] as? CGFloat, let h = saved["h"] as? CGFloat {
            window.setFrame(NSRect(x: x, y: y, width: max(340, w), height: max(140, h)), display: true)
        }

        webView = WKWebView(frame: window.contentView!.bounds, configuration: cfg)
        webView.autoresizingMask = [.width, .height]
        webView.navigationDelegate = self
        webView.setValue(false, forKey: "drawsBackground")
        window.contentView?.addSubview(webView)

        webView.loadFileURL(htmlURL, allowingReadAccessTo: appRes)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        setupMenuBar()
        NotificationCenter.default.addObserver(self, selector: #selector(saveFrame), name: NSWindow.didMoveNotification, object: window)
        NotificationCenter.default.addObserver(self, selector: #selector(saveFrame), name: NSWindow.didResizeNotification, object: window)
    }

    private func setupMenuBar() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        statusItem.button?.title = "⚔"
        let menu = NSMenu()
        menu.addItem(NSMenuItem(title: "顯示流亡者清單 (Show)", action: #selector(showWindow), keyEquivalent: "e"))
        let pinItem = NSMenuItem(title: "置頂懸浮 (Always on Top)", action: #selector(togglePin(_:)), keyEquivalent: "p")
        pinItem.state = .on
        menu.addItem(pinItem)
        menu.addItem(NSMenuItem.separator())
        menu.addItem(NSMenuItem(title: "結束 (Quit)", action: #selector(quitApp), keyEquivalent: "q"))
        statusItem.menu = menu
    }

    @objc private func showWindow() {
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    @objc private func togglePin(_ sender: NSMenuItem) {
        isTopmost.toggle()
        window.level = isTopmost ? .floating : .normal
        sender.state = isTopmost ? .on : .off
    }

    @objc private func quitApp() {
        saveFrame()
        NSApp.terminate(nil)
    }

    @objc private func saveFrame() {
        let f = window.frame
        UserDefaults.standard.set(["x": f.origin.x, "y": f.origin.y, "w": f.size.width, "h": f.size.height], forKey: "ExilesLedgerFrame")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let dict = message.body as? [String: Any],
              let cmd = dict["cmd"] as? String else { return }
        switch cmd {
        case "dragStart":
            if let event = NSApp.currentEvent {
                window.performDrag(with: event)
            }
        case "setTopmost":
            let v = (dict["value"] as? Bool) ?? true
            isTopmost = v
            window.level = v ? .floating : .normal
        case "setOpacity":
            if let op = dict["value"] as? Double {
                window.alphaValue = CGFloat(max(0.55, min(1.0, op)))
            }
        case "resize":
            if let w = dict["width"] as? Double, let h = dict["height"] as? Double {
                var f = window.frame
                let topY = f.origin.y + f.size.height
                f.size.width = CGFloat(max(340, w))
                f.size.height = CGFloat(max(130, h))
                f.origin.y = topY - f.size.height
                window.setFrame(f, display: true, animate: true)
            }
        case "minimize":
            window.orderOut(nil)
        case "quit":
            quitApp()
        default:
            break
        }
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showWindow()
        return true
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
