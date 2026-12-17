import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ApiError,
  fetchProductById,
  isAbortError,
} from '../services/api';
import type { Product } from '../types/book';
import { formatPrice, getSafeImageUrl } from '../utils/format';

interface BookDetailScreenProps {
  bookId: number;
  onBack: () => void;
}

export function BookDetailScreen({ bookId, onBack }: BookDetailScreenProps) {
  const [book, setBook] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNotFoundOrBadRequest, setIsNotFoundOrBadRequest] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const loadBook = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setIsLoading(true);
    setErrorMessage(null);
    setIsNotFoundOrBadRequest(false);
    setImageFailed(false);

    try {
      const data = await fetchProductById(bookId, controller.signal);
      if (requestId !== requestIdRef.current) {
        return;
      }
      setBook(data);
    } catch (err) {
      if (isAbortError(err) || requestId !== requestIdRef.current) {
        return;
      }
      if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
        setIsNotFoundOrBadRequest(true);
        setErrorMessage(
          'ไม่พบข้อมูลหนังสือที่ต้องการ หรือรหัสหนังสือไม่ถูกต้อง',
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'เกิดข้อผิดพลาดในการโหลดรายละเอียดหนังสือ',
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [bookId]);

  useEffect(() => {
    void loadBook();

    return () => {
      abortRef.current?.abort();
    };
  }, [loadBook]);

  const safeImageUrl = getSafeImageUrl(book?.image_url ?? null);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>← กลับหน้ารายการ</Text>
        </Pressable>
        <Text style={styles.topBarTitle}>รายละเอียดหนังสือ</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.helperText}>กำลังโหลดรายละเอียดหนังสือ...</Text>
        </View>
      ) : errorMessage || !book ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorTitle}>ไม่สามารถแสดงข้อมูลหนังสือได้</Text>
          <Text style={styles.errorBody}>
            {errorMessage ?? 'ไม่พบข้อมูลหนังสือ'}
          </Text>
          <View style={styles.errorActions}>
            {!isNotFoundOrBadRequest && (
              <Pressable style={styles.retryButton} onPress={() => void loadBook()}>
                <Text style={styles.retryButtonText}>ลองใหม่</Text>
              </Pressable>
            )}
            <Pressable style={styles.backCatalogButton} onPress={onBack}>
              <Text style={styles.backCatalogButtonText}>กลับ Catalog</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.coverBox}>
            {safeImageUrl && !imageFailed ? (
              <Image
                source={{ uri: safeImageUrl }}
                style={styles.coverImage}
                resizeMode="cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Text style={styles.placeholderLabel}>PHYSICAL BOOK</Text>
                <Text style={styles.placeholderSub}>ไม่มีรูปปกหนังสือ</Text>
              </View>
            )}
          </View>

          <Text style={styles.category}>
            {book.category_name ?? 'ไม่ระบุหมวดหมู่'}
          </Text>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>ผู้แต่ง: {book.author}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(book.price)}</Text>
            <View
              style={[
                styles.stockBadge,
                book.stock > 0 ? styles.stockInBadge : styles.stockOutBadge,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  book.stock > 0 ? styles.stockInText : styles.stockOutText,
                ]}
              >
                {book.stock > 0 ? `มีสินค้า ${book.stock} เล่ม` : 'สินค้าหมด'}
              </Text>
            </View>
          </View>

          <View style={styles.metaCard}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>สำนักพิมพ์</Text>
              <Text style={styles.metaValue}>
                {book.publisher ?? 'ไม่ระบุสำนักพิมพ์'}
              </Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>ISBN</Text>
              <Text style={styles.metaValue}>
                {book.isbn ?? 'ไม่ระบุ ISBN'}
              </Text>
            </View>
          </View>

          <View style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>รายละเอียดหนังสือ</Text>
            <Text style={styles.descriptionText}>
              {book.description ?? 'ไม่มีคำอธิบายเพิ่มเติม'}
            </Text>
          </View>

          <View style={styles.cartActionBox}>
            <Pressable style={styles.disabledCartButton} disabled>
              <Text style={styles.disabledCartButtonText}>เพิ่มลงตะกร้า</Text>
            </Pressable>
            <Text style={styles.phaseNote}>พร้อมใช้ใน Phase 3</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  helperText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#B91C1C',
    textAlign: 'center',
  },
  errorBody: {
    marginTop: 8,
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 12,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  backCatalogButton: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backCatalogButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  coverBox: {
    alignSelf: 'center',
    width: 170,
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E0E7FF',
    marginBottom: 18,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  placeholderLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3730A3',
    letterSpacing: 1,
  },
  placeholderSub: {
    marginTop: 6,
    fontSize: 12,
    color: '#4F46E5',
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  title: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 29,
  },
  author: {
    marginTop: 6,
    fontSize: 15,
    color: '#4B5563',
  },
  priceRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F766E',
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stockInBadge: {
    backgroundColor: '#ECFDF5',
  },
  stockOutBadge: {
    backgroundColor: '#FEF2F2',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  stockInText: {
    color: '#047857',
  },
  stockOutText: {
    color: '#B91C1C',
  },
  metaCard: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  metaDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  metaLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  descriptionCard: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 21,
  },
  cartActionBox: {
    marginTop: 20,
    alignItems: 'center',
  },
  disabledCartButton: {
    width: '100%',
    backgroundColor: '#D1D5DB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledCartButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B7280',
  },
  phaseNote: {
    marginTop: 6,
    fontSize: 12,
    color: '#6B7280',
  },
});
