import { apiGet } from './api.ts'
import type {
  Configuration,
  Credits,
  CatalogDetail,
  CatalogItem,
  CatalogSelection,
  CatalogType,
  CombinedCredits,
  Filmography,
  PersonCredit,
  RawPersonCredit,
  PersonDetail,
  RawPersonDetail,
  TitleType,
  Page,
  RawTitleDetail,
  RawCatalogItem,
  SearchResult,
} from '@/types/catalog.types.ts'

export const language = 'en-US'
const talkShowGenreId = 10767

// Normalizes titles and profile or poster images for catalog cards.
function catalogItem(item: RawCatalogItem, type: CatalogType): CatalogItem {
  return {
    id: item.id,
    type,
    title: (type === 'movie' ? item.title : item.name)?.trim() || 'N/A',
    posterPath:
      (type === 'person' ? item.profile_path : item.poster_path) ?? null,
  }
}

// Fetches TMDB configuration, including the image base URL.
export async function getConfiguration(): Promise<Configuration> {
  const data = await apiGet<Configuration>('configuration')
  return data
}

// Normalizes page results while preserving pagination metadata.
async function getCatalogPage(
  path: string,
  type: CatalogType,
  page: number,
): Promise<Page<CatalogItem>> {
  const data = await apiGet<Page<RawCatalogItem>>(path, { language, page })
  return {
    ...data,
    results: data.results.map((item) => catalogItem(item, type)),
  }
}

// Fetches the first page of top-rated movies or TV shows.
export function getTop(type: TitleType): Promise<Page<CatalogItem>> {
  return getCatalogPage(`${type}/top_rated`, type, 1)
}

// Fetches a page of upcoming movies.
export function getUpcoming(page: number): Promise<Page<CatalogItem>> {
  return getCatalogPage('movie/upcoming', 'movie', page)
}

// Fetches a page of TV shows currently on air.
export function getOnAir(page: number): Promise<Page<CatalogItem>> {
  return getCatalogPage('tv/on_the_air', 'tv', page)
}

// Fetches a page of popular people.
export function getPeople(page: number): Promise<Page<CatalogItem>> {
  return getCatalogPage('person/popular', 'person', page)
}

// Searches movies, TV shows and people without changing the API totals.
export async function searchCatalog(
  query: string,
  page: number,
): Promise<Page<CatalogItem>> {
  const data = await apiGet<Page<SearchResult>>('search/multi', {
    language,
    query,
    page,
    include_adult: false,
  })
  const results = data.results.map((item) => catalogItem(item, item.media_type))
  return { ...data, results }
}

// Groups each title's roles and sorts credits by newest release date first.
function personCredits(
  credits: RawPersonCredit[],
  roleKey: 'character' | 'job',
): PersonCredit[] {
  const unique = new Map<string, PersonCredit>()
  for (const credit of credits) {
    const key = `${credit.media_type}-${credit.id}`
    const date =
      (credit.media_type === 'movie'
        ? credit.release_date
        : credit.first_credit_air_date || credit.first_air_date) ?? ''
    const role =
      credit[roleKey]?.trim() ||
      (roleKey === 'job' ? credit.department?.trim() : '')
    const existing = unique.get(key)
    if (existing) {
      if (role && !existing.roles.includes(role)) existing.roles.push(role)
      if (!existing.date) existing.date = date
      continue
    }
    unique.set(key, {
      ...catalogItem(credit, credit.media_type),
      type: credit.media_type,
      date,
      roles: role ? [role] : [],
    })
  }
  return [...unique.values()].sort((first, second) => {
    if (!first.date) return second.date ? 1 : 0
    if (!second.date) return -1
    return second.date.localeCompare(first.date)
  })
}

// Keeps cast and crew separate and excludes talk-show cast appearances.
function personFilmography(credits: CombinedCredits): Filmography {
  const cast = credits.cast.filter(
    (credit) =>
      credit.media_type !== 'tv' ||
      !credit.genre_ids?.includes(talkShowGenreId),
  )
  return {
    cast: personCredits(cast, 'character'),
    crew: personCredits(credits.crew, 'job'),
  }
}

// Fetches a biography and combined filmography in one request.
async function getPersonDetail(id: number): Promise<PersonDetail> {
  const info = await apiGet<RawPersonDetail>(`person/${id}`, {
    language,
    append_to_response: 'combined_credits',
  })
  return {
    ...catalogItem(info, 'person'),
    type: 'person',
    biography: info.biography,
    birthday: info.birthday,
    deathday: info.deathday,
    placeOfBirth: info.place_of_birth,
    department: info.known_for_department,
    homepage: info.homepage,
    imdbId: info.imdb_id?.trim() || null,
    filmography: personFilmography(info.combined_credits),
  }
}

// Loads the appropriate detail fields for a title or a person.
export async function getDetail(
  selection: CatalogSelection,
): Promise<CatalogDetail> {
  if (selection.type === 'person') return getPersonDetail(selection.id)

  const path = `${selection.type}/${selection.id}`
  const [detail, credits] = await Promise.all([
    apiGet<RawTitleDetail>(path, { language }),
    apiGet<Credits>(`${path}/credits`, { language }),
  ])
  const info = detail
  return {
    ...catalogItem(info, selection.type),
    type: selection.type,
    date:
      (selection.type === 'movie' ? info.release_date : info.first_air_date) ??
      '',
    overview: info.overview,
    homepage: info.homepage,
    genres: info.genres,
    voteAverage: info.vote_average,
    voteCount: info.vote_count ?? null,
    director:
      (credits.crew ?? [])
        .filter((person) => person.job === 'Director')
        .map((person) => person.name?.trim())
        .filter(Boolean)
        .join(', ') || null,
    runtime: info.runtime ?? null,
    status: info.status?.trim() || null,
    numberOfSeasons: info.number_of_seasons ?? null,
    cast: (credits.cast ?? [])
      .map((person) => person.name?.trim())
      .filter(Boolean)
      .slice(0, 6)
      .join(', '),
  }
}
