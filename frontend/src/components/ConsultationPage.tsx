import { images } from "../assets/images.ts"
import { consultationCopy } from "../data.ts"
import { AgriTechHeroSection } from "./AgriTechHeroSection.tsx"
import { ContactSection } from "./ContactSection.tsx"

export function ConsultationPage() {
  return (
    <div id="consultation-page" className="bg-canvas">
      <AgriTechHeroSection
        title={consultationCopy.title}
        lead={consultationCopy.heroLead}
        imageSrc={images.serviceOrganicManure}
        imageAlt="Farm consultation visit at Strong Livestock, Rugerero"
        priority
      />
      <ContactSection variant="consultation" />
    </div>
  )
}