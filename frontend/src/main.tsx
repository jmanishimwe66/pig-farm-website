import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource/inter/latin-400.css"
import "@fontsource/inter/latin-500.css"
import "@fontsource/inter/latin-600.css"
import "@fontsource/montserrat/600.css"
import "@fontsource/montserrat/700.css"
import "./index.css"
import App from "./App.tsx"
import { ShopCatalogProvider } from "./context/ShopCatalogContext.tsx"
import { ShopSettingsProvider } from "./context/ShopSettingsContext.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShopSettingsProvider>
      <ShopCatalogProvider>
        <App />
      </ShopCatalogProvider>
    </ShopSettingsProvider>
  </StrictMode>,
)
