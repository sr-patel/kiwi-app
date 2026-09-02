import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react-native';
import { useAppStore } from '@/store';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';

export function AudioPlayerBar() {
  const audioPlayer = useAppStore((s) => s.audioPlayer);
  if (!audioPlayer.isOpen || !audioPlayer.currentAudio) return null;
  return <AudioPlayerInner />;
}

function AudioPlayerInner() {
  const { colors, accent } = useTheme();
  const audioPlayer = useAppStore((s) => s.audioPlayer);
  const setAudioPlayerState = useAppStore((s) => s.setAudioPlayerState);
  const playNextAudio = useAppStore((s) => s.playNextAudio);
  const playPreviousAudio = useAppStore((s) => s.playPreviousAudio);
  const closeAudioPlayer = useAppStore((s) => s.closeAudioPlayer);
  const saveAudioTime = useAppStore((s) => s.saveAudioTime);
  const getAudioTime = useAppStore((s) => s.getAudioTime);

  const { currentAudio, isPlaying } = audioPlayer;
  const url = libraryService.getPhotoFileUrl(
    currentAudio!.id,
    currentAudio!.ext,
    currentAudio!.name,
  );

  const player = useAudioPlayer(null, { updateInterval: 1000 });
  const status = useAudioPlayerStatus(player);
  const lastSavedSecond = useRef(-1);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(console.error);
  }, []);

  useEffect(() => {
    player.replace({ uri: url });
    const startTime = getAudioTime(currentAudio!.id);
    if (startTime > 0) {
      player.seekTo(startTime).catch(console.error);
    }
    player.setActiveForLockScreen(true, { title: currentAudio!.name });
    lastSavedSecond.current = Math.floor(startTime);
    if (isPlaying) {
      player.play();
    }
    return () => player.clearLockScreenControls();
  }, [currentAudio!.id, currentAudio!.name, getAudioTime, player, url]);

  useEffect(() => {
    if (isPlaying) {
      player.play();
    } else {
      player.pause();
    }
  }, [isPlaying, player]);

  useEffect(() => {
    const currentSecond = Math.floor(status.currentTime);
    if (
      currentAudio &&
      (lastSavedSecond.current < 0 || currentSecond - lastSavedSecond.current >= 5)
    ) {
      lastSavedSecond.current = currentSecond;
      setAudioPlayerState({ currentTime: status.currentTime });
      saveAudioTime(currentAudio.id, status.currentTime);
    }
    if (status.didJustFinish) {
      playNextAudio();
    }
  }, [
    status.currentTime,
    status.didJustFinish,
    currentAudio,
    playNextAudio,
    saveAudioTime,
    setAudioPlayerState,
  ]);

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <View style={styles.info}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {currentAudio!.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {currentAudio!.ext.toUpperCase()}
        </Text>
      </View>
      <View style={styles.controls}>
        <Pressable onPress={playPreviousAudio} hitSlop={8}>
          <SkipBack size={22} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => setAudioPlayerState({ isPlaying: !isPlaying })}
          style={[styles.playBtn, { backgroundColor: accent }]}
        >
          {isPlaying ? <Pause size={20} color="#fff" /> : <Play size={20} color="#fff" fill="#fff" />}
        </Pressable>
        <Pressable onPress={playNextAudio} hitSlop={8}>
          <SkipForward size={22} color={colors.text} />
        </Pressable>
      </View>
      <Pressable onPress={closeAudioPlayer} hitSlop={8}>
        <X size={20} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
