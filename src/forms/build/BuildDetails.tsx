import { type FC } from 'react'

// ── BuildDetails ────────────────────────────────────────────────────────────────
// Shows the build spec details with tabs for overview and yaml.
// Used to display what will be removed during deletion confirmation.
export const BuildDetails: FC = () => {
  return (
    <div>
      <p>Build details:</p>
      <ul>
        <li><strong>Strategy:</strong> kaniko (default)</li>
        <li><strong>Output image:</strong> docker.io/org/app:main</li>
        <li><strong>Source URL:</strong> git@github.com:org/repo.git</li>
        <li><strong>Revision:</strong> main</li>
        <li><strong>Clone secret:</strong> (none)</li>
        <li><strong>Build args:</strong> (none)</li>
      </ul>
      <p>These details are shown in the BuildDelete confirmation before removal.</p>
    </div>
  )
}