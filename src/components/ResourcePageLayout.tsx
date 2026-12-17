import type { FC, ReactNode } from 'react'

/**
 * Split-panel layout for resource list pages.
 * - list column: scrollable, takes remaining width
 * - detail column: slides in from the right as a fixed-width in-flow panel
 *   so both columns scroll independently (no overlay blocking the list).
 */
export const ResourcePageLayout: FC<{
  list:   ReactNode
  detail: ReactNode | null | false
}> = ({ list, detail }) => (
  <div className={`rpl${detail ? ' rpl--split' : ''}`}>
    <div className="rpl-list">{list}</div>
    {detail && <div className="rpl-detail">{detail}</div>}
  </div>
)
