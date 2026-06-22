import { Button } from '@/components/ui/button.tsx'

export function TreeVisualisationExplanationSlide({
    done,
}: {
    done: () => void
}) {
    return (
        <div className={`flex flex-col`}>
            <div className={`flex flex-col items-start justify-start`}>
                <span className="text-4xl font-semibold my-4">
                    Tree visualisation
                </span>
                <div className={`py-12`}>
                    [How to visualize the Tree explanation]
                </div>
            </div>
            <div className={`self-center`}>
                <Button onClick={done}>Next</Button>
            </div>
        </div>
    )
}
