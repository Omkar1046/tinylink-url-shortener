export interface Link {
  code: string;
  targetUrl: string;
  totalClicks: number;
  createdAt: string;
  lastClickedAt: string | null;
}

export interface CreateLinkRequest {
  targetUrl: string;
  code?: string;
}

export interface CreateLinkResponse {
  code: string;
  targetUrl: string;
  shortUrl: string;
}

