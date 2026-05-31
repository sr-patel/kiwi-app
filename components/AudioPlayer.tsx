import { Audio } from 'expo-av';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react-native';
import { useAppStore } from '@/store';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';

export function AudioPlayerBar() {
  const { colors, accent } = useTheme();
  const audioPlayer = useAppStore((s) => s.audioPlayer);
  const enablePodcastMode = useAppStore((s) => s.enablePodcastMode);
  const setAudioPlayerState = useAppStore((s) => s.setAudioPlayerState);
  const playNextAudio = useAppStore((s) => s.playNextAudio);
  const playPreviousAudio = useAppStore((s) => s.playPreviousAudio);
  const closeAudioPlayer = useAppStore((s) => s.closeAudioPlayer);
  const saveAudioTime = useAppStore((s) => s.saveAudioTime);
  const getAudioTime = useAppStore((s) => s.getAudioTime);
  const soundRef = useRef<Audio.Sound | null>(null);

  const { currentAudio, isPlaying, isOpen } = audioPlayer;

  useEffect(() => {
    let mounted = true;

    async function loadAndPlay() {
      if (!currentAudio || !isOpen) return;

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const url = libraryService.getPhotoFileUrl(
        currentAudio.id,
        currentAudio.ext,
        currentAudio.name,
      );
      const startPosition = enablePodcastMode ? getAudioTime(currentAudio.id) * 1000 : 0;

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: isPlaying, positionMillis: startPosition },
      );

      if (!mounted) {
        await sound.unloadAsync();
        return;
      }

      soundRef.current = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        setAudioPlayerState({ currentTime: (status.positionMillis || 0) / 1000 });
        if (enablePodcastMode && currentAudio) {
          saveAudioTime(currentAudio.id, (status.positionMillis || 0) / 1000);
        }
        if (status.didJustFinish) {
          playNextAudio();
        }
      });
    }

    loadAndPlay().catch(console.error);

    return () => {
      mounted = false;
    };
  }, [currentAudio?.id, isOpen]);

  useEffect(() => {
    async function togglePlayback() {
      if (!soundRef.current) return;
      if (isPlaying) {
        await soundRef.current.playAsync();
      } else {
        await soundRef.current.pauseAsync();
      }
    }
    togglePlayback().catch(console.error);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  if (!isOpen || !currentAudio) return null;

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <View style={styles.info}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {currentAudio.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {currentAudio.ext.toUpperCase()}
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
