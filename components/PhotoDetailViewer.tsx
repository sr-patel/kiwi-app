import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Music, X } from 'lucide-react-native';
import { VideoDetailPlayer } from '@/components/VideoDetailPlayer';
import { PhotoMetadata } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { formatDateTime, formatFileSize, getFileType } from '@/utils/formatting';
import {
  isAudio,
  isVideo,
  needsServerPreview,
  normalizeExtension,
} from '@/utils/imageFormats';
import { useAppStore } from '@/store';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 60;
const MAX_PAN_X = SCREEN_WIDTH * 0.4;
const MAX_PAN_Y = SCREEN_HEIGHT * 0.3;

function ThumbnailSlide({ photo }: { photo: PhotoMetadata }) {
  const url = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  return (
    <Image
      recyclingKey={`slide-${photo.id}`}
      source={{ uri: url }}
      style={styles.image}
      contentFit="contain"
      transition={0}
    />
  );
}

function ProgressiveImage({ photo }: { photo: PhotoMetadata }) {
  const [fullLoaded, setFullLoaded] = useState(false);
  const [useFallbackPreview, setUseFallbackPreview] = useState(false);
  const thumbnailUrl = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  const primaryUrl = libraryService.getPhotoDisplayUrl(photo.id, photo.ext, photo.name);
  const fallbackUrl = libraryService.getPhotoPreviewUrl(photo.id, photo.ext, photo.name);
  const displayUrl = useFallbackPreview ? fallbackUrl : primaryUrl;
  const isJxl = normalizeExtension(photo.ext) === 'jxl';
  const useSingleLayer = needsServerPreview(photo.ext);

  useEffect(() => {
    setFullLoaded(false);
    setUseFallbackPreview(false);
  }, [photo.id]);

  if (useSingleLayer) {
    return (
      <View style={styles.imageLayer}>
        <Image
          recyclingKey={`${photo.id}-preview`}
          source={{ uri: displayUrl }}
          style={styles.image}
          contentFit="contain"
          transition={0}
        />
      </View>
    );
  }

  return (
    <View style={styles.imageLayer}>
      <Image
        recyclingKey={`${photo.id}-thumb`}
        source={{ uri: thumbnailUrl }}
        style={[styles.image, fullLoaded && styles.imageHidden]}
        contentFit="contain"
        transition={0}
      />
      <Image
        recyclingKey={`${photo.id}-full`}
        source={{ uri: displayUrl }}
        style={[styles.image, !fullLoaded && styles.imageHidden]}
        contentFit="contain"
        transition={0}
        onLoad={() => setFullLoaded(true)}
        onError={() => {
          if (isJxl && displayUrl !== fallbackUrl) {
            setUseFallbackPreview(true);
          } else {
            setFullLoaded(false);
          }
        }}
      />
    </View>
  );
}

interface PhotoDetailViewerProps {
  photo: PhotoMetadata;
  navigationList: string[];
  allPhotosMap: Map<string, PhotoMetadata>;
  onNavigate: (photoId: string) => void;
  onClose: () => void;
}

