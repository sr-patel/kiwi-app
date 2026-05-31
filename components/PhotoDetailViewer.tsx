import { Image } from 'expo-image';
import { useMemo } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { ChevronLeft, ChevronRight, Music } from 'lucide-react-native';
import { PhotoMetadata } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { formatDateTime, formatFileSize, getFileType } from '@/utils/formatting';
import { isAudio } from '@/utils/imageFormats';
import { useAppStore } from '@/store';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PhotoDetailViewerProps {
  photo: PhotoMetadata;
  navigationList: string[];
  allPhotosMap: Map<string, PhotoMetadata>;
  onNavigate: (photoId: string) => void;
  onClose: () => void;
}

export function PhotoDetailViewer({
  photo,
  navigationList,
  allPhotosMap,
  onNavigate,
  onClose,
}: PhotoDetailViewerProps) {
  const { colors, accent } = useTheme();
  const openAudioPlayer = useAppStore((s) => s.openAudioPlayer);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const currentIndex = navigationList.indexOf(photo.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < navigationList.length - 1;

  const imageUrl = useMemo(
    () => libraryService.getPhotoDisplayUrl(photo.id, photo.ext, photo.name),
    [photo],
  );

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      } else {
        savedScale.value = scale.value;
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isAudioFile = isAudio(photo.ext);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={onClose}>
          <Text style={[styles.close, { color: accent }]}>Close</Text>
        </Pressable>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {photo.name}
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <View style={styles.viewer}>
        {hasPrev && (
          <Pressable
            style={styles.navBtn}
            onPress={() => onNavigate(navigationList[currentIndex - 1])}
          >
            <ChevronLeft size={28} color="#fff" />
          </Pressable>
        )}

        {isAudioFile ? (
          <Pressable
            style={styles.audioPlaceholder}
            onPress={() => openAudioPlayer(photo)}
          >
            <Music size={64} color={accent} />
            <Text style={[styles.audioText, { color: colors.text }]}>Tap to play audio</Text>
          </Pressable>
        ) : (
          <GestureDetector gesture={pinch}>
            <Animated.View style={[styles.imageWrap, animatedStyle]}>
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
                contentFit="contain"
                transition={200}
              />
            </Animated.View>
          </GestureDetector>
        )}

        {hasNext && (
          <Pressable
            style={[styles.navBtn, styles.navBtnRight]}
            onPress={() => onNavigate(navigationList[currentIndex + 1])}
          >
            <ChevronRight size={28} color="#fff" />
          </Pressable>
        )}
      </View>

      <ScrollView style={[styles.meta, { backgroundColor: colors.surface }]}>
        <MetaRow label="Type" value={getFileType(photo.ext)} colors={colors} />
        <MetaRow label="Size" value={formatFileSize(photo.size)} colors={colors} />
        {photo.width && photo.height ? (
          <MetaRow label="Dimensions" value={`${photo.width} × ${photo.height}`} colors={colors} />
        ) : null}
        <MetaRow label="Modified" value={formatDateTime(photo.mtime)} colors={colors} />
        {photo.camera ? <MetaRow label="Camera" value={photo.camera} colors={colors} /> : null}
        {photo.tags?.length ? (
          <MetaRow label="Tags" value={photo.tags.join(', ')} colors={colors} />
        ) : null}
        {photo.annotation ? (
          <MetaRow label="Notes" value={photo.annotation} colors={colors} />
        ) : null}
      </ScrollView>
    </View>
  );
}

function MetaRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.metaRow}>
      <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.metaValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  close: {
    fontSize: 16,
    fontWeight: '600',
    width: 48,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  viewer: {
    height: SCREEN_HEIGHT * 0.45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  imageWrap: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.45,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  navBtn: {
    position: 'absolute',
    left: 8,
    zIndex: 2,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    padding: 6,
  },
  navBtnRight: {
    left: undefined,
    right: 8,
  },
  audioPlaceholder: {
    alignItems: 'center',
    gap: 12,
  },
  audioText: {
    fontSize: 16,
  },
  meta: {
    flex: 1,
    padding: 16,
  },
  metaRow: {
    marginBottom: 12,
  },
  metaLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 15,
  },
});
