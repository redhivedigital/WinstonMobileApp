import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface WePlayLogoProps {
  size?: number;
  color?: string;
}

export function WePlayLogo({ size = 120, color = 'white' }: WePlayLogoProps) {
  const logoSize = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const textSize = {
    fontSize: size * 0.25,
  };

  const subtextSize = {
    fontSize: size * 0.08,
  };

  return (
    <View style={[styles.container, logoSize, { borderColor: color }]}>
      <Text style={[styles.mainText, textSize, { color }]}>We</Text>
      <Text style={[styles.mainText, textSize, { color }]}>PLAY</Text>
      <Text style={[styles.topText, subtextSize, { color }]}>Winston-Salem Recreation & Parks</Text>
      <Text style={[styles.bottomText, subtextSize, { color }]}>We Provide Leisure All Year</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mainText: {
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: undefined,
  },
  topText: {
    position: 'absolute',
    top: 8,
    textAlign: 'center',
    fontWeight: '600',
    width: '90%',
  },
  bottomText: {
    position: 'absolute',
    bottom: 8,
    textAlign: 'center',
    fontWeight: '600',
    width: '90%',
  },
});