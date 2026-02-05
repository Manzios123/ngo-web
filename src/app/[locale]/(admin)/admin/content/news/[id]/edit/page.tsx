'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { newsApi, authApi } from '@/lib/api'

interface NewsPost {
  id: string
  slug: string
  status: 'draft' | 'in_review' | 'published'
  title_en: string
  title_fr?: string
  title_rw?: string
  excerpt_en?: string
  excerpt_fr?: string
  excerpt_rw?: string
  body_en: string
  body_fr?: string
  body_rw?: string
  published_date?: string
  published_at?: string
  created_by_email?: string
  updated_by_email?: string
  created_at: string
  updated_at: string
}

interface User {
  role: 'admin' | 'editor'
  email: string
}

export default function EditNewsPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState<User | null>(null)
  
  const [post, setPost] = useState<NewsPost | null>(null)
  
  const [formData, setFormData] = useState({
    title_en: '',
    title_fr: '',
    title_rw: '',
    excerpt_en: '',
    excerpt_fr: '',
    excerpt_rw: '',
    body_en: '',
    body_fr: '',
    body_rw: '',
    published_date: '',
    slug: '',
  })

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      // Load user info
      const { user: userData } = await authApi.getMe()
      setUser(userData)
      
      // Load news post
      const postData = await newsApi.getNewsPost(id)
      setPost(postData)
      
      setFormData({
        title_en: postData.title_en || '',
        title_fr: postData.title_fr || '',
        title_rw: postData.title_rw || '',
        excerpt_en: postData.excerpt_en || '',
        excerpt_fr: postData.excerpt_fr || '',
        excerpt_rw: postData.excerpt_rw || '',
        body_en: postData.body_en || '',
        body_fr: postData.body_fr || '',
        body_rw: postData.body_rw || '',
        published_date: postData.published_date || '',
        slug: postData.slug || '',
      })
    } catch (err: any) {
      if (err.error?.includes('Not authenticated') || err.error?.includes('Invalid or expired')) {
        router.push('/admin/login')
      } else {
        setError('Failed to load news post')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      // Clean empty string fields to null
      const cleanedData = Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [
          key, 
          value.trim() === '' ? undefined : value
        ])
      )

      await newsApi.updateNews(id, cleanedData)
      setSuccess('Changes saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.error || 'Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleSubmitReview = async () => {
    if (!confirm('Submit this post for review?')) return

    try {
      await newsApi.submitReview(id)
      alert('Post submitted for review successfully')
      loadData() // Reload to update status
    } catch (err: any) {
      alert(err.error || 'Failed to submit for review')
    }
  }

  const handlePublish = async () => {
    if (!confirm('Publish this post?')) return

    try {
      await newsApi.publishNews(id)
      alert('Post published successfully')
      loadData() // Reload to update status
    } catch (err: any) {
      alert(err.error || 'Failed to publish')
    }
  }

  const handleUnpublish = async () => {
    if (!confirm('Unpublish this post?')) return

    try {
      await newsApi.unpublishNews(id)
      alert('Post unpublished successfully')
      loadData() // Reload to update status
    } catch (err: any) {
      alert(err.error || 'Failed to unpublish')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">News Post Not Found</h1>
        <button
          onClick={() => router.push('/admin/content/news')}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Back to News List
        </button>
      </div>
    )
  }

  const isAdmin = user?.role === 'admin'
  const isOwner = post.created_by_email === user?.email

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Edit News Post</h1>
          <div className="flex items-center space-x-4 mt-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              post.status === 'draft' ? 'bg-gray-100 text-gray-800' :
              post.status === 'in_review' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              Status: {post.status}
            </span>
            {post.published_at && (
              <span className="text-sm text-gray-500">
                Published: {new Date(post.published_at).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex space-x-3">
          {success && (
            <span className="px-3 py-1 bg-green-50 text-green-700 rounded text-sm">
              {success}
            </span>
          )}
          
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mb-8 p-4 bg-gray-50 rounded-lg">
        <div className="flex flex-wrap gap-3">
          {post.status === 'draft' && (
            <button
              onClick={handleSubmitReview}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
            >
              Submit for Review
            </button>
          )}
          
          {post.status === 'in_review' && isAdmin && (
            <button
              onClick={handlePublish}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Publish
            </button>
          )}
          
          {post.status === 'published' && isAdmin && (
            <button
              onClick={handleUnpublish}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Unpublish
            </button>
          )}
          
          <a
            href={`/news/${post.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            View Public Page
          </a>
        </div>
        
        {/* Permission notice */}
        {post.status === 'draft' && !isOwner && user?.role === 'editor' && (
          <p className="mt-2 text-sm text-yellow-600">
            Note: Only the creator can edit draft posts
          </p>
        )}
      </div>

      {/* Edit form (simplified version - you can expand this) */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">English Content</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              English Title *
            </label>
            <input
              type="text"
              name="title_en"
              value={formData.title_en}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              English Excerpt
            </label>
            <textarea
              name="excerpt_en"
              value={formData.excerpt_en}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              English Body *
            </label>
            <textarea
              name="body_en"
              value={formData.body_en}
              onChange={handleChange}
              required
              rows={10}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Metadata</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Slug
            </label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Published Date
            </label>
            <input
              type="date"
              name="published_date"
              value={formData.published_date}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-500">
          <p>Created by: {post.created_by_email || 'Unknown'}</p>
          <p>Last updated by: {post.updated_by_email || 'Unknown'}</p>
          <p>Created: {new Date(post.created_at).toLocaleString()}</p>
          <p>Last updated: {new Date(post.updated_at).toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}