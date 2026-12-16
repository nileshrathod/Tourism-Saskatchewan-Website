import { DEFAULT_SITE_CONFIG, SITE_CONFIG, todayYmdLocal } from '../config/site';
import type {
  AuditLogEntry,
  BusinessListing,
  CmsUser,
  ContentItem,
  ContentRevision,
  ContentStatus,
  DashboardMetrics,
  EventListing,
  EventRevision,
  ListingRevision,
  MediaAsset,
  OfferRevision,
  OperatorSubmission,
  PublicBusinessListing,
  PublicContentItem,
  PublicEventListing,
  PublicTravelOffer,
  SiteConfigPayload,
  TravelOffer,
  UserRole,
} from '../types/cms';
import type {
  OperatorSubmissionPayload,
  SaveContentPayload,
  SaveEventPayload,
  SaveListingPayload,
  SaveOfferPayload,
  WorkflowActionName,
} from './api';
import type { StaticPublicSnapshot } from './staticDataFallback';

export interface StaticRoleCapability {
  label: string;
  summary: string;
  canCreate: boolean;
  canEditAny: boolean;
  canSubmitReview: boolean;
  canApprove: boolean;
  canPublish: boolean;
  canArchive: boolean;
  canRestoreVersion: boolean;
  canUploadMedia: boolean;
  canDeleteMedia: boolean;
  canManageUsers: boolean;
}

export const STATIC_ROLE_CAPABILITIES: Record<UserRole, StaticRoleCapability> = {
  administrator: {
    label: 'Administrator',
    summary:
      'Full editorial, publishing, scheduling, version restoration, media governance, audit inspection, and user/role administration.',
    canCreate: true,
    canEditAny: true,
    canSubmitReview: true,
    canApprove: true,
    canPublish: true,
    canArchive: true,
    canRestoreVersion: true,
    canUploadMedia: true,
    canDeleteMedia: true,
    canManageUsers: true,
  },
  editor: {
    label: 'Editor',
    summary:
      'Create, edit, duplicate, and organize content across all authors; submit for review; manage media metadata; restore content revisions.',
    canCreate: true,
    canEditAny: true,
    canSubmitReview: true,
    canApprove: false,
    canPublish: false,
    canArchive: true,
    canRestoreVersion: true,
    canUploadMedia: true,
    canDeleteMedia: true,
    canManageUsers: false,
  },
  reviewer: {
    label: 'Reviewer / Approver',
    summary:
      'Inspect drafts in live preview, approve submissions for publication, or return items to draft with editorial revision notes.',
    canCreate: false,
    canEditAny: false,
    canSubmitReview: false,
    canApprove: true,
    canPublish: false,
    canArchive: false,
    canRestoreVersion: false,
    canUploadMedia: false,
    canDeleteMedia: false,
    canManageUsers: false,
  },
  author: {
    label: 'Author',
    summary:
      'Create new draft pages and articles, edit own drafts, upload media, preview drafts, and submit drafts for editorial review.',
    canCreate: true,
    canEditAny: false,
    canSubmitReview: true,
    canApprove: false,
    canPublish: false,
    canArchive: false,
    canRestoreVersion: false,
    canUploadMedia: true,
    canDeleteMedia: false,
    canManageUsers: false,
  },
};

interface StoredUser extends CmsUser {
  passwordHash: string;
  passwordSalt: string;
}

interface StaticCmsOverlay {
  version: number;
  users: StoredUser[];
  pageOverrides: Record<string, ContentItem>;
  listingOverrides: Record<string, BusinessListing>;
  eventOverrides: Record<string, EventListing>;
  deletedEventIds: string[];
  offerOverrides: Record<string, TravelOffer>;
  deletedOfferIds: string[];
  submissions: OperatorSubmission[];
  contentRevisions: Record<string, ContentRevision[]>;
  listingRevisions: Record<string, ListingRevision[]>;
  eventRevisions: Record<string, EventRevision[]>;
  offerRevisions: Record<string, OfferRevision[]>;
  customMedia: MediaAsset[];
  mediaMetadataOverrides: Record<string, { altText: string; caption: string; category: string }>;
  deletedMediaIds: string[];
  auditLogs: AuditLogEntry[];
  siteConfig: SiteConfigPayload | null;
}

const OVERLAY_STORAGE_KEY = 'ts_static_cms_overlay_v1';

const activeSessions = new Map<string, { userId: string; expiresAt: number }>();
let baseSnapshotPromise: Promise<StaticPublicSnapshot> | null = null;

function emptyOverlay(): StaticCmsOverlay {
  return {
    version: 1,
    users: [],
    pageOverrides: {},
    listingOverrides: {},
    eventOverrides: {},
    deletedEventIds: [],
    offerOverrides: {},
    deletedOfferIds: [],
    submissions: [],
    contentRevisions: {},
    listingRevisions: {},
    eventRevisions: {},
    offerRevisions: {},
    customMedia: [],
    mediaMetadataOverrides: {},
    deletedMediaIds: [],
    auditLogs: [],
    siteConfig: null,
  };
}

function readOverlay(): StaticCmsOverlay {
  if (typeof window === 'undefined') return emptyOverlay();
  try {
    const raw = localStorage.getItem(OVERLAY_STORAGE_KEY);
    if (!raw) return emptyOverlay();
    const parsed = JSON.parse(raw) as Partial<StaticCmsOverlay>;
    return {
      ...emptyOverlay(),
      ...parsed,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      pageOverrides: parsed.pageOverrides || {},
      listingOverrides: parsed.listingOverrides || {},
      eventOverrides: parsed.eventOverrides || {},
      deletedEventIds: Array.isArray(parsed.deletedEventIds) ? parsed.deletedEventIds : [],
      offerOverrides: parsed.offerOverrides || {},
      deletedOfferIds: Array.isArray(parsed.deletedOfferIds) ? parsed.deletedOfferIds : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      contentRevisions: parsed.contentRevisions || {},
      listingRevisions: parsed.listingRevisions || {},
      eventRevisions: parsed.eventRevisions || {},
      offerRevisions: parsed.offerRevisions || {},
      customMedia: Array.isArray(parsed.customMedia) ? parsed.customMedia : [],
      mediaMetadataOverrides: parsed.mediaMetadataOverrides || {},
      deletedMediaIds: Array.isArray(parsed.deletedMediaIds) ? parsed.deletedMediaIds : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      siteConfig: parsed.siteConfig || null,
    };
  } catch {
    return emptyOverlay();
  }
}

function writeOverlay(overlay: StaticCmsOverlay): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(OVERLAY_STORAGE_KEY, JSON.stringify(overlay));
  } catch {
    // Trim oldest audit logs if localStorage quota is approached
    try {
      const trimmed: StaticCmsOverlay = {
        ...overlay,
        auditLogs: overlay.auditLogs.slice(0, 60),
      };
      localStorage.setItem(OVERLAY_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      throw new Error(
        'Browser storage limit reached. Try smaller images or click Reset Sandbox in the CMS sidebar.'
      );
    }
  }
}

