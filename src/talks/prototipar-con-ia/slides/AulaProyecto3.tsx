import { MediaSlide } from "@/components/talk/layouts";
import { MissingText } from "@/components/talk/Placeholder";

export default function AulaProyecto3() {
  return (
    <MediaSlide
      title="Proyecto de estudiante 3"
      placeholder="capturas, vídeo o prototipo del proyecto 3"
      caption={<MissingText>nombre del proyecto, estudiante y escuela</MissingText>}
    />
  );
}
