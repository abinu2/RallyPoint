export interface Representative {
  id: string
  name: string
  title: string
  office: string
  district: string
  districtId: string
  email: string
  phone: string
  officeAddress: string
  photoUrl?: string
  website: string
  party?: string
}

export const REPRESENTATIVES: Representative[] = [
  // Tempe City Council
  {
    id: 'tempe-mayor',
    name: 'Corey Woods',
    title: 'Mayor',
    office: 'City of Tempe',
    district: 'Tempe Citywide',
    districtId: 'tempe-council-1',
    email: 'mayor@tempe.gov',
    phone: '(480) 350-8800',
    officeAddress: '31 E 5th St, Tempe, AZ 85281',
    website: 'https://www.tempe.gov/government/mayor',
    party: 'Nonpartisan',
  },
  {
    id: 'tempe-council-1',
    name: 'Lauren Kuby',
    title: 'Vice Mayor / Council Member',
    office: 'City of Tempe',
    district: 'District 1',
    districtId: 'tempe-council-1',
    email: 'lauren.kuby@tempe.gov',
    phone: '(480) 350-8800',
    officeAddress: '31 E 5th St, Tempe, AZ 85281',
    website: 'https://www.tempe.gov/government/city-council',
    party: 'Nonpartisan',
  },
  {
    id: 'tempe-council-3',
    name: 'Joel Navarro',
    title: 'Council Member',
    office: 'City of Tempe',
    district: 'District 3',
    districtId: 'tempe-council-3',
    email: 'joel.navarro@tempe.gov',
    phone: '(480) 350-8800',
    officeAddress: '31 E 5th St, Tempe, AZ 85281',
    website: 'https://www.tempe.gov/government/city-council',
    party: 'Nonpartisan',
  },
  {
    id: 'tempe-council-5',
    name: 'Randy Keating',
    title: 'Council Member',
    office: 'City of Tempe',
    district: 'District 5 (ASU Area)',
    districtId: 'tempe-council-5',
    email: 'randy.keating@tempe.gov',
    phone: '(480) 350-8800',
    officeAddress: '31 E 5th St, Tempe, AZ 85281',
    website: 'https://www.tempe.gov/government/city-council',
    party: 'Nonpartisan',
  },
  // Arizona State Legislature — LD 26 (Tempe/ASU area)
  {
    id: 'az-rep-ld26-1',
    name: 'Athena Salman',
    title: 'State Representative',
    office: 'Arizona House of Representatives',
    district: 'Legislative District 26',
    districtId: 'az-ld-26',
    email: 'asalman@azleg.gov',
    phone: '(602) 926-5829',
    officeAddress: '1700 W Washington St, Phoenix, AZ 85007',
    website: 'https://www.azleg.gov',
    party: 'Democrat',
  },
  {
    id: 'az-rep-ld26-2',
    name: 'Melody Hernandez',
    title: 'State Representative',
    office: 'Arizona House of Representatives',
    district: 'Legislative District 26',
    districtId: 'az-ld-26',
    email: 'mhernandez@azleg.gov',
    phone: '(602) 926-3124',
    officeAddress: '1700 W Washington St, Phoenix, AZ 85007',
    website: 'https://www.azleg.gov',
    party: 'Democrat',
  },
  {
    id: 'az-sen-ld26',
    name: 'Sean Bowie',
    title: 'State Senator',
    office: 'Arizona Senate',
    district: 'Legislative District 26',
    districtId: 'az-ld-26',
    email: 'sbowie@azleg.gov',
    phone: '(602) 926-5760',
    officeAddress: '1700 W Washington St, Phoenix, AZ 85007',
    website: 'https://www.azleg.gov',
    party: 'Democrat',
  },
  // Maricopa County
  {
    id: 'maricopa-supervisor-d2',
    name: 'Clint Hickman',
    title: 'Supervisor',
    office: 'Maricopa County Board of Supervisors',
    district: 'District 4',
    districtId: 'maricopa-county',
    email: 'hickman@mail.maricopa.gov',
    phone: '(602) 506-7642',
    officeAddress: '301 W Jefferson St, Phoenix, AZ 85003',
    website: 'https://www.maricopa.gov/5468/Board-of-Supervisors',
    party: 'Republican',
  },
  {
    id: 'maricopa-supervisor-d4',
    name: 'Steve Gallardo',
    title: 'Supervisor',
    office: 'Maricopa County Board of Supervisors',
    district: 'District 5',
    districtId: 'maricopa-county',
    email: 'sgallardo@mail.maricopa.gov',
    phone: '(602) 506-7642',
    officeAddress: '301 W Jefferson St, Phoenix, AZ 85003',
    website: 'https://www.maricopa.gov/5468/Board-of-Supervisors',
    party: 'Democrat',
  },
  // US Congress
  {
    id: 'us-rep-az-4',
    name: 'Greg Stanton',
    title: 'U.S. Representative',
    office: 'U.S. House of Representatives',
    district: 'Arizona Congressional District 4',
    districtId: 'us-house-az-4',
    email: 'https://stanton.house.gov/contact',
    phone: '(480) 784-2371',
    officeAddress: '4802 E Ray Rd #23-283, Phoenix, AZ 85044',
    website: 'https://stanton.house.gov',
    party: 'Democrat',
  },
]