export function fetchRawStaticSnapshot(): Promise<StaticPublicSnapshot> {
  if (!baseSnapshotPromise) {
    const url = `${SITE_CONFIG.basePath}/static-data/snapshot.json`;
    baseSnapshotPromise = fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Static data snapshot unavailable (${res.status})`);
        return (await res.json()) as StaticPublicSnapshot;
      })
      .catch(() => ({
        generatedAt: new Date().toISOString(),
        siteConfig: DEFAULT_SITE_CONFIG,
        pages: [],
        listings: [],
        events: [],
        offers: [],
      }));
  }
  return baseSnapshotPromise;
}

function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic non-crypto fallback only for environments lacking SubtleCrypto
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${randomHex(4)}`;
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now().toString(36)}`
  );
}

function toPublicUser(u: StoredUser): CmsUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt,
  };
}

function recordStaticAudit(
  overlay: StaticCmsOverlay,
  actor: CmsUser | null,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): void {
  const entry: AuditLogEntry = {
    id: makeId('aud'),
    actorId: actor?.id || null,
    actorName: actor?.name || 'System',
    actorRole: actor?.role || 'system',
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString(),
  };
  overlay.auditLogs = [entry, ...overlay.auditLogs].slice(0, 200);
}

function requireStaticUser(token: string, allowedRoles?: UserRole[]): CmsUser {
  const session = activeSessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    throw new Error('Session expired or not recognized. Please sign in again.');
  }
  const overlay = readOverlay();
  const stored = overlay.users.find((u) => u.id === session.userId);
  if (!stored) {
    throw new Error('Account not found in local sandbox.');
  }
  if (allowedRoles && !allowedRoles.includes(stored.role)) {
    throw new Error(
      `Insufficient permissions. This action requires one of the following roles: ${allowedRoles.join(', ')}.`
    );
  }
  return toPublicUser(stored);
}

// ---------------------------------------------------------------------------
// Converters between snapshot public entities and full CMS admin entities
// ---------------------------------------------------------------------------
function publicPageToContentItem(p: PublicContentItem): ContentItem {
  return {
    ...p,
    status: 'published',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: p.publishedAt || p.updatedAt,
    authorId: 'seed-admin',
    authorName: 'Tourism Saskatchewan Editorial',
    updatedBy: 'seed-admin',
    updatedByName: 'Tourism Saskatchewan Editorial',
    createdAt: p.publishedAt || p.updatedAt,
    updatedAt: p.updatedAt || p.publishedAt,
  };
}

function publicListingToAdminListing(l: PublicBusinessListing): BusinessListing {
  return {
    ...l,
    status: 'published',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: l.publishedAt || l.updatedAt,
    authorId: 'seed-admin',
    authorName: 'Tourism Saskatchewan Editorial',
    updatedBy: 'seed-admin',
    updatedByName: 'Tourism Saskatchewan Editorial',
    createdAt: l.publishedAt || l.updatedAt,
    updatedAt: l.updatedAt || l.publishedAt,
  };
}

function publicEventToAdminEvent(e: PublicEventListing): EventListing {
  return {
    ...e,
    status: 'published',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: e.publishedAt || e.updatedAt,
    authorId: 'seed-admin',
    authorName: 'Tourism Saskatchewan Editorial',
    updatedBy: 'seed-admin',
    updatedByName: 'Tourism Saskatchewan Editorial',
    createdAt: e.publishedAt || e.updatedAt,
    updatedAt: e.updatedAt || e.publishedAt,
  };
}

function publicOfferToAdminOffer(o: PublicTravelOffer): TravelOffer {
  return {
    ...o,
    status: 'published',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: o.publishedAt || o.updatedAt,
    authorId: 'seed-admin',
    authorName: 'Tourism Saskatchewan Editorial',
    updatedBy: 'seed-admin',
    updatedByName: 'Tourism Saskatchewan Editorial',
    createdAt: o.publishedAt || o.updatedAt,
    updatedAt: o.updatedAt || o.publishedAt,
  };
}

async function getAllPages(overlay: StaticCmsOverlay): Promise<ContentItem[]> {
  const snap = await fetchRawStaticSnapshot();
  const map = new Map<string, ContentItem>();
  for (const p of snap.pages) {
    map.set(p.id, publicPageToContentItem(p));
  }
  for (const [id, item] of Object.entries(overlay.pageOverrides)) {
    map.set(id, item);
  }
  return Array.from(map.values()).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

async function getAllListings(overlay: StaticCmsOverlay): Promise<BusinessListing[]> {
  const snap = await fetchRawStaticSnapshot();
  const map = new Map<string, BusinessListing>();
  for (const l of snap.listings) {
    map.set(l.id, publicListingToAdminListing(l));
  }
  for (const [id, item] of Object.entries(overlay.listingOverrides)) {
    map.set(id, item);
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

async function getAllEvents(overlay: StaticCmsOverlay): Promise<EventListing[]> {
  const snap = await fetchRawStaticSnapshot();
  const deleted = new Set(overlay.deletedEventIds);
  const map = new Map<string, EventListing>();
  for (const e of snap.events) {
    if (!deleted.has(e.id)) map.set(e.id, publicEventToAdminEvent(e));
  }
  for (const [id, item] of Object.entries(overlay.eventOverrides)) {
    if (!deleted.has(id)) map.set(id, item);
  }
  return Array.from(map.values()).sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
}

async function getAllOffers(overlay: StaticCmsOverlay): Promise<TravelOffer[]> {
  const snap = await fetchRawStaticSnapshot();
  const deleted = new Set(overlay.deletedOfferIds);
  const map = new Map<string, TravelOffer>();
  for (const o of snap.offers) {
    if (!deleted.has(o.id)) map.set(o.id, publicOfferToAdminOffer(o));
  }
  for (const [id, item] of Object.entries(overlay.offerOverrides)) {
    if (!deleted.has(id)) map.set(id, item);
  }
  return Array.from(map.values()).sort((a, b) => (a.validUntil || '').localeCompare(b.validUntil || ''));
}

/**
 * Merged published view for the public website in GitHub Pages static mode,
 * so any CMS publish/edit/deactivation/config update immediately reflects publicly in this browser.
 */
export async function getMergedPublicSnapshot(): Promise<StaticPublicSnapshot> {
  const snap = await fetchRawStaticSnapshot();
  const overlay = readOverlay();

  const pages = (await getAllPages(overlay))
    .filter((p) => p.status === 'published')
    .map<PublicContentItem>((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      contentType: p.contentType,
      region: p.region,
      category: p.category,
      excerpt: p.excerpt,
      bodyHtml: p.bodyHtml,
      heroImageUrl: p.heroImageUrl,
      heroImageAlt: p.heroImageAlt,
      sections: p.sections,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      publishedAt: p.publishedAt || p.updatedAt,
      updatedAt: p.updatedAt,
    }));

  const listings = (await getAllListings(overlay))
    .filter((l) => l.status === 'published')
    .map<PublicBusinessListing>((l) => ({
      id: l.id,
      slug: l.slug,
      name: l.name,
      listingType: l.listingType,
      subcategories: l.subcategories,
      travelZone: l.travelZone,
      community: l.community,
      shortDescription: l.shortDescription,
      fullDescriptionHtml: l.fullDescriptionHtml,
      primaryImageUrl: l.primaryImageUrl,
      primaryImageAlt: l.primaryImageAlt,
      gallery: l.gallery,
      address: l.address,
      postalCode: l.postalCode,
      latitude: l.latitude,
      longitude: l.longitude,
      phone: l.phone,
      email: l.email,
      websiteUrl: l.websiteUrl,
      socialLinks: l.socialLinks,
      seasonalAvailability: l.seasonalAvailability,
      openingHours: l.openingHours,
      amenities: l.amenities,
      activities: l.activities,
      accessibilityInfo: l.accessibilityInfo,
      seoTitle: l.seoTitle,
      seoDescription: l.seoDescription,
      publishedAt: l.publishedAt || l.updatedAt,
      updatedAt: l.updatedAt,
    }));

  const events = (await getAllEvents(overlay))
    .filter((e) => e.status === 'published')
    .map<PublicEventListing>((e) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      category: e.category,
      travelZone: e.travelZone,
      community: e.community,
      venueName: e.venueName,
      address: e.address,
      startDate: e.startDate,
      endDate: e.endDate,
      startTime: e.startTime,
      endTime: e.endTime,
      recurrenceInfo: e.recurrenceInfo,
      shortDescription: e.shortDescription,
      fullDescriptionHtml: e.fullDescriptionHtml,
      primaryImageUrl: e.primaryImageUrl,
      primaryImageAlt: e.primaryImageAlt,
      externalEventUrl: e.externalEventUrl,
      ticketUrl: e.ticketUrl,
      organizerName: e.organizerName,
      relatedListingId: e.relatedListingId,
      seoTitle: e.seoTitle,
      seoDescription: e.seoDescription,
      publishedAt: e.publishedAt || e.updatedAt,
      updatedAt: e.updatedAt,
    }));

  const offers = (await getAllOffers(overlay))
    .filter((o) => o.status === 'published')
    .map<PublicTravelOffer>((o) => ({
      id: o.id,
      slug: o.slug,
      title: o.title,
      offerCategory: o.offerCategory,
      travelZone: o.travelZone,
      shortDescription: o.shortDescription,
      fullDescriptionHtml: o.fullDescriptionHtml,
      eligibility: o.eligibility,
      priceOrSavings: o.priceOrSavings,
      validFrom: o.validFrom,
      validUntil: o.validUntil,
      promoImageUrl: o.promoImageUrl,
      promoImageAlt: o.promoImageAlt,
      bookingUrl: o.bookingUrl,
      operatorListingId: o.operatorListingId,
      operatorName: o.operatorName,
      seoTitle: o.seoTitle,
      seoDescription: o.seoDescription,
      publishedAt: o.publishedAt || o.updatedAt,
      updatedAt: o.updatedAt,
    }));

  return {
    generatedAt: snap.generatedAt,
    siteConfig: overlay.siteConfig || snap.siteConfig || DEFAULT_SITE_CONFIG,
    pages,
    listings,
    events,
    offers,
  };
}

// ---------------------------------------------------------------------------
// Auth (Browser-Local Static Sandbox)
// ---------------------------------------------------------------------------
export function staticGetAuthStatus(): {
  initialized: boolean;
  envConfigured: boolean;
  roleCapabilities: Record<UserRole, StaticRoleCapability>;
} {
  const overlay = readOverlay();
  return {
    initialized: overlay.users.length > 0,
    envConfigured: false,
    roleCapabilities: STATIC_ROLE_CAPABILITIES,
  };
}

export async function staticBootstrapAdmin(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: CmsUser }> {
  const name = payload.name.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;
  if (!name || name.length < 2) throw new Error('Administrator name is required.');
  if (!email || !email.includes('@')) throw new Error('Valid work email is required.');
  if (!password || password.length < 10) {
    throw new Error('Password must be at least 10 characters.');
  }

  const overlay = readOverlay();
  if (overlay.users.length > 0) {
    throw new Error('An administrator account already exists in this browser. Please sign in.');
  }

  const salt = randomHex(16);
  const hash = await sha256Hex(`${salt}:${password}`);
  const now = new Date().toISOString();
  const stored: StoredUser = {
    id: makeId('usr'),
    email,
    name,
    role: 'administrator',
    createdAt: now,
    passwordHash: hash,
    passwordSalt: salt,
  };

  overlay.users.push(stored);
  const publicUser = toPublicUser(stored);
  recordStaticAudit(
    overlay,
    publicUser,
    'auth.bootstrap',
    'user',
    publicUser.id,
    `Initialized browser-local CMS administrator (${email}).`
  );
  writeOverlay(overlay);

  const token = randomHex(32);
  activeSessions.set(token, {
    userId: stored.id,
    expiresAt: Date.now() + 8 * 3600 * 1000,
  });

  return { token, user: publicUser };
}

export async function staticLogin(
  emailInput: string,
  password: string
): Promise<{ token: string; user: CmsUser }> {
  const email = emailInput.trim().toLowerCase();
  const overlay = readOverlay();
  const stored = overlay.users.find((u) => u.email.toLowerCase() === email);
  if (!stored) {
    throw new Error('Invalid email address or password.');
  }
  const hash = await sha256Hex(`${stored.passwordSalt}:${password}`);
  if (hash !== stored.passwordHash) {
    throw new Error('Invalid email address or password.');
  }

  const publicUser = toPublicUser(stored);
  recordStaticAudit(overlay, publicUser, 'auth.login', 'user', publicUser.id, `Signed in (${email}).`);
  writeOverlay(overlay);

  const token = randomHex(32);
  activeSessions.set(token, {
    userId: stored.id,
    expiresAt: Date.now() + 8 * 3600 * 1000,
  });

  return { token, user: publicUser };
}

export function staticLogout(token: string | null): void {
  if (token) activeSessions.delete(token);
}

export function staticResetSandbox(): void {
  activeSessions.clear();
  if (typeof window !== 'undefined') {
    localStorage.removeItem(OVERLAY_STORAGE_KEY);
    localStorage.removeItem('ts_static_operator_submissions');
  }
}

// ---------------------------------------------------------------------------
// Workflow helper
// ---------------------------------------------------------------------------
function applyWorkflowStatus(
  currentStatus: ContentStatus,
  user: CmsUser,
  payload: { action: WorkflowActionName; note?: string; scheduledPublishAt?: string }
): {
  status: ContentStatus;
  reviewNote: string | null;
  scheduledPublishAt: string | null;
  publishedAt?: string | null;
} {
  const now = new Date().toISOString();
  switch (payload.action) {
    case 'submit_review':
      return { status: 'in_review', reviewNote: payload.note || null, scheduledPublishAt: null };
    case 'approve':
      if (!['administrator', 'reviewer'].includes(user.role)) {
        throw new Error('Only Reviewers or Administrators can approve content.');
      }
      return { status: 'approved', reviewNote: payload.note || 'Approved for publication.', scheduledPublishAt: null };
    case 'reject':
      if (!['administrator', 'reviewer'].includes(user.role)) {
        throw new Error('Only Reviewers or Administrators can return content to draft.');
      }
      return { status: 'draft', reviewNote: payload.note || 'Returned to draft for revision.', scheduledPublishAt: null };
    case 'publish':
      if (user.role !== 'administrator') {
        throw new Error('Only Administrators can publish live content.');
      }
      return {
        status: 'published',
        reviewNote: payload.note || null,
        scheduledPublishAt: null,
        publishedAt: now,
      };
    case 'schedule':
      if (user.role !== 'administrator') {
        throw new Error('Only Administrators can schedule publication.');
      }
      return {
        status: 'scheduled',
        reviewNote: payload.note || null,
        scheduledPublishAt: payload.scheduledPublishAt || now,
      };
    case 'unpublish':
      if (!['administrator', 'editor'].includes(user.role)) {
        throw new Error('Only Editors or Administrators can unpublish content.');
      }
      return { status: 'draft', reviewNote: payload.note || 'Unpublished to draft.', scheduledPublishAt: null };
    case 'archive':
      if (!['administrator', 'editor'].includes(user.role)) {
        throw new Error('Only Editors or Administrators can archive content.');
      }
      return { status: 'archived', reviewNote: payload.note || 'Archived.', scheduledPublishAt: null };
    default:
      return { status: currentStatus, reviewNote: payload.note || null, scheduledPublishAt: null };
  }
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
export async function staticFetchAdminDashboard(token: string): Promise<DashboardMetrics> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const [pages, listings, events, offers, media] = await Promise.all([
    getAllPages(overlay),
    getAllListings(overlay),
    getAllEvents(overlay),
    getAllOffers(overlay),
    buildMediaList(overlay),
  ]);

  const countStatus = (status: ContentStatus) => pages.filter((p) => p.status === status).length;
  const listingsIncomplete = listings.filter(
    (l) => !l.primaryImageUrl || !l.shortDescription || (!l.phone && !l.websiteUrl)
  ).length;

  const recentChanges: DashboardMetrics['recentChanges'] = [
    ...pages.map((p) => ({
      id: p.id,
      entityType: 'content' as const,
      title: p.title,
      slug: p.slug,
      subType: p.contentType,
      status: p.status,
      updatedAt: p.updatedAt,
      updatedByName: p.updatedByName || p.authorName || 'Editorial',
    })),
    ...listings.map((l) => ({
      id: l.id,
      entityType: 'listing' as const,
      title: l.name,
      slug: l.slug,
      subType: l.listingType,
      status: l.status,
      updatedAt: l.updatedAt,
      updatedByName: l.updatedByName || l.authorName || 'Editorial',
    })),
    ...events.map((e) => ({
      id: e.id,
      entityType: 'event' as const,
      title: e.title,
      slug: e.slug,
      subType: e.category,
      status: e.status,
      updatedAt: e.updatedAt,
      updatedByName: e.updatedByName || e.authorName || 'Editorial',
    })),
    ...offers.map((o) => ({
      id: o.id,
      entityType: 'offer' as const,
      title: o.title,
      slug: o.slug,
      subType: o.offerCategory,
      status: o.status,
      updatedAt: o.updatedAt,
      updatedByName: o.updatedByName || o.authorName || 'Editorial',
    })),
  ]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 12);

  return {
    totalItems: pages.length,
    draftCount: countStatus('draft'),
    inReviewCount: countStatus('in_review'),
    approvedCount: countStatus('approved'),
    scheduledCount: countStatus('scheduled'),
    publishedCount: countStatus('published'),
    archivedCount: countStatus('archived'),
    mediaCount: media.length,
    listingsTotal: listings.length,
    listingsPublished: listings.filter((l) => l.status === 'published').length,
    listingsIncomplete,
    eventsTotal: events.length,
    eventsPublished: events.filter((e) => e.status === 'published').length,
    offersTotal: offers.length,
    offersPublished: offers.filter((o) => o.status === 'published').length,
    recentChanges,
    recentAudit: overlay.auditLogs.slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// Content Pages + Version History
// ---------------------------------------------------------------------------
function pushPageRevision(
  overlay: StaticCmsOverlay,
  item: ContentItem,
  user: CmsUser,
  changeSummary: string
): number {
  const list = overlay.contentRevisions[item.id] || [];
  const nextVersion = list.length > 0 ? Math.max(...list.map((r) => r.versionNumber)) + 1 : 1;
  const rev: ContentRevision = {
    id: makeId('crev'),
    contentId: item.id,
    versionNumber: nextVersion,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    bodyHtml: item.bodyHtml,
    heroImageUrl: item.heroImageUrl,
    heroImageAlt: item.heroImageAlt,
    sections: item.sections,
    seoTitle: item.seoTitle,
    seoDescription: item.seoDescription,
    statusAtSave: item.status,
    changeSummary,
    createdBy: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
  };
  overlay.contentRevisions[item.id] = [rev, ...list];
  return nextVersion;
}

export async function staticFetchAdminPages(
  token: string,
  filters?: { status?: string; type?: string; q?: string }
): Promise<ContentItem[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let items = await getAllPages(overlay);
  if (filters?.status && filters.status !== 'all') {
    items = items.filter((p) => p.status === filters.status);
  }
  if (filters?.type && filters.type !== 'all') {
    items = items.filter((p) => p.contentType === filters.type);
  }
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter((p) =>
      `${p.title} ${p.slug} ${p.excerpt} ${p.region || ''} ${p.category || ''}`.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function staticFetchAdminPageById(token: string, id: string): Promise<ContentItem> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const items = await getAllPages(overlay);
  const found = items.find((p) => p.id === id);
  if (!found) throw new Error('Content page not found.');
  return found;
}

export async function staticCreateAdminPage(token: string, payload: SaveContentPayload): Promise<ContentItem> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const now = new Date().toISOString();
  const item: ContentItem = {
    id: makeId('pg'),
    slug: slugify(payload.slug || payload.title),
    title: payload.title.trim(),
    contentType: payload.contentType,
    region: payload.region || '',
    category: payload.category || '',
    excerpt: payload.excerpt || '',
    bodyHtml: payload.bodyHtml || '',
    heroImageUrl: payload.heroImageUrl || '',
    heroImageAlt: payload.heroImageAlt || '',
    sections: Array.isArray(payload.sections) ? payload.sections : [],
    seoTitle: payload.seoTitle || payload.title.trim(),
    seoDescription: payload.seoDescription || payload.excerpt || '',
    status: 'draft',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: null,
    authorId: user.id,
    authorName: user.name,
    updatedBy: user.id,
    updatedByName: user.name,
    createdAt: now,
    updatedAt: now,
  };
  overlay.pageOverrides[item.id] = item;
  pushPageRevision(overlay, item, user, payload.changeSummary || 'Initial draft created');
  recordStaticAudit(overlay, user, 'content.create', 'content', item.id, `Created page "${item.title}".`);
  writeOverlay(overlay);
  return item;
}

export async function staticUpdateAdminPage(
  token: string,
  id: string,
  payload: SaveContentPayload
): Promise<{ item: ContentItem; versionNumber: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const existing = (await getAllPages(overlay)).find((p) => p.id === id);
  if (!existing) throw new Error('Content page not found.');
  if (user.role === 'author' && existing.authorId !== user.id) {
    throw new Error('Authors can only edit their own pages.');
  }
  // Ensure baseline v1 snapshot exists before first edit
  if (!overlay.contentRevisions[id] || overlay.contentRevisions[id].length === 0) {
    pushPageRevision(overlay, existing, user, 'Original version before edit');
  }
  const now = new Date().toISOString();
  const updated: ContentItem = {
    ...existing,
    title: payload.title.trim(),
    slug: slugify(payload.slug || payload.title),
    contentType: payload.contentType,
    region: payload.region || '',
    category: payload.category || '',
    excerpt: payload.excerpt || '',
    bodyHtml: payload.bodyHtml || '',
    heroImageUrl: payload.heroImageUrl || '',
    heroImageAlt: payload.heroImageAlt || '',
    sections: Array.isArray(payload.sections) ? payload.sections : [],
    seoTitle: payload.seoTitle || payload.title.trim(),
    seoDescription: payload.seoDescription || payload.excerpt || '',
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: now,
  };
  overlay.pageOverrides[id] = updated;
  const versionNumber = pushPageRevision(overlay, updated, user, payload.changeSummary || 'Updated page content');
  recordStaticAudit(overlay, user, 'content.update', 'content', id, `Saved v${versionNumber} of "${updated.title}".`);
  writeOverlay(overlay);
  return { item: updated, versionNumber };
}

export async function staticDuplicateAdminPage(token: string, id: string): Promise<ContentItem> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const existing = await staticFetchAdminPageById(token, id);
  return staticCreateAdminPage(token, {
    title: `${existing.title} (Copy)`,
    slug: `${existing.slug}-copy-${Date.now().toString(36).slice(-4)}`,
    contentType: existing.contentType,
    region: existing.region || '',
    category: existing.category || '',
    excerpt: existing.excerpt,
    bodyHtml: existing.bodyHtml,
    heroImageUrl: existing.heroImageUrl,
    heroImageAlt: existing.heroImageAlt,
    sections: existing.sections,
    seoTitle: existing.seoTitle,
    seoDescription: existing.seoDescription,
    changeSummary: `Duplicated from "${existing.title}"`,
  });
}

export async function staticRunPageWorkflow(
  token: string,
  id: string,
  payload: { action: WorkflowActionName; note?: string; scheduledPublishAt?: string }
): Promise<ContentItem> {
  const user = requireStaticUser(token);
  const overlay = readOverlay();
  const existing = (await getAllPages(overlay)).find((p) => p.id === id);
  if (!existing) throw new Error('Content page not found.');
  const transition = applyWorkflowStatus(existing.status, user, payload);
  const updated: ContentItem = {
    ...existing,
    status: transition.status,
    reviewNote: transition.reviewNote,
    scheduledPublishAt: transition.scheduledPublishAt,
    publishedAt: transition.publishedAt !== undefined ? transition.publishedAt : existing.publishedAt,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.pageOverrides[id] = updated;
  recordStaticAudit(
    overlay,
    user,
    `content.${payload.action}`,
    'content',
    id,
    `Workflow "${payload.action}" applied to "${updated.title}" -> ${updated.status}.`
  );
  writeOverlay(overlay);
  return updated;
}

export async function staticFetchContentRevisions(token: string, id: string): Promise<ContentRevision[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const list = overlay.contentRevisions[id] || [];
  if (list.length > 0) return list;
  const existing = (await getAllPages(overlay)).find((p) => p.id === id);
  if (!existing) return [];
  return [
    {
      id: `crev-base-${existing.id}`,
      contentId: existing.id,
      versionNumber: 1,
      title: existing.title,
      slug: existing.slug,
      excerpt: existing.excerpt,
      bodyHtml: existing.bodyHtml,
      heroImageUrl: existing.heroImageUrl,
      heroImageAlt: existing.heroImageAlt,
      sections: existing.sections,
      seoTitle: existing.seoTitle,
      seoDescription: existing.seoDescription,
      statusAtSave: existing.status,
      changeSummary: 'Published baseline snapshot',
      createdBy: existing.authorId,
      createdByName: existing.authorName || 'Editorial',
      createdAt: existing.updatedAt,
    },
  ];
}

export async function staticRestoreContentRevision(
  token: string,
  contentId: string,
  revId: string
): Promise<{ item: ContentItem; restoredVersion: number; newVersion: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  const revs = await staticFetchContentRevisions(token, contentId);
  const target = revs.find((r) => r.id === revId);
  if (!target) throw new Error('Revision not found.');
  const existing = (await getAllPages(overlay)).find((p) => p.id === contentId);
  if (!existing) throw new Error('Content page not found.');
  const updated: ContentItem = {
    ...existing,
    title: target.title,
    slug: target.slug,
    excerpt: target.excerpt,
    bodyHtml: target.bodyHtml,
    heroImageUrl: target.heroImageUrl,
    heroImageAlt: target.heroImageAlt,
    sections: target.sections,
    seoTitle: target.seoTitle,
    seoDescription: target.seoDescription,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.pageOverrides[contentId] = updated;
  const newVersion = pushPageRevision(overlay, updated, user, `Restored from version v${target.versionNumber}`);
  recordStaticAudit(
    overlay,
    user,
    'content.restore',
    'content',
    contentId,
    `Restored "${updated.title}" from v${target.versionNumber} as v${newVersion}.`
  );
  writeOverlay(overlay);
  return { item: updated, restoredVersion: target.versionNumber, newVersion };
}

// ---------------------------------------------------------------------------
// Operator Listings + Version History
// ---------------------------------------------------------------------------
function pushListingRevision(
  overlay: StaticCmsOverlay,
  item: BusinessListing,
  user: CmsUser,
  changeSummary: string
): number {
  const list = overlay.listingRevisions[item.id] || [];
  const nextVersion = list.length > 0 ? Math.max(...list.map((r) => r.versionNumber)) + 1 : 1;
  const rev: ListingRevision = {
    id: makeId('lrev'),
    listingId: item.id,
    versionNumber: nextVersion,
    name: item.name,
    slug: item.slug,
    snapshotJson: JSON.stringify(item),
    statusAtSave: item.status,
    changeSummary,
    createdBy: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
  };
  overlay.listingRevisions[item.id] = [rev, ...list];
  return nextVersion;
}

export async function staticFetchAdminListings(
  token: string,
  filters?: { status?: string; type?: string; zone?: string; incomplete?: boolean; q?: string }
): Promise<BusinessListing[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let items = await getAllListings(overlay);
  if (filters?.status && filters.status !== 'all') items = items.filter((l) => l.status === filters.status);
  if (filters?.type && filters.type !== 'all') items = items.filter((l) => l.listingType === filters.type);
  if (filters?.zone && filters.zone !== 'all') items = items.filter((l) => l.travelZone === filters.zone);
  if (filters?.incomplete) {
    items = items.filter((l) => !l.primaryImageUrl || !l.shortDescription || (!l.phone && !l.websiteUrl));
  }
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter((l) =>
      `${l.name} ${l.slug} ${l.community} ${l.shortDescription} ${l.listingType}`.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function staticFetchAdminListingById(token: string, id: string): Promise<BusinessListing> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const found = (await getAllListings(overlay)).find((l) => l.id === id);
  if (!found) throw new Error('Listing not found.');
  return found;
}

function normalizeNullableNumber(val: number | string | null | undefined): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

export async function staticCreateAdminListing(
  token: string,
  payload: SaveListingPayload
): Promise<BusinessListing> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const now = new Date().toISOString();
  const item: BusinessListing = {
    id: makeId('lst'),
    slug: slugify(payload.slug || payload.name),
    name: payload.name.trim(),
    listingType: payload.listingType,
    subcategories: payload.subcategories || [],
    travelZone: payload.travelZone,
    community: payload.community || '',
    shortDescription: payload.shortDescription || '',
    fullDescriptionHtml: payload.fullDescriptionHtml || '',
    primaryImageUrl: payload.primaryImageUrl || '',
    primaryImageAlt: payload.primaryImageAlt || payload.name.trim(),
    gallery: payload.gallery || [],
    address: payload.address || '',
    postalCode: payload.postalCode || '',
    latitude: normalizeNullableNumber(payload.latitude),
    longitude: normalizeNullableNumber(payload.longitude),
    phone: payload.phone || '',
    email: payload.email || '',
    websiteUrl: payload.websiteUrl || '',
    socialLinks: payload.socialLinks || {},
    seasonalAvailability: payload.seasonalAvailability || '',
    openingHours: payload.openingHours || '',
    amenities: payload.amenities || [],
    activities: payload.activities || [],
    accessibilityInfo: payload.accessibilityInfo || '',
    seoTitle: payload.seoTitle || payload.name.trim(),
    seoDescription: payload.seoDescription || payload.shortDescription || '',
    status: 'draft',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: null,
    authorId: user.id,
    authorName: user.name,
    updatedBy: user.id,
    updatedByName: user.name,
    createdAt: now,
    updatedAt: now,
  };
  overlay.listingOverrides[item.id] = item;
  pushListingRevision(overlay, item, user, payload.changeSummary || 'Created new operator listing');
  recordStaticAudit(overlay, user, 'listing.create', 'listing', item.id, `Created listing "${item.name}".`);
  writeOverlay(overlay);
  return item;
}

export async function staticUpdateAdminListing(
  token: string,
  id: string,
  payload: SaveListingPayload
): Promise<{ item: BusinessListing; versionNumber: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const existing = (await getAllListings(overlay)).find((l) => l.id === id);
  if (!existing) throw new Error('Listing not found.');
  if (!overlay.listingRevisions[id] || overlay.listingRevisions[id].length === 0) {
    pushListingRevision(overlay, existing, user, 'Original version before edit');
  }
  const updated: BusinessListing = {
    ...existing,
    name: payload.name.trim(),
    slug: slugify(payload.slug || payload.name),
    listingType: payload.listingType,
    subcategories: payload.subcategories || [],
    travelZone: payload.travelZone,
    community: payload.community || '',
    shortDescription: payload.shortDescription || '',
    fullDescriptionHtml: payload.fullDescriptionHtml || '',
    primaryImageUrl: payload.primaryImageUrl || '',
    primaryImageAlt: payload.primaryImageAlt || payload.name.trim(),
    gallery: payload.gallery || [],
    address: payload.address || '',
    postalCode: payload.postalCode || '',
    latitude: normalizeNullableNumber(payload.latitude),
    longitude: normalizeNullableNumber(payload.longitude),
    phone: payload.phone || '',
    email: payload.email || '',
    websiteUrl: payload.websiteUrl || '',
    socialLinks: payload.socialLinks || {},
    seasonalAvailability: payload.seasonalAvailability || '',
    openingHours: payload.openingHours || '',
    amenities: payload.amenities || [],
    activities: payload.activities || [],
    accessibilityInfo: payload.accessibilityInfo || '',
    seoTitle: payload.seoTitle || payload.name.trim(),
    seoDescription: payload.seoDescription || payload.shortDescription || '',
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.listingOverrides[id] = updated;
  const versionNumber = pushListingRevision(
    overlay,
    updated,
    user,
    payload.changeSummary || 'Updated operator listing'
  );
  recordStaticAudit(overlay, user, 'listing.update', 'listing', id, `Saved v${versionNumber} of "${updated.name}".`);
  writeOverlay(overlay);
  return { item: updated, versionNumber };
}

export async function staticRunListingWorkflow(
  token: string,
  id: string,
  payload: { action: WorkflowActionName; note?: string; scheduledPublishAt?: string }
): Promise<BusinessListing> {
  const user = requireStaticUser(token);
  const overlay = readOverlay();
  const existing = (await getAllListings(overlay)).find((l) => l.id === id);
  if (!existing) throw new Error('Listing not found.');
  const transition = applyWorkflowStatus(existing.status, user, payload);
  const updated: BusinessListing = {
    ...existing,
    status: transition.status,
    reviewNote: transition.reviewNote,
    scheduledPublishAt: transition.scheduledPublishAt,
    publishedAt: transition.publishedAt !== undefined ? transition.publishedAt : existing.publishedAt,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.listingOverrides[id] = updated;
  recordStaticAudit(
    overlay,
    user,
    `listing.${payload.action}`,
    'listing',
    id,
    `Workflow "${payload.action}" applied to "${updated.name}" -> ${updated.status}.`
  );
  writeOverlay(overlay);
  return updated;
}

export async function staticFetchListingRevisions(token: string, id: string): Promise<ListingRevision[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const list = overlay.listingRevisions[id] || [];
  if (list.length > 0) return list;
  const existing = (await getAllListings(overlay)).find((l) => l.id === id);
  if (!existing) return [];
  return [
    {
      id: `lrev-base-${existing.id}`,
      listingId: existing.id,
      versionNumber: 1,
      name: existing.name,
      slug: existing.slug,
      snapshotJson: JSON.stringify(existing),
      statusAtSave: existing.status,
      changeSummary: 'Published baseline snapshot',
      createdBy: existing.authorId,
      createdByName: existing.authorName,
      createdAt: existing.updatedAt,
    },
  ];
}

export async function staticRestoreListingRevision(
  token: string,
  listingId: string,
  revId: string
): Promise<{ item: BusinessListing; restoredVersion: number; newVersion: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  const revs = await staticFetchListingRevisions(token, listingId);
  const target = revs.find((r) => r.id === revId);
  if (!target) throw new Error('Listing revision not found.');
  const snapshot = JSON.parse(target.snapshotJson) as BusinessListing;
  const updated: BusinessListing = {
    ...snapshot,
    id: listingId,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.listingOverrides[listingId] = updated;
  const newVersion = pushListingRevision(overlay, updated, user, `Restored from version v${target.versionNumber}`);
  recordStaticAudit(
    overlay,
    user,
    'listing.restore',
    'listing',
    listingId,
    `Restored listing "${updated.name}" from v${target.versionNumber} as v${newVersion}.`
  );
  writeOverlay(overlay);
  return { item: updated, restoredVersion: target.versionNumber, newVersion };
}

// ---------------------------------------------------------------------------
// Events + Version History
// ---------------------------------------------------------------------------
function pushEventRevision(
  overlay: StaticCmsOverlay,
  item: EventListing,
  user: CmsUser,
  changeSummary: string
): number {
  const list = overlay.eventRevisions[item.id] || [];
  const nextVersion = list.length > 0 ? Math.max(...list.map((r) => r.versionNumber)) + 1 : 1;
  const rev: EventRevision = {
    id: makeId('erev'),
    eventId: item.id,
    versionNumber: nextVersion,
    title: item.title,
    slug: item.slug,
    snapshotJson: JSON.stringify(item),
    snapshot: item,
    statusAtSave: item.status,
    changeSummary,
    createdBy: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
  };
  overlay.eventRevisions[item.id] = [rev, ...list];
  return nextVersion;
}

export async function staticFetchAdminEvents(
  token: string,
  filters?: { status?: string; zone?: string; q?: string }
): Promise<EventListing[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let items = await getAllEvents(overlay);
  if (filters?.status && filters.status !== 'all') items = items.filter((e) => e.status === filters.status);
  if (filters?.zone && filters.zone !== 'all') items = items.filter((e) => e.travelZone === filters.zone);
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter((e) =>
      `${e.title} ${e.community} ${e.venueName} ${e.category} ${e.shortDescription}`.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function staticCreateAdminEvent(token: string, payload: SaveEventPayload): Promise<EventListing> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const now = new Date().toISOString();
  const item: EventListing = {
    id: makeId('evt'),
    slug: slugify(payload.slug || payload.title),
    title: payload.title.trim(),
    category: payload.category || 'Festival',
    travelZone: payload.travelZone,
    community: payload.community || '',
    venueName: payload.venueName || '',
    address: payload.address || '',
    startDate: payload.startDate || todayYmdLocal(),
    endDate: payload.endDate || payload.startDate || todayYmdLocal(),
    startTime: payload.startTime || '',
    endTime: payload.endTime || '',
    recurrenceInfo: payload.recurrenceInfo || '',
    shortDescription: payload.shortDescription || '',
    fullDescriptionHtml: payload.fullDescriptionHtml || '',
    primaryImageUrl: payload.primaryImageUrl || '',
    primaryImageAlt: payload.primaryImageAlt || payload.title.trim(),
    externalEventUrl: payload.externalEventUrl || '',
    ticketUrl: payload.ticketUrl || '',
    organizerName: payload.organizerName || '',
    relatedListingId: payload.relatedListingId || null,
    seoTitle: payload.seoTitle || payload.title.trim(),
    seoDescription: payload.seoDescription || payload.shortDescription || '',
    status: 'draft',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: null,
    authorId: user.id,
    authorName: user.name,
    updatedBy: user.id,
    updatedByName: user.name,
    createdAt: now,
    updatedAt: now,
  };
  overlay.eventOverrides[item.id] = item;
  pushEventRevision(overlay, item, user, 'Created event');
  recordStaticAudit(overlay, user, 'event.create', 'event', item.id, `Created event "${item.title}".`);
  writeOverlay(overlay);
  return item;
}

export async function staticUpdateAdminEvent(
  token: string,
  id: string,
  payload: SaveEventPayload
): Promise<EventListing> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const existing = (await getAllEvents(overlay)).find((e) => e.id === id);
  if (!existing) throw new Error('Event not found.');
  if (!overlay.eventRevisions[id] || overlay.eventRevisions[id].length === 0) {
    pushEventRevision(overlay, existing, user, 'Original version before edit');
  }
  const updated: EventListing = {
    ...existing,
    ...payload,
    title: payload.title.trim(),
    slug: slugify(payload.slug || payload.title),
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.eventOverrides[id] = updated;
  pushEventRevision(overlay, updated, user, 'Updated event');
  recordStaticAudit(overlay, user, 'event.update', 'event', id, `Updated event "${updated.title}".`);
  writeOverlay(overlay);
  return updated;
}

export async function staticRunEventWorkflow(
  token: string,
  id: string,
  payload: { action: WorkflowActionName; note?: string; scheduledPublishAt?: string }
): Promise<EventListing> {
  const user = requireStaticUser(token);
  const overlay = readOverlay();
  const existing = (await getAllEvents(overlay)).find((e) => e.id === id);
  if (!existing) throw new Error('Event not found.');
  const transition = applyWorkflowStatus(existing.status, user, payload);
  const updated: EventListing = {
    ...existing,
    status: transition.status,
    reviewNote: transition.reviewNote,
    scheduledPublishAt: transition.scheduledPublishAt,
    publishedAt: transition.publishedAt !== undefined ? transition.publishedAt : existing.publishedAt,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.eventOverrides[id] = updated;
  recordStaticAudit(overlay, user, `event.${payload.action}`, 'event', id, `Event "${updated.title}" -> ${updated.status}.`);
  writeOverlay(overlay);
  return updated;
}

export async function staticFetchEventRevisions(token: string, id: string): Promise<EventRevision[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const list = overlay.eventRevisions[id] || [];
  if (list.length > 0) return list;
  const existing = (await getAllEvents(overlay)).find((e) => e.id === id);
  if (!existing) return [];
  return [
    {
      id: `erev-base-${existing.id}`,
      eventId: existing.id,
      versionNumber: 1,
      title: existing.title,
      slug: existing.slug,
      snapshotJson: JSON.stringify(existing),
      snapshot: existing,
      statusAtSave: existing.status,
      changeSummary: 'Published baseline snapshot',
      createdBy: existing.authorId,
      createdByName: existing.authorName,
      createdAt: existing.updatedAt,
    },
  ];
}

export async function staticRestoreEventRevision(
  token: string,
  eventId: string,
  revId: string
): Promise<{ item: EventListing; restoredVersion: number; newVersion: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  const revs = await staticFetchEventRevisions(token, eventId);
  const target = revs.find((r) => r.id === revId);
  if (!target) throw new Error('Event revision not found.');
  const snapItem = target.snapshot || (JSON.parse(target.snapshotJson) as EventListing);
  const updated: EventListing = {
    ...snapItem,
    id: eventId,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.eventOverrides[eventId] = updated;
  const newVersion = pushEventRevision(overlay, updated, user, `Restored from v${target.versionNumber}`);
  recordStaticAudit(
    overlay,
    user,
    'event.restore',
    'event',
    eventId,
    `Restored event "${updated.title}" from v${target.versionNumber} as v${newVersion}.`
  );
  writeOverlay(overlay);
  return { item: updated, restoredVersion: target.versionNumber, newVersion };
}

export async function staticDeleteAdminEvent(token: string, id: string): Promise<void> {
  const user = requireStaticUser(token, ['administrator']);
  const overlay = readOverlay();
  if (!overlay.deletedEventIds.includes(id)) overlay.deletedEventIds.push(id);
  delete overlay.eventOverrides[id];
  recordStaticAudit(overlay, user, 'event.delete', 'event', id, `Deleted event ${id}.`);
  writeOverlay(overlay);
}

// ---------------------------------------------------------------------------
// Travel Offers + Version History
// ---------------------------------------------------------------------------
function pushOfferRevision(
  overlay: StaticCmsOverlay,
  item: TravelOffer,
  user: CmsUser,
  changeSummary: string
): number {
  const list = overlay.offerRevisions[item.id] || [];
  const nextVersion = list.length > 0 ? Math.max(...list.map((r) => r.versionNumber)) + 1 : 1;
  const rev: OfferRevision = {
    id: makeId('orev'),
    offerId: item.id,
    versionNumber: nextVersion,
    title: item.title,
    slug: item.slug,
    snapshotJson: JSON.stringify(item),
    snapshot: item,
    statusAtSave: item.status,
    changeSummary,
    createdBy: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
  };
  overlay.offerRevisions[item.id] = [rev, ...list];
  return nextVersion;
}

export async function staticFetchAdminOffers(
  token: string,
  filters?: { status?: string; zone?: string; q?: string }
): Promise<TravelOffer[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let items = await getAllOffers(overlay);
  if (filters?.status && filters.status !== 'all') items = items.filter((o) => o.status === filters.status);
  if (filters?.zone && filters.zone !== 'all') items = items.filter((o) => o.travelZone === filters.zone);
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter((o) =>
      `${o.title} ${o.operatorName} ${o.offerCategory} ${o.shortDescription} ${o.priceOrSavings}`
        .toLowerCase()
        .includes(q)
    );
  }
  return items;
}

export async function staticCreateAdminOffer(token: string, payload: SaveOfferPayload): Promise<TravelOffer> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const now = new Date().toISOString();
  const item: TravelOffer = {
    id: makeId('off'),
    slug: slugify(payload.slug || payload.title),
    title: payload.title.trim(),
    offerCategory: payload.offerCategory || 'Packages',
    travelZone: payload.travelZone,
    shortDescription: payload.shortDescription || '',
    fullDescriptionHtml: payload.fullDescriptionHtml || '',
    eligibility: payload.eligibility || '',
    priceOrSavings: payload.priceOrSavings || '',
    validFrom: payload.validFrom || todayYmdLocal(),
    validUntil: payload.validUntil || '',
    promoImageUrl: payload.promoImageUrl || '',
    promoImageAlt: payload.promoImageAlt || payload.title.trim(),
    bookingUrl: payload.bookingUrl || '',
    operatorListingId: payload.operatorListingId || null,
    operatorName: payload.operatorName || '',
    seoTitle: payload.seoTitle || payload.title.trim(),
    seoDescription: payload.seoDescription || payload.shortDescription || '',
    status: 'draft',
    reviewNote: null,
    scheduledPublishAt: null,
    publishedAt: null,
    authorId: user.id,
    authorName: user.name,
    updatedBy: user.id,
    updatedByName: user.name,
    createdAt: now,
    updatedAt: now,
  };
  overlay.offerOverrides[item.id] = item;
  pushOfferRevision(overlay, item, user, 'Created travel offer');
  recordStaticAudit(overlay, user, 'offer.create', 'offer', item.id, `Created travel offer "${item.title}".`);
  writeOverlay(overlay);
  return item;
}

export async function staticUpdateAdminOffer(
  token: string,
  id: string,
  payload: SaveOfferPayload
): Promise<TravelOffer> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const existing = (await getAllOffers(overlay)).find((o) => o.id === id);
  if (!existing) throw new Error('Travel offer not found.');
  if (!overlay.offerRevisions[id] || overlay.offerRevisions[id].length === 0) {
    pushOfferRevision(overlay, existing, user, 'Original version before edit');
  }
  const updated: TravelOffer = {
    ...existing,
    ...payload,
    title: payload.title.trim(),
    slug: slugify(payload.slug || payload.title),
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.offerOverrides[id] = updated;
  pushOfferRevision(overlay, updated, user, 'Updated travel offer');
  recordStaticAudit(overlay, user, 'offer.update', 'offer', id, `Updated travel offer "${updated.title}".`);
  writeOverlay(overlay);
  return updated;
}

export async function staticRunOfferWorkflow(
  token: string,
  id: string,
  payload: { action: WorkflowActionName; note?: string; scheduledPublishAt?: string }
): Promise<TravelOffer> {
  const user = requireStaticUser(token);
  const overlay = readOverlay();
  const existing = (await getAllOffers(overlay)).find((o) => o.id === id);
  if (!existing) throw new Error('Travel offer not found.');
  const transition = applyWorkflowStatus(existing.status, user, payload);
  const updated: TravelOffer = {
    ...existing,
    status: transition.status,
    reviewNote: transition.reviewNote,
    scheduledPublishAt: transition.scheduledPublishAt,
    publishedAt: transition.publishedAt !== undefined ? transition.publishedAt : existing.publishedAt,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.offerOverrides[id] = updated;
  recordStaticAudit(overlay, user, `offer.${payload.action}`, 'offer', id, `Offer "${updated.title}" -> ${updated.status}.`);
  writeOverlay(overlay);
  return updated;
}

export async function staticFetchOfferRevisions(token: string, id: string): Promise<OfferRevision[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  const list = overlay.offerRevisions[id] || [];
  if (list.length > 0) return list;
  const existing = (await getAllOffers(overlay)).find((o) => o.id === id);
  if (!existing) return [];
  return [
    {
      id: `orev-base-${existing.id}`,
      offerId: existing.id,
      versionNumber: 1,
      title: existing.title,
      slug: existing.slug,
      snapshotJson: JSON.stringify(existing),
      snapshot: existing,
      statusAtSave: existing.status,
      changeSummary: 'Published baseline snapshot',
      createdBy: existing.authorId,
      createdByName: existing.authorName,
      createdAt: existing.updatedAt,
    },
  ];
}

export async function staticRestoreOfferRevision(
  token: string,
  offerId: string,
  revId: string
): Promise<{ item: TravelOffer; restoredVersion: number; newVersion: number }> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  const revs = await staticFetchOfferRevisions(token, offerId);
  const target = revs.find((r) => r.id === revId);
  if (!target) throw new Error('Offer revision not found.');
  const snapItem = target.snapshot || (JSON.parse(target.snapshotJson) as TravelOffer);
  const updated: TravelOffer = {
    ...snapItem,
    id: offerId,
    updatedBy: user.id,
    updatedByName: user.name,
    updatedAt: new Date().toISOString(),
  };
  overlay.offerOverrides[offerId] = updated;
  const newVersion = pushOfferRevision(overlay, updated, user, `Restored from v${target.versionNumber}`);
  recordStaticAudit(
    overlay,
    user,
    'offer.restore',
    'offer',
    offerId,
    `Restored travel offer "${updated.title}" from v${target.versionNumber} as v${newVersion}.`
  );
  writeOverlay(overlay);
  return { item: updated, restoredVersion: target.versionNumber, newVersion };
}

export async function staticDeleteAdminOffer(token: string, id: string): Promise<void> {
  const user = requireStaticUser(token, ['administrator']);
  const overlay = readOverlay();
  if (!overlay.deletedOfferIds.includes(id)) overlay.deletedOfferIds.push(id);
  delete overlay.offerOverrides[id];
  recordStaticAudit(overlay, user, 'offer.delete', 'offer', id, `Deleted travel offer ${id}.`);
  writeOverlay(overlay);
}

// ---------------------------------------------------------------------------
// Operator Submissions & Review Queue
// ---------------------------------------------------------------------------
function buildSubmissionRecord(
  payload: OperatorSubmissionPayload,
  sourceChannel: 'external_portal' | 'cms_intake'
): OperatorSubmission {
  const now = new Date().toISOString();
  const refCode = `TS-SUB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  return {
    id: makeId('sub'),
    referenceCode: refCode,
    submissionType: payload.submissionType,
    operatingStatus: payload.operatingStatus,
    sourceChannel,
    targetListingId: payload.targetListingId || null,
    targetListingName: payload.targetListingName || '',
    businessName: payload.businessName,
    contactName: payload.contactName,
    contactEmail: payload.contactEmail,
    contactPhone: payload.contactPhone || '',
    websiteUrl: payload.websiteUrl || '',
    travelZone: payload.travelZone,
    community: payload.community || '',
    address: payload.address || '',
    listingType: payload.listingType,
    offerTitle: payload.offerTitle || '',
    offerCategory: payload.offerCategory || '',
    priceOrSavings: payload.priceOrSavings || '',
    validFrom: payload.validFrom || '',
    validUntil: payload.validUntil || '',
    shortDescription: payload.shortDescription || '',
    fullDetails: payload.fullDetails || '',
    eligibility: payload.eligibility || '',
    uploadedImages: payload.uploadedImages || [],
    status: 'pending_review',
    reviewNote: null,
    reviewedBy: null,
    reviewedByName: null,
    reviewedAt: null,
    resultEntityType: null,
    resultEntityId: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function staticRecordPublicOperatorSubmission(payload: OperatorSubmissionPayload): OperatorSubmission {
  const overlay = readOverlay();
  const item = buildSubmissionRecord(payload, 'external_portal');
  overlay.submissions = [item, ...overlay.submissions];
  recordStaticAudit(
    overlay,
    null,
    'submission.external_created',
    'submission',
    item.id,
    `External operator submission ${item.referenceCode} (${item.submissionType}) received for "${item.businessName}".`
  );
  writeOverlay(overlay);
  return item;
}

export async function staticFetchAdminSubmissions(
  token: string,
  filters?: { status?: string; submissionType?: string; operatingStatus?: string; q?: string }
): Promise<OperatorSubmission[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let items = [...overlay.submissions];
  if (filters?.status && filters.status !== 'all') items = items.filter((s) => s.status === filters.status);
  if (filters?.submissionType && filters.submissionType !== 'all') {
    items = items.filter((s) => s.submissionType === filters.submissionType);
  }
  if (filters?.operatingStatus && filters.operatingStatus !== 'all') {
    items = items.filter((s) => s.operatingStatus === filters.operatingStatus);
  }
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter((s) =>
      `${s.referenceCode} ${s.businessName} ${s.contactName} ${s.contactEmail} ${s.offerTitle} ${s.community}`
        .toLowerCase()
        .includes(q)
    );
  }
  return items;
}

export async function staticCreateAdminSubmission(
  token: string,
  payload: OperatorSubmissionPayload
): Promise<OperatorSubmission> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const overlay = readOverlay();
  const item = buildSubmissionRecord(payload, 'cms_intake');
  overlay.submissions = [item, ...overlay.submissions];
  recordStaticAudit(
    overlay,
    user,
    'submission.cms_created',
    'submission',
    item.id,
    `Staff intake submission ${item.referenceCode} created for "${item.businessName}".`
  );
  writeOverlay(overlay);
  return item;
}

