export interface VenvyEventsResponse {
  version: "v1";
  generated_at: string; // UTC, ends in "Z"
  venue: {
    name: string;
    slug: string; // the venue's address name
    time_zone: string; // IANA, e.g. "America/New_York"
    upcoming_events_url: string;
  };
  events: Array<VenvyEvent>;
  total_count: number; // matches across all pages
  page: { limit: number; next: string | null; prev: string | null };
}

export interface VenvyEvent {
  event_id: string; // "evt_…", stable when the date moves
  series_id: string | null; // "ser_…", shared by every date of one Schedule or Repeating Set
  event_type: string | null; // the type's name
  event_type_key: string | null; // "typ_…", what `type` filters by
  event_name: string;
  event_seo_description: string;
  event_eyebrow: string | null; // the small line above the title
  event_description: string | null; // plain text
  event_description_html: string | null; // sanitized HTML, as the page shows it
  event_url: string; // the date's public page
  event_starts_at: ISOString;
  event_ends_at: ISOString;
  event_interval_description: string | null; // e.g. "Every Tuesday for 6 weeks"
  event_rooms: Array<string>;
  event_tags: Array<{ key: string; name: string }>;
  event_image: { url: string; alt_text: string | null } | null;
  sale_status: "on_sale" | "paused" | "not_yet_on_sale" | "at_door_only";
  availability: "available" | "low" | "sold_out";
  buy_url: string | null; // set only when on_sale and not sold_out
  from_price: number | null; // lowest price among tickets not sold out
  ticket_pricing: Array<VenvyEventTicketPricing>;
}

export interface VenvyEventTicketPricing {
  name: string;
  channel: "online" | "door";
  currency: string; // ISO 4217, e.g. "USD"
  price: number; // major units, all-in as the page shows it; 0 = free
  price_label: string | null; // "Includes fees" | "Includes fees · tax added at checkout" | null
  availability: "available" | "low" | "sold_out";
  tickets_remaining: number | null; // the "N left", only while availability is "low"
  sales_start_at: ISOString | null;
  sales_end_at: ISOString | null;
}

export interface GetVenvyEventsFilters {
  startDate?: ISODate | ISOString;
  endDate?: ISODate | ISOString;
  eventTypes?: Array<"Show" | "Workshop" | "Class">;
  tags?: Array<string>;
  limit?: number;
  paginationToken?: string;
}

export const EventTypeMap = {
  Show: "typ_CilXT6t5akHcLFiy4cVHFD",
  Workshop: "typ_lQKkgiqq7dBzG1udm1TTbJ",
  Class: "",
} as const;

export const getVenvyEvents = async (filters?: GetVenvyEventsFilters) => {
  const venvyFeedEndpointURL = new URL(
    "https://www.venvyapp.com/catch/api/public/v1/events",
  );

  if (filters?.startDate) {
    venvyFeedEndpointURL.searchParams.set("start_date", filters.startDate);
  }
  if (filters?.endDate) {
    venvyFeedEndpointURL.searchParams.set("end_date", filters.endDate);
  }
  if (filters?.eventTypes) {
    filters.eventTypes.forEach((type) => {
      venvyFeedEndpointURL.searchParams.append("type", EventTypeMap[type]);
    });
  }
  if (filters?.tags) {
    filters.tags.forEach((tag) => {
      venvyFeedEndpointURL.searchParams.append("tag", tag);
    });
  }
  if (filters?.limit) {
    venvyFeedEndpointURL.searchParams.set("limit", filters.limit.toString());
  }
  if (filters?.paginationToken) {
    venvyFeedEndpointURL.searchParams.set(
      "pagination_token",
      filters.paginationToken,
    );
  }

  const eventsResponse = await fetch(venvyFeedEndpointURL.toString(), {
    headers: {
      Authorization: `Bearer ${import.meta.env.VENVY_FEED_TOKEN}`,
      "Cache-Control": "private, max-age=60",
    },
  }).then((res) => res.json());

  return (eventsResponse as VenvyEventsResponse).events.map(stripBoilerplateFromHtml);
};

const stripBoilerplateFromHtml = (event: VenvyEvent): VenvyEvent => {
  const htmlString = event.event_description_html;
  if (!htmlString) {
    return event;
  }

  const indexOfHeading = htmlString.indexOf("What else can you expect?");
  if (!indexOfHeading || indexOfHeading === -1) {
    return event;
  }

  // walk back up the string to the start of html element surrounding the text
  let charIndex = indexOfHeading;
  do {
    charIndex--;
  } while (charIndex > 0 && htmlString.charAt(charIndex) !== '<');

  if (charIndex === 0) {
    return event;
  }

  const strippedHtml = htmlString.slice(0, charIndex);
  return {
    ...event,
    event_description_html: strippedHtml,
  }
}
