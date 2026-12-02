export type MarketEvent = {
  title: string;
  slug: string;
  description: string;
  date: string;
  dateLabel: string;
  time: string;
  startTime: string;
  endTime: string;
  location: string;
  address: string;
  heroImage: string;
  applicationOpenDate: string | null;
  applicationDeadlineDate: string | null;
  applicationDeadline: string;
  applicationFee: string;
  applicationsEnabled: boolean;
  generalApplicationsEnabled: boolean;
  foodApplicationsEnabled: boolean;
  applicationNotes: string;
  foodApplicationNotes: string;
  applicationRules: string;
  foodApplicationRules: string;
  vendorOptions: EventVendorOption[];
  status: "upcoming" | "completed" | "cancelled";
};

export type ApplicationType = "vendor" | "food";

export type EventVendorOption = {
  id: string;
  applicationType: ApplicationType;
  name: string;
  description: string;
  price: number;
  capacity: number | null;
  active: boolean;
  sortOrder: number;
};
