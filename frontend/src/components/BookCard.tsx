import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '../types/book';
import { formatPrice, getSafeImageUrl } from '../utils/format';

interface BookCardProps {
  book: Product;
  onPress: (bookId: number) => void;
}

export function BookCard({ book, onPress }: BookCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const safeImageUrl = getSafeImageUrl(book.image_url);

  useEffect(() => {
    setImageFailed(false);
  }, [book.image_url]);

  const isInStock = book.stock > 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(book.id)}
      accessibilityRole="button"
      accessibilityLabel={book.title}
    >
      <View style={styles.coverWrapper}>
        {safeImageUrl && !imageFailed ? (
          <Image
            source={{ uri: safeImageUrl }}
            style={styles.coverImage}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.coverPlaceholder}>
            <Text style={styles.placeholderLabel}>BOOK</Text>
            <Text style={styles.placeholderSub}>ไม่มีรูปปก</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.category} numberOfLines={1}>
          {book.category_name ?? 'ไม่ระบุหมวดหมู่'}
        </Text>

        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>

        <Text style={styles.author} numberOfLines={1}>
          โดย {book.author}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>{formatPrice(book.price)}</Text>
          <View
            style={[
              styles.stockBadge,
              isInStock ? styles.stockInBadge : styles.stockOutBadge,
            ]}
          >
            <Text
              style={[
                styles.stockText,
                isInStock ? styles.stockInText : styles.stockOutText,
              ]}
            >
              {isInStock ? `คงเหลือ ${book.stock} เล่ม` : 'สินค้าหมด'}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.85,
  },
  coverWrapper: {
    width: 82,
    height: 114,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginRight: 12,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0E7FF',
    padding: 6,
  },
  placeholderLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3730A3',
    letterSpacing: 1,
  },
  placeholderSub: {
    marginTop: 4,
    fontSize: 10,
    color: '#4F46E5',
    textAlign: 'center',
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 21,
  },
  author: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F766E',
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stockInBadge: {
    backgroundColor: '#ECFDF5',
  },
  stockOutBadge: {
    backgroundColor: '#FEF2F2',
  },
  stockText: {
    fontSize: 11,
    fontWeight: '600',
  },
  stockInText: {
    color: '#047857',
  },
  stockOutText: {
    color: '#B91C1C',
  },
});
