# Custom attribute editor

A client-side Apollo plugin can replace the editor for a specific feature
attribute. The example below uses a single choice for the project-defined
`review_status` attribute. Other attributes still use Apollo's default editor.

Register the `Apollo-AttributeEditorComponent` extension point in your plugin's
`install` method. Apollo supplies the attribute key to the extension point and
the current values to the selected editor. Calling `setAttribute([value])` saves
the selected value in place of any existing values. Calling `setAttribute()`
cancels editing.

```tsx
import Plugin from '@jbrowse/core/Plugin'
import type PluginManager from '@jbrowse/core/PluginManager'
import React, { useState } from 'react'

const statuses = ['pending', 'reviewed']

interface ReviewStatusEditorProps {
  attributeValues?: string[]
  setAttribute: (values?: string[]) => void
  isNew?: boolean
}

function ReviewStatusEditor({
  attributeValues,
  setAttribute,
  isNew,
}: ReviewStatusEditorProps) {
  const initial = attributeValues?.[0] ?? ''
  const [value, setValue] = useState(statuses.includes(initial) ? initial : '')

  return (
    <div>
      <label>
        Review status
        <select
          value={value}
          onChange={(event) => setValue(event.target.value)}
        >
          <option value="">Choose a status</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        disabled={!value}
        onClick={() => setAttribute([value])}
      >
        {isNew ? 'Add' : 'Update'}
      </button>
      <button type="button" onClick={() => setAttribute()}>
        Cancel
      </button>
    </div>
  )
}

export default class ReviewStatusPlugin extends Plugin {
  name = 'ReviewStatusPlugin'

  install(pluginManager: PluginManager) {
    pluginManager.addToExtensionPoint<
      React.ElementType<ReviewStatusEditorProps>
    >('Apollo-AttributeEditorComponent', (DefaultEditor, { key }) =>
      key === 'review_status' ? ReviewStatusEditor : DefaultEditor,
    )
  }
}
```

Build the plugin and load it through the JBrowse configuration as described in
the [developer guide](index.md#client-side-plugins). To add the attribute to a
feature, choose **Custom** in the attribute selector and enter `review_status`.
