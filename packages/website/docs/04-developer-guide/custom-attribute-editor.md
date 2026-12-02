# Custom attribute editor

A client-side Apollo plugin can replace the editor for a specific feature
attribute. The example below uses a single choice for the project-defined
`review_status` attribute. Other attributes still use Apollo's default editor.

Use the `Apollo-AttributeEditorComponent` extension point in your plugin's
`apolloInstall` method. Apollo supplies the attribute key to the extension point
and the current values to the selected editor. Calling `setAttribute([value])`
saves the selected value. Calling `setAttribute()` cancels editing.

```tsx
import {
  ApolloPlugin,
  type ApolloPluginManager,
} from '@apollo-annotation/common'
import React, { useState } from 'react'

const statuses = ['pending', 'reviewed']

function ReviewStatusEditor({
  attributeValues,
  setAttribute,
  isNew,
}: {
  attributeValues?: string[]
  setAttribute: (values?: string[]) => void
  isNew?: boolean
}) {
  const initial = attributeValues?.[0] ?? ''
  const [value, setValue] = useState(statuses.includes(initial) ? initial : '')

  return (
    <div>
      <label>
        Review status
        <select value={value} onChange={(event) => setValue(event.target.value)}>
          <option value="">Choose a status</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <button type="button" disabled={!value} onClick={() => setAttribute([value])}>
        {isNew ? 'Add' : 'Update'}
      </button>
      <button type="button" onClick={() => setAttribute()}>
        Cancel
      </button>
    </div>
  )
}

export default class ReviewStatusPlugin extends ApolloPlugin {
  apolloInstall(pluginManager: ApolloPluginManager) {
    pluginManager.addToExtensionPoint(
      'Apollo-AttributeEditorComponent',
      (DefaultEditor, { key }) =>
        key === 'review_status' ? ReviewStatusEditor : DefaultEditor,
    )
  }
}
```

Build the plugin and load it through the JBrowse configuration as described in
the [developer guide](index.md#client-side-plugins).
