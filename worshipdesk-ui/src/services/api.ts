import axios from "axios";
import type { Song, RecognitionResult } from "../types";

const api = axios.create({
  baseURL: "http://localhost:3000",
  timeout: 15000,
});

// Songs
export const searchSongs = (q: string) =>
  api.get<Song[]>(`/songs/search?q=${encodeURIComponent(q)}`);

export const getSongLyrics = (id: number) =>
  api.get<{ lyrics: string }>(`/songs/${id}/lyrics`);

export const createSong = (data: Partial<Song>) =>
  api.post<Song>("/songs", data);

// Recognition
export const identifySong = (blob: Blob) => {
  const form = new FormData();
  form.append("audio", blob, "recording.webm");
  return api.post<RecognitionResult[]>("/recognition/identify", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
