import { RoutePlaceholder } from '@widgets/route-placeholder/route-placeholder'

type EditPageProps = { params: Promise<{ id: string }> }

const EditPage = async ({ params }: EditPageProps) => {
    const { id } = await params

    return <RoutePlaceholder title={`글 수정 #${id}`} />
}

export default EditPage
