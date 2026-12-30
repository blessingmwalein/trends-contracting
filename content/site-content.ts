/**
 * Seed input only. The website reads from PostgreSQL; edit content in /admin, not here.
 * Wording comes from the previous website, the company profile PDF and the new design.
 */
import imported from "./imported.json";

/** Photos used by the seed. `p:` is a file in PICTURES/, `s:` in content/site-images/, `f:` in Farm House/. */
const PIC = "TRENDS CONTRACTING30-06-2026 at";
export const photos = {
  fleetLine: [`p:${PIC} 12.50.39 27.jpg`, "Line of Trends tipper trucks ready for haulage"],
  fleetRow: [`p:${PIC} 12.47.29 103.jpg`, "Trends tipper trucks parked in a row on site"],
  fleetAerial: [`p:${PIC} 12.50.39 26.jpg`, "Aerial view of the Trends tipper truck fleet"],
  tipping: ["p:trends (1).jpg", "Tipper truck offloading material on site"],
  loadingQuarry: [`p:${PIC} 12.47.29 2.jpg`, "Excavator loading a Trends mine dump truck in a quarry"],
  dumpFront: [`p:${PIC} 12.47.29 17.jpg`, "Mine dump truck being loaded by an excavator"],
  dumpSide: [`p:${PIC} 12.47.29 19.jpg`, "Trends Shantui SK90A-C6 mine dump truck"],
  dumpFront2: ["p:alive-0552.jpg", "Mine dump truck at the loading face"],
  dumpDriver: ["p:alive-0619.jpg", "Operator stepping into a mine dump truck"],
  haulRoad: ["p:alive-0686.jpg", "Dump trucks travelling a quarry haul road"],
  excavator: [`p:${PIC} 12.47.29 30.jpg`, "Volvo excavator working on blasted rock"],
  excavatorDust: ["p:alive-0494.jpg", "Excavator loading rock at a quarry face"],
  excavatorSide: ["p:alive-0603.jpg", "Volvo EC750D excavator with operator in the cab"],
  excavatorClimb: ["p:alive-0504.jpg", "Excavator on a bench of broken rock"],
  loader: [`p:${PIC} 12.47.29 65.jpg`, "Wheel loader working beside an aggregate stockpile"],
  loaderTipper: [`p:${PIC} 12.47.29 75.jpg`, "Wheel loader filling a tipper truck"],
  loaderScoop: [`p:${PIC} 12.47.29 71.jpg`, "Wheel loader lifting aggregate"],
  backhoe: [`p:${PIC} 12.47.29 77.jpg`, "Orange backhoe loader on site"],
  forklift: [`p:${PIC} 12.47.29 85.jpg`, "Trends Shantui forklift"],
  tipper: [`p:${PIC} 12.47.29 98.jpg`, "Eight-wheel tipper truck"],
  crushing: [`p:${PIC} 12.47.29 47.jpg`, "Crushing and screening plant with conveyors"],
  quarryFleet: [`p:${PIC} 12.47.29 54.jpg`, "Trucks and loaders assembled at a quarry"],
  quarryYard: [`p:${PIC} 12.50.39 16.jpg`, "Aerial view of loaders and trucks at a quarry yard"],
  quarryPit: [`p:${PIC} 12.50.39 4.jpg`, "Aerial view of an open-pit quarry"],
  quarryBlast: [`p:${PIC} 12.50.39 2.jpg`, "Excavator and dump truck working in a quarry pit"],
  trucksBench: [`p:${PIC} 12.50.39 12.jpg`, "Loaded dump trucks below a quarry bench"],
  cementPlant: ["p:trends (21).jpg", "Cement plant tower and buildings"],
  kiln: ["p:trends (25).jpg", "Rotary kiln at a cement plant"],
  crew: [`p:${PIC} 12.47.29 62.jpg`, "Trends crew in front of their haul trucks"],
  crewYard: [`p:${PIC} 12.47.29 92.jpg`, "Trends crew with plant and equipment"],
  crewWomen: [`p:${PIC} 12.47.29 37.jpg`, "Trends team members in protective clothing"],
  grader: ["s:trends-grader.jpg", "Trends motor grader shaping a road surface"],
  roller: ["s:trends-road-roller.jpg", "Road rollers compacting a new surface"],
  drilling: ["s:trends-drilling.jpg", "Worker operating a rock drill"],
  interchange: ["s:trab.jpg", "Aerial view of the Trabablas Interchange in Harare"],
  earthworks: ["s:trab1.jpeg", "Crew working on an earth embankment"],
  chinhoyi: ["s:chinhoyimall1.jpeg", "Chinhoyi Mall during construction"],
  steelFrame: ["s:trends-construction-steel-frame-concrete.jpg", "Steel-frame building under construction with a concrete mixer"],
  steelBricks: ["s:trends-construction-steel-frame-bricks.jpg", "Steel frame and bricks on a construction site"],
  warehouse: ["s:Construction-scaled.jpg", "Steel-clad building nearing completion"],
  farmCrew: ["f:Substructure/DJI_0880-2.jpg", "Crew working on the foundation walls of the Farm House"],
  farmFoundations: ["f:Substructure/DJI_0887-2.jpg", "Farm House foundation walls with the floor areas filled"],
  farmFootprint: ["f:Substructure/DJI_0895.jpg", "Top view of the Farm House foundations and layout"],
  farmTipper: ["f:Substructure/DJI_0934.jpg", "Tipper truck offloading material beside the Farm House foundations"],
  farmScaffold: ["f:Window level/DJI_0570.jpg", "Crew on scaffolding raising the Farm House brickwork"],
  farmWalls: ["f:Window level/DJI_0576.jpg", "Farm House walls built up to window level"],
  farmWallsTop: ["f:Window level/DJI_0587.jpg", "Top view of the Farm House rooms at window level"],
  farmRoofSheets: ["f:Roofing/DJI_0705.jpg", "Metal roof sheets being fitted to the Farm House"],
  farmTrusses: ["f:Roofing/DJI_0708.jpg", "Timber roof trusses on the Farm House"],
  farmRoofFront: ["f:Roofing/DJI_0712.jpg", "Crew at work below the Farm House roof frame"],
  farmRoofed: ["f:Roofing/DJI_0739.jpg", "Farm House with part of its roof sheeted"],
  farmPlastered: ["f:Plastering/DJI_0847.jpg", "Plastered Farm House with its completed roof"],
  farmPlasterFront: ["f:Plastering/DJI_0856.jpg", "Aerial view of the plastered Farm House"],
  farmPlasterSide: ["f:Plastering/DJI_0861.jpg", "Long side of the Farm House after plastering"],
  farmHouse: ["f:Substructure/DJI_0918.jpg", "Completed house near the Farm House site"],
  farmHouses: ["f:Substructure/DJI_0912.jpg", "Two completed houses near the Farm House site"],
  videoPoster: ["s:trends-video-poster.jpg", "Trends trucks and loaders working at a quarry"],
} as const satisfies Record<string, readonly [string, string]>;

