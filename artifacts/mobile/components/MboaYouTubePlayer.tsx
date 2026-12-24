import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { expo } from '../app.json';

export interface MboaYouTubePlayerProps {
  videoId: string;
  width: number;
  height: number;
  playing: boolean;
  captionLanguage: 'fr' | 'en';
  preferCaptions: boolean;
  onChangeState?: (state: string) => void;
  onError?: (error: string) => void;
  title?: string;
}

// A WebView with local HTML needs an HTTPS base URL to identify the app to YouTube.
const origin = 'https://' + expo.android.package.toLowerCase();
const baseUrl = origin + '/';
const states: Record<string, string> = {
  '-1': 'unstarted', '0': 'ended', '1': 'playing', '2': 'paused',
  '3': 'buffering', '5': 'cued',
};

function playerPage(videoId: string, language: 'fr' | 'en', captions: boolean) {
  // The catalogue comes from the API. Never interpolate arbitrary text into a script.
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;
  const options = JSON.stringify({
    videoId, width: '100%', height: '100%',
    playerVars: {
      origin, playsinline: 1, controls: 1, fs: 1, hl: language,
      cc_lang_pref: language, cc_load_policy: captions ? 1 : 0,
    },
  }).replace(/</g, '\\u003c');
  return {
    baseUrl,
    html: `<!doctype html>
<html><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>html,body,#player{margin:0;width:100%;height:100%;border:0;background:black;overflow:hidden}</style>
</head><body><div id="player"></div>
<script>
  var player;
  function send(value) { window.ReactNativeWebView.postMessage(value); }
  var timer = setTimeout(function () { send('error:timeout'); }, 20000);
  function fail(code) { clearTimeout(timer); send('error:' + code); }
  function onYouTubeIframeAPIReady() {
    var options = ${options};
    options.events = {
      onReady: function () { clearTimeout(timer); send('ready'); },
      onStateChange: function (event) { send('state:' + event.data); },
      onError: function (event) { fail(event.data); }
    };
    player = new YT.Player('player', options);
  }
</script>
<script src="https://www.youtube.com/iframe_api" onerror="fail('network')"></script>
</body></html>`,
  };
}

export function MboaYouTubePlayer({
  videoId, width, height, playing, captionLanguage, preferCaptions,
  onChangeState, onError, title,
}: MboaYouTubePlayerProps) {
  const webView = useRef<WebView<unknown>>(null);
  const [ready, setReady] = useState(false);
  const actualPlaying = useRef(false);
  // Keep the document stable across play, pause and Campus progress updates.
  const source = useMemo(
    () => playerPage(videoId, captionLanguage, preferCaptions),
    [videoId, captionLanguage, preferCaptions],
  );

  useEffect(() => {
    if (!source) onError?.('2');
  }, [source, onError]);

  useEffect(() => {
    if (!ready || playing === actualPlaying.current) return;
    webView.current?.injectJavaScript(
      playing ? 'player.playVideo(); true;' : 'player.pauseVideo(); true;',
    );
  }, [playing, ready]);

  return (
    <View style={{ width, height, backgroundColor: '#000' }}>
      {source && (
        <WebView<unknown>
          ref={webView}
          accessibilityLabel={title}
          source={source}
          style={{ backgroundColor: '#000' }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          scrollEnabled={false}
          onShouldStartLoadWithRequest={({ url, isTopFrame }) =>
            isTopFrame === false || url === baseUrl || url === 'about:blank' ||
            url.startsWith('https://www.youtube.com/embed/')
          }
          onError={() => onError?.('network')}
          onRenderProcessGone={() => onError?.('network')}
          onMessage={({ nativeEvent: { data } }) => {
            if (data === 'ready') {
              setReady(true);
            } else if (/^error:(\d+|network|timeout)$/.test(data)) {
              onError?.(data.slice(6));
            } else if (/^state:(-1|[01235])$/.test(data)) {
              const state = states[data.slice(6)];
              if (state === 'playing') actualPlaying.current = true;
              if (state === 'paused' || state === 'ended') actualPlaying.current = false;
              onChangeState?.(state);
            }
          }}
        />
      )}
    </View>
  );
}
