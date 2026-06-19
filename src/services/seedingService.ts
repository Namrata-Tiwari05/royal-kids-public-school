import { doc, getDoc, setDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Gallery image imports
import gallery1 from "@/assets/images/gallery-1.jpg";
import gallery2 from "@/assets/images/gallery-2.jpg";
import gallery3 from "@/assets/images/gallery-3.jpg";
import facilityLab from "@/assets/images/facility-lab.jpg";
import facilitySports from "@/assets/images/facility-sports.jpg";

import galleryAnnualKindergartenDance from "@/assets/images/gallery-annual-kindergarten-dance.jpg";
import galleryAnnualChoir from "@/assets/images/gallery-annual-choir.jpg";
import galleryAnnualFolkDance from "@/assets/images/gallery-annual-folk-dance.jpg";
import galleryAnnualInstrumental from "@/assets/images/gallery-annual-instrumental.jpg";
import galleryAnnualLighting from "@/assets/images/gallery-annual-lighting.jpg";

import gallerySportsSprint from "@/assets/images/gallery-sports-sprint.jpg";
import gallerySportsRelay from "@/assets/images/gallery-sports-relay.jpg";
import gallerySportsMedalists from "@/assets/images/gallery-sports-medalists.jpg";
import gallerySportsFootball from "@/assets/images/gallery-sports-football.jpg";
import gallerySportsTugofwar from "@/assets/images/gallery-sports-tugofwar.jpg";

import galleryScienceEnergy from "@/assets/images/gallery-science-energy.jpg";
import galleryScienceReactivity from "@/assets/images/gallery-science-reactivity.jpg";
import galleryScienceCircuits from "@/assets/images/gallery-science-circuits.jpg";
import galleryScienceMicroscope from "@/assets/images/gallery-science-microscope.jpg";
import galleryScienceSpace from "@/assets/images/gallery-science-space.jpg";

import galleryArtClay from "@/assets/images/gallery-art-clay.jpg";
import galleryArtOrigami from "@/assets/images/gallery-art-origami.jpg";
import galleryArtExhibits from "@/assets/images/gallery-art-exhibits.jpg";
import galleryArtMurals from "@/assets/images/gallery-art-murals.jpg";

// Faculty image imports
import faculty1 from "@/assets/images/faculty-1.png";
import faculty2 from "@/assets/images/faculty-2.png";
import faculty3 from "@/assets/images/faculty-3.png";
import faculty4 from "@/assets/images/faculty-4.png";
import faculty5 from "@/assets/images/faculty-5.png";
import faculty6 from "@/assets/images/faculty-6.png";

// News image imports
import newsPlaceholder1 from "@/assets/images/news-placeholder-1.jpg";
import newsPlaceholder2 from "@/assets/images/news-placeholder-2.jpg";
import newsPlaceholder3 from "@/assets/images/news-placeholder-3.jpg";
import newsPlaceholder4 from "@/assets/images/news-placeholder-4.jpg";
import newsPlaceholder5 from "@/assets/images/news-placeholder-5.jpg";
import newsPlaceholder6 from "@/assets/images/news-placeholder-6.jpg";

const DEFAULT_GALLERY = [
  // Annual Celebrations
  { id: "gal_seed_1", img: gallery3, title: "Cultural Drama Act", desc: "Middle school students performing the annual stage play.", tag: "Annual Day", status: "active" },
  { id: "gal_seed_2", img: galleryAnnualKindergartenDance, title: "Kindergarten Dance Recital", desc: "Pre-primary children performing their welcome dance.", tag: "Annual Day", status: "active" },
  { id: "gal_seed_3", img: galleryAnnualChoir, title: "Annual Choir Anthem", desc: "The school choir singing the welcoming anthem.", tag: "Annual Day", status: "active" },
  { id: "gal_seed_4", img: galleryAnnualFolkDance, title: "Traditional Folk Dance", desc: "Celebrating national heritage through traditional attire.", tag: "Annual Day", status: "active" },
  { id: "gal_seed_5", img: galleryAnnualInstrumental, title: "Instrumental Performance", desc: "Violin and keyboard group ensemble performances.", tag: "Annual Day", status: "active" },
  { id: "gal_seed_6", img: galleryAnnualLighting, title: "Annual Day Lighting Ceremony", desc: "Inauguration ceremony with parent governing committee.", tag: "Annual Day", status: "active" },
  // Sports
  { id: "gal_seed_7", img: facilitySports, title: "Grand Athletics Field", desc: "Our 12-acre sports arena set up for the track championship.", tag: "Sports", status: "active" },
  { id: "gal_seed_8", img: gallerySportsSprint, title: "100-Meter Junior Sprint", desc: "Students racing towards the finish line in track events.", tag: "Sports", status: "active" },
  { id: "gal_seed_9", img: gallerySportsRelay, title: "Relay Championship Final", desc: "Excellent team coordination and handoffs on the track.", tag: "Sports", status: "active" },
  { id: "gal_seed_10", img: gallerySportsMedalists, title: "Victory Gold Medalists", desc: "Celebrating our junior category house champions.", tag: "Sports", status: "active" },
  { id: "gal_seed_11", img: gallerySportsFootball, title: "Inter-House Football Cup", desc: "Middle school final match of the junior soccer league.", tag: "Sports", status: "active" },
  { id: "gal_seed_12", img: gallerySportsTugofwar, title: "Tug of War Challenge", desc: "House teams competing in strength and synchronization.", tag: "Sports", status: "active" },
  // Science
  { id: "gal_seed_13", img: facilityLab, title: "Robotics & STEM Labs", desc: "Working electronic models designed by middle school students.", tag: "Science", status: "active" },
  { id: "gal_seed_14", img: galleryScienceEnergy, title: "Sustainable Green Energy Display", desc: "Wind turbine and solar cell school exhibition projects.", tag: "Science", status: "active" },
  { id: "gal_seed_15", img: galleryScienceReactivity, title: "Chemical Reactivity Beakers", desc: "Exploring chemical solutions under lab teacher supervision.", tag: "Science", status: "active" },
  { id: "gal_seed_16", img: galleryScienceCircuits, title: "Arduino Circuits Automation", desc: "Programming light triggers and sensory responses.", tag: "Science", status: "active" },
  { id: "gal_seed_17", img: galleryScienceMicroscope, title: "Plant Cells Under Microscope", desc: "Examining microscopic biological structures.", tag: "Science", status: "active" },
  { id: "gal_seed_18", img: galleryScienceSpace, title: "Space & Rocket Launch Models", desc: "Interactive solar system and water-pressure rockets.", tag: "Science", status: "active" },
  // Art
  { id: "gal_seed_19", img: gallery1, title: "Canvas Painting Workshop", desc: "Exploring acrylic painting techniques and color theory.", tag: "Art", status: "active" },
  { id: "gal_seed_20", img: galleryArtClay, title: "Clay Modeling & Sculptures", desc: "Pottery and figures hand-made by primary students.", tag: "Art", status: "active" },
  { id: "gal_seed_21", img: galleryArtOrigami, title: "Origami & Paper Crafts", desc: "Paper folding art, modular structures, and design drafts.", tag: "Art", status: "active" },
  { id: "gal_seed_22", img: galleryArtExhibits, title: "Recycled Board Exhibits", desc: "Transforming household waste into creative model showpieces.", tag: "Art", status: "active" },
  { id: "gal_seed_23", img: galleryArtMurals, title: "Wall Murals Paint Project", desc: "Group mural designs decorating the school corridors.", tag: "Art", status: "active" },
  { id: "gal_seed_24", img: gallery2, title: "Preschool Craft Work", desc: "Finger paintings, leaf patterns, and basic drawings.", tag: "Art", status: "active" }
];

const DEFAULT_FACULTY = [
  {
    id: "fac_seed_1",
    name: "Dr. Rajesh Sharma",
    designation: "Principal",
    qualification: "M.Ed, PhD",
    experience: "15+ Years Experience",
    bio: "Education is not the filling of a pail, but the lighting of a fire. We aim to inspire a lifelong journey of learning and discovery in every student.",
    image: faculty1,
    status: "active"
  },
  {
    id: "fac_seed_2",
    name: "Priya Verma",
    designation: "Senior Mathematics Teacher",
    qualification: "M.Sc Mathematics",
    experience: "10+ Years Experience",
    bio: "Math is not about numbers or formulas; it's about logic and patterns. When students learn to think logically, they can solve any puzzle in life.",
    image: faculty2,
    status: "active"
  },
  {
    id: "fac_seed_3",
    name: "Anjali Singh",
    designation: "Science Faculty",
    qualification: "M.Sc Physics",
    experience: "8+ Years Experience",
    bio: "Science is a way of thinking much more than it is a body of knowledge. My mission is to keep their curiosity alive and help them explore the 'why' behind everything.",
    image: faculty3,
    status: "active"
  },
  {
    id: "fac_seed_4",
    name: "Rohit Gupta",
    designation: "Computer Science Faculty",
    qualification: "MCA",
    experience: "7+ Years Experience",
    bio: "Technology is a powerful tool to change the world. I teach coding not just as a technical skill, but as a language for creative problem-solving and critical thinking.",
    image: faculty4,
    status: "active"
  },
  {
    id: "fac_seed_5",
    name: "Neha Mishra",
    designation: "English Faculty",
    qualification: "M.A English",
    experience: "9+ Years Experience",
    bio: "A book is a device to ignite the imagination. Through language and literature, I strive to empower our children to communicate their unique voices clearly and confidently.",
    image: faculty5,
    status: "active"
  },
  {
    id: "fac_seed_6",
    name: "Amit Tiwari",
    designation: "Sports Coordinator",
    qualification: "B.P.Ed",
    experience: "12+ Years Experience",
    bio: "Sports teach us character, discipline, and resilience. Winning is great, but learning how to rise after a fall is the ultimate lesson of physical education.",
    image: faculty6,
    status: "active"
  }
];

const DEFAULT_NEWS = [
  {
    id: "news_seed_1",
    title: "National Robotics Olympiad Winners",
    description: "Our school Robotics Team 'Techno-Kings' secured 1st place in the National Robotics Olympiad 2026 held in New Delhi, beating over 150 participating schools.",
    image: newsPlaceholder1,
    date: "2026-05-15",
    status: "active"
  },
  {
    id: "news_seed_2",
    title: "Annual Day Celebrations Announced",
    description: "Royal Kids Public School announces its Annual Cultural Fest 'Vibrance 2026' to be held on November 24th at the state auditorium. Auditions for plays and dances start next week.",
    image: newsPlaceholder2,
    date: "2026-06-01",
    status: "active"
  },
  {
    id: "news_seed_3",
    title: "Inter-School Sports Gala 2026",
    description: "Royal Kids students clinched the overall champions trophy at the Greenfield Athletics meet, securing 12 Gold, 8 Silver, and 5 Bronze medals across events.",
    image: newsPlaceholder3,
    date: "2026-06-08",
    status: "active"
  },
  {
    id: "news_seed_4",
    title: "Science & Innovation Fair 2026",
    description: "Royal Kids hosted its annual Science & Innovation Fair where students from grades 6-8 showcased over 80 working models on renewable energy, IoT-based automation, and sustainable farming. Dr. Shastri praised the creative depth shown by the participants.",
    image: newsPlaceholder4,
    date: "2026-06-09",
    status: "active"
  },
  {
    id: "news_seed_5",
    title: "Investiture Ceremony 2026-27",
    description: "The school held its solemn Investiture Ceremony for the new academic year. The newly elected student council took their oath of office, promising to uphold the values of leadership, integrity, and service to the school community.",
    image: newsPlaceholder5,
    date: "2026-06-10",
    status: "active"
  },
  {
    id: "news_seed_6",
    title: "Green School Initiative Launch",
    description: "In celebration of Environment Month, the Eco-Club launched a zero-plastic campus drive along with a tree plantation campaign. Over 200 saplings were planted in and around the campus by students and staff members.",
    image: newsPlaceholder6,
    date: "2026-06-11",
    status: "active"
  }
];

export async function seedDatabaseIfNeeded(): Promise<void> {
  if (!db) return;

  try {
    const defaultDocRef = doc(db, "system", "defaultContent");
    const docSnap = await getDoc(defaultDocRef);

    if (docSnap.exists() && docSnap.data().seeded === true) {
      // Already seeded once. Exit!
      return;
    }

    console.log("Database has not been seeded yet. Seeding default content...");

    // Seeding Gallery (Batching writes to optimize Firestore writes)
    const galleryBatch = writeBatch(db);
    DEFAULT_GALLERY.forEach((item) => {
      const docRef = doc(db, "gallery", item.id);
      galleryBatch.set(docRef, {
        img: item.img,
        imageUrl: item.img,
        thumbnailUrl: item.img,
        publicId: "static_seed",
        title: item.title,
        desc: item.desc,
        tag: item.tag,
        status: item.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "system",
        updatedBy: "system"
      });
    });
    await galleryBatch.commit();

    // Seeding Faculty
    const facultyBatch = writeBatch(db);
    DEFAULT_FACULTY.forEach((item) => {
      const docRef = doc(db, "faculty", item.id);
      facultyBatch.set(docRef, {
        name: item.name,
        designation: item.designation,
        qualification: item.qualification,
        experience: item.experience,
        bio: item.bio,
        image: item.image,
        imageUrl: item.image,
        thumbnailUrl: item.image,
        publicId: "static_seed",
        status: item.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "system",
        updatedBy: "system"
      });
    });
    await facultyBatch.commit();

    // Seeding News
    const newsBatch = writeBatch(db);
    DEFAULT_NEWS.forEach((item) => {
      const docRef = doc(db, "news", item.id);
      newsBatch.set(docRef, {
        title: item.title,
        description: item.description,
        image: item.image,
        imageUrl: item.image,
        thumbnailUrl: item.image,
        publicId: "static_seed",
        date: item.date,
        status: item.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "system",
        updatedBy: "system"
      });
    });
    await newsBatch.commit();

    // Mark as seeded in system/defaultContent
    await setDoc(defaultDocRef, {
      seeded: true,
      seededAt: new Date().toISOString()
    });

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error during seeding", error);
  }
}
