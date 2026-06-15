import {
  Wind,
  Droplets,
  Utensils,
  Bus,
  Activity,
  Laptop,
  FlaskConical,
  Flame,
  Palette,
  LucideIcon,
} from "lucide-react";
import facilityLibrary from "@/assets/images/facility-library.jpg";
import facilityWater from "@/assets/images/facility-water.png";
import facilityCanteen from "@/assets/images/facility-canteen.png";
import facilityTransport from "@/assets/images/facility-transport.png";
import facilityLab from "@/assets/images/facility-lab.jpg";
import gallery4 from "@/assets/images/gallery-4.jpg";
import facilitySports from "@/assets/images/facility-sports.jpg";
import gallery1 from "@/assets/images/gallery-1.jpg";

export interface FacilityItem {
  img: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

export const FACILITIES: FacilityItem[] = [
  {
    img: facilityLibrary,
    title: "Air-Conditioned Classrooms",
    subtitle: "Climate Controlled • Smart Boards • Digital Education",
    icon: Wind,
  },
  {
    img: facilityWater,
    title: "Purified Water Cooler",
    subtitle: "Multi-stage RO • Clean Cold Water • Smart Dispenser",
    icon: Droplets,
  },
  {
    img: facilityCanteen,
    title: "Hygienic Canteen",
    subtitle: "Nutritious Food • Fresh Snacks • Strict Standards",
    icon: Utensils,
  },
  {
    img: facilityTransport,
    title: "Safe Transport Facilities",
    subtitle: "GPS Tracking • Professional Drivers • CCTV Monitored",
    icon: Bus,
  },
  {
    img: facilityLab,
    title: "STEM & Robotics Lab",
    subtitle: "Robotics Kits • Fun Experiments • Discovery Learning",
    icon: Activity,
  },
  {
    img: gallery4,
    title: "Computer & Coding Lab",
    subtitle: "Coding Basics • Digital Skills • Technology Learning",
    icon: Laptop,
  },
  {
    img: facilityLab,
    title: "Junior Science Lab",
    subtitle: "Fun Experiments • STEM Activities • Discovery Learning",
    icon: FlaskConical,
  },
  {
    img: facilitySports,
    title: "Sports & Athletics Arena",
    subtitle: "Track & Field • Indoor Sports • Fitness Programs",
    icon: Flame,
  },
  {
    img: gallery1,
    title: "Art & Creativity Studio",
    subtitle: "Painting & Drawing • Clay Modeling • Creative Crafts",
    icon: Palette,
  },
];
