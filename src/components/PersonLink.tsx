import { ArrowRight, UserPen } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PersonInterface } from '@/model/person-interface.ts'

function PersonLink({
    person,
    edit,
}: {
    person?: PersonInterface
    edit?: () => void
}) {
    const { fullId } = useParams()
    const scrollToTop = () => {
        window.scrollTo({ top: 0 })
    }
    return (
        person && (
            <div className={`flex justify-between items-center underline`}>
                <Link
                    to={`/${fullId}/person/${person.id}`}
                    onClick={() => scrollToTop()}
                >
                    <span className={``}>{person.name || person.id}</span>
                </Link>
                <span className={`flex gap-3`}>
                    {edit && (
                        <UserPen
                            onClick={edit}
                            className={`h-4 w-4 cursor-pointer`}
                        />
                    )}
                    <Link
                        to={`/${fullId}/person/${person.id}`}
                        onClick={() => scrollToTop()}
                    >
                        <ArrowRight className={`h-4 w-4`} />
                    </Link>
                </span>
            </div>
        )
    )
}

export default PersonLink
