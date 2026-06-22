import { PersonInterface } from '@/model/person-interface.ts'

export interface ValidationError {
    error: string
    person: PersonInterface | undefined
}
