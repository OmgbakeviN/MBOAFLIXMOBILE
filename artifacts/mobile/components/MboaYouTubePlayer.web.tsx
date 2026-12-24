import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { MboaYouTubePlayerProps } from './MboaYouTubePlayer';

// Keep the native player and its WebView out of the browser bundle.
export function MboaYouTubePlayer({
  videoId,
  width,
  height,
  playing,
  captionLanguage,
  preferCaptions,
  onChangeState,
  title = 'MBOA FLIX YouTube player',
}: MboaYouTubePlayerProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const handle = (event: MessageEvent) => {
      if (event.origin !== 'https://www.youtube.com' || event.source !== frame.current?.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const state = data?.event === 'onStateChange' ? data.info : data?.info?.playerState;
        if (typeof state !== 'number') return;
        onChangeState?.(
          ({ 0: 'ended', 1: 'playing', 2: 'paused', 3: 'buffering' } as Record<number, string>)[state] ??
            'unstarted',
        );
      } catch {
        /* Ignore non-player messages. */
      }
    };
    window.addEventListener('message', handle);
    return () => window.removeEventListener('message', handle);
  }, [onChangeState]);
  const params = new URLSearchParams({
    playsinline: '1',
    enablejsapi: '1',
    origin: typeof window === 'undefined' ? '' : window.location.origin,
    autoplay: playing ? '1' : '0',
    cc_lang_pref: captionLanguage,
    cc_load_policy: preferCaptions ? '1' : '0',
  });

  const src = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
        },
      ]}
    >
      {React.createElement('iframe', {
        ref: frame,
        onLoad: () => {
          for (const payload of [
            { event: 'listening' },
            { event: 'command', func: 'addEventListener', args: ['onStateChange'] },
          ]) {
            frame.current?.contentWindow?.postMessage(JSON.stringify(payload), 'https://www.youtube.com');
          }
        },
        src,
        title,
        width: '100%',
        height: '100%',
        frameBorder: 0,
        allow:
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        allowFullScreen: true,
        style: {
          border: 0,
          display: 'block',
          width: '100%',
          height: '100%',
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
});
