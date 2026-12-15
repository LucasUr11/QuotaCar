# Calculadora de financiación

React + TypeScript + Vite + Tailwind CSS. Calcula cuotas (francés, interés directo, alemán), acepta anticipo en efectivo o con vehículo usado, trabaja en pesos o dólares y exporta un presupuesto en PDF.

## Uso
    npm install
    npm run dev      # desarrollo
    npm run build    # genera /dist para subir a Netlify, Vercel o GitHub Pages

## Estructura
- `src/lib/finance.ts`: cálculos (tasas, cuotas, conversión de moneda)
- `src/lib/format.ts`: formato de dinero
- `src/lib/pdf.ts`: generación del PDF
- `src/components/`: Formulario, Resultado y campos reutilizables
- `src/App.tsx`: estado general
- `src/types.ts`: tipos compartidos (FormState, Simulacion, etc.)
