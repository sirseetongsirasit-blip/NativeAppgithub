import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BookCard } from '../components/BookCard';
import {
  fetchCategories,
  fetchProducts,
  isAbortError,
} from '../services/api';
import type { Category, Product } from '../types/book';

interface CatalogScreenProps {
  onSelectBook: (bookId: number) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

export function CatalogScreen({ onSelectBook }: CatalogScreenProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const productsAbortRef = useRef<AbortController | null>(null);
  const productsRequestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadCategories = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await fetchCategories(signal);
      setCategories(data);
    } catch (err) {
      if (isAbortError(err)) {
        return;
      }
      // Keep catalog usable even if category list fails independently.
    }
  }, []);

  const loadProducts = useCallback(
    async (
      query: string,
      categoryId: number | null,
      mode: 'initial' | 'refresh',
    ) => {
      productsAbortRef.current?.abort();
      const controller = new AbortController();
      productsAbortRef.current = controller;

      const requestId = productsRequestIdRef.current + 1;
      productsRequestIdRef.current = requestId;

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await fetchProducts({
          q: query,
          categoryId,
          signal: controller.signal,
        });

        if (requestId !== productsRequestIdRef.current) {
          return;
        }
        setProducts(data);
      } catch (err) {
        if (isAbortError(err) || requestId !== productsRequestIdRef.current) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'เกิดข้อผิดพลาดในการโหลดรายการหนังสือ';
        setErrorMessage(message);
      } finally {
        if (requestId === productsRequestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadCategories(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadCategories]);

  useEffect(() => {
    void loadProducts(debouncedQuery, selectedCategoryId, 'initial');

    return () => {
      productsAbortRef.current?.abort();
    };
  }, [debouncedQuery, selectedCategoryId, loadProducts]);

  const handleRefresh = useCallback(() => {
    void loadCategories();
    void loadProducts(debouncedQuery, selectedCategoryId, 'refresh');
  }, [debouncedQuery, selectedCategoryId, loadCategories, loadProducts]);

  const handleRetry = useCallback(() => {
    if (categories.length === 0) {
      void loadCategories();
    }
    void loadProducts(debouncedQuery, selectedCategoryId, 'initial');
  }, [
    categories.length,
    debouncedQuery,
    selectedCategoryId,
    loadCategories,
    loadProducts,
  ]);

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.helperText}>กำลังโหลดรายการหนังสือ...</Text>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.errorTitle}>โหลดรายการหนังสือไม่สำเร็จ</Text>
          <Text style={styles.errorBody}>{errorMessage}</Text>
          <Pressable style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>ลองใหม่</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.centerBox}>
        <Text style={styles.emptyTitle}>ไม่พบหนังสือที่ตรงกับเงื่อนไข</Text>
        <Text style={styles.helperText}>
          ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่อื่น
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ร้านขายหนังสือเล่ม</Text>
        <Text style={styles.headerSubtitle}>
          ค้นหาหนังสือเล่มคุณภาพพร้อมส่ง
        </Text>

        <View style={styles.searchRow}>
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="ค้นหาชื่อหนังสือ ผู้แต่ง สำนักพิมพ์ หรือ ISBN"
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          {searchInput.length > 0 && (
            <Pressable
              style={styles.clearButton}
              onPress={() => setSearchInput('')}
            >
              <Text style={styles.clearButtonText}>ล้าง</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.categoryScroll}
        >
          <Pressable
            style={[
              styles.categoryChip,
              selectedCategoryId === null && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategoryId(null)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategoryId === null && styles.categoryChipTextActive,
              ]}
            >
              ทั้งหมด
            </Text>
          </Pressable>

          {categories.map((category) => {
            const isActive = selectedCategoryId === category.id;
            return (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryChip,
                  isActive && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategoryId(category.id)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isActive && styles.categoryChipTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={errorMessage ? [] : products}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <BookCard book={item} onPress={onSelectBook} />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#2563EB']}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  searchInput: {
    flex: 1,
    height: 42,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  clearButton: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  categoryScroll: {
    paddingTop: 12,
    paddingBottom: 2,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  helperText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B91C1C',
    textAlign: 'center',
  },
  errorBody: {
    marginTop: 6,
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
