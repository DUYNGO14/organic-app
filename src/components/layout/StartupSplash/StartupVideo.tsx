import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { LaunchBackdrop } from "@/components/layout/StartupSplash/LaunchBackdrop";

const splashVideo = require("@/assets/videos/adigo-splash.mp4");
const playbackTimeoutMs = 10_000;

export function StartupVideo({
  onReady,
  onComplete,
}: {
  onReady?: () => void;
  onComplete: () => void;
}) {
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const completed = useRef(false);
  const player = useVideoPlayer(splashVideo, (videoPlayer) => {
    videoPlayer.muted = true;
    videoPlayer.play();
  });

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  }, [onComplete]);

  useEventListener(player, "playToEnd", finish);
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "error") finish();
  });

  useEffect(() => {
    const timeout = setTimeout(finish, playbackTimeoutMs);
    return () => clearTimeout(timeout);
  }, [finish]);

  return (
    <View className="bg-canvas" style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="cover"
        surfaceType="textureView"
        onFirstFrameRender={() => {
          setFirstFrameReady(true);
          onReady?.();
        }}
        style={StyleSheet.absoluteFill}
      />
      {!firstFrameReady ? <LaunchBackdrop onReady={onReady} /> : null}
    </View>
  );
}