export async function staticReviewAdminSubmission(
  token: string,
  id: string,
  payload: { decision: 'approve_publish' | 'approve_draft' | 'reject'; reviewNote?: string }
): Promise<{
  item: OperatorSubmission;
  appliedEntityType?: 'listing' | 'offer' | null;
  appliedEntityId?: string | null;
  outcome: string;
}> {
  const user = requireStaticUser(token, ['administrator', 'reviewer']);
  const overlay = readOverlay();
  const idx = overlay.submissions.findIndex((s) => s.id === id);
  if (idx === -1) throw new Error('Submission not found.');
  const sub = overlay.submissions[idx];
  const now = new Date().toISOString();

  if (payload.decision === 'reject') {
    const rejected: OperatorSubmission = {
      ...sub,
      status: 'rejected',
      reviewNote: payload.reviewNote || 'Submission declined during editorial review.',
      reviewedBy: user.id,
      reviewedByName: user.name,
      reviewedAt: now,
      updatedAt: now,
    };
    overlay.submissions[idx] = rejected;
    recordStaticAudit(overlay, user, 'submission.reject', 'submission', id, `Rejected ${sub.referenceCode}.`);
    writeOverlay(overlay);
    return { item: rejected, appliedEntityType: null, appliedEntityId: null, outcome: 'Submission rejected.' };
  }

  const targetStatus: ContentStatus = payload.decision === 'approve_publish' ? 'published' : 'draft';
  const primaryImg = sub.uploadedImages?.[0]?.url || '';
  const primaryAlt = sub.uploadedImages?.[0]?.altText || sub.businessName;
  let appliedEntityType: 'listing' | 'offer' | null = null;
  let appliedEntityId: string | null = null;
  let outcome = '';

  if (sub.submissionType === 'deactivate_listing' || sub.operatingStatus === 'inactive') {
    const allListings = await getAllListings(overlay);
    const target =
      (sub.targetListingId && allListings.find((l) => l.id === sub.targetListingId)) ||
      allListings.find((l) => l.name.toLowerCase() === sub.businessName.toLowerCase());
    if (target) {
      if (!overlay.listingRevisions[target.id]?.length) {
        pushListingRevision(overlay, target, user, 'Version before operator deactivation');
      }
      const archived: BusinessListing = {
        ...target,
        status: 'archived',
        reviewNote: payload.reviewNote || `Deactivated via ${sub.referenceCode}`,
        updatedBy: user.id,
        updatedByName: user.name,
        updatedAt: now,
      };
      overlay.listingOverrides[target.id] = archived;
      pushListingRevision(overlay, archived, user, `Deactivated via ${sub.referenceCode}`);
      appliedEntityType = 'listing';
      appliedEntityId = target.id;
      outcome = `Listing "${target.name}" archived and removed from public website.`;
    } else {
      outcome = 'Deactivation recorded (no matching active listing found).';
    }
  } else if (sub.submissionType === 'travel_offer') {
    const offer: TravelOffer = {
      id: makeId('off'),
      slug: slugify(sub.offerTitle || `${sub.businessName}-offer`),
      title: sub.offerTitle || `${sub.businessName} Special Offer`,
      offerCategory: sub.offerCategory || 'Packages',
      travelZone: sub.travelZone,
      shortDescription: sub.shortDescription || '',
      fullDescriptionHtml: sub.fullDetails ? `<p>${sub.fullDetails}</p>` : '',
      eligibility: sub.eligibility || '',
      priceOrSavings: sub.priceOrSavings || '',
      validFrom: sub.validFrom || todayYmdLocal(),
      validUntil: sub.validUntil || '',
      promoImageUrl: primaryImg,
      promoImageAlt: primaryAlt,
      bookingUrl: sub.websiteUrl || '',
      operatorListingId: sub.targetListingId || null,
      operatorName: sub.businessName,
      seoTitle: sub.offerTitle || sub.businessName,
      seoDescription: sub.shortDescription || '',
      status: targetStatus,
      reviewNote: payload.reviewNote || `Approved from ${sub.referenceCode}`,
      scheduledPublishAt: null,
      publishedAt: targetStatus === 'published' ? now : null,
      authorId: user.id,
      authorName: user.name,
      updatedBy: user.id,
      updatedByName: user.name,
      createdAt: now,
      updatedAt: now,
    };
    overlay.offerOverrides[offer.id] = offer;
    pushOfferRevision(overlay, offer, user, `Created from submission ${sub.referenceCode}`);
    appliedEntityType = 'offer';
    appliedEntityId = offer.id;
    outcome =
      targetStatus === 'published'
        ? `Travel offer "${offer.title}" approved and published live.`
        : `Travel offer "${offer.title}" approved as draft.`;
  } else {
    const allListings = await getAllListings(overlay);
    const existing =
      sub.submissionType === 'update_listing'
        ? (sub.targetListingId && allListings.find((l) => l.id === sub.targetListingId)) ||
          allListings.find((l) => l.name.toLowerCase() === sub.businessName.toLowerCase())
        : undefined;

    if (existing) {
      if (!overlay.listingRevisions[existing.id]?.length) {
        pushListingRevision(overlay, existing, user, 'Version before operator update');
      }
      const updated: BusinessListing = {
        ...existing,
        name: sub.businessName || existing.name,
        listingType: sub.listingType || existing.listingType,
        travelZone: sub.travelZone || existing.travelZone,
        community: sub.community || existing.community,
        address: sub.address || existing.address,
        phone: sub.contactPhone || existing.phone,
        email: sub.contactEmail || existing.email,
        websiteUrl: sub.websiteUrl || existing.websiteUrl,
        shortDescription: sub.shortDescription || existing.shortDescription,
        fullDescriptionHtml: sub.fullDetails ? `<p>${sub.fullDetails}</p>` : existing.fullDescriptionHtml,
        primaryImageUrl: primaryImg || existing.primaryImageUrl,
        primaryImageAlt: primaryImg ? primaryAlt : existing.primaryImageAlt,
        status: targetStatus,
        reviewNote: payload.reviewNote || `Updated from ${sub.referenceCode}`,
        publishedAt: targetStatus === 'published' ? now : existing.publishedAt,
        updatedBy: user.id,
        updatedByName: user.name,
        updatedAt: now,
      };
      overlay.listingOverrides[existing.id] = updated;
      pushListingRevision(overlay, updated, user, `Updated via ${sub.referenceCode}`);
      appliedEntityType = 'listing';
      appliedEntityId = existing.id;
      outcome =
        targetStatus === 'published'
          ? `Listing "${updated.name}" updated and published live.`
          : `Listing "${updated.name}" updated as draft.`;
    } else {
      const created: BusinessListing = {
        id: makeId('lst'),
        slug: slugify(sub.businessName),
        name: sub.businessName,
        listingType: sub.listingType,
        subcategories: [],
        travelZone: sub.travelZone,
        community: sub.community || '',
        shortDescription: sub.shortDescription || '',
        fullDescriptionHtml: sub.fullDetails ? `<p>${sub.fullDetails}</p>` : '',
        primaryImageUrl: primaryImg,
        primaryImageAlt: primaryAlt,
        gallery: (sub.uploadedImages || []).map((img, i) => ({
          id: `gal-${i}-${Date.now()}`,
          imageUrl: img.url,
          altText: img.altText || sub.businessName,
        })),
        address: sub.address || '',
        postalCode: '',
        latitude: null,
        longitude: null,
        phone: sub.contactPhone || '',
        email: sub.contactEmail || '',
        websiteUrl: sub.websiteUrl || '',
        socialLinks: {},
        seasonalAvailability: 'Year-round',
        openingHours: '',
        amenities: [],
        activities: [],
        accessibilityInfo: '',
        seoTitle: sub.businessName,
        seoDescription: sub.shortDescription || '',
        status: targetStatus,
        reviewNote: payload.reviewNote || `Approved from ${sub.referenceCode}`,
        scheduledPublishAt: null,
        publishedAt: targetStatus === 'published' ? now : null,
        authorId: user.id,
        authorName: user.name,
        updatedBy: user.id,
        updatedByName: user.name,
        createdAt: now,
        updatedAt: now,
      };
      overlay.listingOverrides[created.id] = created;
      pushListingRevision(overlay, created, user, `Created via ${sub.referenceCode}`);
      appliedEntityType = 'listing';
      appliedEntityId = created.id;
      outcome =
        targetStatus === 'published'
          ? `New listing "${created.name}" approved and published live.`
          : `New listing "${created.name}" created as draft.`;
    }
  }

  const reviewed: OperatorSubmission = {
    ...sub,
    status: targetStatus === 'published' ? 'approved_published' : 'approved_draft',
    reviewNote: payload.reviewNote || outcome,
    reviewedBy: user.id,
    reviewedByName: user.name,
    reviewedAt: now,
    resultEntityType: appliedEntityType,
    resultEntityId: appliedEntityId,
    updatedAt: now,
  };
  overlay.submissions[idx] = reviewed;
  recordStaticAudit(overlay, user, `submission.${payload.decision}`, 'submission', id, `${sub.referenceCode}: ${outcome}`);
  writeOverlay(overlay);
  return { item: reviewed, appliedEntityType, appliedEntityId, outcome };
}

