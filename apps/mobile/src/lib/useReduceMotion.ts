import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Whether the reader asked the system for less motion, kept current while mounted. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let live = true;
    void (async () => {
      const on = await AccessibilityInfo.isReduceMotionEnabled();
      if (live) setReduce(on);
    })();
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);

  return reduce;
}
