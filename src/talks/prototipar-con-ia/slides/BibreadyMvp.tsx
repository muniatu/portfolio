import { SplitSlide } from "@/components/talk/layouts";
import Placeholder, { MissingText } from "@/components/talk/Placeholder";

export default function BibreadyMvp() {
  return (
    <SplitSlide
      eyebrow="Bibready · 2 de 3"
      title="El MVP"
      media={<Placeholder label="capturas del MVP" />}
    >
      <p>
        <MissingText>qué tenía el MVP y cómo se construyó</MissingText>
      </p>
    </SplitSlide>
  );
}
