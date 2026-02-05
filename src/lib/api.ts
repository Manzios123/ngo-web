const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8787'

export interface ApiError {
  error: string
  details?: any
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include', // Always include cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    let error: ApiError
    try {
      error = await response.json()
    } catch {
      error = { error: `HTTP ${response.status}: ${response.statusText}` }
    }
    throw error
  }

  // For 204 No Content responses
  if (response.status === 204) {
    return {} as T
  }

  return response.json()
}

// Auth API
export const authApi = {
  login: (email: string, password: string) => 
    apiFetch<{ user: any; message?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  
  logout: () => 
    apiFetch<{ message: string }>('/auth/logout', {
      method: 'POST',
    }),
  
  getMe: () => 
    apiFetch<{ user: any }>('/auth/me'),
}

// News API
export const newsApi = {
  getNewsList: (status?: 'draft' | 'in_review' | 'published') => 
    apiFetch<{ news_posts: any[] }>(`/news_posts${status ? `?status=${status}` : ''}`),
  
  getNewsPost: (id: string) => 
    apiFetch<any>(`/news_posts/${id}`),
  
  createNews: (data: any) => 
    apiFetch<any>('/news_posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  updateNews: (id: string, data: any) => 
    apiFetch<any>(`/news_posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  
  submitReview: (id: string) => 
    apiFetch<any>(`/news_posts/${id}/submit-review`, {
      method: 'POST',
    }),
  
  publishNews: (id: string) => 
    apiFetch<any>(`/news_posts/${id}/publish`, {
      method: 'POST',
    }),
  
  unpublishNews: (id: string) => 
    apiFetch<any>(`/news_posts/${id}/unpublish`, {
      method: 'POST',
    }),
}

// Public API
export const publicApi = {
  getPublicNews: () => 
    apiFetch<{ news_posts: any[] }>('/public/news'),
  
  getPublicNewsBySlug: (slug: string) => 
    apiFetch<any>(`/public/news/${slug}`),
}