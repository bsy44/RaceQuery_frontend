export interface QualifyingResult {
  last_name: string;
  /** null quand le pilote n'a pas signé de temps. */
  position: number | null;
}
