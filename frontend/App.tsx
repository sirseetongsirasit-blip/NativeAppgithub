import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BookDetailScreen } from './src/screens/BookDetailScreen';
import { CatalogScreen } from './src/screens/CatalogScreen';

export default function App() {
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (selectedBookId !== null) {
          setSelectedBookId(null);
          return true;
        }
        return false;
      },
    );

    return () => {
      subscription.remove();
    };
  }, [selectedBookId]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {selectedBookId === null ? (
          <CatalogScreen onSelectBook={(bookId) => setSelectedBookId(bookId)} />
        ) : (
          <BookDetailScreen
            bookId={selectedBookId}
            onBack={() => setSelectedBookId(null)}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
