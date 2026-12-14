import { SplitSlide } from "@/components/talk/layouts";
import Placeholder, { MissingText } from "@/components/talk/Placeholder";

export default function BibreadyProducto() {
  return (
    <SplitSlide
      eyebrow="Bibready · 3 de 3"
      title="El producto"
      media={<Placeholder label="capturas del producto actual" />}
    >
      <p>bibready.com</p>
      <p>
        <MissingText>dónde está hoy: uso, cifras, siguientes pasos</MissingText>
      </p>
    </SplitSlide>
  );
}
