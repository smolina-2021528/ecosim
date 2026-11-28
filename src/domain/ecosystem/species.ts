export type TrophicLevel =
  | 'producer'
  | 'herbivore'
  | 'predator'

export type PopulationUnit =
  | 'biomass'
  | 'individuals'

export interface Species {
  id: string
  name: string
  trophicLevel: TrophicLevel
  populationUnit: PopulationUnit
}
