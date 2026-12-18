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

  return (eventsResponse as VenvyEventsResponse).events;
};

const test: VenvyEventsResponse = {
  version: "v1",
  generated_at: "2026-12-18T02:34:45.139Z",
  venue: {
    name: "Comedy Arts Theater of Charlotte",
    slug: "catch",
    time_zone: "America/New_York",
    upcoming_events_url: "https://www.venvyapp.com/catch/public/upcoming",
  },
  events: [
    {
      event_id: "evt_pYKJbZf4q4RLPtJSf85aY-",
      series_id: "ser_YWIjDk0GbJGRElLvdphMWe",
      event_type: "Show",
      event_type_key: "typ_CilXT6t5akHcLFiy4cVHFD",
      event_name: "Hoover Improv w/ Adrian Parrish",
      event_eyebrow: "show",
      event_description:
        "Each month we invite a new guest monologist, who takes a suggestion from the audience and shares true stories from their life. From those stories, Hoover creates amazing scenes full of hilarious characters and outrageous situations, all made up on the spot just for you! What else can you expect? 🚗 Stress-free, complimentary parking. 🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale. 🥤Coke products, chips and candy for sale. 📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more. 🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated. 💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!",
      event_description_html:
        "<p>Each month we invite a new guest monologist, who takes a suggestion from the audience and shares true stories from their life. From those stories, Hoover creates amazing scenes full of hilarious characters and outrageous situations, all made up on the spot just for you!</p><h2>What else can you expect?</h2><p>🚗 Stress-free, complimentary parking.</p><p>🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale.</p><p>🥤Coke products, chips and candy for sale.</p><p>📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more.</p><p>🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated.</p><p>💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!</p>",
      event_url:
        "https://www.venvyapp.com/catch/public/events/hoover-improv/2027-01-01-730pm",
      event_starts_at: "2027-01-01T19:30:00-05:00",
      event_ends_at: "2027-01-01T20:30:00-05:00",
      event_interval_description: null,
      event_rooms: [],
      event_tags: [{ key: "show", name: "show" }],
      event_image: {
        url: "https://d7l1dczvh21vysm8.public.blob.vercel-storage.com/ticketing/pages/a3389aa8-d600-4d55-9770-a374533f36a8/header-E3iWBxWt2bCdTkeADBZKtUhnn0u6Lt.webp",
        alt_text: null,
      },
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/hoover-improv/2027-01-01-730pm",
      from_price: 11.15,
      ticket_pricing: [
        {
          name: "General Admission",
          channel: "online",
          currency: "USD",
          price: 11.15,
          price_label: "Includes fees · tax added at checkout",
          availability: "available",
          tickets_remaining: null,
          sales_start_at: "2026-11-02T19:30:00-05:00",
          sales_end_at: "2027-01-01T19:30:00-05:00",
        },
      ],
    },
    {
      event_id: "evt_1CweQw75IC7W67CNGAAm7L",
      series_id: null,
      event_type: "Show",
      event_type_key: "typ_CilXT6t5akHcLFiy4cVHFD",
      event_name: "The School of Hard Knocks Comedy Show",
      event_eyebrow: "improv, show",
      event_description:
        "A night of hilarious improv comedy to kick off the first Saturday of each month! Gritty Reboot Enjoy the fun as Gritty Reboot performs a hilarious one-scene show, fully improvised in real time, right before your eyes! This one-act play will feature a location and characters inspired by your suggestions. We have no idea who we'll be or where the story will take us, so come out and enjoy the fun in this one-act play made up on the spot just for you! Faculty Office Hours This unique improv show invites eager improv students to perform alongside seasoned teachers and veteran performers, creating an electrifying blend of raw talent and expert comedic timing. Watch as these dynamic duos and ensembles craft spontaneous scenes that range from the wildly absurd to the hilariously relatable, all while pushing the boundaries of creativity and quick thinking. What else can you expect? 🚗 Stress-free, complimentary parking. 🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale. 🥤Coke products, chips and candy for sale. 📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more. 🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated. 💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!",
      event_description_html:
        "<p>A night of hilarious improv comedy to kick off the first Saturday of each month!</p><h3>Gritty Reboot</h3><p>Enjoy the fun as Gritty Reboot performs a hilarious one-scene show, fully improvised in real time, right before your eyes! This one-act play will feature a location and characters inspired by your suggestions. We have no idea who we'll be or where the story will take us, so come out and enjoy the fun in this one-act play made up on the spot just for you!</p><h3>Faculty Office Hours</h3><p>This unique improv show invites eager improv students to perform alongside seasoned teachers and veteran performers, creating an electrifying blend of raw talent and expert comedic timing. Watch as these dynamic duos and ensembles craft spontaneous scenes that range from the wildly absurd to the hilariously relatable, all while pushing the boundaries of creativity and quick thinking.</p><h3>What else can you expect?</h3><p>🚗 Stress-free, complimentary parking.</p><p>🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale.</p><p>🥤Coke products, chips and candy for sale.</p><p>📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more.</p><p>🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated.</p><p>💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!</p>",
      event_url:
        "https://www.venvyapp.com/catch/public/events/the-school-of-hard-knocks-comedy-show",
      event_starts_at: "2027-01-02T19:30:00-05:00",
      event_ends_at: "2027-01-02T20:30:00-05:00",
      event_interval_description: null,
      event_rooms: ["Office"],
      event_tags: [
        { key: "improv", name: "improv" },
        { key: "show", name: "show" },
      ],
      event_image: null,
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/the-school-of-hard-knocks-comedy-show",
      from_price: 11.15,
      ticket_pricing: [
        {
          name: "All Seats",
          channel: "online",
          currency: "USD",
          price: 11.15,
          price_label: "Includes fees · tax added at checkout",
          availability: "available",
          tickets_remaining: null,
          sales_start_at: null,
          sales_end_at: "2027-01-02T19:30:00-05:00",
        },
      ],
    },
    {
      event_id: "evt_ehzoh-4NxpWuhgS9hoC-yN",
      series_id: "ser_Dp8ICZ_dslzDU09NCHynvJ",
      event_type: "Show",
      event_type_key: "typ_CilXT6t5akHcLFiy4cVHFD",
      event_name: "Dear Diary & Friends",
      event_eyebrow: "show",
      event_description:
        "Where your life takes center stage! Get ready to burst into laughter at our side-splitting improv comedy show, where each moment is a hilarious surprise! FIRST ACT: Submit your photos before the show, and watch as our talented cast transforms them into zany diary entries. SECOND ACT: Now that we've unburdened ourselves, it's time to hear your confessions! Anonymously submit your diary submission as inspiration for the show. What else can you expect? 🚗 Stress-free, complimentary parking. 🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale. 🥤Coke products, chips and candy for sale. 📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more. 🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated. 💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!",
      event_description_html: `<h2 data-align="center">Where your life takes center stage! </h2><p>Get ready to burst into laughter at our side-splitting improv comedy show, where each moment is a hilarious surprise! </p><p><strong>FIRST ACT:</strong> Submit your photos before the show, and watch as our talented cast transforms them into zany diary entries.</p><p><strong>SECOND ACT:</strong> Now that we've unburdened ourselves, it's time to hear your confessions! Anonymously submit your diary submission as inspiration for the show.</p><h3>What else can you expect?</h3><p>🚗 Stress-free, complimentary parking.</p><p>🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale.</p><p>🥤Coke products, chips and candy for sale.</p><p>📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more.</p><p>🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated.</p><p>💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!</p>`,
      event_url:
        "https://www.venvyapp.com/catch/public/events/dear-diary-friends/2027-01-09-730pm",
      event_starts_at: "2027-01-09T19:30:00-05:00",
      event_ends_at: "2027-01-09T20:30:00-05:00",
      event_interval_description: null,
      event_rooms: [],
      event_tags: [{ key: "show", name: "show" }],
      event_image: {
        url: "https://d7l1dczvh21vysm8.public.blob.vercel-storage.com/ticketing/pages/92374c9b-343e-4088-a68e-1bf553d593a5/header-UeMz7ZaqDumdAPbEdpQzcDMeqbcfp4.webp",
        alt_text: 'Stylized "Dear Diary & Friends"',
      },
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/dear-diary-friends/2027-01-09-730pm",
      from_price: 11.15,
      ticket_pricing: [
        {
          name: "General Admission",
          channel: "online",
          currency: "USD",
          price: 11.15,
          price_label: "Includes fees · tax added at checkout",
          availability: "available",
          tickets_remaining: null,
          sales_start_at: "2026-11-10T19:30:00-05:00",
          sales_end_at: "2027-01-09T20:30:00-05:00",
        },
      ],
    },
    {
      event_id: "evt_LEC9TFE_RsB7Y-p7FNj1Je",
      series_id: "ser_G1ilyVMhutdbmZNsuYYNMY",
      event_type: "Workshop",
      event_type_key: "typ_lQKkgiqq7dBzG1udm1TTbJ",
      event_name: "Improv PhD",
      event_eyebrow: null,
      event_description: `Coaching fee of $15 will be payable directly to the coach on the day of the class, either through Venmo or cash. Are you ready to really dig in and explore what there is still to discover about improv? Are you feeling like you've hit a plateau? Want to jam out with other experienced improvisers for a couple of hours? This advanced improv studies drop-in class is for you! Each session I'll bring a new concept to cover, from accents & group physicality to inserting "shit got real" moments into a set. Get ready for some fun and improv deep dives. Meets Third Sunday of each month from 6:00 - 8:00 PM Prerequisites Completion of PT3 (or equivalent elsewhere) + at least 6 months on a Harold Team.`,
      event_description_html: `<p><u>Coaching fee of $15 will be payable directly to the coach on the day of the class, either through Venmo or cash</u>.</p><p>Are you ready to really dig in and explore what there is still to discover about improv? Are you feeling like you've hit a plateau? Want to jam out with other experienced improvisers for a couple of hours?</p><p>This <strong>advanced improv studies</strong> drop-in class is for you! Each session I'll bring a new concept to cover, from accents &amp; group physicality to inserting "shit got real" moments into a set. Get ready for some fun and improv deep dives.</p><h2><strong>Meets Third Sunday of each month from 6:00 - 8:00 PM</strong></h2><h3><strong>Prerequisites</strong></h3><ul><li><p>Completion of PT3 (or equivalent elsewhere) + at least 6 months on a Harold Team.</p></li></ul><p></p>`,
      event_url:
        "https://www.venvyapp.com/catch/public/events/improv-phd/2027-01-17-6pm",
      event_starts_at: "2027-01-17T18:00:00-05:00",
      event_ends_at: "2027-01-17T20:00:00-05:00",
      event_interval_description: null,
      event_rooms: ["Extension"],
      event_tags: [],
      event_image: {
        url: "https://d7l1dczvh21vysm8.public.blob.vercel-storage.com/ticketing/pages/7a721a2d-d1a9-4c85-845c-24e492ff6eca/header-T80rUbf8LgruGgLV9M90xqEWbm0BiP.webp",
        alt_text: null,
      },
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/improv-phd/2027-01-17-6pm",
      from_price: 0,
      ticket_pricing: [
        {
          name: "Workshop Registration",
          channel: "online",
          currency: "USD",
          price: 0,
          price_label: null,
          availability: "available",
          tickets_remaining: null,
          sales_start_at: "2026-12-03T18:00:00-05:00",
          sales_end_at: "2027-01-17T18:00:00-05:00",
        },
      ],
    },
    {
      event_id: "evt_YhQHDaVOYuu-g_pYEztb3p",
      series_id: "ser_YWIjDk0GbJGRElLvdphMWe",
      event_type: "Show",
      event_type_key: "typ_CilXT6t5akHcLFiy4cVHFD",
      event_name: "Hoover Improv",
      event_eyebrow: "show",
      event_description:
        "Each month we invite a new guest monologist, who takes a suggestion from the audience and shares true stories from their life. From those stories, Hoover creates amazing scenes full of hilarious characters and outrageous situations, all made up on the spot just for you! What else can you expect? 🚗 Stress-free, complimentary parking. 🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale. 🥤Coke products, chips and candy for sale. 📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more. 🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated. 💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!",
      event_description_html:
        "<p>Each month we invite a new guest monologist, who takes a suggestion from the audience and shares true stories from their life. From those stories, Hoover creates amazing scenes full of hilarious characters and outrageous situations, all made up on the spot just for you!</p><h2>What else can you expect?</h2><p>🚗 Stress-free, complimentary parking.</p><p>🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale.</p><p>🥤Coke products, chips and candy for sale.</p><p>📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more.</p><p>🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated.</p><p>💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!</p>",
      event_url:
        "https://www.venvyapp.com/catch/public/events/hoover-improv/2027-02-05-730pm",
      event_starts_at: "2027-02-05T19:30:00-05:00",
      event_ends_at: "2027-02-05T20:30:00-05:00",
      event_interval_description: null,
      event_rooms: [],
      event_tags: [{ key: "show", name: "show" }],
      event_image: {
        url: "https://d7l1dczvh21vysm8.public.blob.vercel-storage.com/ticketing/pages/a3389aa8-d600-4d55-9770-a374533f36a8/header-E3iWBxWt2bCdTkeADBZKtUhnn0u6Lt.webp",
        alt_text: null,
      },
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/hoover-improv/2027-02-05-730pm",
      from_price: 11.15,
      ticket_pricing: [
        {
          name: "General Admission",
          channel: "online",
          currency: "USD",
          price: 11.15,
          price_label: "Includes fees · tax added at checkout",
          availability: "available",
          tickets_remaining: null,
          sales_start_at: "2026-12-07T19:30:00-05:00",
          sales_end_at: "2027-02-05T19:30:00-05:00",
        },
      ],
    },
    {
      event_id: "evt_Tz8CLaFZBHjRj9Fcc29J__",
      series_id: "ser_Dp8ICZ_dslzDU09NCHynvJ",
      event_type: "Show",
      event_type_key: "typ_CilXT6t5akHcLFiy4cVHFD",
      event_name: "Dear Diary & Friends",
      event_eyebrow: "show",
      event_description:
        "Where your life takes center stage! Get ready to burst into laughter at our side-splitting improv comedy show, where each moment is a hilarious surprise! FIRST ACT: Submit your photos before the show, and watch as our talented cast transforms them into zany diary entries. SECOND ACT: Now that we've unburdened ourselves, it's time to hear your confessions! Anonymously submit your diary submission as inspiration for the show. What else can you expect? 🚗 Stress-free, complimentary parking. 🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale. 🥤Coke products, chips and candy for sale. 📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more. 🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated. 💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!",
      event_description_html: `<h2 data-align="center">Where your life takes center stage! </h2><p>Get ready to burst into laughter at our side-splitting improv comedy show, where each moment is a hilarious surprise! </p><p><strong>FIRST ACT:</strong> Submit your photos before the show, and watch as our talented cast transforms them into zany diary entries.</p><p><strong>SECOND ACT:</strong> Now that we've unburdened ourselves, it's time to hear your confessions! Anonymously submit your diary submission as inspiration for the show.</p><h3>What else can you expect?</h3><p>🚗 Stress-free, complimentary parking.</p><p>🍻A selection of regional craft beers, cider, spiked seltzers and wine for sale.</p><p>🥤Coke products, chips and candy for sale.</p><p>📍Part of the growing LoSo neighborhood with close proximity to local restaurants, breweries and more.</p><p>🚪Doors open 30 minutes before showtime. Please arrive at least 10 to 15 minutes before showtime to grab concessions and be seated.</p><p>💰Save by snagging your $10 online ticket before showtime! Tickets at the door are $15. Don't miss this uproarious night of comedy!</p>`,
      event_url:
        "https://www.venvyapp.com/catch/public/events/dear-diary-friends/2027-02-13-730pm",
      event_starts_at: "2027-02-13T19:30:00-05:00",
      event_ends_at: "2027-02-13T20:30:00-05:00",
      event_interval_description: null,
      event_rooms: [],
      event_tags: [{ key: "show", name: "show" }],
      event_image: {
        url: "https://d7l1dczvh21vysm8.public.blob.vercel-storage.com/ticketing/pages/92374c9b-343e-4088-a68e-1bf553d593a5/header-UeMz7ZaqDumdAPbEdpQzcDMeqbcfp4.webp",
        alt_text: 'Stylized "Dear Diary & Friends"',
      },
      sale_status: "on_sale",
      availability: "available",
      buy_url:
        "https://www.venvyapp.com/catch/public/events/dear-diary-friends/2027-02-13-730pm",
      from_price: 11.15,
      ticket_pricing: [
        {
          name: "General Admission",
          channel: "online",
          currency: "USD",
          price: 11.15,
          price_label: "Includes fees · tax added at checkout",
          availability: "available",
          tickets_remaining: null,
          sales_start_at: "2026-12-15T19:30:00-05:00",
          sales_end_at: "2027-02-13T20:30:00-05:00",
        },
      ],
    },
  ],
  total_count: 6,
  page: { limit: 50, next: null, prev: null },
};
