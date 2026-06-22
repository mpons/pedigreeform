import { Button } from '@/components/ui/button.tsx'

export function BirthYearExplanationSlide({ done }: { done: () => void }) {
    return (
        <div className={`flex flex-col`}>
            <div className={`flex flex-col items-start justify-start`}>
                <span className="text-4xl font-semibold my-4">Birth Year</span>
                <div className={`py-12`}>
                    [Mandatory birth Year explanation]
                </div>
                <div></div>
            </div>
            <div className={`self-center`}>
                <Button onClick={done}>Next</Button>
            </div>
        </div>
    )
}
