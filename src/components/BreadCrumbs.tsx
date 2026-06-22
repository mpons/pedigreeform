import { useSelector } from 'react-redux'
import {
    selectMembers,
    selectShortestPathToMe,
} from '@/features/tree/tree-slice.ts'
import { Link, useParams } from 'react-router'
import { ChevronRight } from 'lucide-react'

export function BreadCrumbs() {
    const { fullId } = useParams()
    const crumbs = useSelector(selectShortestPathToMe)
    const members = useSelector(selectMembers)
    const persons = crumbs
        .map((personId) => members[personId])
        .filter((person) => !!person)
    return (
        <div className={`flex flex-wrap gap-2 mb-4 items-center`}>
            {persons.map((person) => (
                <div key={person.id} className={`flex gap-2 items-center`}>
                    <Link
                        to={`/${fullId}/person/${person.id}`}
                        className={`bg-gray-50 hover:bg-gray-100 rounded-xl px-3 underline`}
                    >
                        {person.name}
                    </Link>
                    <ChevronRight className={`h-4 w-4`} />
                </div>
            ))}
        </div>
    )
}
