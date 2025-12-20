import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const AnimatedView = Animated.createAnimatedComponent(View);

interface MascotProps {
    mood?: 'happy' | 'excited' | 'winking' | 'thinking' | 'confused' | 'calculating'; 
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    talking?: boolean;
}

export const CoinlyMascot = ({ mood = 'happy', size = 'md', talking = false }: MascotProps) => {
    const sizes = { xs: 32, sm: 40, md: 96, lg: 160, xl: 220 };
    const pxSize = sizes[size];

    // Animation
    const translateY = useSharedValue(0);

    useEffect(() => {
        if (talking) {
            // Rebond rapide quand il parle
            translateY.value = withRepeat(
                withTiming(-6, { duration: 150, easing: Easing.inOut(Easing.quad) }),
                -1,
                true
            );
        } else {
            // Flottement lent sinon
            translateY.value = withRepeat(
                withTiming(-10, { duration: 2000, easing: Easing.inOut(Easing.quad) }),
                -1,
                true
            );
        }
    }, [talking]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    return (
        <AnimatedView style={[{ width: pxSize, height: pxSize }, animatedStyle]}>
            <Svg viewBox="0 0 100 100" width="100%" height="100%">
                {/* Corps Jaune */}
                <Circle cx="50" cy="50" r="48" fill="#FFD700" stroke="#DAA520" strokeWidth="4" />
                <Circle cx="50" cy="50" r="40" fill="none" stroke="#F4C430" strokeWidth="2" strokeDasharray="5,5" />

                {/* Reflet blanc */}
                <Path d="M25 25 Q 50 10 75 25" stroke="rgba(255,255,255,0.6)" strokeWidth="5" fill="none" strokeLinecap="round" />

                {/* Yeux et Bouche selon l'humeur */}
                {mood === 'happy' && (
                    <>
                        <Circle cx="35" cy="45" r="5" fill="#333" />
                        <Circle cx="65" cy="45" r="5" fill="#333" />
                        <Path d="M30 60 Q 50 75 70 60" fill="none" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                        <Circle cx="25" cy="55" r="3" fill="#FF6B6B" opacity="0.6" />
                        <Circle cx="75" cy="55" r="3" fill="#FF6B6B" opacity="0.6" />
                    </>
                )}

                {mood === 'excited' && (
                    <>
                        <Path d="M30 45 L40 45" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                        <Path d="M60 45 L70 45" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                        <Path d="M30 60 Q 50 80 70 60" fill="#333" />
                        <Circle cx="25" cy="55" r="4" fill="#FF6B6B" opacity="0.8" />
                        <Circle cx="75" cy="55" r="4" fill="#FF6B6B" opacity="0.8" />
                    </>
                )}

                {mood === 'winking' && (
                    <>
                        <Circle cx="35" cy="45" r="5" fill="#333" />
                        <Path d="M60 45 L70 45" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                        <Path d="M30 60 Q 50 75 70 60" fill="none" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                    </>
                )}

                {mood === 'thinking' && (
                    <>
                        <Circle cx="35" cy="45" r="5" fill="#333" />
                        <Rect x="60" y="42" width="10" height="4" fill="#333" />
                        <Path d="M40 65 Q 50 65 60 65" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                    </>
                )}

                {mood === 'confused' && (
                    <>
                        <Circle cx="35" cy="45" r="5" fill="#333" />
                        <Rect x="60" y="43" width="10" height="4" fill="#333" rx="2" />
                        <Path d="M35 65 Q 45 60 55 65 T 75 65" fill="none" stroke="#333" strokeWidth="3" strokeLinecap="round" />
                        <Path d="M85 35 Q 80 35 85 25 Q 90 35 85 35" fill="#4FD1C5" opacity="0.6" />
                    </>
                )}
                
                {mood === 'calculating' && (
                    <>
                        <Rect x="30" y="42" width="10" height="4" fill="#333" rx="2" />
                        <Rect x="60" y="42" width="10" height="4" fill="#333" rx="2" />
                        <Path d="M35 65 H 65" stroke="#333" strokeWidth="4" strokeLinecap="round" />
                        <Path d="M30 35 L45 30" stroke="#333" strokeWidth="3" strokeLinecap="round" />
                        <Path d="M55 30 L70 35" stroke="#333" strokeWidth="3" strokeLinecap="round" />
                    </>
                )}
            </Svg>
        </AnimatedView>
    );
};