export async function staticDeleteAdminSubmission(token: string, id: string): Promise<void> {
  const user = requireStaticUser(token, ['administrator']);
  const overlay = readOverlay();
  overlay.submissions = overlay.submissions.filter((s) => s.id !== id);
  recordStaticAudit(overlay, user, 'submission.delete', 'submission', id, `Deleted submission ${id}.`);
  writeOverlay(overlay);
}

// ---------------------------------------------------------------------------
// Media Library
// ---------------------------------------------------------------------------
async function buildMediaList(overlay: StaticCmsOverlay): Promise<MediaAsset[]> {
  const snap = await fetchRawStaticSnapshot();
  const deleted = new Set(overlay.deletedMediaIds);
  const seenUrls = new Set<string>();
  const baseAssets: MediaAsset[] = [];

  const registerUrl = (url: string | undefined, alt: string, category: string) => {
    if (!url || !url.startsWith('/') || seenUrls.has(url)) return;
    seenUrls.add(url);
    const filename = url.split('/').pop() || 'image.jpg';
    const id = `med-seed-${slugify(filename)}`;
    if (deleted.has(id)) return;
    const meta = overlay.mediaMetadataOverrides[id];
    const ext = filename.split('.').pop()?.toLowerCase();
    baseAssets.push({
      id,
      filename,
      originalName: filename,
      url,
      mimeType: ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg',
      sizeBytes: 48000,
      altText: meta?.altText ?? alt ?? filename,
      caption: meta?.caption ?? '',
      category: meta?.category ?? category,
      uploadedBy: 'seed-admin',
      uploadedByName: 'Tourism Saskatchewan Media Hub',
      createdAt: snap.generatedAt,
    });
  };

  for (const p of snap.pages) registerUrl(p.heroImageUrl, p.heroImageAlt || p.title, 'editorial');
  for (const l of snap.listings) registerUrl(l.primaryImageUrl, l.primaryImageAlt || l.name, 'listings');
  for (const e of snap.events) registerUrl(e.primaryImageUrl, e.primaryImageAlt || e.title, 'events');
  for (const o of snap.offers) registerUrl(o.promoImageUrl, o.promoImageAlt || o.title, 'offers');

  const custom = overlay.customMedia
    .filter((m) => !deleted.has(m.id))
    .map((m) => {
      const meta = overlay.mediaMetadataOverrides[m.id];
      return meta ? { ...m, ...meta } : m;
    });

  return [...custom, ...baseAssets];
}

