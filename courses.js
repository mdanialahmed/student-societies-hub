// Course names for the Sign up page, also used by server.js to check the choice
// Source: https://www.dundee.ac.uk/undergraduate/courses
//         https://www.dundee.ac.uk/postgraduate/courses  (December 2026)
// To add or remove a course, edit the lists below (one course per line, up to 100 characters)

const courseGroups = {
  'Undergraduate': `
Accountancy and Mathematics BSc (Hons)
Accountancy BAcc
Accountancy BAcc (Hons)
Accountancy with Finance BAcc (Hons)
Accounting & Finance BSc (Hons)
Adult Nursing (Kirkcaldy) BSc
Adult Nursing (Kirkcaldy) BSc (Hons)
Adult Nursing (Kirkcaldy) MSc
Adult Nursing BSc
Adult Nursing BSc (Hons)
Adult Nursing MSc
Anatomical Sciences (with Dundee & Angus College) BSc (Hons)
Anatomical Sciences BSc (Hons)
Anatomy (Intercalated) BMSc (Hons)
Animation BDes (Hons)
Architectural Studies with Wuhan University BA (Hons)
Architecture MArch (Hons)
Architecture RIBA Part 2 MArch (Hons)
Architecture with Urban Planning RIBA Part 2 MArch (Hons)
Art & Design (General Foundation) BA (Hons) / BDes (Hons)
Art & Philosophy BA (Hons)
Arts & Social Sciences MA
Biochemistry (with a year in industry) BSc (Hons)
Biochemistry BSc (Hons)
Biological and Biomedical Sciences (joint degree with National University of Singapore) BSc (Hons)
Biological Chemistry and Drug Discovery (with a year in industry) BSc (Hons)
Biological Chemistry and Drug Discovery BSc (Hons)
Biological Sciences (with a year in industry) BSc (Hons)
Biological Sciences BSc (Hons)
Biomedical Engineering (with North Eastern University China) BEng (Hons)
Biomedical Engineering BEng (Hons)
Biomedical Sciences (with a year in industry) BSc (Hons)
Biomedical Sciences BSc (Hons)
Biomedical Studies with i3L University BSc (Hons)
Business Economics BSc (Hons)
Business Economics with Marketing - 3.5 years BSc (Hons)
Business Economics with Marketing and Geography MA (Hons)
Business Economics with Marketing and History MA (Hons)
Business Economics with Marketing and Politics MA (Hons)
Business Economics with Marketing and Psychology MA (Hons)
Business Economics with Marketing BSc (Hons)
Business Economics with Marketing MA (Hons)
Business Management (Graduate Apprenticeship) BSc (Hons)
Business Management - 3.5 years BSc (Hons)
Business Management BSc (Hons)
Cancer and Personalised Medicine (Intercalated) BMSc (Hons)
Child Nursing BSc
Child Nursing BSc (Hons)
Child Nursing MSc
Childhood Practice BA
Childhood Studies BA
Civil and Structural Engineering BEng (Hons)
Civil and Structural Engineering MEng (Hons)
Civil Engineering (Graduate Apprenticeship) BEng (Hons)
Community Development & Youth Work MA (Hons)
Computer Science (Data Science and AI) BSc (Hons)
Computer Science (Data Science and AI) with Industrial Placement BSc (Hons)
Computer Science (User Experience and Design) BSc (Hons)
Computer Science (User Experience and Design) with Industrial Placement BSc (Hons)
Computer Science BSc (Hons)
Computer Science with Industrial Placement BSc (Hons)
Dentistry BDS
Economics - 3.5 years BSc (Hons)
Economics and History MA (Hons)
Economics and International Relations MA (Hons)
Economics and Politics MA (Hons)
Economics BSc (Hons)
Economics MA (Hons)
Education MA (Hons)
Engineering, Design and Manufacture (Graduate Apprenticeship) BEng (Hons)
English and Creative Writing MA (Hons)
English and Film Studies MA (Hons)
English and Mathematics MA (Hons)
English and Philosophy MA (Hons)
English and Politics MA (Hons)
English and Psychology MA (Hons)
English MA (Hons)
Environmental Science (with Dundee & Angus College) BSc (Hons)
Environmental Science and Geography MA (Hons)
Environmental Science BSc (Hons)
Environmental Sustainability and Geography MA (Hons)
Environmental Sustainability MA (Hons)
European Philosophy MA (Hons)
Finance BFin (Hons)
Financial Economics - 3.5 years BSc (Hons)
Financial Economics BSc (Hons)
Financial Economics MA (Hons)
Fine Art BA (Hons)
Forensic Anthropology (with Dundee & Angus College) BSc (Hons)
Forensic Anthropology BSc (Hons)
Foundation Year in Life Sciences CertHE
General, Vascular and Academic Surgery (Intercalated) BMSc (Hons)
Geography and Economics MA (Hons)
Geography and Environmental Science BSc (Hons)
Geography and History MA (Hons)
Geography and Planning MA (Hons)
Geography and Politics MA (Hons)
Geography BSc (Hons)
Geography MA (Hons)
Global Health (Intercalated) BMSc (Hons)
Graphic Design BDes (Hons)
Healthcare Improvement (Intercalated) BMSc (Hons)
History and Politics MA (Hons)
History MA (Hons)
Human Reproduction, Assisted Conception and Embryonic Stem Cells (Intercalated) BMSc (Hons)
Humanities (with Dundee & Angus College) MA (Hons)
Illustration BDes (Hons)
Interior & Environmental Design BDes (Hons)
International Business - 3.5 years BSc (Hons)
International Business and International Relations MA (Hons)
International Business and Management BSc (Hons)
International Business BSc (Hons)
International Business MA (Hons)
International Business with Marketing BSc (Hons)
International Business with Marketing MA (Hons)
International Finance - 3.5 years BIFin (Hons)
International Finance BIFin (Hons)
IT Management for Business (Graduate Apprenticeship) BSc (Hons)
Jewellery & Metal Design BDes (Hons)
Law (English/NI) - Accelerated Graduate Entry LLB
Law (English/NI) LLB (Hons)
Law (English/NI) with Energy Law LLB (Hons)
Law (Scots and English Dual Qualifying) LLB (Hons)
Law (Scots and English Dual Qualifying) with Energy Law LLB (Hons)
Law (Scots) - Accelerated Graduate Entry LLB
Law (Scots) LLB (Hons)
Law (Scots) with Energy Law LLB (Hons)
Life Sciences (with Dundee & Angus College) BSc (Hons)
Mathematical Biology BSc (Hons)
Mathematics and Astrophysics BSc (Hons)
Mathematics and Economics BSc (Hons)
Mathematics and Financial Economics BSc (Hons)
Mathematics and Physics BSc (Hons)
Mathematics and Physics MSci (Hons)
Mathematics and Psychology BSc (Hons)
Mathematics BSc (Hons)
Mathematics MMath (Hons)
Mechanical Engineering BEng (Hons)
Mechanical Engineering with Renewables BEng (Hons)
Medical Education (Intercalated) BMSc (Hons)
Medicine - Gateway to Medicine MBChB
Medicine MBChB
Mental Health Nursing (Kirkcaldy) BSc
Mental Health Nursing (Kirkcaldy) BSc (Hons)
Mental Health Nursing (Kirkcaldy) MSc
Mental Health Nursing BSc
Mental Health Nursing BSc (Hons)
Mental Health Nursing MSc
Metabolic Disease (Intercalated) BMSc (Hons)
Molecular Biosciences (joint degree with HAN University of Applied Sciences) BSc (Hons)
Neuroscience (with a year in industry) BSc (Hons)
Neuroscience BSc (Hons)
Neuroscience of Brain Health and Disease (Intercalated) BMSc (Hons)
Oral Health Sciences BSc
Part-Time Degree MA
Pharmacology (with a year in industry) BSc (Hons)
Pharmacology BSc (Hons)
Philosophy and Psychology MA (Hons)
Physics BSc (Hons)
Physics MSci (Hons)
Physics with Astrophysics BSc (Hons)
Physics with Renewable Energy Science BSc (Hons)
Physics with Renewable Energy Science MSci (Hons)
Politics and International Relations MA (Hons)
Politics and Psychology MA (Hons)
Politics MA (Hons)
Primary Education PGDE
Product Design BSc (Hons)
Psychology BSc (Hons)
Psychology MA (Hons)
Scotgem MBChB
Secondary Education (English) PGDE
Secondary Education (Mathematics) PGDE
Social Work BA (Hons)
Structural Engineering with Architecture MEng (Hons)
Textile Design BDes (Hons)
Urban Planning MA (Hons)
My course is not listed
`,
  'Postgraduate': `
Academic Practice In Higher Education (PGCAPHE) PGCert
Accountancy (Top-up) MSc
Accounting & Finance MSc
Advanced Computer Science MSc
Advanced Computer Science with International Business MSc
Advanced Forensic Anthropology MSc
Advanced Forensic Anthropology PGDip
Advanced Practice MSc
Advanced Practice PGCert
Advanced Practice PGDip
AI for Software Development MSc
Anatomy & Forensic Anthropology MSc
Anatomy & Forensic Anthropology PGDip
Animation & VFX MSc
Applied Data Science and AI MSc
Applied Educational Psychology DEdPsy
Applied Neuroscience MSc
Archival Studies PGCert
Archives and Records Management MLitt
Archives and Records Management PGCert
Archives and Records Management PGDip
Artificial Intelligence MSc
Biomedical and Molecular Sciences MSc
Biomedical and Molecular Sciences with Business MSc
Biomedical and Molecular Sciences with Entrepreneurship MSc
Biomedical and Molecular Sciences with Management MSc
Biomedical and Molecular Sciences with Marketing MSc
Biomedical Engineering MSc
Business Administration (Professional Doctorate) DBA
Business Analytics and Artificial Intelligence for Business MSc
Business Analytics and Big Data MSc
Business Analytics and Finance MSc
Business Analytics and Financial Technology (Fintech) MSc
Business Analytics and International Business MSc
Business Analytics and Management MSc
Business Analytics and Marketing MSc
Business Analytics MSc
Business Research Methods MSc
Civil Engineering with AI (part-time) MSc
Civil Engineering with AI MSc
Clinical Embryology & In Vitro Fertilisation (distance learning) MSc
Clinical Embryology & In Vitro Fertilisation (distance learning) PGCert
Clinical Embryology & In Vitro Fertilisation (distance learning) PGDip
Communication Design MDes
Community Development & Youth Work (CLD) MSc
Community Development & Youth Work (CLD) PGCert
Community Development & Youth Work (CLD) PGDip
Computer Science MSc
Corporate & Commercial Law LLM
Corporate Sustainability, Human Rights and ESG Law LLM
Cross-Border Disputes (Dual Qualifying - University of Toulouse) LLM
Cross-Border Disputes LLM
Curatorial Practice (Art & Design) MFA
Data Science & Engineering MSc
Design (part-time) MDes
Design MDes
Developmental Psychology (part-time) MSc
Developmental Psychology MSc
Digital and Social Media Marketing MSc
Digital Recordkeeping PGCert
Drug Analysis and Toxicology (part-time) MSc
Drug Analysis and Toxicology (part-time) PGCert
Drug Analysis and Toxicology (part-time) PGDip
Educational Assistive Technology (part-time) MSc
Educational Assistive Technology MSc
Educational Leadership (part-time) MEd
Entrepreneurship, Innovation and International Business MSc
Entrepreneurship, Innovation and Management MSc
Environmental Law LLM
Finance and Investment MSc
Finance MSc
Fine Art MFA
Forensic and Legal Odontology (part-time) MSc
Forensic and Legal Odontology (part-time) PGCert
Forensic and Legal Odontology (part-time) PGDip
Forensic Anthropology MSc
Forensic Anthropology PGDip
Forensic Archaeology and Anthropology MSc
Forensic Archaeology and Anthropology PGDip
Forensic Dentistry MSc
Forensic Odontology MFOdont
Global (part-time) MBA
Global MBA
Global Public Health (part-time) PGCert
Global Public Health (part-time) PGDip
Head & Neck Surgery MCh
Healthcare Law & Ethics LLM
Healthcare Technologies and AI MSc
Human Anatomy MSc
Human Clinical Embryology & Assisted Conception MSc
Human Clinical Embryology & Assisted Conception with Artificial Intelligence MSc
Inclusion Oral Health PGCert
Inclusive Education (part-time) MEd
Industrial Engineering and Management MSc
Industrial Engineering and Renewables MSc
Industrial Engineering and Sustainability MSc
Information Technology Management & International Business MSc
Interior Design MDes
International Banking and Finance MSc
International Banking, Finance and Investment Management MSc
International Business and Artificial Intelligence MSc
International Business and Human Resource Management MSc
International Business and Management MSc
International Business and Marketing MSc
International Business MSc
International Business, Marketing and Human Resource Management MSc
International Business, Strategy, and Leadership MSc
International Business, Trade and Investment MSc
International Commercial Law (Dual Qualifying - CY Cergy Paris University) LLM
International Commercial Law LLM
International Education (part-time) MEd
International Energy Law and Policy (online) LLM
International Energy Law and Policy LLM
International Energy Management MSc
International Energy Studies and Data Analytics MSc
International Energy Studies: Energy Economics MSc
International Energy Studies: Energy Finance MSc
International Finance and Investment Management MFin
International Finance MFin
International Marketing and Artificial Intelligence for Business MSc
International Marketing and Branding MSc
International Marketing and Management MSc
International Marketing MSc
International Mineral Law and Policy (online) LLM
International Mineral Resources Management MSc
International Minerals & Energy Law and Policy LLM
International Oil and Gas Law and Policy LLM
International Oil and Gas Management MSc
International Relations (part-time) MSc
International Relations MSc
Islamic Banking, Finance and International Business MSc
Islamic Finance and Artificial Intelligence for Business MSc
Islamic Finance MSc
Law (General) LLM
Law (Joint Programme with University of Lagos) LLM
Law PGCert
Leading Learning & Teaching in Education (part-time) MEd
Life Sciences Masters by Research MSc (Res)
Management and Artificial Intelligence for Business MSc
Management and Finance MSc
Management and International Human Resource Management MSc
Management and Marketing MSc
Management MSc
Management with Healthcare Leadership MSc
Management, Strategy and Leadership MSc
Master of Business Administration (Accelerated Route) MBA
Master of Business Administration (Flexible Route) (24 months) MBA
Master of Business Administration (Flexible Route) (36 months) MBA
Medical Art MSc
Medical Art PGDip
Medical Education (Anaesthetics) PGCert
Medical Education (Dentistry) MMEd
Medical Education (Dentistry) PGCert
Medical Education (Dentistry) PGDip
Medical Education (General Practice) PGCert
Medical Education (Oncology) PGCert
Medical Education (Radiology) PGCert
Medical Education (Surgery) PGCert
Medical Education MMEd
Medical Education PGCert
Medical Education PGDip
Medical Imaging and AI MSc
Medical Imaging MSc
Nursery/Early Education (part-time) MEd
Orthopaedic Surgery MChOrth
Orthopaedic Technology, Motion Analysis, and Movement Rehabilitation MSc
Professional Accountancy MSc
Professional Legal Practice (part-time) PGDip
Professional Legal Practice PGDip
Psychological Research Methods (part-time) MSc
Psychological Research Methods MSc
Psychological Therapy in Primary Care MSc
Psychology (Conversion) (part-time) MSc
Psychology (Conversion) MSc
Psychology of Language (part-time) MSc
Psychology of Language MSc
Psychology of Mental Health (part-time) MSc
Psychology of Mental Health MSc
Public Health (Palliative Care Research) (part-time) MPH
Public Health (Palliative Care Research) MPH
Public Health (part-time) MPH
Public Health MPH
Records Management and Digital Preservation MSc
Records Management and Digital Preservation PGDip
Records Management and Information Rights MSc
Records Management and Information Rights PGCert
Records Management and Information Rights PGDip
Social Research (part-time) MSc
Social Research (part-time) PGDip
Social Research MSc
Social Research PGDip
Social Work MSc
Spatial Planning with Sustainable Urban Design (part-time) MSc
Spatial Planning with Sustainable Urban Design MSc
Standalone BSc Nursing and Health Studies Module
Standalone MSc Nursing and Health Studies Module
Sustainability (part-time) MSc
Sustainability and Environmental Modelling MSc
Sustainability and Renewables MSc
Sustainability and Water Security MSc
Sustainability MSc
Sustainability: Climate Change and Transitions to Net-Zero Economies MSc
Teaching English to Speakers of Other Languages - TESOL (part-time) MEd
Teaching English to Speakers of Other Languages - TESOL (part-time) PGCert
Research degree (PhD / MPhil)
My course is not listed
`
};

// Turn each text list into an array of course names
for (const group in courseGroups) {
  courseGroups[group] = courseGroups[group].trim().split(/\r?\n/);
}

// Level must be Undergraduate or Postgraduate
function checkLevel(level) {
  if (!Object.keys(courseGroups).includes(level)) {
    return 'Select undergraduate or postgraduate.';
  }
  return '';
}

// The course must be in the list of the chosen level
function checkCourse(value, level) {
  if (checkLevel(level) !== '' || !courseGroups[level].includes(value)) {
    return 'Select your course.';
  }
  return '';
}

// Lets server.js use this file as well (browsers skip this part)
if (typeof module !== 'undefined') {
  module.exports = { courseGroups, checkLevel, checkCourse };
}
