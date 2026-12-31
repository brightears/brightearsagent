import { permanentRedirect } from "next/navigation";

// The private links from before the release. Browsers keep the part after #, so a saved concept still opens.
export default function OldPrivateLink() { permanentRedirect("/music-concept"); }
