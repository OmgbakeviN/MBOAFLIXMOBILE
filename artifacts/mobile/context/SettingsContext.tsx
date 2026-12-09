import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

interface StoredSettings {
  autoplayVideos: boolean;
  preferCaptions: boolean;
  dataSaver: boolean;
}

interface SettingsContextValue
  extends StoredSettings {
  isReady: boolean;
  setDataSaver: (value: boolean) => Promise<void>;
  setAutoplayVideos: (
    value: boolean
  ) => Promise<void>;
  setPreferCaptions: (
    value: boolean
  ) => Promise<void>;
  resetPlaybackSettings: () => Promise<void>;
}

const STORAGE_KEY =
  '@mboa_flix_settings';

const DEFAULT_SETTINGS: StoredSettings = {
  autoplayVideos: false,
  preferCaptions: false,
  dataSaver: false,
};

const SettingsContext =
  createContext<
    SettingsContextValue | undefined
  >(undefined);

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] =
    useState<StoredSettings>(
      DEFAULT_SETTINGS
    );

  const current = useRef(DEFAULT_SETTINGS);
  const writes = useRef<Promise<void>>(Promise.resolve());

  const [isReady, setIsReady] =
    useState(false);

  useEffect(() => {
    const restore = async () => {
      try {
        const stored =
          await AsyncStorage.getItem(
            STORAGE_KEY
          );

        if (stored) {
          const parsed = JSON.parse(
            stored
          ) as Partial<StoredSettings>;

          const restored = {
            autoplayVideos:
              typeof parsed.autoplayVideos ===
              'boolean'
                ? parsed.autoplayVideos
                : DEFAULT_SETTINGS.autoplayVideos,
            preferCaptions:
              typeof parsed.preferCaptions ===
              'boolean'
                ? parsed.preferCaptions
                : DEFAULT_SETTINGS.preferCaptions,
            dataSaver: parsed.dataSaver === true,
          };
          current.current = restored;
          setSettings(restored);
        }
      } catch (error) {
        console.warn(
          'Unable to restore MBOA FLIX settings.',
          error
        );
      } finally {
        setIsReady(true);
      }
    };

    restore();
  }, []);

  const persist = async (patch: Partial<StoredSettings>) => {
    const next = { ...current.current, ...patch };
    current.current = next;
    setSettings(next);
    writes.current = writes.current.then(async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        console.warn('Unable to persist MBOA FLIX settings.', error);
      }
    });
    await writes.current;
  };

  const setAutoplayVideos = async (value: boolean) => {
    if (value && current.current.dataSaver) return;
    await persist({ autoplayVideos: value });
  };
  const setPreferCaptions = async (value: boolean) => {
    await persist({ preferCaptions: value });
  };
  const setDataSaver = async (value: boolean) => {
    await persist({ dataSaver: value });
  };
  const resetPlaybackSettings = async () => {
    await persist({ autoplayVideos: DEFAULT_SETTINGS.autoplayVideos,
      preferCaptions: DEFAULT_SETTINGS.preferCaptions });
  };

  const value = useMemo(
    () => ({
      ...settings,
      autoplayVideos: settings.autoplayVideos && !settings.dataSaver,
      isReady,
      setDataSaver,
      setAutoplayVideos,
      setPreferCaptions,
      resetPlaybackSettings,
    }),
    [settings, isReady]
  );

  return (
    <SettingsContext.Provider
      value={value}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context =
    useContext(SettingsContext);

  if (!context) {
    throw new Error(
      'useSettings must be used inside SettingsProvider.'
    );
  }

  return context;
}