export type PhotoKey = keyof typeof photos;

export const settings: Record<string, string> = {
  companyName: "Trends Contracting",
  siteTitle: "Trends Contracting Zimbabwe",
  seoDescription:
    "Trends is a diversified African business group operating across contracting, construction and mining through three companies: Trends Contracting, Trends-Earth Resources and Trends Construction.",
  addressLine1: "7 Pringle Road, Greendale",
  addressLine2: "Harare, Zimbabwe",
  secondaryOffice: "P O Box 602430, Gaborone, Botswana",
  phone: "+263 780 352 589",
  otherPhones: "+263 8677 212216, +263 780 120 133, +263 777 431 831, +263 77 314 1137",
  email: "info@trendscontracting.co.zw",
  whatsapp: "+263 780 352 589",
  businessHours: "Monday – Friday, 08:00 – 16:30",
  mapQuery: "7 Pringle Road, Greendale, Harare, Zimbabwe",
  facebookUrl: "",
  linkedinUrl: "",
  instagramUrl: "",
  xUrl: "",
  footerNote: "Trends Contracting (Private) Limited · Trends Earth Resources (Private) Limited · Trends Infrastructure (Private) Limited t/a Trends Construction",
  logoMediaId: "",
  profileMediaId: "",
};

export const pages = [
  {
    slug: "home-story",
    title: "Our Story",
    eyebrow: "Your project. Our commitment.",
    photo: "loadingQuarry" as PhotoKey,
    paragraphs: [
      "Trends began in Harare in 2023 with a contracting business. Today, our three companies bring plant, transport and construction expertise to projects across Zimbabwe. From moving quarry materials for Northgate to supporting work on the Harare–Beitbridge Road, our teams help clients get equipment and materials where they need them.",
    ],
  },
  {
    slug: "about",
    title: "About Trends",
    eyebrow: "Trends Contracting Africa",
    lead: "Integrating Engineering & Contracting Solutions",
    photo: "crew" as PhotoKey,
    paragraphs: [
      "Trends Contracting Africa is a performance based African Contracting Firm that specialises in Industrial Process Designs, Logistics, Mining, Construction, Plant and Equipment Hire, Civil Works and Earthworks.",
      "In particular, we add value for our clients and stakeholders by creating a strategic shift in the way organisations manage their business and, ultimately, by reducing costs without adversely affecting the quality and quantity of output.",
      "As a result, partnering with Trends Contracting Africa has allowed businesses to refocus resources on their core and achieve the desired production levels, quality, cost and strategic intents. In addition, it is our mandate to minimise low volume risk by adopting functions that depend heavily on fixed investment equipment and relieve businesses from spending large amounts of capital.",
      "Today, the business is part of Trends Group, alongside Trends-Earth Resources and Trends Construction. Above all, every company in the group works to the safety and quality standards expected in Zimbabwe’s construction industry.",
    ],
  },
  {
    slug: "mission-vision-values",
    title: "Mission, Vision & Values",
    eyebrow: "Who we are",
    lead: "Trending Efficiencies. The purpose and principles behind every Trends company.",
    photo: "crewWomen" as PhotoKey,
    paragraphs: [
      "Trends began in 2023 as a contracting business, supplying plant and equipment and delivering civil works and roads. As demand grew, we added specialised companies: Trends-Earth Resources for mining and exploration, and Trends Construction for building and development.",
      "Today, the three companies work under one leadership team from offices in Harare and Gaborone, guided by the same vision, mission and values.",
      "Our mission, vision and values shape how we plan work, choose equipment and treat the people we work with. As a result, clients get the same standard of service whichever Trends company they hire. In addition, every team follows the safety and quality standards expected across Zimbabwe’s construction industry.",
    ],
  },
  { slug: "vision", title: "Our vision", paragraphs: ["To be a leading diversified African business group delivering infrastructure, construction and resource solutions."] },
  { slug: "mission", title: "Our mission", paragraphs: ["To deliver safe, reliable and cost-effective services through skilled people, well-maintained equipment and disciplined project management."] },
  // Headings and header pictures of the listing pages.
  { slug: "contact", title: "Contact us", eyebrow: "Get in touch", photo: "crewYard" as PhotoKey, lead: "Tell us what you need and where. Our team will come back to you with a quote." },
  { slug: "news", title: "Company updates", eyebrow: "Newsroom", photo: "quarryYard" as PhotoKey },
  { slug: "team", title: "Our team", eyebrow: "Our people", photo: "quarryFleet" as PhotoKey },
  { slug: "gallery", title: "Gallery", eyebrow: "On site", photo: "quarryBlast" as PhotoKey },
  { slug: "faqs", title: "Frequently asked questions", eyebrow: "Before you hire", photo: "loaderTipper" as PhotoKey },
  { slug: "companies", title: "Our companies", eyebrow: "Trends Group", photo: "cementPlant" as PhotoKey },
];

