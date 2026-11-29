import type { CandidateApi, Session } from '../application/contracts'

export type PageProps = {
  api: CandidateApi
  session: Session | null
  onSignOut: () => void
}
