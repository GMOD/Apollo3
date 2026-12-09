import { BaseTooltip } from '@jbrowse/core/ui'
import { observer } from 'mobx-react'
import React from 'react'

import type { ApolloSessionModel } from '../session'
import type { Coord } from '../util/displayUtils'
import { type EdgeDrag, getEdgeDragReadout } from '../util/mouseEventsUtils'

export const EdgeDragReadout = observer(function EdgeDragReadout({
  drag,
  location,
  mouseCoordinate: [x, y],
  session,
}: {
  drag: EdgeDrag
  /** Where the edge would land, from `getDraggedEdgeLocation()` */
  location: number
  mouseCoordinate: Coord
  session: ApolloSessionModel
}) {
  return (
    <BaseTooltip clientPoint={{ x, y }} placement="top-start">
      {getEdgeDragReadout(drag, location, session).map((line, idx) => (
        <React.Fragment key={line}>
          {idx > 0 ? <br /> : null}
          {line}
        </React.Fragment>
      ))}
    </BaseTooltip>
  )
})
