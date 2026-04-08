import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** Extra bottom inset when keyboard is visible (helps ScrollView on Android / web). */
export function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const show = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hide = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const subShow = Keyboard.addListener(show, (e) => {
      setInset(e.endCoordinates?.height ?? 0);
    });
    const subHide = Keyboard.addListener(hide, () => setInset(0));

    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  return inset;
}