export async function staticFetchAdminMedia(
  token: string,
  filters?: { q?: string; category?: string }
): Promise<MediaAsset[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  let list = await buildMediaList(overlay);
  if (filters?.category && filters.category !== 'all') {
    list = list.filter((m) => m.category === filters.category);
  }
  const q = (filters?.q || '').trim().toLowerCase();
  if (q) {
    list = list.filter((m) =>
      `${m.originalName} ${m.altText} ${m.caption} ${m.category}`.toLowerCase().includes(q)
    );
  }
  return list;
}

export async function staticUploadMediaAsset(token: string, formData: FormData): Promise<MediaAsset> {
  const user = requireStaticUser(token, ['administrator', 'editor', 'author']);
  const file = formData.get('file');
  if (!(file instanceof File)) throw new Error('Image file is required.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('In browser sandbox mode, uploaded images must be smaller than 2 MB.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read uploaded file.'));
    reader.readAsDataURL(file);
  });
  const altText = String(formData.get('altText') || file.name).trim();
  const caption = String(formData.get('caption') || '').trim();
  const category = String(formData.get('category') || 'general').trim();

  const asset: MediaAsset = {
    id: makeId('med'),
    filename: file.name,
    originalName: file.name,
    url: dataUrl,
    mimeType: file.type,
    sizeBytes: file.size,
    altText,
    caption,
    category,
    uploadedBy: user.id,
    uploadedByName: user.name,
    createdAt: new Date().toISOString(),
  };
  const overlay = readOverlay();
  overlay.customMedia = [asset, ...overlay.customMedia];
  recordStaticAudit(overlay, user, 'media.upload', 'media', asset.id, `Uploaded "${asset.originalName}".`);
  writeOverlay(overlay);
  return asset;
}

