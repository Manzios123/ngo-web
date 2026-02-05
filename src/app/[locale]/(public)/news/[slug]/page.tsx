import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { publicApi } from '@/lib/api'

interface PageProps {
  params: {
    locale: string
    slug: string
  }
}

export default async function NewsDetailPage({ params }: PageProps) {
  const t = await getTranslations('news')
  
  try {
    const post = await publicApi.getPublicNewsBySlug(params.slug)
    
    if (!post) {
      notFound()
    }
    
    const title = post[`title_${params.locale}`] || post.title_en
    const body = post[`body_${params.locale}`] || post.body_en
    const excerpt = post[`excerpt_${params.locale}`] || post.excerpt_en
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <article>
          {post.published_date && (
            <time className="text-gray-500 block mb-4">
              {new Date(post.published_date).toLocaleDateString(params.locale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </time>
          )}
          
          <h1 className="text-4xl font-bold mb-6">{title}</h1>
          
          {excerpt && (
            <p className="text-xl text-gray-600 mb-8 italic">{excerpt}</p>
          )}
          
          <div 
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </article>
      </div>
    )
  } catch (error) {
    console.error('Failed to fetch news post:', error)
    notFound()
  }
}