import '@mui/material/Button'
import '@mui/material/Typography'

// These values are used by the existing UI but are not part of MUI's default
// unions. Augmenting the types keeps the runtime markup and styles untouched.
declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    h6: true
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    body: true
    caption2: true
  }
}