export async function staticUpdateMediaMetadata(
  token: string,
  id: string,
  payload: { altText: string; caption: string; category: string }
): Promise<MediaAsset> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  overlay.mediaMetadataOverrides[id] = {
    altText: payload.altText,
    caption: payload.caption,
    category: payload.category,
  };
  recordStaticAudit(overlay, user, 'media.update', 'media', id, `Updated metadata for media ${id}.`);
  writeOverlay(overlay);
  const all = await buildMediaList(overlay);
  const found = all.find((m) => m.id === id);
  if (!found) throw new Error('Media asset not found.');
  return found;
}

export async function staticDeleteMediaAsset(token: string, id: string): Promise<void> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  if (!overlay.deletedMediaIds.includes(id)) overlay.deletedMediaIds.push(id);
  overlay.customMedia = overlay.customMedia.filter((m) => m.id !== id);
  recordStaticAudit(overlay, user, 'media.delete', 'media', id, `Removed media asset ${id}.`);
  writeOverlay(overlay);
}

// ---------------------------------------------------------------------------
// Audit Log, Users & Site Config
// ---------------------------------------------------------------------------
export async function staticFetchAuditLogs(token: string, action?: string): Promise<AuditLogEntry[]> {
  requireStaticUser(token);
  const overlay = readOverlay();
  if (!action || action === 'all') return overlay.auditLogs;
  return overlay.auditLogs.filter((l) => l.action === action || l.action.startsWith(`${action}.`));
}

