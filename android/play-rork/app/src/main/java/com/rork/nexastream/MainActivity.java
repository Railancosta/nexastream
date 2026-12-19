package com.rork.nexastream;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.PermissionRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.Toast;

/**
 * NexaStream 2.2.0 - WebView wrapper for the live site https://nexastream.org/
 * Play build (targetSdk 36). Back navigation registers an
 * OnBackInvokedCallback (API 33+), required for predictive back on
 * Android 16 / targetSdk 36. Camera/mic WebView permission is granted
 * only to https://nexastream.org origins; deep links
 * (https://nexastream.org/*) and incoming/outgoing Android sharing are
 * supported without leaving the shell.
 *
 * This is NOT a native rewrite. Every feature (feed, Shorts, upload, Studio,
 * wallet / crypto payments, Premium, P2P Core, Live preview, Marketplace,
 * DAO, login) comes from the live website, so the app is always current
 * because it loads nexastream.org. This activity only provides the mobile
 * shell: WebView, file chooser + camera, fullscreen video, downloads,
 * back navigation and an offline retry screen.
 */
public class MainActivity extends Activity {

    public static final String HOME_URL = "https://nexastream.org/";
    private static final int FILE_CHOOSER_REQUEST = 100;
    private static final int PERMISSION_REQUEST = 101;

