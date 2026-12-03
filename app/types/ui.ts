export type IconName = 'arrow-right' | 'arrow-up-right' | 'arrow-down' | 'plus' | 'search'

/** One row of a SpecTable. `slot` names a template slot that renders the value instead. */
export interface SpecRow {
  label: string
  value?: string
  slot?: string
}
