import { AiIskre } from "@/components/ui/brand";
import { Uskoro } from "@/components/ui/Uskoro";

export default function RetrospektivaPage() {
  return (
    <Uskoro title="Retrospektiva" icon={<AiIskre size={20} />}>
      Na kraju sprinta AI napiše kratak pregled: šta je urađeno, šta je kasnilo i šta da probate sledeći put. Vi ga izmenite i
      sačuvate kao zapisnik. Ovaj ekran stiže u sledećem sprintu.
    </Uskoro>
  );
}
