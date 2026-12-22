export const emptyRoom = () => ({
  room_number: "",
  net_area: "",
  description: "",
});

export const emptyZone = () => ({
  name: "",
  suggested_use: "",
  net_area: "",
  gross_area: "",
  utility_area: "",
  billable_area: "",
  price_per_m: "",
  image: null,
  details_image: null,
  hero_vid: null,
  attachments: [],
  attachmentTitles: [],
  rooms: [emptyRoom()],
});

export const emptyRealState = () => ({
  name: "",
  image: null,
  zones: [emptyZone()],
});
