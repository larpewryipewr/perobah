package games.perobah.yard;

import android.app.Activity;
import android.net.Uri;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.*;
import android.view.View;

public class Game extends Activity {
    private WebView web;
    private PermissionRequest pending;
    private String audio=android.Manifest.permission.RECORD_AUDIO;
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        if(code==88 && pending!=null){
            if(results.length>0 && results[0]==0)pending.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pending.deny();
            pending=null;
        }
    }
    private ValueCallback<Uri[]> choose;
    private void fullscreen(){
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|
            View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        fullscreen();
        web=new WebView(this);
        setContentView(web);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){
                if(!"file:///android_asset/index.html".equals(web.getUrl()) || pending!=null ||
                   !java.util.Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){r.deny();return;}
                if(checkSelfPermission(audio)==0)r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else {pending=r;requestPermissions(new String[]{audio},88);}
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams params){
                if(choose!=null) choose.onReceiveValue(null);
                choose=cb;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(params.getAcceptTypes().length>0 && params.getAcceptTypes()[0].startsWith("video") ? "video/*" : "*/*");
                try {startActivityForResult(i,42);}
                catch(android.content.ActivityNotFoundException e){choose=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req){
                String u=req.getUrl().toString();
                if(u.equals("https://larpewryipewr.github.io/easylaunch/#qitin") || u.equals("https://easycode-lab.ru/projects/easycode44712237") || u.equals("https://t.me/v1xe1") || u.equals("https://github.com/larpewryipewr/perobah")){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,req.getUrl()));}catch(android.content.ActivityNotFoundException ignored){}
                }
                return true; }
        });
        web.loadUrl("file:///android_asset/index.html");
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==42 && choose!=null){
            Uri u=result==RESULT_OK && data!=null ? data.getData():null;
            choose.onReceiveValue(u!=null && "content".equals(u.getScheme()) ? new Uri[]{u}:null);
            choose=null;
        }
    }
    @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f) fullscreen();}
    @Override public void onBackPressed(){web.evaluateJavascript("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))",null);}
    @Override public void onPause(){web.onPause();super.onPause();}
    @Override public void onResume(){super.onResume();web.onResume();fullscreen();}
    @Override public void onDestroy(){web.destroy();super.onDestroy();}
}