export function PhotoDetailViewer({
  photo: initialPhoto,
  navigationList,
  allPhotosMap,
  onNavigate,
  onClose,
}: PhotoDetailViewerProps) {
  const router = useRouter();
  const { accent } = useTheme();
  const insets = useSafeAreaInsets();
  const openAudioPlayer = useAppStore((s) => s.openAudioPlayer);
  const setCurrentTag = useAppStore((s) => s.setCurrentTag);

  const [activePhotoId, setActivePhotoId] = useState(initialPhoto.id);
  const isAnimating = useRef(false);

  useEffect(() => {
    if (initialPhoto.id !== activePhotoId && !isAnimating.current) {
      setActivePhotoId(initialPhoto.id);
    }
  }, [initialPhoto.id, activePhotoId]);

  const activePhoto = allPhotosMap.get(activePhotoId) ?? initialPhoto;

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const savedPanX = useSharedValue(0);
  const savedPanY = useSharedValue(0);
  const trackX = useSharedValue(-SCREEN_WIDTH);

  const currentIndex = navigationList.indexOf(activePhotoId);
  const prevPhoto =
    currentIndex > 0 ? allPhotosMap.get(navigationList[currentIndex - 1]) : undefined;
  const nextPhoto =
    currentIndex >= 0 && currentIndex < navigationList.length - 1
      ? allPhotosMap.get(navigationList[currentIndex + 1])
      : undefined;

  const resetZoom = useCallback(() => {
    scale.value = 1;
    savedScale.value = 1;
    panX.value = 0;
    panY.value = 0;
    savedPanX.value = 0;
    savedPanY.value = 0;
  }, [panX, panY, savedPanX, savedPanY, savedScale, scale]);

  const commitNavigation = useCallback(
    (photoId: string) => {
      isAnimating.current = false;
      setActivePhotoId(photoId);
      trackX.value = -SCREEN_WIDTH;
      resetZoom();
      onNavigate(photoId);
    },
    [onNavigate, resetZoom, trackX],
  );

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      commitNavigation(navigationList[currentIndex - 1]);
    }
  }, [commitNavigation, currentIndex, navigationList]);

  const goNext = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < navigationList.length - 1) {
      commitNavigation(navigationList[currentIndex + 1]);
    }
  }, [commitNavigation, currentIndex, navigationList]);

  useEffect(() => {
    resetZoom();
    trackX.value = -SCREEN_WIDTH;
  }, [activePhotoId, resetZoom, trackX]);

  useEffect(() => {
    const prefetch = (item: PhotoMetadata) => {
      if (isAudio(item.ext) || isVideo(item.ext)) return;
      Image.prefetch(libraryService.getPhotoThumbnailUrl(item.id, item.name));
      Image.prefetch(libraryService.getPhotoDisplayUrl(item.id, item.ext, item.name));
    };
    if (prevPhoto) prefetch(prevPhoto);
    if (nextPhoto) prefetch(nextPhoto);
  }, [activePhotoId, prevPhoto, nextPhoto]);

  const finishSwipe = useCallback(
    (direction: 'prev' | 'next' | 'reset') => {
      isAnimating.current = true;
      if (direction === 'prev' && prevPhoto) {
        trackX.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(goPrev)();
        });
      } else if (direction === 'next' && nextPhoto) {
        trackX.value = withTiming(-SCREEN_WIDTH * 2, { duration: 200 }, () => {
          runOnJS(goNext)();
        });
      } else {
        isAnimating.current = false;
        trackX.value = withSpring(-SCREEN_WIDTH);
      }
    },
    [goNext, goPrev, nextPhoto, prevPhoto, trackX],
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-25, 25])
    .onUpdate((e) => {
      'worklet';
      if (savedScale.value > 1.05) {
        const nextX = savedPanX.value + e.translationX;
        const nextY = savedPanY.value + e.translationY;
        panX.value = Math.max(-MAX_PAN_X * savedScale.value, Math.min(MAX_PAN_X * savedScale.value, nextX));
        panY.value = Math.max(-MAX_PAN_Y * savedScale.value, Math.min(MAX_PAN_Y * savedScale.value, nextY));
        return;
      }
      trackX.value = -SCREEN_WIDTH + e.translationX;
    })
    .onEnd((e) => {
      'worklet';
      if (savedScale.value > 1.05) {
        savedPanX.value = panX.value;
        savedPanY.value = panY.value;
        return;
      }
      const totalX = -SCREEN_WIDTH + e.translationX;
      if (totalX > -SCREEN_WIDTH + SWIPE_THRESHOLD && prevPhoto) {
        runOnJS(finishSwipe)('prev');
      } else if (totalX < -SCREEN_WIDTH - SWIPE_THRESHOLD && nextPhoto) {
        runOnJS(finishSwipe)('next');
      } else {
        runOnJS(finishSwipe)('reset');
      }
    });

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
        panX.value = withSpring(0);
        panY.value = withSpring(0);
        savedPanX.value = 0;
        savedPanY.value = 0;
      } else {
        savedScale.value = scale.value;
      }
    });

  const carouselStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: trackX.value }],
  }));

  const centerTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: panX.value },
      { translateY: panY.value },
      { scale: scale.value },
    ],
  }));

  const isAudioFile = isAudio(activePhoto.ext);
  const isVideoFile = isVideo(activePhoto.ext);
  const swipeGesture =
    isVideoFile || isAudioFile ? pan : Gesture.Simultaneous(pinch, pan);

  function renderCurrentMedia() {
    if (isAudioFile) {
      return (
        <Pressable
          style={styles.audioPlaceholder}
          onPress={() => openAudioPlayer(activePhoto)}
        >
          <Music size={64} color={accent} />
          <Text style={styles.audioText}>Tap to play audio</Text>
        </Pressable>
      );
    }

    if (isVideoFile) {
      return (
        <VideoDetailPlayer
          key={activePhoto.id}
          photoId={activePhoto.id}
          ext={activePhoto.ext}
          name={activePhoto.name}
          codec={activePhoto.codec}
        />
      );
    }

    return (
      <View style={styles.carouselViewport}>
        <Animated.View style={[styles.carouselTrack, carouselStyle]}>
          <View style={styles.slidePage}>
            {prevPhoto ? <ThumbnailSlide photo={prevPhoto} /> : null}
          </View>
          <Animated.View style={[styles.slidePage, centerTransformStyle]}>
            <ProgressiveImage key={activePhoto.id} photo={activePhoto} />
          </Animated.View>
          <View style={styles.slidePage}>
            {nextPhoto ? <ThumbnailSlide photo={nextPhoto} /> : null}
          </View>
        </Animated.View>
      </View>
    );
  }

  const handleTagPress = useCallback(
    (tag: string) => {
      setCurrentTag(tag);
      onClose();
      router.push('/(tabs)/tags');
    },
    [onClose, router, setCurrentTag],
  );

  return (
    <View style={styles.container}>
      <GestureDetector gesture={swipeGesture}>
        <View style={styles.viewer}>{renderCurrentMedia()}</View>
      </GestureDetector>

      <Pressable
        onPress={onClose}
        style={[styles.closeBtn, { top: insets.top + 8 }]}
        hitSlop={12}
      >
        <X size={22} color="#fff" />
      </Pressable>

      <CompactMeta
        photo={activePhoto}
        bottomInset={insets.bottom}
        onTagPress={handleTagPress}
      />
    </View>
  );
}

