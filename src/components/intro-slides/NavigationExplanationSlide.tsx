import { Button } from '@/components/ui/button.tsx'

export function NavigationExplanationSlide({ done }: { done: () => void }) {
    return (
        <div className={`flex flex-col`}>
            <div className={`flex flex-col items-start justify-start`}>
                <span className="text-4xl font-semibold my-4">Navigation</span>
                <div className={`py-12`}>
                    [How to navigate the Tree explanation]
                </div>
            </div>
            <div className={`self-center`}>
                <Button onClick={done}>Next</Button>
            </div>
        </div>
    )
}
