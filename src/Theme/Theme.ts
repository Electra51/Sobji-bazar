import { createTheme } from '@mui/material'
import type { ThemeOptions } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    primary: {
      main: '#6B8E23',
      mainBg: '#191919',
      hover: '#ff9caf',
      grayText: '#727272',
    },
  },
  components: {
    MuiContainer: {
      defaultProps: {
        maxWidth: 'xl',
      },
    },
  },
  Typography: {
    fontFamily: '"Inter", sans-serif',
  },
} as ThemeOptions)