export async function staticFetchAdminUsers(token: string): Promise<CmsUser[]> {
  requireStaticUser(token, ['administrator']);
  const overlay = readOverlay();
  return overlay.users.map(toPublicUser);
}

export async function staticCreateAdminUser(
  token: string,
  payload: { name: string; email: string; role: UserRole; password: string }
): Promise<CmsUser> {
  const actor = requireStaticUser(token, ['administrator']);
  const email = payload.email.trim().toLowerCase();
  if (!payload.name.trim() || !email.includes('@') || payload.password.length < 10) {
    throw new Error('Name, valid email, and password (10+ chars) are required.');
  }
  const overlay = readOverlay();
  if (overlay.users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('A user with this email already exists.');
  }
  const salt = randomHex(16);
  const hash = await sha256Hex(`${salt}:${payload.password}`);
  const stored: StoredUser = {
    id: makeId('usr'),
    name: payload.name.trim(),
    email,
    role: payload.role,
    createdAt: new Date().toISOString(),
    passwordHash: hash,
    passwordSalt: salt,
  };
  overlay.users.push(stored);
  const created = toPublicUser(stored);
  recordStaticAudit(overlay, actor, 'user.create', 'user', created.id, `Created ${created.role} account (${email}).`);
  writeOverlay(overlay);
  return created;
}

