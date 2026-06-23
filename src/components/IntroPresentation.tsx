import * as React from 'react'

import { Card, CardContent } from '@/components/ui/card'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from '@/components/ui/carousel'
import { NavigationExplanationSlide } from '@/components/intro-slides/NavigationExplanationSlide.tsx'
import { BirthYearExplanationSlide } from '@/components/intro-slides/BirthYearExplanationSlide.tsx'
import { TreeVisualisationExplanationSlide } from '@/components/intro-slides/TreeVisualisationExplanationSlide.tsx'
import { SavingProcessExplanationSlide } from '@/components/intro-slides/SavingProcessExplanationSlide.tsx'
import { IntroductionSlide } from '@/components/intro-slides/IntroductionSlide.tsx'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'

export function IntroPresentation() {
    const { t } = useTranslation()
    const [api, setApi] = React.useState<CarouselApi>()
    const [current, setCurrent] = React.useState(0)
    const [count, setCount] = React.useState(0)
    const { fullId } = useParams()
    const navigate = useNavigate()

    const nextSlide = (): void => {
        if (!api) {
            return
        }
        if (api.scrollSnapList().length === api.selectedScrollSnap() + 1) {
            navigate(`${fullId}/person`)
            return
        }
        api.scrollNext()
    }
    const back = (): void => {
        if (!api) {
            return
        }

        api.scrollPrev()
    }

    React.useEffect(() => {
        if (!api) {
            return
        }

        setCount(api.scrollSnapList().length)
        setCurrent(api.selectedScrollSnap() + 1)

        api.on('select', () => {
            setCurrent(api.selectedScrollSnap() + 1)
        })
    }, [api])

    return (
        <div className="mx-auto w-full h-full">
            <Carousel setApi={setApi} className="w-full h-full">
                <CarouselContent>
                    <CarouselItem>
                        <Card>
                            <CardContent className="flex items-center justify-center p-6">
                                <IntroductionSlide done={() => nextSlide()} />
                            </CardContent>
                        </Card>
                    </CarouselItem>
                    <CarouselItem>
                        <Card>
                            <CardContent className="flex items-center justify-center p-6">
                                <NavigationExplanationSlide
                                    done={() => nextSlide()}
                                />
                            </CardContent>
                        </Card>
                    </CarouselItem>
                    <CarouselItem>
                        <Card>
                            <CardContent className="flex items-center justify-center p-6">
                                <BirthYearExplanationSlide done={nextSlide} />
                            </CardContent>
                        </Card>
                    </CarouselItem>
                    <CarouselItem>
                        <Card>
                            <CardContent className="flex items-center justify-center p-6">
                                <TreeVisualisationExplanationSlide
                                    done={nextSlide}
                                />
                            </CardContent>
                        </Card>
                    </CarouselItem>
                    <CarouselItem>
                        <Card>
                            <CardContent className="flex items-center justify-center p-6">
                                <SavingProcessExplanationSlide
                                    done={nextSlide}
                                />
                            </CardContent>
                        </Card>
                    </CarouselItem>
                </CarouselContent>
            </Carousel>
            <div className="py-2 text-center text-sm text-muted-foreground">
                {t('slide_count', { current, count })}
            </div>
            <a
                className="py-2 text-center text-sm text-muted-foreground"
                href="#"
                onClick={() => back()}
            >
                {t('back')}
            </a>
        </div>
    )
}
