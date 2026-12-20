import { notFound } from "next/navigation";
import VideoServicePage from "@/components/VideoServicePage";
import { getVideoService, videoServiceMetadata } from "@/lib/videoServices";

const service = getVideoService("commercial-editing");

export const metadata = service ? videoServiceMetadata(service) : {};

export default function CommercialEditingPage() {
  if (!service) notFound();
  return <VideoServicePage service={service} />;
}
