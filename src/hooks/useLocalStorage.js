import { useEffect, useState } from 'react';

// useState와 같지만, 값이 LocalStorage에 자동으로 저장됩니다.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 저장 공간이 부족하거나 막혀 있으면 조용히 넘어갑니다.
    }
  }, [key, value]);

  return [value, setValue];
}
