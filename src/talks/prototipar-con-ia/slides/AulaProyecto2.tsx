import { MediaSlide } from "@/components/talk/layouts";
import { MissingText } from "@/components/talk/Placeholder";

export default function AulaProyecto2() {
  return (
    <MediaSlide
      title="Proyecto de estudiante 2"
      placeholder="capturas, vídeo o prototipo del proyecto 2"
      caption={<MissingText>nombre del proyecto, estudiante y escuela</MissingText>}
    />
  );
}
