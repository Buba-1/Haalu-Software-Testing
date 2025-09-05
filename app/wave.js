import React, { useEffect } from "react";
import { View, Dimensions, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * WavyShape Component
 *
 * Props:
 *  - color: stroke color of the wave (default: '#6c63ff')
 *  - strokeWidth: thickness of the wave line (default: 2)
 *  - amplitude: height of the wave peaks (default: 10)
 *  - frequency: number of wave cycles across the width (default: 2)
 *  - duration: time in ms for one full wave cycle (default: 3000)
 */
const WavyShape = ({
  color = "lightgrey",
  strokeWidth = 2,
  amplitude = 10,
  frequency = 2,
  duration = 3000,
}) => {
  const phase = useSharedValue(0);

  useEffect(() => {
    phase.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [duration]);

  const animatedProps = useAnimatedProps(() => {
    const baseline = 25;
    const segments = 60;
    const dx = width / segments;
    let d = `M0,${baseline}`;

    for (let i = 1; i <= segments; i++) {
      const x = i * dx;
      const y =
        baseline +
        amplitude *
          Math.sin((frequency * 2 * Math.PI * x) / width + phase.value);
      d += ` L${x.toFixed(2)},${y.toFixed(2)}`;
    }

    return { d };
  });

  return (
    <View style={styles.container}>
      <Svg width={width} height={50}>
        <AnimatedPath
          animatedProps={animatedProps}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
        />
      </Svg>
      <Svg width={width} height={50}>
        <AnimatedPath
          animatedProps={animatedProps}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
        />
      </Svg>
    </View>
  );
};

export default WavyShape;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
});
