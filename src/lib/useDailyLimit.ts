import { useState, useEffect } from "react";

const LIMIT = 5;

export function useDailyLimit() {
  const [count, setCount] = useState<number>(() => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const dataStr = localStorage.getItem("grax_limit");
      if (dataStr) {
        const data = JSON.parse(dataStr);
        if (data.date === today) {
          return data.count;
        }
      }
    } catch (e) {
      // ignore
    }
    return 0; // fallback
  });

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem("grax_limit", JSON.stringify({ date: today, count }));
  }, [count]);

  const increment = () => {
    setCount((c) => c + 1);
  };

  return { count, limit: LIMIT, increment, canGenerate: count < LIMIT };
}
