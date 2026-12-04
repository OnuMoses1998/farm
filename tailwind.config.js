// Brand colors point at CSS variables (see css/app.css) so dark mode switches automatically.
export default {
  content: ['./*.html', './js/**/*.js'],
  theme: { extend: {
    colors: { brand: 'var(--g)', mint: 'var(--g2)', edge: 'var(--bd)', page: 'var(--bg)', card: 'var(--card)', ink: 'var(--tx)', muted: 'var(--mu)', amber: 'var(--am)', off: 'var(--gr)' },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
  } },
}
