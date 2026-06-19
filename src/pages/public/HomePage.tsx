import { useState, useEffect } from "react";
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

import { galleryService } from "@/services/galleryService";
import { facultyService } from "@/services/facultyService";
import { newsService } from "@/services/newsService";

export function HomePage() {
  const [data, setData] = useState<{
    gallery: any[];
    faculty: any[];
    news: any[];
  }>({ gallery: [], faculty: [], news: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [galleryRes, facultyRes, newsRes] = await Promise.all([
          galleryService.getImagesPaginated(12, null, false).catch((err) => {
            console.error("Failed to fetch gallery:", err);
            return { items: [] };
          }),
          facultyService.getFaculty(false).catch((err) => {
            console.error("Failed to fetch faculty:", err);
            return [];
          }),
          newsService.getNews(false).catch((err) => {
            console.error("Failed to fetch news:", err);
            return [];
          }),
        ]);

        if (active) {
          setData({
            gallery: galleryRes.items || [],
            faculty: facultyRes || [],
            news: newsRes || [],
          });
        }
      } catch (error) {
        console.error("Error in parallel dashboard fetch:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-ivory relative overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <PrincipalMessageSection />
      <WhyChooseUsSection />
      <StudentLifeSection />
      <StatsSection />
      <NewsSection news={data.news} loading={loading} />
      <FacultyShowcaseSection faculty={data.faculty} loading={loading} />
      <GalleryPreviewSection gallery={data.gallery} loading={loading} />
      <FAQSection />
      <AdmissionCTASection />
      <Footer />
      <FloatingAdmissionButton />
    </main>
  );
}
