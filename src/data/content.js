// All text content that is likely to change lives here.

export const LINKS = {
  github: 'https://github.com/scgssk',
  linkedin: 'https://linkedin.com/in/scgssk',
  resume: '/resume.pdf',
  certificates: 'https://drive.google.com/drive/folders/12wxQQv_VwwaFh0wGA06EJ5ZTtjq9Gc1U?usp=sharing',
}

// `art` names a drawing in src/lib/beads.js, `accent` is its second colour
export const PROJECTS = [
  {
    art: 'airfoil',
    accent: '#22bfc4',
    name: 'Airfoil Designer',
    text: 'Say how much lift you need and get wing sections that match. Then watch the air flow past them in a live wind tunnel.',
    tools: 'Python, NumPy, JavaScript',
    link: 'https://github.com/scgssk/Airfoil-Designer',
    demo: 'https://airfoil-designer.onrender.com',
  },
  {
    art: 'sahayak',
    accent: '#f8c22f',
    name: 'Sahayak AI',
    text: 'A mobile teaching assistant for low-resource classrooms. Teachers use it to make stories, worksheets and lesson plans in the language they teach in.',
    tools: 'React Native, Express, Gemini',
    link: 'https://github.com/scgssk/Sahayak-Ai',
  },
  {
    art: 'weblite',
    accent: '#4f7bff',
    name: 'WebLite',
    text: 'An open-source language for building websites. Describe a site in a short YAML file and get finished HTML and CSS.',
    tools: 'Python, YAML',
    link: 'https://github.com/scgssk/WebLite-DSL',
    demo: 'https://weblite-tryit.vercel.app/',
  },
  {
    art: 'sheshield',
    accent: '#ff5a36',
    name: 'SheShield',
    text: 'A women’s safety app with emergency SOS alerts, live location sharing and safer route suggestions.',
    tools: 'React Native, Firebase, Google Maps',
    link: 'https://github.com/scgssk/SheShield',
  },
  {
    art: 'ironmind',
    accent: '#2fd3a2',
    name: 'IronMind',
    text: 'Daily commitments, streaks and a full-screen focus timer.',
    tools: 'React, Express, Gemini',
    link: 'https://github.com/scgssk/IronMind-Web',
  },
  {
    art: 'paisa',
    accent: '#f88c26',
    name: 'Paisa Path',
    text: 'A money tracker that spots spending patterns and suggests where to save.',
    tools: 'Next.js, MongoDB',
    link: 'https://github.com/scgssk/paisapath',
  },
  {
    art: 'quiz',
    accent: '#c7e23c',
    name: 'Multiplayer Quiz',
    text: 'An online board game for two. The faster you answer, the further you move.',
    tools: 'JavaScript, Node.js',
    link: 'https://github.com/scgssk/QuizGame',
  },
]

// Shown beside the lattice in the hero
export const INTRO = [
  ['Research', 'Design of auxetic metamaterials using AI'],
  ['Development', 'Mobile apps, websites and desktop apps'],
  ['Now', 'Direct PhD and Junior Research Fellow at IIITDM\u00a0Kancheepuram'],
]

export const RESEARCH = {
  line: 'I am working on the design of auxetic metamaterials using AI.',
  detail: 'Direct PhD at IIITDM Kancheepuram, under the guidance of Dr.\u00a0Rajnish\u00a0Mallick.',
  school: 'School of Interdisciplinary Design and Innovation (SIDI)',
  about: 'Most materials get thinner when you stretch them. Auxetic metamaterials get wider. The effect comes mainly from their geometry, and I use AI to help design it.',
}

// `from` and `to` (year-month) decide how many plates an entry gets in the 3D tower. No `to` means it is still going.
export const EDUCATION = [
  { from: '2026-08', what: 'Direct PhD', where: 'School of Interdisciplinary Design and Innovation (SIDI), IIITDM Kancheepuram', when: 'Aug 2026 – now', text: 'Guided by Dr. Rajnish Mallick.' },
  { from: '2022-11', to: '2026-05', what: 'B.E. in Computer Science and Engineering', where: 'Meenakshi College of Engineering, Chennai', when: '2022 – 2026', text: 'CGPA 9.02 out of 10. Academic topper in 2022–23 and 2024–25.' },
  { from: '2020-04', to: '2022-05', what: 'Higher secondary, Computer Science', where: 'Amrita Vidyalayam', when: '2020 – 2022', text: 'Scored 90%.' },
]

export const EXPERIENCE = [
  { from: '2026-08', what: 'Junior Research Fellow', where: 'AIMS Research Lab, IIITDM Kancheepuram', when: 'Aug 2026 – now', text: 'Research and teaching assistant.', site: 'https://aims-research-lab.github.io' },
  { from: '2025-10', to: '2025-12', what: 'AI Intern', where: 'Infosys Springboard', when: 'Oct – Dec 2025', text: 'Trained models for prediction and classification with scikit-learn and TensorFlow.' },
  { from: '2025-07', to: '2025-09', what: 'Full Stack Developer Intern', where: 'Qwicksoft Solutions, Chennai', when: 'Jul – Sep 2025', text: 'Built a React Native app for freight management, with real-time tracking and logistics data from live APIs.' },
  { from: '2025-01', to: '2025-05', what: 'Junior Java Developer and Scrum Master', where: 'BrainMint, Chennai', when: 'Jan – May 2025', text: 'Developed Java backend modules, ran stand-ups and planned sprints. Named best employee of the month.' },
]

// `art` names a picture in src/lib/plates.js
export const PAPERS = [
  { art: 'bolt', what: 'AEON: an energy-aware optimization engine for Python machine learning pipelines', link: 'https://irjaeh.com/index.php/journal/article/view/1675', where: 'International Research Journal on Advanced Engineering Hub', when: 'May 2026', text: 'Makes machine learning code use less energy. Written with Srivatsan P.' },
  { art: 'gauge', what: 'Ather: meeting joule budgets on IoT inference nodes', where: 'NCAIQUBIT ’26, Karpagam Academy of Higher Education, Coimbatore', when: 'Mar 2026', text: 'Adapts Python scripts so that small devices stay within an energy limit.' },
]

export const AWARDS = [
  { art: 'percent', what: 'Top 1% in NPTEL’s Machine Learning for Core Engineering Disciplines', where: 'NPTEL', when: 'Jul – Oct 2026', text: 'Scored 96%.' },
  { art: 'first', what: 'First prize for paper presentation', where: 'NCAAIET 25, Sri Sairam Engineering College', when: '2025', text: 'A paper on AI in finance that began as a hackathon idea.' },
  { art: 'steps', what: 'State level, TN Skills', where: 'Naan Mudhalvan, Tamil Nadu', when: 'Dec 2025', text: 'Reached the third level in web technologies.' },
  { art: 'cup', what: 'Winner, Web Showdown', where: 'Saveetha Engineering College', when: 'Nov 2024', text: 'First prize in a web development contest, with the CodeKrafters Club team.' },
]

// Seven in each group: they are the three rows of the 3D keyboard
export const SKILLS = [
  ['Web and mobile', 'JavaScript, React, React Native, Next.js, Node.js, Express, Tailwind CSS'],
  ['AI and data', 'Python, NumPy, pandas, scikit-learn, TensorFlow, MongoDB, SQL'],
  ['Tools and teamwork', 'Java, Git, Docker, Linux, n8n, Figma, Scrum'],
]