export const heroSlides = [
  { label: "On site", eyebrow: "Trends Contracting · Zimbabwe", heading: "See us at work", photo: "videoPoster" as PhotoKey, videoUrl: "/site/video/trends-on-site.mp4", ctaLabel: "Explore equipment", ctaHref: "/equipment" },
  { label: "Fleet", eyebrow: "Trends Contracting · Zimbabwe", heading: "From quarry to road", photo: "fleetLine" as PhotoKey },
  { label: "Roads", eyebrow: "Trends Contracting · Zimbabwe", heading: "Roads built to last", photo: "roller" as PhotoKey },
  { label: "Mining", eyebrow: "Trends-Earth Resources", heading: "Mining that keeps moving", photo: "excavatorDust" as PhotoKey },
  { label: "Build", eyebrow: "Trends Construction", heading: "Built from the ground up", photo: "farmPlasterFront" as PhotoKey },
];

export const banners = [
  { slug: "home-fleet", eyebrow: "Plant hire & logistics", heading: "From the first load to the last", buttonLabel: "Explore equipment", buttonHref: "/equipment", photo: "fleetRow" as PhotoKey },
  { slug: "home-project", eyebrow: "Harare · Zimbabwe", heading: "Trabablas Interchange", buttonLabel: "View project", buttonHref: "/projects/trabablas-interchange", photo: "interchange" as PhotoKey },
];

export const stats = [
  { value: "20+", label: "Projects delivered" },
  { value: "3", label: "Companies" },
  { value: "2", label: "Countries" },
];

