import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type ContentResponse } from "./api";
import type { ContentBundle, ContentKind } from "../shared/schema";

interface Store {
  data: ContentResponse | null;
  loadError: string | null;
  reload: () => Promise<void>;
  save: <K extends ContentKind>(kind: K, value: ContentBundle[K]) => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

// 초안 콘텐츠 전체를 한 번 불러와 모든 화면이 함께 씀. 저장하면 서버 값으로 다시 불러옴(변경 요약 갱신)
export function ContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ContentResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await api.content());
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "불러오지 못했어요");
    }
  }, []);

  const save = useCallback(
    async <K extends ContentKind>(kind: K, value: ContentBundle[K]) => {
      await api.save(kind, value);
      await reload();
    },
    [reload],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return <Ctx.Provider value={{ data, loadError, reload, save }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("ContentProvider 밖에서 사용됨");
  return s;
}
