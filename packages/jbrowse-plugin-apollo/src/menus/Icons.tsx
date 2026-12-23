import { SvgIcon, type SvgIconProps } from '@mui/material'
import React from 'react'

/**
 * Grayscale Apollo icon for menu items. The shapes are from
 * branding/svg/apollo-logo-small.svg, with its colors converted to gray.
 */
export function Apollo(props: SvgIconProps) {
  return (
    <SvgIcon
      viewBox="0 0 768 768"
      style={{ fontSize: 18, marginRight: 4 }}
      {...props}
    >
      <polygon fill="#CBCBCB" points="762,720 590,720 488.32,543 566.68,380" />
      <path
        fill="#B4B4B4"
        d="M470,211.7 L384,211.7 384,361.41 437.77,455 C442.94,464 449.07,480 433.07,480 L295.87,480 213.15,624 438.3,624 C546.3,624 619.53,472 566.68,380 Z"
      />
      <polygon
        fill="#858585"
        points="6,720 178,720 384,361.41 384,211.7 298,211.7"
      />
      <polygon fill="#9E9E9E" points="384,62 470,211.7 384,361.41 298,211.7" />
    </SvgIcon>
  )
}

/** Full-color Apollo logo, from branding/svg/apollo-logo.svg */
export function ApolloLogo(props: SvgIconProps) {
  return (
    <SvgIcon viewBox="0 0 856 856" {...props}>
      <polygon fill="#ACD3D1" points="806,757 634,757 530.02,576 608.38,413" />
      <path
        fill="#85C1BD"
        d="M514,248.7 L428,248.7 428,398.41 477.17,484 C482.34,493 488.47,509 472.47,509 L344.47,509 259.45,657 480,657 C588,657 661.23,505 608.38,413 Z"
      />
      <polygon
        fill="#1AA39B"
        points="50,757 222,757 428,398.41 428,248.7 342,248.7"
      />
      <polygon fill="#58B1AC" points="428,99 514,248.7 428,398.41 342,248.7" />
      <g fill="#D3E7E6">
        <polygon points="171.45,657 195.45,657 280.47,509 256.47,509" />
        <polygon points="219.45,657 243.45,657 328.47,509 304.47,509" />
        <polygon points="267.45,657 291.45,657 376.47,509 352.47,509" />
        <polygon points="315.45,657 339.45,657 424.47,509 400.47,509" />
        <polygon points="363.45,657 387.45,657 472.47,509 448.47,509" />
      </g>
    </SvgIcon>
  )
}