export const values = [
  ["Safety First", "Every person goes home safe. For this reason, we plan, equip and work so that no job is worth an injury."],
  ["Integrity", "We are honest and open with clients, partners and each other, and we do what we say."],
  ["Reliability", "Well-maintained equipment and skilled people. As a result, we deliver on time and to specification."],
  ["Efficiency", "Trending efficiencies: careful planning and less waste for cost-effective results."],
  ["Teamwork", "Three companies and one leadership team, working together with our clients."],
];

export const processSteps = [
  ["Strategic Planning", "Every project begins with detailed planning to ensure efficient execution and cost control."],
  ["Modern Equipment", "We deploy reliable, well-maintained machinery for maximum productivity and minimal downtime."],
  ["Skilled Execution", "Our experienced teams deliver precise workmanship across every project to perfection."],
  ["Quality Delivery", "We complete projects to the highest standards, on time and within budget and to the satisfaction of our clients."],
];

export const companies = [
  {
    slug: "trends-contracting",
    name: "Trends Contracting",
    legalName: "Trends Contracting (Private) Limited",
    tagline: "Plant hire · Industrial design · Logistics",
    summary: "Plant & equipment hire, industrial design and logistics for construction, infrastructure and mining projects.",
    photo: "fleetAerial" as PhotoKey,
    logo: "s:trends-contracting-logo.webp",
    paragraphs: [
      "Trends Contracting is the group’s contracting company and the business Trends began with in 2023. Today, it supplies plant and equipment, moves materials and supports industrial operations for clients in construction, infrastructure and mining.",
      "As a result, clients hire well-maintained machinery and experienced operators instead of tying up large amounts of capital in equipment of their own. For example, the company has supported major projects such as the Trabablas Interchange, the Harare–Beitbridge Road and quarry hauling for the Northgate housing development.",
      "Above all, every job follows the safety and quality standards expected across Zimbabwe’s construction industry.",
    ],
  },
  {
    slug: "trends-earth-resources",
    name: "Trends-Earth Resources",
    legalName: "Trends Earth Resources (Private) Limited",
    tagline: "Mining · Drilling & blasting · Exploration",
    summary: "Mining, mine development, drilling & blasting, ore & waste movement, mineral exploration and artisanal mining management.",
    photo: "quarryPit" as PhotoKey,
    logo: "s:trends-earth-resources-logo.webp",
    paragraphs: [
      "Trends-Earth Resources is the group’s mining and natural resources company. As demand grew, Trends added specialised companies, and Trends-Earth Resources was formed to focus on mining and exploration.",
      "Today, it supports mine owners and operators in Zimbabwe’s mining sector from exploration through to production. In addition, it works with the group’s own equipment and under the same leadership team as Trends Contracting and Trends Construction. As a result, clients get the same focus on safe, reliable and cost-effective delivery.",
    ],
  },
  {
    slug: "trends-construction",
    name: "Trends Construction",
    legalName: "Trends Infrastructure (Private) Limited",
    tagline: "Residential · Commercial · Industrial",
    summary: "Civils and property development for residential, commercial and industrial clients.",
    photo: "farmRoofFront" as PhotoKey,
    logo: "s:trends-construction-logo.webp",
    paragraphs: [
      "Trends Construction is the group’s building and development company, trading under Trends Infrastructure (Private) Limited. It delivers civil works and property development for residential, commercial and industrial clients.",
      "In addition, the company draws on the group’s own plant and equipment and the construction experience Trends has built since 2023. As a result, it can take a project from site preparation and structural works through to finishing. It also works under the same leadership team as Trends Contracting and Trends-Earth Resources.",
      "Above all, every project follows the safety and quality standards expected across Zimbabwe’s construction industry, so clients get a finished building they can rely on.",
    ],
  },
];

type ServiceSeed = { slug: string; title: string; company: string; summary: string; photo: PhotoKey; featured?: boolean; hint?: string; paragraphs?: string[]; gallery?: PhotoKey[] };
const TC = "trends-contracting";
const TE = "trends-earth-resources";
const TB = "trends-construction";

