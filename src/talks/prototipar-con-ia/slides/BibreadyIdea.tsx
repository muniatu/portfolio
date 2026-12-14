import { SplitSlide } from "@/components/talk/layouts";
import Placeholder, { MissingText } from "@/components/talk/Placeholder";

export default function BibreadyIdea() {
  return (
    <SplitSlide
      eyebrow="Bibready · 1 de 3"
      title="La idea"
      media={<Placeholder label="el primer boceto o prototipo de la idea" />}
    >
      <p>Un marketplace para traspasar dorsales de carreras.</p>
      <p>
        <MissingText>cómo nació la idea</MissingText>
      </p>
    </SplitSlide>
  );
}
