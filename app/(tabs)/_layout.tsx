import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Map, TrendingUp, User } from 'lucide-react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

const FloatingTabBar = ({ state, descriptors, navigation }: any) => {
  return (
    <View style={styles.container}>
      <View style={styles.dock}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // Icon Mapping
          let IconComponent;
          if (route.name === 'index') IconComponent = Home;
          else if (route.name === 'quests') IconComponent = Map;
          else if (route.name === 'calculator') IconComponent = TrendingUp;
          else if (route.name === 'profile') IconComponent = User;
          else IconComponent = Home;

          const activeColor = "#FFC800"; // Jaune Or
          const inactiveColor = "#94A3B8"; // Gris

          return (
            <TouchableOpacity
              key={index}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.tabItem}
              activeOpacity={0.8}
            >
              <Animated.View style={[
                  isFocused ? { transform: [{ scale: 1.2 }] } : { transform: [{ scale: 1 }] }
              ]}>
                <IconComponent 
                  size={28} 
                  color={isFocused ? activeColor : inactiveColor} 
                  strokeWidth={isFocused ? 3 : 2.5}
                />
              </Animated.View>
              
              {/* Dot Indicator */}
              {isFocused && (
                <View style={[styles.dot, { backgroundColor: activeColor }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneContainerStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Accueil" }} />
      <Tabs.Screen name="quests" options={{ title: "Quêtes" }} />
      <Tabs.Screen name="calculator" options={{ title: "Simulateur" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 25,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  dock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 30,
    height: 70,
    paddingHorizontal: 25,
    width: '100%',
    // Shadow
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    width: 50,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4,
    position: 'absolute',
    bottom: 12,
  }
});