export async function staticSeedSandboxUsers(
  token: string,
  password: string
): Promise<{ createdCount: number; users: CmsUser[] }> {
  const actor = requireStaticUser(token, ['administrator']);
  if (!password || password.length < 10) {
    throw new Error('Shared sandbox password must be at least 10 characters.');
  }
  const overlay = readOverlay();
  const templates: Array<{ name: string; email: string; role: UserRole }> = [
    { name: 'Jordan Reyes (Editor)', email: 'editor@demo.tourismsask.local', role: 'editor' },
    { name: 'Priya Nair (Reviewer)', email: 'reviewer@demo.tourismsask.local', role: 'reviewer' },
    { name: 'Liam Chen (Author)', email: 'author@demo.tourismsask.local', role: 'author' },
  ];
  let createdCount = 0;
  for (const tpl of templates) {
    if (overlay.users.some((u) => u.email.toLowerCase() === tpl.email)) continue;
    const salt = randomHex(16);
    const hash = await sha256Hex(`${salt}:${password}`);
    overlay.users.push({
      id: makeId('usr'),
      name: tpl.name,
      email: tpl.email,
      role: tpl.role,
      createdAt: new Date().toISOString(),
      passwordHash: hash,
      passwordSalt: salt,
    });
    createdCount++;
  }
  recordStaticAudit(overlay, actor, 'user.seed_sandbox', 'user', 'sandbox', `Seeded ${createdCount} sandbox role accounts.`);
  writeOverlay(overlay);
  return { createdCount, users: overlay.users.map(toPublicUser) };
}

export async function staticFetchAdminSiteConfig(token: string): Promise<SiteConfigPayload> {
  requireStaticUser(token);
  const snap = await fetchRawStaticSnapshot();
  const overlay = readOverlay();
  return overlay.siteConfig || snap.siteConfig || DEFAULT_SITE_CONFIG;
}

export async function staticUpdateAdminSiteConfig(
  token: string,
  payload: SiteConfigPayload
): Promise<SiteConfigPayload> {
  const user = requireStaticUser(token, ['administrator', 'editor']);
  const overlay = readOverlay();
  const updated: SiteConfigPayload = {
    ...payload,
    updatedAt: new Date().toISOString(),
    updatedByName: user.name,
  };
  overlay.siteConfig = updated;
  recordStaticAudit(overlay, user, 'site_config.update', 'site_config', 'global', 'Updated homepage and site navigation settings.');
  writeOverlay(overlay);
  return updated;
}
