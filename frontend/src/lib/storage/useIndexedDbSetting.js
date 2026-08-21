import { useEffect, useState } from 'react';
import { getSetting, setSetting } from './indexedDbStorage';

export const useIndexedDbSetting = (key, initialValue) => {
  const [value, setValue] = useState(initialValue);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSetting = async () => {
      try {
        const storedValue = await getSetting(key, initialValue);
        if (isMounted) setValue(storedValue);
      } catch (error) {
        if (isMounted) setValue(initialValue);
      } finally {
        if (isMounted) setIsReady(true);
      }
    };

    void loadSetting();
    return () => {
      isMounted = false;
    };
  }, [key]);

  useEffect(() => {
    if (!isReady) return;
    void setSetting(key, value);
  }, [isReady, key, value]);

  return [value, setValue, isReady];
};