export const services: ServiceSeed[] = [
  { slug: "plant-hire", title: "Plant hire", company: TC, featured: true, photo: "grader", gallery: ["loader", "excavator", "backhoe"], hint: "Machine type, hours per shift and expected hire period.", summary: "Hire excavators, loaders and graders for site preparation and bulk earthworks in Zimbabwe.", paragraphs: ["A modern fleet of plant, machinery and specialised equipment for earthworks, land preparation, loading and hauling, and road works. Because every machine is well maintained, clients get maximum productivity and minimal downtime. As a result, they can scale up without the cost and risk of owning a fleet."] },
  { slug: "logistics", title: "Logistics", company: TC, featured: true, photo: "fleetAerial", gallery: ["fleetRow", "tipping", "tipper"], hint: "Material, tonnage, loading point, delivery point and dates.", summary: "Arrange tipper transport and material deliveries for construction sites and quarries in Zimbabwe.", paragraphs: ["Flexible transport using our own tipper trucks, dump trucks and cargo trucks for aggregates, equipment and general goods. In addition, our loaders and handling equipment keep materials moving smoothly on site. Consequently, projects stay on schedule."] },
  { slug: "civil-works", title: "Civil works", company: TB, featured: true, photo: "drilling", gallery: ["earthworks", "interchange"], hint: "Site location, scope of works and target start date.", summary: "Plan earthworks, drainage and site preparation for civil infrastructure in Zimbabwe.", paragraphs: ["Executing civil infrastructure projects with precision, safety, and efficiency."] },
  { slug: "contract-mining", title: "Contract mining", company: TE, featured: true, photo: "excavatorDust", gallery: ["loadingQuarry", "haulRoad", "quarryPit"], hint: "Mine location, material, expected volumes and contract period.", summary: "Discuss overburden removal, excavation and material handling for mining operations in Zimbabwe.", paragraphs: ["We deliver reliable mining services including overburden removal, blasting and excavation, material hauling, and auxiliary support."] },
  { slug: "construction", title: "Construction", company: TB, featured: true, photo: "farmRoofed", gallery: ["farmPlastered", "farmTrusses", "steelFrame", "chinhoyi"], hint: "Building type, location, drawings available and target dates.", summary: "Plan residential, commercial and industrial building works in Zimbabwe.", paragraphs: ["Providing comprehensive end-to-end construction services. From initial architectural planning and structural framing to final execution and interior finishing.", "Residential buildings and housing developments, from groundworks and structures through to finishing. Commercial buildings such as retail and office space. Industrial buildings, structures and layouts for plants, warehouses and processing facilities."] },
  { slug: "road-stabilisation", title: "Road stabilisation", company: TC, featured: true, photo: "interchange", gallery: ["roller", "grader"], hint: "Road section, length, width and current surface condition.", summary: "Discuss pavement preparation, grading and road rehabilitation in Zimbabwe.", paragraphs: ["Delivering advanced road stabilisation solutions that are stronger and longer-lasting."] },
  { slug: "earthworks", title: "Earthworks", company: TC, photo: "excavatorClimb", summary: "Comprehensive site preparation including bulk excavation, trenching, and land clearing for construction, infrastructure, and civil projects." },
  { slug: "loading-and-hauling", title: "Loading & hauling", company: TC, photo: "loaderTipper", summary: "Efficient loading and on-site movement of materials using loaders and handling equipment to support smooth and continuous operations." },
  { slug: "land-preparation", title: "Land preparation", company: TC, photo: "grader", summary: "Precision leveling, road shaping, and surface finishing to meet required specifications for construction and infrastructure works." },
  { slug: "material-processing", title: "Material processing", company: TE, photo: "crushing", summary: "On-site reduction and sizing of mined material to meet processing, stockpiling, or transport requirements." },
  { slug: "drilling-and-blasting", title: "Drilling & blasting", company: TE, photo: "drilling", summary: "Integrated drilling and controlled blasting operations designed to optimize rock fragmentation and improve extraction efficiency." },
  { slug: "ore-and-waste-movement", title: "Ore & waste movement", company: TE, photo: "trucksBench", summary: "High-productivity loading and transportation of ore and waste materials using heavy-duty mining equipment." },
  { slug: "mine-development", title: "Mine development", company: TE, photo: "quarryPit", summary: "Support for developing new and expanding mines, including site preparation, earthworks and the set-up of working areas. In this way, new pits are ready sooner." },
  { slug: "mineral-exploration", title: "Mineral exploration", company: TE, photo: "quarryBlast", summary: "Exploration support to help clients locate and assess mineral resources. In other words, clients know what is in the ground before investing in development." },
  { slug: "artisanal-mining-management", title: "Artisanal mining management", company: TE, photo: "quarryBlast", summary: "Management and support for artisanal mining operations. For example, we bring structure, equipment and technical support to small-scale mining." },
  { slug: "ancillary-services", title: "Ancillary services", company: TE, photo: "quarryFleet", summary: "Comprehensive support services including equipment maintenance, fuel supply, water bowsers (dust suppression), and site support to ensure safe and efficient operations across all stages." },
  { slug: "industrial-process-design", title: "Industrial process design", company: TC, photo: "kiln", summary: "Engineering specialized facilities and spatial layouts perfectly optimized for manufacturing plants, processing facilities, and heavy industry requirements.", paragraphs: ["We support industrial clients with the design and set-up of their process operations, from site layout to the movement of materials through a plant. In particular, the focus is on efficiency and lower costs. At the same time, output is never compromised."] },
  { slug: "paving", title: "Domestic & industrial paving", company: TB, photo: "chinhoyi", summary: "Delivering highly durable asphalt, paving, and concrete solutions tailored for both residential driveways and heavy-traffic industrial transport networks." },
];

