import axios from "axios";
import type { Song } from "../types";

const api = axios.create({
  baseURL: "http://localhost:3000",
  timeout: 15000,
});

export default api;

// Songs
export const getAllSongs = () => api.get<Song[]>("/songs/all");

export const searchSongs = (q: string) =>
  api.get<Song[]>(`/songs/search?q=${encodeURIComponent(q)}`);

export const getSong = (id: number) => api.get<Song>(`/songs/${id}`);

export const getSongLyrics = (id: number) =>
  api.get<{ lyrics: string }>(`/songs/${id}/lyrics`);

export const createSong = (data: Partial<Song>) =>
  api.post<Song>("/songs", data);

export const updateSong = (id: number, data: Partial<Song>) =>
  api.patch<Song>(`/songs/${id}`, data);

export const fetchLyrics = (title: string, artist: string) =>
  api.get<{
    candidates: {
      title: string;
      artist: string;
      lyrics: string;
      source: string;
    }[];
    found: boolean;
  }>(
    `/lyrics/fetch?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`,
  );

export const deleteSong = (id: number) =>
  api.delete<{ message: string }>(`/songs/${id}`);

// Recognition
export const identifySong = (blob: Blob) => {
  const form = new FormData();
  form.append("audio", blob, "recording.webm");
  return api.post<{ title: string; artist: string; score: number }[]>(
    "/recognition/identify",
    form,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
};