    private WebView webView;
    private View errorView;
    private FrameLayout fullscreenContainer;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri cameraUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // Edge-to-edge, dark splash background while the site loads.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        getWindow().setStatusBarColor(0xFF000000);
        getWindow().setNavigationBarColor(0xFF000000);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);

        webView = findViewById(R.id.webview);
        errorView = findViewById(R.id.error_view);
        fullscreenContainer = findViewById(R.id.fullscreen_container);

        Button retry = findViewById(R.id.retry_button);
        retry.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                loadHome();
            }
        });

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setSupportZoom(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                // Stay in-app for nexastream.org; open everything else
                // (Etherscan, OAuth providers, external links) in the browser.
                if (host != null && (host.equals("nexastream.org")
                        || host.equals("www.nexastream.org"))) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                errorView.setVisibility(View.GONE);
                webView.setVisibility(View.VISIBLE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        WebResourceError error) {
                if (request.isForMainFrame()) {
                    showError();
                }
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onReceivedError(WebView view, int errorCode,
                                        String description, String failingUrl) {
                showError();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            // Uploads: file picker + camera (photo / video).
            @Override
            public boolean onShowFileChooser(WebView webView,
                                             ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                cameraUri = null;

                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("*/*");
                String[] mimeTypes = params.getAcceptTypes();
                if (mimeTypes != null && mimeTypes.length > 0 && mimeTypes[0] != null
                        && mimeTypes[0].length() > 0) {
                    pick.putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes);
                }

                Intent photo = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                try {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.TITLE, "NexaStream upload");
                    cameraUri = getContentResolver().insert(
                            MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                    photo.putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
                } catch (Exception ignored) {
                    photo = null;
                }

                Intent video = new Intent(MediaStore.ACTION_VIDEO_CAPTURE);
                try {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Video.Media.TITLE, "NexaStream upload");
                    Uri videoUri = getContentResolver().insert(
                            MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                    video.putExtra(MediaStore.EXTRA_OUTPUT, videoUri);
                    // Keep the photo URI as the camera result; the chooser
                    // returns the captured file URI either way.
                    if (cameraUri == null) {
                        cameraUri = videoUri;
                    }
                } catch (Exception ignored) {
                    video = null;
                }

                Intent chooser = new Intent(Intent.ACTION_CHOOSER);
                chooser.putExtra(Intent.EXTRA_INTENT, pick);
                chooser.putExtra(Intent.EXTRA_TITLE, "Upload to NexaStream");
                java.util.ArrayList<Intent> extra = new java.util.ArrayList<Intent>();
                if (photo != null) extra.add(photo);
                if (video != null) extra.add(video);
                if (!extra.isEmpty()) {
                    chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS,
                            extra.toArray(new Intent[0]));
                }
                try {
                    startActivityForResult(chooser, FILE_CHOOSER_REQUEST);
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }

            // Fullscreen video (Shorts / watch pages).
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                customView = view;
                customViewCallback = callback;
                webView.setVisibility(View.GONE);
                fullscreenContainer.setVisibility(View.VISIBLE);
                fullscreenContainer.addView(view,
                        new FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT));
                getWindow().getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }

            @Override
            public void onHideCustomView() {
                if (customView == null) {
                    return;
                }
                fullscreenContainer.removeView(customView);
                customView = null;
                fullscreenContainer.setVisibility(View.GONE);
                webView.setVisibility(View.VISIBLE);
                if (customViewCallback != null) {
                    customViewCallback.onCustomViewHidden();
                }
                getWindow().getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            }

            // Go Live camera / mic inside the WebView. SECURITY: grant only
            // when the requesting origin is https://nexastream.org (apex or
            // a subdomain of it); deny every other origin. Only camera/mic
            // capture resources are ever granted.
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                if (!isTrustedOrigin(request.getOrigin())) {
                    request.deny();
                    return;
                }
                java.util.ArrayList<String> granted =
                        new java.util.ArrayList<String>();
                for (String r : request.getResources()) {
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)
                            || PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) {
                        granted.add(r);
                    }
                }
                if (granted.isEmpty()) {
                    request.deny();
                } else {
                    request.grant(granted.toArray(new String[0]));
                }
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent,
                                        String contentDisposition, String mimetype,
                                        long contentLength) {
                try {
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.setMimeType(mimetype);
                    req.addRequestHeader("User-Agent", userAgent);
                    String fileName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    req.setTitle(fileName);
                    req.setDescription("Downloading from NexaStream");
                    req.setNotificationVisibility(
                            DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(
                            Environment.DIRECTORY_DOWNLOADS, fileName);
                    DownloadManager dm = (DownloadManager) getSystemService(
                            Context.DOWNLOAD_SERVICE);
                    dm.enqueue(req);
                    Toast.makeText(MainActivity.this,
                            "Download started: " + fileName, Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception ignored) {
                    }
                }
            }
        });

        // Predictive back (Android 13+; mandatory behavior at targetSdk 36):
        // same logic as onBackPressed below.
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    new android.window.OnBackInvokedCallback() {
                        @Override
                        public void onBackInvoked() {
                            handleBack();
                        }
                    });
        }

        // Native share sheet for the site (window.NexaStreamAndroid.share).
        // The bridge only ever opens the Android chooser with a
        // nexastream.org URL; anything else is ignored.
        webView.addJavascriptInterface(new ShareBridge(), "NexaStreamAndroid");

        requestNeededPermissions();
        // Deep link / shared link if launched from one, else home.
        String startUrl = resolveIntentUrl(getIntent());
        if (startUrl != null) {
            loadUrl(startUrl);
        } else {
            loadHome();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String url = resolveIntentUrl(intent);
        if (url != null && webView != null) {
            loadUrl(url);
        }
    }

    /** True only for https://nexastream.org and its subdomains. */
    static boolean isTrustedOrigin(Uri uri) {
        if (uri == null || !"https".equalsIgnoreCase(uri.getScheme())) {
            return false;
        }
        String host = uri.getHost();
        if (host == null) {
            return false;
        }
        host = host.toLowerCase(java.util.Locale.US);
        return host.equals("nexastream.org") || host.endsWith(".nexastream.org");
    }

    /**
     * URL to open for a deep-link (VIEW https://nexastream.org/*) or an
     * incoming share (SEND text/plain containing a nexastream.org link).
     * Returns null for anything else, so untrusted links never load in-app.
     */
    private String resolveIntentUrl(Intent intent) {
        if (intent == null) {
            return null;
        }
        if (Intent.ACTION_VIEW.equals(intent.getAction())) {
            Uri data = intent.getData();
            return isTrustedOrigin(data) ? data.toString() : null;
        }
        if (Intent.ACTION_SEND.equals(intent.getAction())
                && "text/plain".equals(intent.getType())) {
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (text != null) {
                java.util.regex.Matcher m = java.util.regex.Pattern
                        .compile("https://[A-Za-z0-9.-]*nexastream\\.org[^\\s]*")
                        .matcher(text);
                if (m.find()) {
                    Uri uri = Uri.parse(m.group());
                    if (isTrustedOrigin(uri)) {
                        return uri.toString();
                    }
                }
            }
        }
        return null;
    }

    /** JS bridge: site calls NexaStreamAndroid.share(title, url). */
    public class ShareBridge {
        @JavascriptInterface
        public void share(final String title, final String url) {
            final Uri uri = url != null ? Uri.parse(url) : null;
            if (!isTrustedOrigin(uri)) {
                return;
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    if (title != null && title.length() > 0) {
                        send.putExtra(Intent.EXTRA_SUBJECT, title);
                        send.putExtra(Intent.EXTRA_TEXT, title + "\n" + uri);
                    } else {
                        send.putExtra(Intent.EXTRA_TEXT, uri.toString());
                    }
                    try {
                        startActivity(Intent.createChooser(send, "Share"));
                    } catch (Exception ignored) {
                    }
                }
            });
        }
    }

    private void requestNeededPermissions() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            return;
        }
        String[] perms;
        if (Build.VERSION.SDK_INT >= 33) {
            perms = new String[]{
                    Manifest.permission.CAMERA,
                    Manifest.permission.RECORD_AUDIO,
                    Manifest.permission.READ_MEDIA_IMAGES,
                    Manifest.permission.READ_MEDIA_VIDEO};
        } else {
            perms = new String[]{
                    Manifest.permission.CAMERA,
                    Manifest.permission.RECORD_AUDIO};
        }
        java.util.ArrayList<String> missing = new java.util.ArrayList<String>();
        for (String p : perms) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) {
                missing.add(p);
            }
        }
        if (!missing.isEmpty()) {
            requestPermissions(missing.toArray(new String[0]), PERMISSION_REQUEST);
        }
    }

    private void loadHome() {
        loadUrl(HOME_URL);
    }

    private void loadUrl(String url) {
        errorView.setVisibility(View.GONE);
        webView.setVisibility(View.VISIBLE);
        webView.loadUrl(url);
    }

    private void showError() {
        webView.setVisibility(View.GONE);
        errorView.setVisibility(View.VISIBLE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != FILE_CHOOSER_REQUEST || filePathCallback == null) {
            return;
        }
        Uri[] results = null;
        if (resultCode == RESULT_OK) {
            if (data != null && data.getData() != null) {
                results = new Uri[]{data.getData()};
            } else if (cameraUri != null) {
                results = new Uri[]{cameraUri};
            }
        }
        filePathCallback.onReceiveValue(results);
        filePathCallback = null;
        cameraUri = null;
    }

    private void handleBack() {
        if (customView != null) {
            // Exit fullscreen first.
            webView.getWebChromeClient().onHideCustomView();
            return;
        }
        if (webView.canGoBack()) {
            webView.goBack();
            return;
        }
        finish();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // Pre-API 33 path; on API 33+ the OnBackInvokedCallback above runs.
        handleBack();
    }

    @Override
    protected void onDestroy() {
        if (filePathCallback != null) {
            filePathCallback.onReceiveValue(null);
            filePathCallback = null;
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
