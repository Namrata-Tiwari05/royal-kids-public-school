import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/home/HeroSection";
import { PrincipalMessageSection } from "@/components/home/PrincipalMessageSection";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { StudentLifeSection } from "@/components/home/StudentLifeSection";
import { StatsSection } from "@/components/home/StatsSection";
import { NewsSection } from "@/components/home/NewsSection";
import { FacultyShowcaseSection } from "@/components/home/FacultyShowcaseSection";
import { GalleryPreviewSection } from "@/components/home/GalleryPreviewSection";
import { FAQSection } from "@/components/home/FAQSection";
import { AdmissionCTASection } from "@/components/home/AdmissionCTASection";
import { Footer } from "@/components/layout/Footer";
import { FloatingAdmissionButton } from "@/components/shared/FloatingAdmissionButton";

export function HomePage() {
  return (
    <main className="min-h-screen bg-ivory relative overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <PrincipalMessageSection />
      <WhyChooseUsSection />
      <StudentLifeSection />
      <StatsSection />
      <NewsSection />
      <FacultyShowcaseSection />
      <GalleryPreviewSection />
      <FAQSection />
      <AdmissionCTASection />
      <Footer />
      <FloatingAdmissionButton />
    </main>
  );
}
