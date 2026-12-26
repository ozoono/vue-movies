export type TitleType = 'movie' | 'tv'
export type CatalogType = TitleType | 'person'

export interface CatalogSelection {
  id: number
  type: CatalogType
}

export interface TitleSelection extends CatalogSelection {
  type: TitleType
}

export interface CatalogItem extends CatalogSelection {
  title: string
  posterPath: string | null
}

export interface Genre {
  id: number
  name: string
}

export interface TitleDetail extends CatalogItem {
  type: TitleType
  date: string
  overview: string
  homepage: string | null
  genres: Genre[]
  voteAverage: number
  voteCount: number | null
  director: string | null
  runtime: number | null
  status: string | null
  numberOfSeasons: number | null
  cast: string
}

export interface PersonCredit extends CatalogItem {
  type: TitleType
  date: string
  roles: string[]
}

export interface Filmography {
  cast: PersonCredit[]
  crew: PersonCredit[]
}

export interface PersonDetail extends CatalogItem {
  type: 'person'
  biography: string
  birthday: string | null
  deathday: string | null
  placeOfBirth: string | null
  department: string
  homepage: string | null
  imdbId: string | null
  filmography: Filmography
}

export type CatalogDetail = TitleDetail | PersonDetail

export interface Page<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

export interface Configuration {
  images: { secure_base_url: string }
}

export interface RawCatalogItem {
  id: number
  title?: string
  name?: string
  poster_path?: string | null
  profile_path?: string | null
}

export interface SearchResult extends RawCatalogItem {
  media_type: CatalogType
}

export interface RawTitleDetail extends RawCatalogItem {
  release_date?: string
  first_air_date?: string
  overview: string
  homepage: string | null
  genres: Genre[]
  vote_average: number
  vote_count?: number | null
  runtime?: number | null
  status?: string | null
  number_of_seasons?: number | null
}

export interface Credits {
  cast: { id: number; name: string }[]
  crew?: { id: number; name: string; job: string }[]
}

export interface RawPersonCredit extends RawCatalogItem {
  media_type: TitleType
  genre_ids?: number[]
  release_date?: string | null
  first_air_date?: string | null
  first_credit_air_date?: string | null
  character?: string
  job?: string
  department?: string
}

export interface CombinedCredits {
  cast: RawPersonCredit[]
  crew: RawPersonCredit[]
}

export interface RawPersonDetail extends RawCatalogItem {
  name: string
  profile_path: string | null
  biography: string
  birthday: string | null
  deathday: string | null
  place_of_birth: string | null
  known_for_department: string
  homepage: string | null
  imdb_id?: string | null
  combined_credits: CombinedCredits
}
