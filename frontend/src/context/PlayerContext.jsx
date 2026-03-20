import { createContext, useState, useContext } from 'react';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [streamingUrl, setStreamingUrl] = useState('');

  const togglePlay = () => setIsPlaying(!isPlaying);

  return (
    <PlayerContext.Provider value={{
      isPlaying,
      setIsPlaying,
      togglePlay,
      nowPlaying,
      setNowPlaying,
      streamingUrl,
      setStreamingUrl
    }}>
      {children}
    </PlayerContext.Provider>
  );
};
