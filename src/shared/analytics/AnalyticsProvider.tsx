import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isBot, isMobileUserAgent, mapReferer } from '../utils/tracking';

interface AnalyticsEvent {
  name: string;
  group?: string;
  data?: Record<string, string | number | boolean>;
}

interface AnalyticsContext {
  uid: string | null;
  logEvent: (event: AnalyticsEvent) => void;
}

interface AnalyticsProviderProps {
  children: ReactNode;
  project?: string;
  baseUrl?: string;
  visitorKey?: string;
  page?: string;
}

const AnalyticsContext = createContext<AnalyticsContext | null>(null);

function visitorId(key: string) {
  let storage: Storage | undefined;
  let storedId: string | null | undefined;
  try {
    storage = window.localStorage;
    storedId = storage.getItem(key);
  } catch {
    // Storage can be unavailable in privacy-restricted contexts.
  }
  if (storedId) return storedId;

  const cookie = document.cookie.split('; ').find((part) => part.startsWith(key + '='));
  const id = cookie?.slice(key.length + 1) || globalThis.crypto?.randomUUID?.();
  if (id) {
    try {
      storage?.setItem(key, id);
    } catch {
      // Keep using the same ID for the current page when storage is unavailable.
    }
  }
  return id;
}

export function AnalyticsProvider({
  children,
  project,
  baseUrl = 'https://y.aram.zone',
  visitorKey = project + '_ID',
  page,
}: AnalyticsProviderProps) {
  const [visitor, setVisitor] = useState<{ key: string; uid: string } | null>(null);
  const initializedVisitor = useRef<typeof visitor>(null);
  const lastPageview = useRef<{ project: string; uid: string; page: string } | null>(null);

  useEffect(() => {
    if (!project || isBot(navigator.userAgent)) return;
    if (initializedVisitor.current?.key !== visitorKey) {
      const uid = visitorId(visitorKey);
      if (uid) initializedVisitor.current = { key: visitorKey, uid };
    }
    setVisitor(initializedVisitor.current);
  }, [project, visitorKey]);

  const uid = project && visitor?.key === visitorKey ? visitor.uid : null;

  const send = useCallback((endpoint: 'pageview' | 'event', fields: object) => {
    void fetch(baseUrl.replace(/\/$/, '') + '/' + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, identifier: uid, ...fields }),
      keepalive: true,
    }).catch(() => {});
  }, [baseUrl, project, uid]);

  useEffect(() => {
    if (!project || !uid || !page) return;
    const previous = lastPageview.current;
    if (previous?.project === project && previous.uid === uid && previous.page === page) return;
    lastPageview.current = { project, uid, page };
    const userAgent = navigator.userAgent;
    send('pageview', {
      page,
      data: {
        userAgent,
        referrer: mapReferer(document.referrer),
        language: navigator.language,
        location: Intl.DateTimeFormat().resolvedOptions().timeZone,
        isMobile: isMobileUserAgent(userAgent),
      },
    });
  }, [project, uid, page, send]);

  return (
    <AnalyticsContext.Provider value={{
      uid,
      logEvent: ({ name, group, data }) => {
        if (uid) send('event', { name, group, data: { ...data, userAgent: navigator.userAgent } });
      },
    }}>
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalyticsContext(): AnalyticsContext {
  const context = useContext(AnalyticsContext);
  if (!context) throw new Error('useAnalyticsContext must be used within an AnalyticsProvider');
  return context;
}
