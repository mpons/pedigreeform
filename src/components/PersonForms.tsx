import PersonDataForm from '@/components/PersonDataForm.tsx'
import CancerDataForm from '@/components/CancerDataForm.tsx'
import MutationsDataForm from '@/components/MutationsDataForm.tsx'
import PersonNavigation from '@/components/PersonNavigation.tsx'
import PersonActions from '@/components/PersonActions.tsx'

export const PersonForms = () => {
    return (
        <div className={`flex flex-col gap-12 w-full`}>
            <div className={`flex flex-col md:flex-row gap-6 w-full`}>
                <PersonDataForm className={`w-1/2`} />
                <CancerDataForm className={`w-1/2`} />
            </div>
            <MutationsDataForm />
            <PersonNavigation />
            <PersonActions />
        </div>
    )
}
