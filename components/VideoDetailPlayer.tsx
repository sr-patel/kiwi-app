import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { libraryService } from '@/services/libraryService';

interface VideoDetailPlayerProps {
  photoId: string;
  ext: string;
  name: string;
  codec?: string;
}

export function VideoDetailPlayer({ photoId, ext, name, codec }: VideoDetailPlayerProps) {
  const uri = libraryService.getPhotoFileUrl(photoId, ext, name);
  const posterUrl = libraryService.getPhotoThumbnailUrl(photoId, name);
  const [hasError, setHasError] = useState(false);

  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
    p.play();
  });

  useEffect(() => {
    setHasError(false);
  }, [photoId, uri]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status }) => {
      if (status === 'error') {
        setHasError(true);
      }
    });
    return () => sub.remove();
  }, [player]);

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: posterUrl }}
        style={styles.poster}
        contentFit="contain"
      />
      {hasError ? (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorTitle}>Playback not supported</Text>
          <Text style={styles.errorText}>
            {codec
              ? `This device may not support ${codec.toUpperCase()} in ${ext.toUpperCase()} files.`
              : `This ${ext.toUpperCase()} file could not be played on this device.`}
          </Text>
        </View>
      ) : (
        <VideoView
          style={styles.video}
          player={player}
          contentFit="contain"
          nativeControls
          fullscreenOptions={{ enable: true }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
  },
  poster: {
    ...StyleSheet.absoluteFill,
  },
  video: {
    width: '100%',
    flex: 1,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  errorTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    textAlign: 'center',
  },
});
