import { getPost } from '@entities/post'
import { UserCard } from '@features/common/user-card'
import { toHTMLWithTOC } from '@features/editor/markdown'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { ScrollbarToc } from '@sharpening/shadcn/components/scrollbar-toc'
import { CommentSection } from '@widgets/comment/comment-section'
import { PostHeader } from '@widgets/post/post-header'
import { PostTagList } from '@widgets/post/post-tag-list'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

const TOC_CONTAINER_SELECTOR = "[data-slot='markdown']"
const TOC_EXCLUDED_HEADING_LEVELS = [1]

export const revalidate = 2592000

export const generateMetadata = async (props: { params: Promise<{ id: string }> }): Promise<Metadata> => {
    const params = await props.params
    const [post] = await getPost(params.id)

    if (!post) notFound()

    const thumbnails = `${process.env.NEXT_PUBLIC_API_URL}/api/blog/posts/${params.id}/thumbnail`
    const tags = post.tags.map((t) => t.tag)
    const context = post.description.slice(0, 250).replace(/<\/?[^>]+(>|$)/g, '')

    return {
        title: post.title,
        description: context || `Article | ${process.env.SITE_NAME}`,
        keywords: tags.join(', ') || `Article | ${process.env.SITE_NAME}`,
        robots: {
            index: true,
            follow: true,
            nocache: false,
        },
        authors: [{ name: process.env.AUTHOR || 'Author Name', url: process.env.SITE_URL || 'https://gumyo.net' }],
        openGraph: {
            title: post.title,
            description: context || `Article | ${process.env.SITE_NAME}`,
            siteName: process.env.SITE_NAME || '',
            images: [
                {
                    url: thumbnails,
                    width: 1200,
                    height: 630,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            images: {
                url: thumbnails,
                alt: 'Post thumbnail',
            },
            title: post.title,
            description: context || `Article | ${process.env.SITE_NAME}`,
            creator: process.env.AUTHOR || process.env.SITE_NAME || '',
            creatorId: params.id,
        },
        publisher: process.env.AUTHOR || process.env.SITE_NAME || '',
        category: post.categoryName || 'etc.',
        creator: process.env.AUTHOR || process.env.SITE_NAME || '',
        generator: process.env.AUTHOR || process.env.SITE_NAME || '',
    }
}

const ArticleDetailPage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params
    const [post] = await getPost(id)

    if (!post) notFound()

    const { content } = await toHTMLWithTOC(post.description)
    const tags = post.tags ?? []

    return (
        <div className='flex min-h-0 flex-1 flex-col'>
            <div className='flex min-h-0 flex-1 flex-col lg:flex-row'>
                <article className='flex min-w-0 flex-1 flex-col bg-background'>
                    <PostHeader title={post.title} category={post.categoryName ?? 'etc.'} createdAt={post.createdAt} />
                    <div className='flex flex-1 flex-col lg:grid lg:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]'>
                        <div className='min-w-0 bg-card p-4 sm:p-6 lg:col-start-2 lg:row-start-1'>
                            <div className='max-w-4xl'>{content}</div>
                        </div>
                        <aside
                            aria-label='태그와 작성자'
                            className='flex flex-col border-t border-border bg-sidebar lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:border-e lg:border-t-0'>
                            {tags.length > 0 && (
                                <section className='border-b border-border bg-card p-3'>
                                    <h2 className='sp-eyebrow mb-2'>Tags</h2>
                                    <PostTagList tags={tags} />
                                </section>
                            )}
                            <UserCard className='lg:border-b lg:border-border' />
                        </aside>
                        <div className='min-w-0 lg:col-start-2 lg:row-start-2'>
                            <CommentSection postId={post.postId} />
                        </div>
                    </div>
                </article>
                <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
            </div>
            <ScrollbarToc containerSelector={TOC_CONTAINER_SELECTOR} exceptLevel={TOC_EXCLUDED_HEADING_LEVELS} contentKey={post.postId} />
            <GoToTopRail />
        </div>
    )
}

export default ArticleDetailPage
