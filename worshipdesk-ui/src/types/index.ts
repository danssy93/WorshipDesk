export interface Song {
  id: number;
  title: string;
  artist: string;
  composer?: string;
  alternativeTitles?: string;
  lyrics: string;
  copyrightStatus:
    | "public-domain"
    | "licensed"
    | "permission-granted"
    | "unknown";
  lyricsSource?: string;
  lyricsSourceUrl?: string;
  language?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecognitionResult {
  title: string;
  artist: string;
  score: number;
  matched?: Song;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