export const equipmentCategories = ["Earthmoving", "Grading", "Transport", "Handling"];

export const equipment: { slug: string; name: string; category: string; summary: string; photo: PhotoKey; gallery?: PhotoKey[]; model?: string; publish: boolean }[] = [
  { slug: "motor-grader", name: "Motor grader", category: "Grading", photo: "grader", summary: "Shape road surfaces, spread material and trim formation levels.", publish: true },
  { slug: "excavator", name: "Excavator", category: "Earthmoving", photo: "excavator", gallery: ["excavatorSide", "excavatorDust", "excavatorClimb"], model: "Volvo EC750D", summary: "Dig trenches, prepare foundations and remove overburden.", publish: true },
  { slug: "wheel-loader", name: "Wheel loader", category: "Earthmoving", photo: "loader", gallery: ["loaderTipper", "loaderScoop"], summary: "Move aggregates from stockpiles into trucks.", publish: true },
  { slug: "tipper-truck", name: "Tipper truck", category: "Transport", photo: "tipper", gallery: ["fleetRow", "tipping", "fleetLine"], summary: "Carry sand, stone and other bulk materials to site.", publish: true },
  { slug: "mine-dump-truck", name: "Mine dump truck", category: "Transport", photo: "dumpSide", gallery: ["dumpFront", "dumpFront2", "dumpDriver"], model: "Shantui SK90A-C6", summary: "Haul ore and waste rock between the pit, stockpiles and processing.", publish: false },
  { slug: "backhoe-loader", name: "Backhoe loader", category: "Earthmoving", photo: "backhoe", summary: "Dig, load and backfill on smaller and confined sites.", publish: false },
  { slug: "forklift", name: "Forklift", category: "Handling", photo: "forklift", model: "Shantui SFD30", summary: "Lift and move palletised materials around yards and plants.", publish: false },
  { slug: "road-roller", name: "Road roller", category: "Grading", photo: "roller", summary: "Compact road layers and finished surfaces.", publish: false },
];

export const projectCategories = ["Civil Works", "Construction", "Logistics", "Mining", "Road Stabilisation"];

type ProjectSeed = { slug: string; name: string; category: string; company: string; summary: string; photo: PhotoKey; client?: string; location?: string; date?: string; completed?: boolean; featured?: boolean; services: string[]; paragraphs?: string[]; gallery?: PhotoKey[] };

