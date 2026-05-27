import { CredentialDetail, CredentialItem } from "@/modules/credentials/domain/credential.types";

const MEDALVERSE_LOGO = "/app/assets/logos/medalverse-logo.svg";
const OTHER_ICON = "/app/assets/icons/cone.svg";

const MOCK_EVENT_COVERS = [
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503428593586-e225b39bddfe?q=80&w=2000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=2000&auto=format&fit=crop",
];

/** Existing Metaverse/Medalverse credentials (logo + verified tick per assignment). */
const DEMO_MEDALVERSE_CREDENTIALS: CredentialItem[] = [
  {
    id: "cred-demo-portfolio",
    type: "Certificate",
    title: "Medalverse Demo - UX Design Certificate",
    description: "Completed advanced UX research and prototyping with distinction.",
    issuedOn: "May 1, 2026",
    organization: "Medalverse Academy",
    isVerified: true,
    category: "portfolio",
    visibility: "private",
    source: "medalverse",
    issuerLogo: MEDALVERSE_LOGO,
    coverImage: MOCK_EVENT_COVERS[0],
  },
  {
    id: "cred-demo-hackathon",
    type: "Trophy",
    title: "Medalverse Demo - AI Hackathon Winner",
    description: "First place at the AI Hackathon 2026 in Bangkok.",
    issuedOn: "Jun 15, 2026",
    organization: "Chulalongkorn University",
    isVerified: true,
    category: "events",
    visibility: "public",
    source: "medalverse",
    issuerLogo: MEDALVERSE_LOGO,
    coverImage: MOCK_EVENT_COVERS[1],
  },
  {
    id: "cred-demo-workshop",
    type: "Badge",
    title: "Medalverse Demo - Startup Workshop",
    description: "Participated in a 3-day entrepreneurship and pitching workshop.",
    issuedOn: "Jul 10, 2026",
    organization: "Thammasat University",
    isVerified: true,
    category: "events",
    visibility: "public",
    source: "medalverse",
    issuerLogo: MEDALVERSE_LOGO,
    coverImage: MOCK_EVENT_COVERS[2],
  },
];

const BASE_OTHER_CREDENTIALS: CredentialItem[] = Array.from({ length: 8 }, (_, index) => ({
  id: `cred-other-${index + 1}`,
  type: index % 2 === 0 ? "Trophy" : "Certificate",
  title: index % 2 === 0 ? "Tech Innovation Summit USA 2025" : "Global AI Innovation Award 2026",
  description:
    "Join us for a spectacular evening at the Annual Gala of Excellence, where we celebrate outstanding achievements in our community.",
  issuedOn: "Oct 1, 2024",
  organization: "Regional Arts Council",
  isVerified: false,
  category: index % 3 === 0 ? ("portfolio" as const) : ("events" as const),
  visibility: index % 3 === 0 ? ("private" as const) : ("public" as const),
  source: "other" as const,
  issuerLogo: OTHER_ICON,
  coverImage: MOCK_EVENT_COVERS[index % MOCK_EVENT_COVERS.length],
}));

const BASE_CREDENTIALS: CredentialItem[] = [...DEMO_MEDALVERSE_CREDENTIALS, ...BASE_OTHER_CREDENTIALS];

export function queryMockCredentials(query: {
  search: string;
  tab: "all" | "events";
  page: number;
  pageSize: number;
  empty?: boolean;
}) {
  if (query.empty) {
    return { items: [] as CredentialItem[], total: 0, totalPages: 1, page: 1, pageSize: query.pageSize };
  }

  const search = query.search.trim().toLowerCase();

  let items = BASE_CREDENTIALS.filter((item) => {
    if (query.tab === "events" && item.category !== "events") {
      return false;
    }

    if (!search) {
      return true;
    }

    return `${item.title} ${item.organization}`.toLowerCase().includes(search);
  });

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);

  items = items.slice((page - 1) * query.pageSize, page * query.pageSize);

  return { items, total, totalPages, page, pageSize: query.pageSize };
}

export function getMockCredentialById(id: string): CredentialDetail | null {
  const credential = BASE_CREDENTIALS.find((item) => item.id === id);
  if (!credential) {
    return null;
  }

  return {
    credential,
    recipientName: "Daniel Lee",
    credentialId: `MV-${id.toUpperCase()}`,
    credentialCategory: credential.type,
    organizationAbbreviation: credential.source === "medalverse" ? "MV" : "ORG",
    organizationName: credential.organization,
    rank: "First place",
    issueDate: credential.issuedOn,
    expiryDate: "No Expiration",
    keyLearning: credential.description,
    skills: ["Communication", "Collaboration"],
    evidence: ["Event completion record"],
    verifyUrl: `https://medalverse.ai/verify/${id}`,
    eventName: credential.title,
    eventDescription: credential.description,
  };
}
