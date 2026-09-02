import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { PhotoMetadata } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { isAudio, isVideo } from '@/utils/imageFormats';
import { getPhotoCardHeight } from '@/utils/photoGrid';
import { Music, Play } from 'lucide-react-native';

interface FileCardProps {
  photo: PhotoMetadata;
  columnWidth: number;
  onPress: (photo: PhotoMetadata) => void;
}

export function FileCard({ photo, columnWidth, onPress }: FileCardProps) {
  const { colors } = useTheme();
  const thumbnailUrl = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  const isAudioFile = isAudio(photo.ext);
  const isVideoFile = isVideo(photo.ext);
  const cardHeight = getPhotoCardHeight(photo, columnWidth);

  return (
    <Pressable
      onPress={() => onPress(photo)}
      style={({ pressed }) => [
        styles.card,
        {
          width: '100%',
          height: cardHeight,
          backgroundColor: colors.surfaceSecondary,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {isAudioFile ? (
        <View style={[styles.placeholder, { height: cardHeight }]}>
          <Music size={28} color={colors.textSecondary} />
        </View>
      ) : (
        <View style={[styles.imageClip, { height: cardHeight }]}>
          <Image
            recyclingKey={`grid-${photo.id}`}
            source={{ uri: thumbnailUrl }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={120}
          />
        </View>
      )}
      {isVideoFile && (
        <View style={styles.badge}>
          <Play size={12} color="#fff" fill="#fff" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  imageClip: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
});
