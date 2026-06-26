import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getDatabase } from "./database";

interface DatabaseContextValue {
  ready: boolean;
  error: string | null;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  ready: false,
  error: null,
});

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDatabase()
      .then(() => setReady(true))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "数据库初始化失败"),
      );
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="font-medium text-destructive">数据库加载失败</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">正在初始化本地数据库…</p>
        </div>
      </div>
    );
  }

  return (
    <DatabaseContext.Provider value={{ ready, error }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  return useContext(DatabaseContext);
}
