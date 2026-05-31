import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PhotoMetadata } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { isAudio, isVideo } from '@/utils/imageFormats';
import { Music, Play } from 'lucide-react-native';

interface FileCardProps {
  photo: PhotoMetadata;
  size: number;
  onPress: (photo: PhotoMetadata) => void;
}

export function FileCard({ photo, size, onPress }: FileCardProps) {
  const { colors } = useTheme();
  const thumbnailUrl = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  const isAudioFile = isAudio(photo.ext);
  const isVideoFile = isVideo(photo.ext);

  return (
    <Pressable
      onPress={() => onPress(photo)}
      style={({ pressed }) => [
        styles.card,
        {
          width: size,
          height: size,
          backgroundColor: colors.surfaceSecondary,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {isAudioFile ? (
        <View style={styles.placeholder}>
          <Music size={28} color={colors.textSecondary} />
        </View>
      ) : (
        <Image
          source={{ uri: thumbnailUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      )}
      {isVideoFile && (
        <View style={styles.badge}>
          <Play size={12} color="#fff" fill="#fff" />
        </View>
      )}
      <View style={styles.label}>
        <Text numberOfLines={1} style={styles.labelText}>
          {photo.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    overflow: 'hidden',
    margin: 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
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
  label: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  labelText: {
    color: '#fff',
    fontSize: 10,
  },
});
