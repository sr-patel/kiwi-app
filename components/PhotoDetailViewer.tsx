import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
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
} from '@/utils/imageFormats';
import { useAppStore } from '@/store';

const MIN_SWIPE_THRESHOLD = 48;
const SWIPE_PROJECTION_MS = 140;
const METADATA_VISIBLE_MS = 3500;
const MAX_ZOOM = 5;

function ProgressiveImage({ photo }: { photo: PhotoMetadata }) {
  const [fullLoaded, setFullLoaded] = useState(false);
  const [useFallbackPreview, setUseFallbackPreview] = useState(false);
  const thumbnailUrl = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  const primaryUrl = libraryService.getPhotoDisplayUrl(photo.id, photo.ext, photo.name);
  const fallbackUrl = libraryService.getPhotoPreviewUrl(photo.id, photo.ext, photo.name);
  const displayUrl = useFallbackPreview ? fallbackUrl : primaryUrl;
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
          source={{ uri: fallbackUrl }}
          placeholder={{ uri: thumbnailUrl }}
          style={styles.image}
          contentFit="contain"
          placeholderContentFit="contain"
          cachePolicy="memory-disk"
          transition={120}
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
        placeholderContentFit="contain"
        cachePolicy="memory-disk"
        transition={0}
      />
      <Image
        key={displayUrl}
        recyclingKey={`${photo.id}-${useFallbackPreview ? 'preview' : 'full'}`}
        source={{ uri: displayUrl }}
        style={[styles.image, !fullLoaded && styles.imageHidden]}
        contentFit="contain"
        cachePolicy="memory-disk"
        transition={120}
        onLoad={() => setFullLoaded(true)}
        onError={() => {
          if (!useFallbackPreview && displayUrl !== fallbackUrl) {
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
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const openAudioPlayer = useAppStore((s) => s.openAudioPlayer);
  const setCurrentTag = useAppStore((s) => s.setCurrentTag);

  const [activePhotoId, setActivePhotoId] = useState(initialPhoto.id);
  const pendingNavigationId = useRef<string | null>(null);
  const [metadataVisible, setMetadataVisible] = useState(true);

  useEffect(() => {
    if (pendingNavigationId.current === initialPhoto.id) {
      pendingNavigationId.current = null;
    } else if (!pendingNavigationId.current && initialPhoto.id !== activePhotoId) {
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
  const trackX = useSharedValue(-viewportWidth);
  const swipeLocked = useSharedValue(0);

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
      pendingNavigationId.current = photoId;
      setActivePhotoId(photoId);
      setMetadataVisible(true);
      onNavigate(photoId);
    },
    [onNavigate],
  );

  useLayoutEffect(() => {
    resetZoom();
    trackX.value = -viewportWidth;
    swipeLocked.value = 0;
  }, [activePhotoId, resetZoom, swipeLocked, trackX, viewportWidth]);

  useEffect(() => {
    setMetadataVisible(true);
  }, [activePhotoId]);

  useEffect(() => {
    if (!metadataVisible) return;
    const timeout = setTimeout(() => setMetadataVisible(false), METADATA_VISIBLE_MS);
    return () => clearTimeout(timeout);
  }, [activePhotoId, metadataVisible]);

  useEffect(() => {
    const prefetch = (item: PhotoMetadata) => {
      if (isAudio(item.ext) || isVideo(item.ext)) return;
      void Image.prefetch(
        libraryService.getPhotoThumbnailUrl(item.id, item.name),
        'memory-disk',
      ).catch(() => undefined);
      void Image.prefetch(
        libraryService.getPhotoDisplayUrl(item.id, item.ext, item.name),
        'memory-disk',
      ).catch(() => undefined);
    };
    if (prevPhoto) prefetch(prevPhoto);
    if (nextPhoto) prefetch(nextPhoto);
  }, [activePhotoId, prevPhoto, nextPhoto]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-20, 20])
        .failOffsetY([-25, 25])
        .onBegin(() => {
          'worklet';
          if (swipeLocked.value) return;
          cancelAnimation(trackX);
        })
        .onUpdate((e) => {
          'worklet';
          if (swipeLocked.value) return;
          if (savedScale.value > 1.05) {
            const nextX = savedPanX.value + e.translationX;
            const nextY = savedPanY.value + e.translationY;
            const maxPanX = viewportWidth * 0.45 * savedScale.value;
            const maxPanY = viewportHeight * 0.4 * savedScale.value;
            panX.value = Math.max(-maxPanX, Math.min(maxPanX, nextX));
            panY.value = Math.max(-maxPanY, Math.min(maxPanY, nextY));
            return;
          }
          const isPastStart = !prevPhoto && e.translationX > 0;
          const isPastEnd = !nextPhoto && e.translationX < 0;
          const translation =
            isPastStart || isPastEnd ? e.translationX * 0.24 : e.translationX;
          trackX.value = -viewportWidth + translation;
        })
        .onEnd((e) => {
          'worklet';
          if (swipeLocked.value) return;
          if (savedScale.value > 1.05) {
            savedPanX.value = panX.value;
            savedPanY.value = panY.value;
            return;
          }
          const projectedTranslation =
            e.translationX + (e.velocityX * SWIPE_PROJECTION_MS) / 1000;
          const threshold = Math.max(MIN_SWIPE_THRESHOLD, viewportWidth * 0.14);
          const animation = {
            duration: 220,
            easing: Easing.out(Easing.cubic),
          };

          if (projectedTranslation > threshold && prevPhoto) {
            swipeLocked.value = 1;
            trackX.value = withTiming(0, animation, (finished) => {
              if (finished) runOnJS(commitNavigation)(prevPhoto.id);
            });
          } else if (projectedTranslation < -threshold && nextPhoto) {
            swipeLocked.value = 1;
            trackX.value = withTiming(-viewportWidth * 2, animation, (finished) => {
              if (finished) runOnJS(commitNavigation)(nextPhoto.id);
            });
          } else {
            trackX.value = withTiming(-viewportWidth, {
              duration: 180,
              easing: Easing.out(Easing.cubic),
            });
          }
        }),
    [
      commitNavigation,
      nextPhoto?.id,
      panX,
      panY,
      prevPhoto?.id,
      savedPanX,
      savedPanY,
      savedScale,
      swipeLocked,
      trackX,
      viewportHeight,
      viewportWidth,
    ],
  );

  const pinch = useMemo(
    () =>
      Gesture.Pinch()
        .onUpdate((e) => {
          scale.value = Math.min(MAX_ZOOM, Math.max(0.8, savedScale.value * e.scale));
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
        }),
    [panX, panY, savedPanX, savedPanY, savedScale, scale],
  );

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

  const metadataStyle = useAnimatedStyle(() => ({
    opacity: withTiming(metadataVisible ? 1 : 0, { duration: 220 }),
    transform: [
      { translateY: withTiming(metadataVisible ? 0 : 18, { duration: 220 }) },
    ],
  }));

  const toggleMetadata = useCallback(() => {
    setMetadataVisible((visible) => !visible);
  }, []);

  const tap = useMemo(
    () =>
      Gesture.Tap()
        .maxDuration(250)
        .onEnd(() => {
          runOnJS(toggleMetadata)();
        }),
    [toggleMetadata],
  );

  const isAudioFile = isAudio(activePhoto.ext);
  const isVideoFile = isVideo(activePhoto.ext);
  const swipeGesture = useMemo(
    () =>
      isVideoFile || isAudioFile
        ? Gesture.Simultaneous(pan, tap)
        : Gesture.Simultaneous(pinch, pan, tap),
    [isAudioFile, isVideoFile, pan, pinch, tap],
  );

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
      <View style={[styles.carouselViewport, { width: viewportWidth }]}>
        <Animated.View
          style={[
            styles.carouselTrack,
            { width: viewportWidth * 3 },
            carouselStyle,
          ]}
        >
          <View style={[styles.slidePage, { width: viewportWidth }]}>
            {prevPhoto ? <ProgressiveImage photo={prevPhoto} /> : null}
          </View>
          <Animated.View
            style={[styles.slidePage, { width: viewportWidth }, centerTransformStyle]}
          >
            <ProgressiveImage key={activePhoto.id} photo={activePhoto} />
          </Animated.View>
          <View style={[styles.slidePage, { width: viewportWidth }]}>
            {nextPhoto ? <ProgressiveImage photo={nextPhoto} /> : null}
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

      <Animated.View
        pointerEvents={metadataVisible ? 'auto' : 'none'}
        style={[styles.metaOverlay, metadataStyle]}
      >
        <CompactMeta
          photo={activePhoto}
          bottomInset={insets.bottom}
          onTagPress={handleTagPress}
        />
      </Animated.View>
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
    flex: 1,
    overflow: 'hidden',
  },
  carouselTrack: {
    flexDirection: 'row',
    flex: 1,
  },
  slidePage: {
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
  metaOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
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
