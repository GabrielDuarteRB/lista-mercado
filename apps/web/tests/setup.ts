/** jsdom não implementa matchMedia, usado pelo PrimeVue (ex.: orientação do Select). */
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (consulta: string): MediaQueryList => ({
    matches: false,
    media: consulta,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
})
