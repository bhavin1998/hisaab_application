import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors} from '../theme';

const ToastContext = createContext({show: () => {}});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({children}) {
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState('');
  const [type, setType] = useState('success');
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const timer = useRef(null);

  const show = useCallback(
    (text, kind = 'success') => {
      setMsg(text);
      setType(kind);
      if (timer.current) clearTimeout(timer.current);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
        }),
      ]).start();

      timer.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 220,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 20,
            duration: 220,
            useNativeDriver: true,
          }),
        ]).start();
      }, 2400);
    },
    [opacity, translateY],
  );

  const bar =
    type === 'error'
      ? {bg: colors.redDim, border: colors.red, icon: '✕'}
      : type === 'info'
      ? {bg: colors.cardAlt, border: colors.accent, icon: 'ℹ'}
      : {bg: colors.greenDim, border: colors.green, icon: '✓'};

  return (
    <ToastContext.Provider value={{show}}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.wrap,
          {bottom: insets.bottom + 78, opacity, transform: [{translateY}]},
        ]}>
        {msg ? (
          <View style={[styles.toast, {backgroundColor: bar.bg, borderColor: bar.border}]}>
            <Text style={[styles.icon, {color: bar.border}]}>{bar.icon}</Text>
            <Text style={styles.text} numberOfLines={2}>
              {msg}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    maxWidth: 440,
    width: '100%',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
  },
  icon: {fontSize: 16, fontWeight: '800', marginRight: 10},
  text: {color: colors.text, fontSize: 14, flex: 1, fontWeight: '600'},
});
