export type MuscleRegion = 'upper' | 'lower'

export type MuscleGroupName =
  | 'Peito'
  | 'Tríceps'
  | 'Ombros'
  | 'Costas'
  | 'Bíceps'
  | 'Abdômen'
  | 'Antebraço'
  | 'Pernas'
  | 'Glúteos'
  | 'Adutor/Abdutor'
  | 'Panturrilhas'

export interface CatalogExercise {
  id: string
  name: string
  muscleGroup: MuscleGroupName
  muscleSlug: string
  region: MuscleRegion
  equipment: string
  gifUrl: string
}

export interface MuscleCategoryMeta {
  name: MuscleGroupName
  slug: string
  region: MuscleRegion
}
