import { notFound } from "next/navigation";
import VideoServicePage from "@/components/VideoServicePage";
import { getVideoService, videoServiceMetadata } from "@/lib/videoServices";

const service = getVideoService("youtube-editing");

export const metadata = service ? videoServiceMetadata(service) : {};

export default function YoutubeEditingPage() {
  if (!service) notFound();
  return <VideoServicePage service={service} />;
}
