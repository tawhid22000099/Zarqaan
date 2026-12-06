import PageTransition3D from "@/components/effects/PageTransition3D";

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition3D>{children}</PageTransition3D>;
}
