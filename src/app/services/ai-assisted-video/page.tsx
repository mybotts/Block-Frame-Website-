import { notFound } from "next/navigation";
import VideoServicePage from "@/components/VideoServicePage";
import { getVideoService, videoServiceMetadata } from "@/lib/videoServices";

const service = getVideoService("ai-assisted-video");

export const metadata = service ? videoServiceMetadata(service) : {};

export default function AiAssistedVideoPage() {
  if (!service) notFound();
  return <VideoServicePage service={service} />;
}
