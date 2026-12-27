export const site = {
  name: "Kareem Ibrahem",
  firstName: "Kareem",
  lastName: "Ibrahem",
  role: "Full-Stack Developer",
  location: "Egypt",
  email: "elkok.dev@gmail.com",
  phone: "+201126037698",
  phoneDisplay: "+20 11 2603 7698",
  whatsapp: "https://wa.me/201126037698",
  linkedin: "https://www.linkedin.com/in/kereemibrahem",
  github: "https://github.com/x1964",
  instagram: "https://www.instagram.com/kareem_ibrahem19",
  facebook: "https://www.facebook.com/kareem.ibrahim.408913/",
  cvPath: "/resume.pdf",
  description:
    "Full-stack developer building modern web applications, SaaS products, and AI-powered experiences.",
} as const;

export const navLinks = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "#about" },
  { label: "Expertise", href: "#folders" },
  { label: "Contact", href: "#contact" },
] as const;

export const sectionIds = ["about", "folders", "journey", "process", "contact"] as const;