export const projects: ProjectSeed[] = [
  { slug: "trabablas-interchange", name: "Trabablas Interchange", category: "Civil Works", company: TC, featured: true, completed: true, date: "2025-05-30", client: "Ministry of Transport", location: "Harare · Old Mbudzi Roundabout", summary: "Road infrastructure", photo: "interchange", gallery: ["earthworks"], services: ["civil-works", "road-stabilisation"], paragraphs: imported.cases["civil-works-trabablas-interchange"] },
  { slug: "farm-house", name: "Farm House", category: "Construction", company: TB, featured: true, summary: "Residential build, from foundations to plastering", photo: "farmPlastered", gallery: ["farmCrew", "farmFoundations", "farmFootprint", "farmTipper", "farmScaffold", "farmWalls", "farmWallsTop", "farmTrusses", "farmRoofFront", "farmRoofSheets", "farmRoofed", "farmPlasterFront", "farmPlasterSide", "farmHouse", "farmHouses"], services: ["construction"], paragraphs: [
    "The Farm House is a residential building project. The photographs below follow it from the ground up.",
    "Substructure: the foundation walls were set out and built and the floor areas filled inside them, with material delivered to site by tipper.",
    "Window level: the brickwork was raised to window height, working from scaffolding.",
    "Roofing: timber roof trusses were fixed and metal roof sheets installed.",
    "Plastering: the external walls were plastered under the completed roof.",
  ] },
  { slug: "northgate-housing-development", name: "Northgate housing development", category: "Logistics", company: TC, featured: true, summary: "Quarry tipper hire", photo: "fleetAerial", services: ["plant-hire", "logistics"], paragraphs: ["Quarry tipper hire for the Northgate housing development."] },
  { slug: "harare-beitbridge-road", name: "Harare–Beitbridge Road", category: "Civil Works", company: TC, featured: true, location: "Transport corridor", summary: "Civil works", photo: "drilling", services: ["civil-works"], paragraphs: ["Trends Contracting supported work on the Harare–Beitbridge Road."] },
  { slug: "khaya-quarry-mine", name: "Mining – Khaya Quarry Mine", category: "Mining", company: TC, client: "Khaya", summary: "Mining support", photo: "loadingQuarry", gallery: ["excavatorDust", "haulRoad", "quarryPit"], services: ["contract-mining"], paragraphs: imported.cases.mining },
  { slug: "road-stabilisation", name: "Road stabilisation", category: "Road Stabilisation", company: TC, client: "Ministry of Transport Zimbabwe", location: "Mvuma, Hwedza, Chivi and Harare", completed: true, summary: "Highway sections", photo: "roller", services: ["road-stabilisation"], paragraphs: imported.cases["road-stabilisation"] },
  { slug: "fossil-construction", name: "Construction – Fossil", category: "Construction", company: TC, client: "Fossil", summary: "Subcontracted construction works", photo: "steelBricks", services: ["construction"], paragraphs: imported.cases["construction-fossil"] },
  { slug: "chinhoyi-mall", name: "Construction – Chinhoyi Mall", category: "Construction", company: TB, client: "Chinhoyi Mall", location: "Chinhoyi, Zimbabwe", completed: true, date: "2025-01-01", summary: "Commercial development", photo: "chinhoyi", services: ["construction"], paragraphs: imported.cases["construction-chinhoyi-mall"] },
  { slug: "logistics", name: "Logistics", category: "Logistics", company: TC, location: "Zimbabwe", summary: "Haulage for industrial clients", photo: "fleetRow", services: ["logistics"], paragraphs: imported.cases.logistics },
];

/** [slug, name, position, department, portrait file, qualifications] */
export const team: [string, string, string, string, string, string[]][] = [
  ["alfred-ndhlebe", "Alfred Ndhlebe", "Director – Operations", "Executive Leadership", "Alfred-N.png", ["Master’s in Records & Archives Management"]],
  ["stalin-mavave", "Stalin Mavave", "Director – Commercial", "Executive Leadership", "Stalin-M.png", ["Masters in Marketing Strategy – MSU", "Certified Chartered Marketer – CIM (UK)"]],
  ["tariro-blessing-manyati", "Tariro Blessing Manyati", "General Manager", "Executive Leadership", "Tariro.png", ["Bachelor of Commerce (Honours) in Accounting", "ACCA – Strategic Professional level", "Management Development Programme (MDP) – Khomotayon Consulting Services"]],
  ["anesu-hwehwe", "Anesu Hwehwe", "Mining Lead", "Technical & Operations", "Anesu.png", ["Mine Surveying Diploma", "Remote Pilot License", "GIS & Remote Sensing Certificate"]],
  ["alec-kudubva", "Alec Kudubva", "Senior Geologist", "Technical & Operations", "Alec.png", []],
  ["innocent-magondo", "Innocent Magondo", "Production Foreman", "Technical & Operations", "Innocent.png", []],
  ["mercy-kunzekweguta", "Mercy Kunzekweguta", "Business Development Supervisor", "Technical & Operations", "Mercy.png", ["Master’s degree in Developmental Studies", "International Certified Scrum Master (ICSM)"]],
  ["tatenda-natasha-kapungu", "Tatenda Natasha Kapungu", "Business Admin & QS Technician", "Technical & Operations", "Tatenda.png", ["National Diploma in Quantity Surveying"]],
  ["mildred-dube", "Mildred Dube", "Human Resources Practitioner", "Technical & Operations", "Mildred.png", ["BSc Honours in Human Resource Management", "Diploma in Payroll and Tax Administration"]],
  ["perseverance-moyo", "Perseverance Moyo", "Accountant", "Technical & Operations", "Perservarance.png", ["Bachelor of Accountancy Honours – University of Zimbabwe", "Member – Association of Chartered Certified Accountants (ACCA)"]],
  ["thelma-chingombe", "Thelma Chingombe", "Administration", "Technical & Operations", "New-team-member.png", []],
];