function CompactMeta({
  photo,
  bottomInset,
  onTagPress,
}: {
  photo: PhotoMetadata;
  bottomInset: number;
  onTagPress: (tag: string) => void;
}) {
  const { accent } = useTheme();
  const summaryParts = useMemo(
    () =>
      [
        getFileType(photo.ext),
        formatFileSize(photo.size),
        photo.width && photo.height ? `${photo.width}×${photo.height}` : null,
        formatDateTime(photo.mtime),
      ].filter(Boolean),
    [photo],
  );

  return (
    <View style={[styles.metaPanel, { paddingBottom: Math.max(bottomInset, 10) }]}>
      <Text numberOfLines={1} style={styles.fileName}>
        {photo.name}
      </Text>
      <Text numberOfLines={1} style={styles.metaSummary}>
        {summaryParts.join('  ·  ')}
      </Text>
      {photo.camera ? (
        <Text numberOfLines={1} style={styles.metaExtra}>
          {photo.camera}
        </Text>
      ) : null}
      {photo.tags?.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagRow}
        >
          {photo.tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onTagPress(tag)}
              style={[styles.tagChip, { borderColor: accent }]}
            >
              <Text style={styles.tagText}>{tag}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      {photo.annotation ? (
        <Text numberOfLines={2} style={styles.annotation}>
          {photo.annotation}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  viewer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  carouselViewport: {
    width: SCREEN_WIDTH,
    flex: 1,
    overflow: 'hidden',
  },
  carouselTrack: {
    flexDirection: 'row',
    width: SCREEN_WIDTH * 3,
    flex: 1,
  },
  slidePage: {
    width: SCREEN_WIDTH,
    flex: 1,
    overflow: 'hidden',
  },
  imageLayer: {
    width: '100%',
    height: '100%',
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  imageHidden: {
    opacity: 0,
  },
  closeBtn: {
    position: 'absolute',
    left: 12,
    zIndex: 3,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  audioPlaceholder: {
    alignItems: 'center',
    gap: 12,
  },
  audioText: {
    fontSize: 16,
    color: '#ccc',
  },
  metaPanel: {
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 14,
    paddingTop: 10,
    gap: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  fileName: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  metaSummary: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
  },
  metaExtra: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  tagChip: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
  },
  annotation: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontStyle: 'italic',
  },
});
