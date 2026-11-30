import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { delay, getProducts, maybeFail, searchProducts } from './src/api/products';
import { formatPrice } from './src/api/normalize';

export default function App() {
  useEffect(() => {
    let cancelled = false;

    async function verifyFakeApi() {
      const delayStart = Date.now();
      await delay();
      if (cancelled) return;
      console.log('[Phase 1] delay() waited ms:', Date.now() - delayStart);

      let failCount = 0;
      for (let i = 0; i < 14; i++) {
        try {
          maybeFail();
        } catch {
          failCount++;
        }
      }
      console.log(`[Phase 1] maybeFail() failed ${failCount}/14 times`);

      const pageStart = Date.now();
      try {
        const page1 = await getProducts(1);
        if (cancelled) return;
        const ids = page1.items.map((p) => p.id);
        const dupes = ids.filter((id, idx) => ids.indexOf(id) !== idx);
        console.log('[Phase 2] getProducts(1):', {
          ms: Date.now() - pageStart,
          count: page1.items.length,
          hasMore: page1.hasMore,
          missingImages: page1.items.filter((p) => !p.hasImage).length,
          nullPrices: page1.items.filter((p) => p.price === null).length,
          duplicateIdsInPage1: dupes,
          formattedSample: page1.items.slice(0, 5).map((p) => ({
            id: p.id,
            price: formatPrice(p.price),
            hasImage: p.hasImage,
          })),
        });
      } catch (err) {
        console.log('[Phase 1] getProducts(1) simulated failure:', (err as Error).message);
      }

      for (const query of ['m', 'MILK']) {
        const searchStart = Date.now();
        try {
          const results = await searchProducts(query);
          if (cancelled) return;
          console.log(`[Phase 1] searchProducts("${query}"):`, {
            ms: Date.now() - searchStart,
            count: results.length,
            sample: results.slice(0, 3).map((p) => p.name),
          });
        } catch (err) {
          console.log(
            `[Phase 1] searchProducts("${query}") simulated failure:`,
            (err as Error).message,
          );
        }
      }
    }

    verifyFakeApi();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
