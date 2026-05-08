import type { Metadata } from "next";
import Projects from "@/pages/Projects";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return <Projects />;
}
