import Globe from "@/components/Globe";

export default function Home() {
  return (
    <div className="globe-container">
      <div className="star-field" />
      <div className="grid-overlay" />
      <Globe />
      <div className="vignette" />
    </div>
  );
}
