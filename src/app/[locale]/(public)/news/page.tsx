import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { publicApi } from '@/lib/api'
import Link from 'next/link'

interface PageProps {
  params: {
    locale: string
  }
}

export default async function NewsPage({ params }: PageProps) {
  const t = await getTranslations('news')
  
  try {
    const { news_posts } = await publicApi.getPublicNews()
    
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>
        
        {news_posts.length === 0 ? (
          <p className="text-gray-500">{t('noNews')}</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news_posts.map((post) => (
              <Link 
                key={post.id} 
                href={`/${params.locale}/news/${post.slug}`}
                className="block border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                <article className="p-6">
                  {post.published_date && (
                    <time className="text-sm text-gray-500 block mb-2">
                      {new Date(post.published_date).toLocaleDateString(params.locale)}
                    </time>
                  )}
                  <h2 className="text-xl font-semibold mb-2">
                    {post[`title_${params.locale}`] || post.title_en}
                  </h2>
                  {post[`excerpt_${params.locale}`] || post.excerpt_en ? (
                    <p className="text-gray-600 mb-4">
                      {post[`excerpt_${params.locale}`] || post.excerpt_en}
                    </p>
                  ) : null}
                  <span className="text-blue-600 hover:text-blue-800 font-medium">
                    {t('readMore')} →
                  </span>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  } catch (error) {
    console.error('Failed to fetch news:', error)
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>
        <p className="text-red-500">{t('error')}</p>
      </div>
    )
  }
}