import { notFound } from "next/navigation";
import VideoServicePage from "@/components/VideoServicePage";
import { getVideoService, videoServiceMetadata } from "@/lib/videoServices";

const service = getVideoService("saas-launch-videos");

export const metadata = service ? videoServiceMetadata(service) : {};

export default function SaasLaunchVideosPage() {
  if (!service) notFound();
  return <VideoServicePage service={service} />;
}
