import ErrorIcon from '@mui/icons-material/Error'
import { Avatar, Badge, Tooltip } from '@mui/material'
import React, { type CSSProperties, memo } from 'react'

import { useStyles } from '../util/displayUtils'

interface CheckResultIconProps {
  message: string
  count: number
  start: number
}

/**
 * The warning icon for a cluster of check results. It's memoized so moving the
 * icon while zooming or scrolling, which only changes the position of the
 * element around it, doesn't re-render its tooltip, badge, and avatar.
 */
const CheckResultIconContent = memo(function CheckResultIconContent({
  message,
  count,
  start,
}: CheckResultIconProps) {
  const { classes } = useStyles()
  return (
    <Tooltip title={message}>
      <Badge
        className={classes.badge}
        badgeContent={count}
        color="primary"
        overlap="circular"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        invisible={count <= 1}
      >
        <Avatar className={classes.avatar}>
          <ErrorIcon data-testid={`ErrorIcon-${start}`} />
        </Avatar>
      </Badge>
    </Tooltip>
  )
})

/**
 * Re-dispatch a mouse event that hit the icon on the display's overlay canvas.
 * Icons are often drawn right on top of a feature edge (e.g. a splice site
 * warning at the end of an exon), and without this the icon would swallow the
 * events the canvas needs to show the resize cursor and start dragging that
 * edge.
 */
function forwardMouseEvent(
  event: React.MouseEvent,
  target: HTMLCanvasElement | null | undefined,
) {
  if (!target) {
    return
  }
  const { nativeEvent } = event
  target.dispatchEvent(new MouseEvent(nativeEvent.type, nativeEvent))
}

/**
 * Re-dispatch a press on the icon to the overlay canvas, which starts drags on
 * pointerdown. The original press is stopped so only the copy reaches the
 * view: if the canvas starts a drag it stops the copy, and otherwise the copy
 * bubbles on to the view, which pans as it would for a press on the canvas.
 */
function forwardPointerDown(
  event: React.PointerEvent,
  target: HTMLCanvasElement | null | undefined,
) {
  if (!target) {
    return
  }
  event.stopPropagation()
  const { nativeEvent } = event
  target.dispatchEvent(new PointerEvent(nativeEvent.type, nativeEvent))
}

export function CheckResultIcon({
  top,
  left,
  size,
  disablePointerEvents,
  forwardEventsTo,
  cursor,
  ...contentProps
}: CheckResultIconProps & {
  top: number
  left: number
  size: number
  disablePointerEvents: boolean
  /** Canvas that handles mouse interactions (hover, drag) under the icon */
  forwardEventsTo?: HTMLCanvasElement | null
  /** Cursor to show, so it matches the canvas underneath (e.g. col-resize) */
  cursor?: CSSProperties['cursor']
}) {
  return (
    // The pointer and mouse handlers only pass events through to the canvas
    <div
      style={{
        position: 'absolute',
        overflow: 'visible',
        top,
        left,
        height: size,
        width: size,
        pointerEvents: disablePointerEvents ? 'none' : 'auto',
        cursor,
      }}
      onMouseMove={(event) => {
        forwardMouseEvent(event, forwardEventsTo)
      }}
      onPointerDown={(event) => {
        forwardPointerDown(event, forwardEventsTo)
      }}
      // eslint-disable-next-line jsx-a11y-x/mouse-events-have-key-events
      onMouseOut={(event) => {
        forwardMouseEvent(event, forwardEventsTo)
      }}
    >
      <CheckResultIconContent {...contentProps} />
    </div>
  )
}
