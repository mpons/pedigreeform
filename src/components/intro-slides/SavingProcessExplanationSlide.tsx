import { Button } from '@/components/ui/button.tsx'

export function SavingProcessExplanationSlide({ done }: { done: () => void }) {
    return (
        <div className={`flex flex-col`}>
            <div className={`flex flex-col items-start justify-start`}>
                <span className="text-4xl font-semibold my-4">
                    Saving process
                </span>
                <div className={`py-12`}>
                    [How save the tree once finished explanation]
                </div>
            </div>
            <div className={`self-center`}>
                <Button onClick={done}>Start</Button>
            </div>
        </div>
    )
}
