import { useEffect, useRef } from "react";

const soundUrls = import.meta.glob("/src/assets/sounds/**/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export const SoundFunctions = {
  PlaySound: (path: string, sound: string) => {
    console.log("Плеер не готов:", path, sound);
  },
  fixedVolumeSound: (path: string, sound: string, volume: number) => {
    console.log("Плеер не готов:", path, sound, volume);
  },
  BackgroundMusic_Start_Game: (path: string, sound: string) => {
    console.log("Плеер не готов:", path, sound);
  },
  BackgroundMusic_Stop_Game: (path: string, sound: string) => {
    console.log("Плеер не готов:", path, sound);
  },
};

export const SoundsPlayer = () => {
  const audioPoolRef = useRef<Record<string, HTMLAudioElement>>({});

  const volume_ref = useRef({
    interface_volume: 1,
    game_background_music_volume: 1,
  });

  // useEffect(() => {
  //   Object.entries(soundUrls).forEach(([name, path]) => {
  //     const audio = new Audio(path);
  //     audio.preload = "auto";
  //     audioPoolRef.current[name] = audio;
  //   });

  //   return () => {
  //     audioPoolRef.current = {};
  //   };
  // }, []);

  useEffect(() => {
    let isCancelled = false;
    const entries = Object.entries(soundUrls);

    const BATCH_SIZE = 5;
    const DELAY_MS = 150;
    let currentIndex = 0;

    const loadNextBatch = () => {
      if (isCancelled || currentIndex >= entries.length) return;

      const batch = entries.slice(currentIndex, currentIndex + BATCH_SIZE);

      batch.forEach(([key, url]) => {
        if (!audioPoolRef.current[key]) {
          const audio = new Audio(url);
          audio.preload = "auto";
          audioPoolRef.current[key] = audio;
        }
      });

      currentIndex += BATCH_SIZE;

      if (currentIndex < entries.length) {
        setTimeout(loadNextBatch, DELAY_MS);
      }
    };

    const startTimer = setTimeout(loadNextBatch, 500);

    return () => {
      isCancelled = true;
      clearTimeout(startTimer);
      audioPoolRef.current = {};
    };
  }, []);

  const getAudio = (path: string, sound: string) => {
    const key = `/src/assets/sounds/${path}/${sound}.mp3`;
    const fileUrl = soundUrls[key];

    if (!fileUrl) {
      console.warn(`Звук ${sound} типа ${path} не найден в предзагрузках.`);
      return;
    }

    if (!audioPoolRef.current[key]) {
      audioPoolRef.current[key] = new Audio(fileUrl);
    }

    return audioPoolRef.current[key];
  };

  useEffect(() => {
    const updateVolume = () => {
      const settings = JSON.parse(localStorage.getItem("settings") || "{}");
      const sounds = settings?.sounds || {};

      try {
        volume_ref.current = {
          interface_volume: sounds.interface_volume ?? 1,
          game_background_music_volume:
            sounds.game_background_music_volume ?? 1,
        };
      } catch {
        volume_ref.current = {
          interface_volume: 1,
          game_background_music_volume: 1,
        };
      }
    };

    updateVolume();

    window.addEventListener("local-storage-volume-update", updateVolume);
    window.addEventListener("storage", updateVolume);

    return () => {
      window.removeEventListener("local-storage-volume-update", updateVolume);
      window.removeEventListener("storage", updateVolume);
    };
  }, []);

  useEffect(() => {
    SoundFunctions.BackgroundMusic_Start_Game = (
      path: string,
      sound: string,
    ) => {
      const audio = getAudio(path, sound);

      if (!audio) {
        console.warn(`Звук ${sound} еще не предзагружен.`);
        return;
      }

      audio.loop = true;
      audio.pause();
      audio.currentTime = 0;
      const finalVolume = Math.max(
        0,
        Math.min(1, 0.22 * volume_ref.current.game_background_music_volume),
      );
      audio.volume = finalVolume;

      audio.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Ошибка звука:", err);
        }
      });
    };

    return () => {
      SoundFunctions.BackgroundMusic_Start_Game = () => {};
    };
  }, []);

  useEffect(() => {
    SoundFunctions.BackgroundMusic_Stop_Game = (
      path: string,
      sound: string,
    ) => {
      const audio = getAudio(path, sound);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };

    return () => {
      SoundFunctions.BackgroundMusic_Stop_Game = () => {};
    };
  }, []);

  useEffect(() => {
    SoundFunctions.PlaySound = (path: string, sound: string) => {
      const audio = getAudio(path, sound);

      if (!audio) {
        console.warn(`Звук ${sound} еще не предзагружен.`);
        return;
      }

      audio.pause();
      audio.currentTime = 0;
      audio.volume = volume_ref.current.interface_volume;

      audio.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Ошибка звука:", err);
        }
      });
    };

    return () => {
      SoundFunctions.PlaySound = () => {};
    };
  }, []);

  useEffect(() => {
    SoundFunctions.fixedVolumeSound = (
      path: string,
      sound: string,
      volume: number,
    ) => {
      const audio = getAudio(path, sound);

      if (!audio) {
        console.warn(`Звук ${sound} типа ${path} не найден в предзагруженном.`);
        return;
      }

      audio.pause();
      audio.currentTime = 0;

      const finalVolume = Math.max(
        0,
        Math.min(1, volume * volume_ref.current.interface_volume),
      );
      audio.volume = finalVolume;

      audio.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Ошибка звука:", err);
        }
      });
    };

    return () => {
      SoundFunctions.fixedVolumeSound = () => {};
    };
  }, []);

  return null;
};
