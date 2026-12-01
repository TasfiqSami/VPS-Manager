export interface IpGeo {
  ip: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  region?: string;
  city?: string;
  isp?: string;
  org?: string;
  asn?: number;
  domain?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  source: "ipwho.is";
}
