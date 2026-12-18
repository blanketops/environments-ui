import { useState, type FC } from 'react'
import { buildsClient } from '../../api/client'
// ── Props ─────────────────────────────────────────────────────────────────────
interface BuildDeleteProps {
  name:      string
  namespace: string
  strategy?: string
  image?:    string
  sourceUrl?: string
  revision?: string
}

// ── BuildDelete ────────────────────────────────────────────────────────────────
export const BuildDelete: FC<BuildDeleteProps> = ({
  name,
  namespace,
  strategy,
  image,
  sourceUrl,
  revision,
}) => {
  const [deleting, setDeleting] = useState(false)
  const [deleted, setDeleted] = useState(false)

  const doDelete = async () => {
    setDeleting(true)
    try {
      await buildsClient.delete(name, namespace)
      setDeleted(true)
    } catch (err) {
      console.error('Build delete failed:', err)
    } finally {
      setDeleting(false)
    }
  }

  if (deleted) {
    return <p>Build <strong>{name}</strong> in namespace <strong>{namespace}</strong> has been deleted.</p>
  }

  return (
    <div>
      <p>Are you sure you want to remove the following build?</p>
      <ul>
        <li><strong>Name:</strong> {name}</li>
        {strategy && <li><strong>Strategy:</strong> {strategy}</li>}
        {image && <li><strong>Output image:</strong> {image}</li>}
        {sourceUrl && <li><strong>Source:</strong> {sourceUrl}</li>}
        {revision && <li><strong>Revision:</strong> {revision}</li>}
      </ul>
      {deleting ? (
        <p>Deleting…</p>
      ) : (
        <>
          <button onClick={doDelete} className="btn btn-danger">
            Delete
          </button>
          <button onClick={() => {}} className="btn">Cancel</button>
        </>
      )}
    </div>
  )
}