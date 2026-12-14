import { MediaSlide } from "@/components/talk/layouts";
import { MissingText } from "@/components/talk/Placeholder";

export default function AulaProyecto1() {
  return (
    <MediaSlide
      title="Proyecto de estudiante 1"
      placeholder="capturas, vídeo o prototipo del proyecto 1"
      caption={<MissingText>nombre del proyecto, estudiante y escuela</MissingText>}
    />
  );
}