export const testimonials = [
  ["Khaya Cement", "Plant manufacturing", "Trends Contracting exceeded our expectations during the construction of our cement plant. Their professionalism, technical expertise, and commitment to quality were evident throughout the project, and their team delivered exceptional workmanship while maintaining excellent coordination and adherence to timelines."],
  ["Fossil", "Hauling", "Trends Contracting provided outstanding hauling services in support of our road construction projects, demonstrating professionalism, reliability, and operational efficiency throughout the engagement. Their team consistently delivered dependable logistics support, helping ensure smooth project execution while meeting required timelines and performance standards."],
  ["Masimba", "Hauling", "Trends Contracting provided reliable and efficient hauling services on our infrastructure projects, consistently demonstrating professionalism, strong operational capability, and commitment to timely delivery. Their ability to support demanding project schedules made them a valuable logistics partner throughout the engagement."],
];

export const clients = [
  ["Khaya", "khayah"], ["Fossil Contracting", "fossil-contracting"], ["Masimba", "masimba"], ["Beta Bricks", "beta-bricks"], ["Shenxin", "shenxin"],
  ["Leengate", "leengate"], ["Zimtile", "zimtile"], ["Yakha Bricks", "yakha-bricks"], ["Roadhaven", "roadhaven"], ["Turnall", "turnall"],
];

export const faqs: { question: string; answer: string; publish: boolean }[] = [
  { question: "What types of projects does Trends Contracting handle?", answer: "We specialize in construction, civil works, earthworks, road stabilization, logistics, plant hire, and industrial process support across various sectors. In addition, our sister company Trends-Earth Resources provides mining and exploration services.", publish: true },
  { question: "How do I request a quote for a construction project?", answer: "You can contact our team through the website, phone, or email with your project requirements. After that, we will assess your needs and provide a tailored quotation and execution plan.", publish: true },
  { question: "Why should I choose Trends Contracting?", answer: "Because we combine skilled personnel, modern equipment, and proven industry experience, Trends Contracting Africa delivers safe, efficient, and high-quality project outcomes.", publish: true },
  { question: "Can I book a machine for a specific date?", answer: "[Answer to be supplied by Trends Contracting]", publish: false },
  { question: "How is haulage priced?", answer: "[Answer to be supplied by Trends Contracting]", publish: false },
];

export const newsCategories = ["Civil Works", "Construction", "Logistics", "Mining", "Policies", "Road Stabilisation", "Trends Cares"];

const cares = (name: string) => [1, 2, 3, 4, 5, 6].map((n) => `s:trends-cares-${name}-0${n}.jpg`);

export const articles: { slug: keyof typeof imported.posts; category: string; photo?: PhotoKey; files?: string[] }[] = [
  { slug: "trends-cares-movember", category: "Trends Cares", files: cares("movember") },
  { slug: "trends-cares-pink-october", category: "Trends Cares", files: cares("pink-october") },
  { slug: "trends-contracting-reaffirms-commitment-to-safety-and-quality-standards", category: "Policies", photo: "crew" },
  { slug: "trends-contracting-contributes-to-landmark-trabablas-interchange-development", category: "Civil Works", photo: "interchange" },
  { slug: "trends-contracting-expands-logistics-fleet-to-meet-growing-demand", category: "Logistics", photo: "fleetLine" },
  { slug: "strengthening-zimbabwes-roads-through-advanced-road-stabilisation", category: "Road Stabilisation", photo: "roller" },
  { slug: "trends-contracting-supports-mining-operations-with-expanded-mine-support-services", category: "Mining", photo: "loadingQuarry" },
  { slug: "delivering-reliable-logistics-for-zimbabwes-leading-industrial-companies", category: "Logistics", photo: "tipping" },
];

export const galleryPhotos: PhotoKey[] = ["quarryFleet", "quarryYard", "loadingQuarry", "fleetLine", "excavator", "loaderTipper", "crewYard", "quarryPit", "tipping", "dumpFront", "cementPlant", "crew", "farmPlasterFront", "farmRoofed", "farmScaffold", "farmFootprint"];

export const navigation = {
  HEADER: [["Home", "/"], ["About", "/about"], ["Our Services", "/services"], ["Plant & Equipment", "/equipment"], ["Projects", "/projects"], ["Newsroom", "/news"], ["Contact Us", "/contact"]],
  SERVICE_BAR: [["Plant Hire", "/services/plant-hire"], ["Logistics", "/services/logistics"], ["Civil Works", "/services/civil-works"], ["Mining", "/services/contract-mining"], ["Construction", "/services/construction"]],
  FOOTER: [["Our companies", "/companies"], ["Mission & values", "/about/mission-vision-values"], ["Our team", "/team"], ["Gallery", "/gallery"], ["FAQs", "/faqs"]],
} as const;
