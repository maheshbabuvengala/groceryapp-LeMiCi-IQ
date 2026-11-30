import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CartScreen } from './src/screens/CartScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { ProductListScreen } from './src/screens/ProductListScreen';
import type { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function HeaderCartButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Open cart"
      style={({ pressed }) => [styles.cartButton, pressed && styles.cartButtonPressed]}
    >
      <Text style={styles.cartButtonText}>Cart</Text>
    </Pressable>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          initialRouteName="ProductList"
          screenOptions={{
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerTintColor: '#0F172A',
            headerTitleStyle: { fontWeight: '600' },
          }}
        >
          <Stack.Screen
            name="ProductList"
            component={ProductListScreen}
            options={({ navigation }) => ({
              title: 'Groceries',
              headerRight: () => (
                <HeaderCartButton onPress={() => navigation.navigate('Cart')} />
              ),
            })}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ title: 'Product Details' }}
          />
          <Stack.Screen
            name="Cart"
            component={CartScreen}
            options={{ title: 'Cart' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  cartButton: {
    backgroundColor: '#ECFDF5',
    borderColor: '#166534',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cartButtonPressed: {
    opacity: 0.75,
  },
  cartButtonText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '600',
  },
});
